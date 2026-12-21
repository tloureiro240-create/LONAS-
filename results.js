// Keep a snapshot per match. A rapid rematch must never replace a pending write.
function recorder(write, delay = 5000) {
  const saved = new Set(),
    pending = new Map();
  async function submit(data, attempt = 0) {
    try {
      await write(data);
      saved.add(data.mid);
      if (saved.size > 5000) saved.delete(saved.values().next().value);
    } catch (error) {
      console.error("Match persistence:", error.message);
      if (attempt < 4) {
        setTimeout(
          () => submit(data, attempt + 1),
          delay * 2 ** attempt,
        ).unref();
        return;
      }
    }
    pending.delete(data.mid);
  }
  return function save(r) {
    if (r.phase !== "end" || saved.has(r.match) || pending.has(r.match)) return;
    const participants = r.players
      .filter((p) => p.userId)
      .map((p) => ({
        user_id: p.userId,
        won: p.id === r.roundWinner || !!r.champions?.includes(p.id),
      }));
    if (!participants.length) return;
    pending.set(r.match, true);
    return submit({ mid: r.match, participants });
  };
}
module.exports = { recorder };
