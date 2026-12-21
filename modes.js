const presets = {
  classic: [3, 15],
  blitz: [1, 5],
  marathon: [5, 30],
  cup: [1, 15]
}

function configure(room, mode) {
  if (typeof mode !== 'string' || !Object.hasOwn(presets, mode))
    throw Error('Modo inválido')
  room.mode = mode
  ;[room.target, room.seconds] = presets[mode]
  room.points = new Map()
}

// One point per completed match. A replay after the trophy starts a new cup.
function podium(room) {
  if (room.mode !== 'cup') return null
  return room.players.map(({id, name}) => ({
    id, name, wins: room.points.get(id) || 0
  })).sort((a,b) => b.wins - a.wins)
}

function award(room, player) {
  room.phase = 'end'
  room.winner = player.name
  room.roundWinner = player.id
  if (room.mode === 'cup')
    room.points.set(player.id, (room.points.get(player.id) || 0) + 1)
}

module.exports = { configure, podium, award }
