// Level catalogue: three hand-built scenes revisited at rising difficulty,
// each with named differences the painter can flip on the right-hand picture.
export const MARKET_DIFFERENCES = [
  { id: 'lantern-teal', x: 92, y: 62, r: 30, label: 'the big lantern turned teal' },
  { id: 'moon-star', x: 542, y: 46, r: 27, label: 'the star beside the moon vanished' },
  { id: 'sign-glyph', x: 302, y: 100, r: 31, label: 'the hanging sign changed its glyph' },
  { id: 'awning-coral', x: 168, y: 152, r: 34, label: 'the striped awning changed colour' },
  { id: 'cat-gone', x: 474, y: 288, r: 31, label: 'the crate cat slipped away' },
  { id: 'jar-violet', x: 384, y: 216, r: 27, label: 'the tall jar turned violet' },
  { id: 'flag-green', x: 432, y: 86, r: 27, label: 'a bunting flag turned green' },
  { id: 'fruit-green', x: 118, y: 238, r: 33, label: 'the orange pile became green apples' },
  { id: 'window-dark', x: 248, y: 54, r: 25, label: 'a lit window went dark' },
  { id: 'parasol-pink', x: 548, y: 196, r: 33, label: 'the parasol turned pink' },
];
export const HARBOR_DIFFERENCES = [
  { id: 'lighthouse-band', x: 74, y: 104, r: 31, label: 'the lighthouse band turned gold' },
  { id: 'sail-coral', x: 238, y: 168, r: 34, label: 'the tall sail turned coral' },
  { id: 'gull-gone', x: 362, y: 58, r: 27, label: 'a gull flew away' },
  { id: 'buoy-violet', x: 504, y: 266, r: 29, label: 'the buoy turned violet' },
  { id: 'boat-flag', x: 306, y: 82, r: 27, label: 'the boat flag changed colour' },
  { id: 'fish-crate', x: 142, y: 286, r: 32, label: 'the fish crate emptied' },
  { id: 'sun-cloud', x: 526, y: 54, r: 30, label: 'a cloud crossed the sun' },
  { id: 'dock-lamp', x: 434, y: 192, r: 27, label: 'the dock lamp went out' },
  { id: 'hull-teal', x: 338, y: 234, r: 33, label: 'the little hull turned teal' },
  { id: 'lamp-room', x: 74, y: 44, r: 26, label: 'the lamp room changed colour' },
];
export const BAKERY_DIFFERENCES = [
  { id: 'clock-hands', x: 542, y: 72, r: 30, label: 'the clock hands moved' },
  { id: 'cake-berry', x: 172, y: 240, r: 33, label: 'the celebration cake changed' },
  { id: 'pan-gone', x: 332, y: 122, r: 29, label: 'a hanging pan vanished' },
  { id: 'bakery-cat', x: 502, y: 288, r: 31, label: 'the bakery cat slipped away' },
  { id: 'jar-berry', x: 92, y: 104, r: 28, label: 'the shelf jar turned berry red' },
  { id: 'menu-star', x: 302, y: 58, r: 29, label: 'the menu board lost its star' },
  { id: 'loaf-bow', x: 424, y: 172, r: 29, label: 'the loaf gained a ribbon' },
  { id: 'oven-glow', x: 234, y: 152, r: 31, label: 'the oven glow changed' },
  { id: 'plant-bloom', x: 62, y: 262, r: 30, label: 'the plant burst into bloom' },
  { id: 'curtain-teal', x: 452, y: 112, r: 46, label: 'the window curtain turned teal' },
];
export const LEVELS = [
  { name: 'Lantern Row Night Market', scene: 'market', seed: 1101, time: 150, diffs: MARKET_DIFFERENCES.slice(0, 7), sky: ['#241a52', '#4a2566'], note: 'Seven changes hide in the lantern light.' },
  { name: 'Harbor at First Light', scene: 'harbor', seed: 2202, time: 150, diffs: HARBOR_DIFFERENCES.slice(0, 8), sky: ['#7ec8e3', '#f7d9a0'], note: 'Eight changes ride the morning tide.' },
  { name: 'The Midnight Bakery', scene: 'bakery', seed: 3303, time: 165, diffs: BAKERY_DIFFERENCES.slice(0, 9), sky: ['#3a2340', '#6b3550'], note: 'Nine changes are baking in plain sight.' },
  { name: 'Festival Rooftops', scene: 'market', seed: 4404, time: 180, diffs: MARKET_DIFFERENCES, sky: ['#160f3d', '#71306b'], note: 'All ten market changes, festival crowds.' },
  { name: 'Storm-Dusk Harbor', scene: 'harbor', seed: 5505, time: 180, diffs: HARBOR_DIFFERENCES, sky: ['#35507a', '#c97b5a'], note: 'All ten harbor changes before the storm.' },
  { name: 'Bakery at Dawn', scene: 'bakery', seed: 6606, time: 180, diffs: BAKERY_DIFFERENCES, sky: ['#5a3550', '#a86a5a'], note: 'All ten bakery changes at first light.' },
];
export const MODES = [
  { id: 'classic', name: 'CLASSIC', timeScale: 1, hearts: 3, hints: 3 },
  { id: 'blitz', name: 'BLITZ', timeScale: 0.55, hearts: 3, hints: 2 },
  { id: 'zen', name: 'ZEN', timeScale: 99, hearts: 99, hints: 5 },
];
export function levelByIndex(index) { return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))]; }
export function modeById(id) { return MODES.find((m) => m.id === id) || MODES[0]; }
