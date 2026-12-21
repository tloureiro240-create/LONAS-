function heartbeat(r, p, now = Date.now()) {
  r.seen = p.seen = now;
  const host = r.players.find((q) => q.id === r.host);
  if (!host || now - host.seen > 20000) {
    const replacement = r.players.find((q) => !q.bot && now - q.seen < 10000);
    if (replacement) r.host = replacement.id;
  }
}
function cleanup(rooms, now = Date.now()) {
  for (const [code, r] of rooms) {
    if (now - r.seen > 3600000) {
      clearTimeout(r.botTimer);
      rooms.delete(code);
      continue;
    }
    for (const [key, p] of r.watchers)
      if (now - p.seen > 60000) r.watchers.delete(key);
  }
}
module.exports = { heartbeat, cleanup };
