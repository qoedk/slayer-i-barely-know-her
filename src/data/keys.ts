export const defaultKeys = {
  house: 'h',
  queen: 'q',
  centre: 'f',
  build: 'b',
  room: 'u',
  tree: 'l',
  idle: 'i',
  hall: 'j',
  recruit: 'n',
  army: 't',
  stand: 'g',
  explore: 'e',
  home: 'home',
  court: 'c',
  map: 'm',
  local: 'k',
  rival: 'r',
  view: 'v',
  hud: 'y',
  pause: 'p',
}
export const cameraSpeed = { min: 0.25, max: 3, step: 0.05 }
export type Action = keyof typeof defaultKeys
