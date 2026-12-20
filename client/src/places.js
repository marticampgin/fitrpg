export const cheers = {
  hello: 'High five',
  record: 'Victory jump',
  sway: 'Happy dance',
}
export const rooms = {
  den: { name: 'Apartment', move: 'sit', label: 'Take a seat', accent: '#e79555' },
  roof: { name: 'Rooftop gym', move: 'flex', label: 'Lift weights', accent: '#9a5987' },
  garden: { name: 'Kyoto courtyard', move: 'zen', label: 'Meditate', accent: '#da837e' },
  hoops: { name: 'Basketball court', move: 'bounce', label: 'Dribble', accent: '#e95858' },
  suite: { name: 'Penthouse', move: 'Sidebeat', label: 'Dance', accent: '#35667c' },
  station: { name: 'Space station', move: 'bound', label: 'Moon spin', accent: '#64749d' },
}
export const roomIds = Object.keys(rooms)
export const roomIn = (gear) => gear?.find((id) => Object.hasOwn(rooms, id))
export function badges(progress, pairs = 0) {
  const [strength, endurance, agility] = progress.attributes
  return [
    ['first', 'First step', progress.days, 1, 'training day'],
    ['power', 'Iron seven', strength, 7, 'strength days'],
    ['road', 'Pacemaker', endurance, 7, 'endurance days'],
    ['spring', 'Springboard', agility, 7, 'agility days'],
    ['crew', 'Better together', pairs, 1, 'duo challenge'],
    ['gold', 'Thirty strong', progress.days, 30, 'training days'],
  ].map(([key, title, value, goal, hint]) => ({ key, title, value, goal, hint, earned: value >= goal }))
}
