const invite = new URLSearchParams(location.search).get("sala");
if (/^\d{6}$/.test(invite)) {
  if (!key) {
    tab = "join";
    draftCode = invite;
  }
  window.history.replaceState(null, "", location.pathname);
}
let worn = [];
function wardrobe(items) {
  worn = items;
  document.documentElement.dataset.table = worn.includes("night")
    ? "night"
    : prefs.table || "green";
  materials();
}
function league(xp) {
  return ["Bronze", "Prata", "Ouro", "Diamante", "Lenda"][
    [300, 1000, 3000, 10000].filter((n) => xp >= n).length
  ];
}
async function club(request, root, cmd = "read", item = "") {
  const w = await request("/rest/v1/rpc/lonas_club", { cmd, item });
  if (!root.isConnected) return;
  wardrobe(w.worn);
  const actions = [];
  function button(cmd, id, label, disabled = false) {
    const i = actions.push([cmd, id]) - 1;
    return `<button data-item="${id}" data-index="${i}" ${disabled ? "disabled" : ""}>${esc(label)}</button>`;
  }
  root.innerHTML = `<h3>🏆 ${league(w.xp)} · ${w.xp} XP · ${w.balance} 🪙</h3>
 <p>${w.badges.map((b) => "🏅 " + esc(b)).join(" · ")}</p>
 <b>Missões diárias · UTC</b>
 <div class="daily">${[
   ["login", "Visita", 1, 1, 5],
   ["play", "Jogar", w.played, 1, 10],
   ["win", "Ganhar", w.wins, 1, 15],
   ["chest", "🎁 Baú", w.played, 3, 20],
 ]
   .map(([id, title, n, max, amount]) => {
     const done = w.claimed.includes(id);
     return button(
       "claim",
       id,
       title +
         " " +
         Math.min(max, n) +
         "/" +
         max +
         (done ? " ✓" : " +" + amount),
       done || n < max,
     );
   })
   .join("")}</div>
 <h3>Loja da conta</h3><div class="catalog">
 ${[
   ["night", "Mesa violeta", 30],
   ["ice", "Moeda de gelo", 20],
   ["tan", "Mão cobre", 15],
   ["fox", "Avatar", 10],
 ]
   .map(([id, name, cost]) => {
     const owned = w.owned.includes(id);
     return button(
       owned ? "equip" : "buy",
       id,
       name +
         " · " +
         (owned ? (w.worn.includes(id) ? "Retirar" : "Usar") : cost + " 🪙"),
       !owned && w.balance < cost,
     );
   })
   .join("")}
 </div><p role="status"></p>`;
  root.onclick = async (e) => {
    const action = actions[e.target.dataset.index];
    if (!action || root.inFlight) return;
    root.inFlight = true;
    try {
      await club(request, root, ...action);
    } catch (error) {
      root.querySelector("[role=status]").textContent = error.message;
    } finally {
      root.inFlight = false;
    }
  };
}
async function season(request) {
  const box = document.createElement("section");
  document.getElementById("account-ranking").append(box);
  await club(request, box);
}
function boards(request, root) {
  const box = document.createElement("details");
  box.innerHTML =
    '<summary>Classificações · UTC</summary><select aria-label="Período"><option value="day">Hoje</option><option value="week">Semana</option><option value="month">Mês</option></select><ol></ol>';
  root.append(box);
  const select = box.querySelector("select"),
    list = box.querySelector("ol");
  async function refresh() {
    const period = select.value;
    try {
      const rows = await request("/rest/v1/rpc/lonas_board", { period });
      if (period !== select.value) return;
      list.innerHTML =
        rows
          .map(
            (row) =>
              `<li class="${row.mine ? "gold" : ""}">${esc(row.nickname)} · ${league(row.points)} · ${row.points} XP · ${row.wins} 🏆</li>`,
          )
          .join("") || "Sem partidas";
    } catch {
      list.textContent = "Classificação indisponível";
    }
  }
  box.ontoggle = () => {
    if (box.open) refresh();
  };
  select.onchange = refresh;
}
async function versus(request, friend, line) {
  let list = line.querySelector("ol");
  if (list) {
    list.remove();
    return;
  }
  list = document.createElement("ol");
  line.append(list);
  try {
    const rows = await request("/rest/v1/rpc/lonas_history", { friend });
    list.innerHTML =
      rows
        .map(
          (row) =>
            `<li>${new Date(row.played_at).toLocaleDateString()} · ${row.won ? "🏆" : "–"} × ${row.other_won ? "🏆" : "–"}</li>`,
        )
        .join("") || "Sem partidas";
  } catch {
    list.textContent = "Histórico indisponível";
  }
}
async function challenge(request, friend, line) {
  const status = document.createElement("p");
  line.append(status);
  try {
    if (!s) {
      if (tab !== "create") switchTab("create");
      if (!document.getElementById("name").value.trim())
        document.getElementById("name").value = draftName || "Jogador";
      await act("create");
    }
    if (!s || s.phase !== "lobby" || s.queue || s.watching)
      throw Error("Cria uma sala privada");
    await request("/rest/v1/rpc/lonas_challenge", { friend, code: s.code });
    status.textContent = "Convite enviado · 10 min";
  } catch (e) {
    status.textContent = e.message;
  }
}
async function full() {
  try {
    document.querySelector("#settings").close();
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    err.textContent =
      "Usa Adicionar ao ecrã principal para jogar em ecrã inteiro.";
  }
}
let installEvent;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
});
async function install() {
  if (installEvent) {
    await installEvent.prompt();
    installEvent = null;
  } else document.getElementById("install-help").hidden = false;
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {});
let beat = 0;
function music() {
  if (
    !prefs.music ||
    !s ||
    document.hidden ||
    !volume ||
    soundContext?.state !== "running"
  )
    return;
  const ctx = soundContext,
    t = ctx.currentTime;
  const freq = [146.83, 220, 293.66, 349.23, 130.81, 196, 261.63, 329.63][
    beat++ % 8
  ];
  const gain = ctx.createGain(),
    osc = ctx.createOscillator();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume * 0.018, t + 0.23);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(t + 2.5);
}
setInterval(music, 870);
window.addEventListener("online", () => {
  if (key) act("state");
});
