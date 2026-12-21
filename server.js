const { configure, podium, award, setup, special, pair } = require("./modes");
const http = require("http"),
  crypto = require("crypto"),
  fs = require("fs");
const rooms = new Map();
const { heartbeat, cleanup } = require("./presence");
setInterval(() => cleanup(rooms), 60000).unref();
const token = () => crypto.randomBytes(24).toString("hex");
const sb = "https://krgbotzbpswavwalatrg.supabase.co",
  pub = "sb_publishable_SxzLjo0-UE82B-jZA0BDnA_h0Z1ALPt";
async function accountId(jwt) {
  if (!jwt) return null;
  if (typeof jwt !== "string" || jwt.length > 8192)
    throw Error("Sessão inválida");
  const res = await fetch(sb + "/auth/v1/user", {
    headers: { apikey: pub, Authorization: "Bearer " + jwt },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error("Sessão da conta expirada");
  return (await res.json()).id;
}
const saveMatch = require("./results").recorder(async (data) => {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw Error("missing key");
  const res = await fetch(sb + "/rest/v1/rpc/record_lonas_match", {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error("HTTP " + res.status);
});
async function ownsFox(jwt) {
  try {
    const res = await fetch(sb + "/rest/v1/rpc/lonas_club", {
      method: "POST",
      headers: {
        apikey: pub,
        Authorization: "Bearer " + jwt,
        "Content-Type": "application/json",
      },
      body: "{}",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok && (await res.json()).worn.includes("fox");
  } catch {
    return false;
  }
}
const attempts = new Map();
setInterval(() => attempts.clear(), 60000).unref();
function limitEntry(req) {
  const address =
    req.headers["x-forwarded-for"]?.split(",").at(-1).trim() ||
    req.socket.remoteAddress;
  const count = (attempts.get(address) || 0) + 1;
  if (count > 120 || attempts.size > 20000) throw Error("Aguarda um momento");
  attempts.set(address, count);
}
function next(r) {
  if (r.bracket?.advance) {
    pair(r);
    r.bracket.advance = false;
  }
  r.autoNext = null;
  r.deadline =
    r.seconds === 0 ? Infinity : Date.now() + (r.seconds || 15) * 1000;
  r.round++;
  r.phase = "coins";
  r.order = r.players.filter((p) => !p.out);
  r.order.push(...r.order.splice(0, (r.round - 1) % r.order.length));
  r.turn = 0;
  r.claim = null;
  r.roundWinner = null;
  for (const p of r.players) {
    p.coins = null;
    p.guess = null;
  }
}
function finish(r, w) {
  r.roundWinner = w?.id || null;
  if (w) {
    if (special(r, w)) {
      if (r.phase === "end") return;
    } else if (r.order.length === 2) {
      w.score++;
      if (r.target !== 0 && w.score === (r.target ?? 3)) {
        award(r, w);
        return;
      }
    } else {
      w.out = true;
    }
  }
  r.phase = "result";
  if (r.bracket) r.autoNext = Date.now() + 3200;
  r.result = w ? `${w.name} acertou!` : "Ninguém acertou";
}
function reveal(r) {
  r.total = r.order.reduce((s, p) => s + p.coins, 0);
  if (r.total === 0) {
    r.phase = "lonas";
    return;
  }
  finish(
    r,
    r.order.find((p) => p.guess === r.total),
  );
}
function botGuess(r, p) {
  const min = r.round === 1 ? 1 : 0,
    n = r.order.length - 1,
    used = new Set(r.order.map((q) => q.guess));
  let options = Array.from(
    { length: r.order.length * 3 + 1 },
    (_, i) => i,
  ).filter((i) => !used.has(i));
  if (p.bot === "easy")
    return options[Math.floor(Math.random() * options.length)];
  let dist = [1];
  for (let j = 0; j < n; j++) {
    let d = Array(dist.length + 3).fill(0);
    dist.forEach((v, i) => {
      for (let k = min; k <= 3; k++) d[i + k] += v / (4 - min);
    });
    dist = d;
  }
  options.sort((a, b) => (dist[b - p.coins] || 0) - (dist[a - p.coins] || 0));
  return options[
    p.bot === "hard"
      ? 0
      : Math.floor(Math.random() * Math.min(3, options.length))
  ];
}
function scheduleBots(r) {
  if (r.botTimer) return;
  const phase = r.phase,
    round = r.round,
    match = r.match;
  let p =
    phase === "coins"
      ? r.order.find((q) => q.bot && q.coins === null)
      : phase === "guess"
        ? r.order[r.turn]
        : phase === "lonas"
          ? r.order.find((q) => q.bot)
          : null;
  if (!p?.bot) return;
  r.botTimer = setTimeout(
    () => {
      r.botTimer = null;
      if (r.phase !== phase || r.round !== round || r.match !== match) {
        scheduleBots(r);
        return;
      }
      if (phase === "coins") {
        p.coins = crypto.randomInt(round === 1 ? 1 : 0, 4);
        if (r.order.every((q) => q.coins !== null)) {
          r.phase = "guess";
          r.deadline =
            r.seconds === 0 ? Infinity : Date.now() + (r.seconds ?? 15) * 1000;
        }
      } else if (phase === "guess" && r.order[r.turn] === p) {
        p.guess = botGuess(r, p);
        r.turn++;
        r.deadline =
          r.seconds === 0 ? Infinity : Date.now() + (r.seconds ?? 15) * 1000;
        if (r.turn === r.order.length) reveal(r);
      } else if (phase === "lonas") {
        if (r.order.length === 2 || ["teams", "survival"].includes(r.mode))
          finish(r, p);
        else {
          award(r, p);
        }
      }
      void saveMatch(r);
      scheduleBots(r);
    },
    phase === "lonas"
      ? { easy: 2600, normal: 1700, hard: 1100 }[p.bot]
      : 650 + Math.random() * 650,
  );
}
function view(r, p) {
  return {
    watching: !!p.watching,
    champions: r.champions,
    queue: r.queue,
    bracket: r.bracket?.results,
    mode: r.mode || "classic",
    podium: podium(r),
    target: r.target ?? 3,
    seconds: r.seconds ?? 15,
    deadline: ["coins", "guess"].includes(r.phase) ? r.deadline : null,
    code: r.code,
    host: !r.event && p.id === r.host,
    eventSize: r.eventSize,
    me: p.id,
    round: r.round,
    phase: r.phase,
    turn: r.order?.[r.turn]?.id,
    total: ["result", "end", "lonas"].includes(r.phase) ? r.total : null,
    result: r.result,
    winner: r.winner,
    roundWinner: r.roundWinner,
    match: r.match,
    players: r.players.map((q) => ({
      id: q.id,
      fox: q.fox,
      name: q.name,
      team: q.team,
      lives: q.lives,
      reaction: q.reactionUntil > Date.now() ? q.reaction : null,
      bot: q.bot || null,
      avatar: q.avatar,
      out: q.out,
      score: q.score,
      ready: q.coins !== null,
      coins:
        q === p || ["result", "end", "lonas"].includes(r.phase)
          ? q.coins
          : null,
      guess: q.guess,
    })),
    chat: r.chat,
  };
}
const server = http.createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  const pathname = req.url.split("?")[0];
  const types = {
    webp: "image/webp",
    css: "text/css",
    js: "text/javascript",
    webmanifest: "application/manifest+json",
    png: "image/png",
  };
  if (
    req.method === "GET" &&
    /^(?:\/(?:hand[0-3]|coin[0-3]|rail0)\.webp|\/(?:game\.css|extras\.js|languages\.js|app\.webmanifest|sw\.js|icon192\.png|icon512\.png))$/.test(
      pathname,
    )
  ) {
    const file = __dirname + "/public" + pathname;
    if (!fs.existsSync(file)) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader("Content-Type", types[pathname.split(".").pop()]);
    if (pathname.endsWith(".webp"))
      res.setHeader("Cache-Control", "public,max-age=86400");
    return res.end(fs.readFileSync(file));
  }
  if (pathname === "/lonas-icon-v2.png" && req.method === "GET") {
    try {
      const icon = fs.readFileSync(__dirname + "/public/lonas-icon.png");
      res.setHeader("Content-Type", "image/png");
      return res.end(icon);
    } catch {
      res.writeHead(404);
      return res.end();
    }
  }
  if (
    ["/apple-touch-icon.png", "/favicon.ico", "/lonas-icon.jpg"].includes(
      pathname,
    ) &&
    req.method === "GET"
  ) {
    res.setHeader("Content-Type", "image/jpeg");
    return res.end(
      Buffer.from(
        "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",
        "base64",
      ),
    );
  }
  if (pathname === "/" && req.method === "GET") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(fs.readFileSync(__dirname + "/public/index.html"));
  }
  if (pathname != "/api" || req.method !== "POST") {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader("Content-Type", "application/json");
  try {
    if (req.headers["sec-fetch-site"] === "cross-site")
      throw Error("Origem inválida");
    req.setEncoding("utf8");
    let raw = "";
    for await (const c of req) {
      raw += c;
      if (raw.length > 100000) throw Error("Pedido demasiado grande");
    }
    let a;
    try {
      a = JSON.parse(raw);
    } catch {
      throw Error("Pedido inválido");
    }
    if (!a || typeof a.action !== "string") throw Error("Pedido inválido");
    let r, p;
    const name = String(a.name || "")
      .trim()
      .slice(0, 24);
    if (["create", "quick", "join", "watch", "event"].includes(a.action))
      limitEntry(req);
    if (a.action === "watch") {
      r = rooms.get(String(a.code));
      if (!r || r.queue || r.watchers.size >= 40)
        throw Error("Sala indisponível");
      p = {
        watching: true,
        key: token(),
        id: crypto.randomUUID(),
        seen: Date.now(),
      };
      r.watchers.set(p.key, p);
      return res.end(JSON.stringify({ key: p.key, state: view(r, p) }));
    }
    if (["create", "join", "quick", "event"].includes(a.action)) {
      if (!name) throw Error("Escreve o teu nome");
      const userId = await accountId(a.accessToken);
      const fox = !!userId && a.fox === true && (await ownsFox(a.accessToken));
      const quick = a.action === "quick";
      const event = a.action === "event" ? String(a.value).toLowerCase() : null;
      let eventSize;
      if (a.action === "event") {
        eventSize = await require("./events").checkEntry(
          sb,
          pub,
          a.accessToken,
          event,
        );
        r = [...rooms.values()].find((x) => x.event === event);
        if (r && r.eventSize !== eventSize) throw Error("Inscrições alteradas");
        if (r && r.phase !== "end") {
          const player = r.players.find((q) => q.userId === userId);
          if (player) {
            heartbeat(r, player);
            return res.end(
              JSON.stringify({ key: player.key, state: view(r, player) }),
            );
          }
        }
      }
      if (quick)
        r = [...rooms.values()].find(
          (x) =>
            x.queue &&
            x.phase === "lobby" &&
            x.players.length === 1 &&
            Date.now() - x.players[0].seen < 8000 &&
            (!userId || x.players[0].userId !== userId),
        );
      if (a.action === "create" || ((quick || event) && !r)) {
        if (rooms.size >= 2000) throw Error("Servidor cheio");
        let code;
        do {
          code = String(crypto.randomInt(100000, 1000000));
        } while (rooms.has(code));
        r = {
          code,
          players: [],
          watchers: new Map(),
          queue: quick,
          event,
          eventSize,
          seen: Date.now(),
          phase: "lobby",
          round: 0,
          match: crypto.randomUUID(),
          chat: [],
        };
        if (event) configure(r, "knockout");
        rooms.set(code, r);
      } else if (!quick && !event) r = rooms.get(String(a.code).toUpperCase());
      if (
        !r ||
        r.queue !== quick ||
        r.event !== event ||
        r.phase !== "lobby" ||
        r.players.length >= (r.mode === "knockout" ? 16 : 10)
      )
        throw Error("Sala indisponível");
      if (userId && r.players.some((q) => q.userId === userId))
        throw Error("Conta já está nesta sala");
      p = {
        id: crypto.randomUUID(),
        key: token(),
        userId,
        fox,
        name,
        avatar:
          typeof a.avatar === "string" &&
          /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(a.avatar) &&
          a.avatar.length < 80000
            ? a.avatar
            : null,
        out: false,
        score: 0,
        coins: null,
        guess: null,
      };
      r.players.push(p);
      heartbeat(r, p);
      if (event && r.players.length === eventSize) {
        setup(r);
        next(r);
      }
      if (quick && r.players.length === 2) {
        r.queue = false;
        next(r);
      }
      if (!r.host) r.host = p.id;
      return res.end(JSON.stringify({ key: p.key, state: view(r, p) }));
    }
    r = rooms.get(a.code);
    p = r?.players.find((q) => q.key === a.key) || r?.watchers.get(a.key);
    if (!p) throw Error("Sessão inválida");
    if (
      r.event &&
      !["state", "coins", "guess", "lonas", "reaction"].includes(a.action)
    )
      throw Error("Apenas observação");
    if ((p.watching || r.queue) && a.action !== "state")
      throw Error("Apenas observação");
    heartbeat(r, p);
    if (
      a.action !== "state" &&
      a.match &&
      (a.match !== r.match || a.round !== r.round)
    )
      throw Error("Ronda terminada");
    if (r.autoNext && Date.now() >= r.autoNext) {
      next(r);
      scheduleBots(r);
      return res.end(JSON.stringify({ state: view(r, p) }));
    }
    const n = a.value;
    if (Date.now() >= r.deadline) {
      if (r.phase === "coins") {
        for (const q of r.order)
          if (q.coins === null)
            q.coins = crypto.randomInt(r.round === 1 ? 1 : 0, 4);
        r.phase = "guess";
        r.deadline =
          r.seconds === 0 ? Infinity : Date.now() + (r.seconds ?? 15) * 1000;
      } else if (r.phase === "guess") {
        const q = r.order[r.turn];
        q.guess = botGuess(r, q);
        r.turn++;
        r.deadline =
          r.seconds === 0 ? Infinity : Date.now() + (r.seconds ?? 15) * 1000;
        if (r.turn === r.order.length) reveal(r);
      }
    }
    scheduleBots(r);
    switch (a.action) {
      case "reaction":
        if (
          !["👏", "😂", "🔥", "🤝", "😮"].includes(n) ||
          p.reactionUntil > Date.now()
        )
          throw Error("Aguarda um momento");
        p.reaction = n;
        p.reactionUntil = Date.now() + 2500;
        break;
      case "state":
        break;
      case "mode":
        if (p.id !== r.host || r.phase !== "lobby")
          throw Error("Definição inválida");
        if (n !== "knockout" && r.players.length > 10)
          throw Error("Máximo de 10 neste modo");
        configure(r, n);
        break;
      case "target":
        if (
          p.id !== r.host ||
          r.phase !== "lobby" ||
          ![1, 3, 5, 10, 0].includes(n)
        )
          throw Error("Definição inválida");
        if (!["cup", "teams", "survival", "knockout"].includes(r.mode))
          r.mode = "custom";
        if (["survival", "knockout"].includes(r.mode))
          throw Error("Objetivo fixo");
        r.target = n;
        break;
      case "rematch":
        if (p.id !== r.host || r.phase !== "end")
          throw Error("Aguarda o anfitrião");
        if (podium(r)?.[0].wins >= 3) r.points.clear();
        r.round = 0;
        r.match = crypto.randomUUID();
        r.winner = null;
        r.result = null;
        for (const q of r.players) {
          q.out = false;
          q.lives = null;
          q.team = null;
          q.score = 0;
          q.coins = null;
          q.guess = null;
        }
        setup(r);
        next(r);
        break;
      case "settings":
        if (
          p.id !== r.host ||
          r.phase !== "lobby" ||
          ![0, 5, 15, 30, 60].includes(n)
        )
          throw Error("Definição inválida");
        if (!["cup", "teams", "survival", "knockout"].includes(r.mode))
          r.mode = "custom";
        r.seconds = n;
        break;
      case "addbot": {
        if (
          p.id !== r.host ||
          r.phase !== "lobby" ||
          r.players.length >= (r.mode === "knockout" ? 16 : 10) ||
          !["easy", "normal", "hard"].includes(n)
        )
          throw Error("Não é possível adicionar bot");
        let i = 1;
        while (r.players.some((q) => q.name === "Bot " + i)) i++;
        r.players.push({
          id: crypto.randomUUID(),
          key: token(),
          name: "Bot " + i,
          bot: n,
          out: false,
          score: 0,
          coins: null,
          guess: null,
        });
        break;
      }
      case "removebot":
        if (
          p.id !== r.host ||
          r.phase !== "lobby" ||
          !r.players.some((q) => q.id === n && q.bot)
        )
          throw Error("Não é possível remover bot");
        r.players = r.players.filter((q) => q.id !== n);
        break;
      case "start":
        if (p.id !== r.host || r.phase !== "lobby" || r.players.length < 2)
          throw Error("Não é possível iniciar");
        setup(r);
        next(r);
        break;
      case "coins":
        if (
          r.phase !== "coins" ||
          p.out ||
          p.coins !== null ||
          !Number.isInteger(n) ||
          n < (r.round === 1 ? 1 : 0) ||
          n > 3
        )
          throw Error("Escolha inválida");
        p.coins = n;
        if (r.order.every((q) => q.coins !== null)) {
          r.phase = "guess";
          r.deadline =
            r.seconds === 0 ? Infinity : Date.now() + (r.seconds ?? 15) * 1000;
        }
        break;
      case "guess":
        if (
          r.phase !== "guess" ||
          r.order[r.turn] !== p ||
          !Number.isInteger(n) ||
          n < 0 ||
          n > r.order.length * 3 ||
          r.order.some((q) => q.guess === n)
        )
          throw Error("Palpite inválido");
        p.guess = n;
        r.turn++;
        r.deadline =
          r.seconds === 0 ? Infinity : Date.now() + (r.seconds ?? 15) * 1000;
        if (r.turn === r.order.length) reveal(r);
        break;
      case "lonas":
        if (r.phase !== "lonas" || p.out) throw Error("LONAS indisponível");
        if (r.order.length === 2 || ["teams", "survival"].includes(r.mode)) {
          finish(r, p);
        } else {
          award(r, p);
        }
        break;
      case "next":
        if (p.id !== r.host || r.phase !== "result")
          throw Error("Aguarda o anfitrião");
        next(r);
        break;
      case "chat":
        if (typeof n !== "string" || !n.trim() || Date.now() - p.lastChat < 600)
          throw Error("Mensagem inválida ou demasiado rápida");
        p.lastChat = Date.now();
        r.chat.push({ name: p.name, text: String(n).slice(0, 160) });
        r.chat = r.chat.slice(-30);
        break;
      case "restart":
        if (
          p.id !== r.host ||
          (r.phase !== "end" && !(r.target === 0 && r.phase === "result"))
        )
          throw Error("Aguarda o anfitrião");
        if (podium(r)?.[0].wins >= 3) r.points.clear();
        r.round = 0;
        r.match = crypto.randomUUID();
        r.points?.clear();
        r.order = [];
        r.roundWinner = null;
        r.winner = null;
        r.result = null;
        r.phase = "lobby";
        r.bracket = null;
        r.champions = [];
        for (const q of r.players) {
          q.out = false;
          q.lives = null;
          q.team = null;
          q.score = 0;
          q.coins = null;
          q.guess = null;
        }
        break;
      default:
        throw Error("Ação inválida");
    }
    if (r.phase === "end") void saveMatch(r);
    scheduleBots(r);
    res.end(JSON.stringify({ state: view(r, p) }));
  } catch (e) {
    res.writeHead(400);
    res.end(JSON.stringify({ error: e.message }));
  }
});
module.exports = server;
if (require.main === module) server.listen(process.env.PORT || 3000, "0.0.0.0");
