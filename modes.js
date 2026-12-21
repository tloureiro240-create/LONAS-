const presets = {
  classic: [3, 15],
  blitz: [1, 5],
  marathon: [5, 30],
  cup: [1, 15],
};

function configure(room, mode) {
  if (typeof mode !== "string" || !Object.hasOwn(presets, mode))
    throw Error("Modo inválido");
  room.mode = mode;
  [room.target, room.seconds] = presets[mode];
  room.points = new Map();
}

// One point per completed match. A replay after the trophy starts a new cup.
function podium(room) {
  if (room.mode !== "cup") return null;
  return room.players
    .map(({ id, name }) => ({
      id,
      name,
      wins: room.points.get(id) || 0,
    }))
    .sort((a, b) => b.wins - a.wins);
}

function award(room, player) {
  room.phase = "end";
  room.winner = player.name;
  room.roundWinner = player.id;
  if (room.mode === "cup")
    room.points.set(player.id, (room.points.get(player.id) || 0) + 1);
}

module.exports = { configure, podium, award };

Object.assign(presets, {
  teams: [3, 15],
  survival: [2, 15],
  knockout: [1, 15],
});
function setup(r) {
  const n = r.players.length;
  if (r.mode === "teams" && n !== 4) throw Error("Equipas requer 4 jogadores");
  if (r.mode === "knockout" && ![8, 16].includes(n))
    throw Error("São precisos 8 ou 16 jogadores");
  r.bracket = null;
  r.champions = [];
  r.players.forEach((p, i) => {
    p.team = r.mode === "teams" ? (i % 2) + 1 : null;
    p.lives = r.mode === "survival" ? 2 : null;
  });
  if (r.mode === "knockout") {
    r.bracket = { queue: r.players.slice(), results: [] };
    pair(r);
  }
}
function pair(r) {
  const b = r.bracket;
  b.current = b.queue.splice(0, 2);
  r.round = 0;
  for (const p of r.players) {
    p.out = !b.current.includes(p);
    p.score = 0;
  }
}
function special(r, w) {
  if (r.mode === "teams") {
    const team = r.players.filter((p) => p.team === w.team);
    team.forEach((p) => p.score++);
    if (r.target !== 0 && w.score === r.target) {
      award(r, w);
      r.champions = team.map((p) => p.id);
      r.winner = "Equipa " + w.team;
    }
    return true;
  }
  if (r.mode === "survival") {
    for (const p of r.order) if (p !== w) p.out = --p.lives === 0;
    if (r.players.filter((p) => !p.out).length === 1) award(r, w);
    return true;
  }
  if (r.mode === "knockout") {
    const b = r.bracket;
    b.results.push({ players: b.current.map((p) => p.name), winner: w.name });
    if (!b.queue.length) award(r, w);
    else {
      b.queue.push(w);
      b.advance = true;
    }
    return true;
  }
  return false;
}
module.exports.setup = setup;
module.exports.special = special;
module.exports.pair = pair;
