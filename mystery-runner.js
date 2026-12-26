/* Mystery Runner: the 3D island of Brain Island.
   Part 1 (data and level plans) has no 3D in it, so it can be checked without a browser.
   Part 2 (window.MysteryRunner.start) draws and runs a level with Three.js (window.BI3D). */
(function (W) {
'use strict';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* =====================================================================
   PART 1 - WORLDS, LAYOUTS AND LEVEL PLANS
   ===================================================================== */
const GROUPS = [{ id: 'wild', nm: 'Wild Lands', icon: '🌴' }];
/* names used in "Where are we?"; the worlds with a layout below can be played */
const PLACES = [ /* only for the last question of levels 11-20; the later worlds carry their own name */
  ['farm', 'Farm', '🚜'], ['jungle', 'Jungle', '🌴'], ['desert', 'Desert', '🐪'], ['garden', 'Flower Garden', '🌻'], ['mountain', 'Snowy Mountain', '🏔️'], ['mushroom', 'Mushroom Forest', '🍄'], ['savanna', 'Savanna', '🦁'], ['bamboo', 'Bamboo Forest', '🎋'],
  ['cave', 'Crystal Cave', '💎'], ['volcano', 'Volcano', '🌋'], ['beach', 'Beach', '🏖️'], ['snow', 'Snow Land', '⛄'], ['school', 'School', '🏫'], ['railway', 'Railway', '🚂'], ['castle', 'Castle', '🏰'], ['space', 'Space', '🚀'], ['harbour', 'Harbour', '🚢'], ['funfair', 'Funfair', '🎡']];
const SYMS = [['🔴', 'red circle'], ['⭐', 'star'], ['🌙', 'moon'], ['💙', 'blue heart'], ['🌸', 'pink flower'], ['⚡', 'lightning']];
const TILES = [{ c: '#ef4444', nm: 'red', f: 392 }, { c: '#3b82f6', nm: 'blue', f: 494 }, { c: '#facc15', nm: 'yellow', f: 587 }, { c: '#22c55e', nm: 'green', f: 740 }];

/* A layout is seen from the south (+z is towards the camera). Doors are in south walls.
   things: [picture, name, a similar wrong picture, its name] */
const FARM = {
  id: 'farm', friend: { spec: 'lamb', icon: '🐑', nm: 'Woolly the lamb' },
  X: 21, Z: 18.5, start: [0, 14.5],
  sky: '#9bd8ff', mist: '#cfd8e3', sun: '#fff1d0', ground: '#7cc35a', groundT: 'grass', path: '#e2c08d', fence: '#ffffff', trees: ['pine', 'round'], hills: ['#7fbf63', '#6fb358', '#8ccb70'], tuft: ['#5da843', '#79c258'], flowers: ['#ffffff', '#fde047', '#f9a8d4'],
  critter: { nm: 'chicken', c: '#ffffff', c2: '#ef4444', call: 'Cluck cluck! Just a chicken!' }, cow: [17, -5.6], coins: [[0, 11], [0, 9], [0, 7], [-3, 7.8], [-6, 6.9], [4, 3.6], [7.4, 3.6], [0, 1], [0, -1.2], [-4, -5.6], [-7, -5.6], [4, -16.5], [-4, -16.4], [-12, 8], [11.5, 6], [17.6, 6], [-18.6, 6], [-18.6, 2], [18.9, -3]],
  things: [['🥚', 'egg', '🥔', 'potato'], ['🥛', 'milk', '🧃', 'juice box'], ['🌽', 'corn', '🍌', 'banana'], ['🥕', 'carrot', '🌶️', 'chilli'], ['🐥', 'chick', '🦆', 'duck'],
    ['🍎', 'apple', '🍅', 'tomato'], ['🧀', 'cheese', '🍞', 'bread'], ['🔔', 'bell', '⏰', 'clock'], ['🧺', 'basket', '🎒', 'school bag'], ['🥬', 'cabbage', '🥦', 'broccoli']],
  buildings: [
    { id: 'main', kind: 'barn', x: 0, z: -10.5, w: 11, d: 8, h: 4.2, door: 4, locked: true },
    { id: 'house', kind: 'house', x: -13, z: 0, w: 10, d: 8, h: 3.1, door: 1.9, doorX: 2.4, wall: '#fff3dc', roof: '#d9482b', part: { x: -0.4, gap: [0.4, 2.6] } },
    { id: 'stable', kind: 'stable', x: 13, z: 0, w: 10, d: 8, h: 3.1, door: 2.6, doorX: 0, wall: '#a9713f', roof: '#3b78c9' }
  ],
  furniture: [ // inside buildings, world positions
    { k: 'bed', x: -16.6, z: -2.2, w: 1.7, d: 2.6 }, { k: 'table', x: -10.4, z: -1.9, w: 2, d: 1.3 }, { k: 'stove', x: -8.9, z: -3.2, w: 1.2, d: .9 }, { k: 'shelf', x: -12, z: -3.4, w: 1.6, d: .6 },
    { k: 'rug', x: -16, z: 1.4 }, { k: 'trough', x: 16.9, z: 2.6, w: 1.2, d: 2 }
  ],
  props: [
    { k: 'mill', x: -15.2, z: -13.2, r: 2.3 }, { k: 'pond', x: 14.5, z: -13, r: 3.9 }, { k: 'well', x: -4.6, z: 5, r: 1.15 }, { k: 'scarecrow', x: 6.6, z: 8, r: .35 },
    { k: 'apple', x: 12.4, z: 8.6, r: .5 }, { k: 'apple', x: 15.4, z: 8.2, r: .5 }, { k: 'apple', x: 18.4, z: 8.6, r: .5 }, { k: 'apple', x: 9.6, z: -15.6, r: .5 }, { k: 'apple', x: 18.8, z: -8.4, r: .5 },
    { k: 'tractor', x: 6.2, z: 1.2, w: 3.2, d: 1.9 }, { k: 'cart', x: -7.2, z: -7.6, w: 2.4, d: 1.4 }, { k: 'hay', x: 7.4, z: -7.4, r: .85 }, { k: 'hay', x: 9, z: -6.9, r: .85 }
  ],
  corn: { x0: 3.4, x1: 9.8, z0: 5.2, z1: 10.6 },
  paths: [[[0, 18], [0, -6]], [[0, 5.6], [-10.6, 5.6], [-10.6, 4]], [[0, 4.8], [13, 4.8], [13, 4]], [[-10.6, 5.6], [-13, 10.6]], [[0, -5], [-12, -8.6]], [[0, -5], [11, -8.8]]],
  spots: [ // places where something can hide; in: inside that building
    { id: 'crateN', k: 'crate', x: -13, z: -5.4 }, { id: 'cup', k: 'cupboard', x: -13.9, z: -3.3, in: 'house' }, { id: 'chest', k: 'chest', x: -16.9, z: .9, in: 'house' },
    { id: 'barrelH', k: 'barrel', x: -8.8, z: 2.7, in: 'house' }, { id: 'hayS', k: 'bale', x: 9.3, z: -2.9, in: 'stable' }, { id: 'barrelS', k: 'barrel', x: 13, z: -5.4 },
    { id: 'bushB', k: 'bush', x: 1.5, z: -16.4 }, { id: 'bushP', k: 'bush', x: 8.2, z: -12.4 }, { id: 'crateO', k: 'crate', x: 19, z: 12.4 },
    { id: 'barrelW', k: 'barrel', x: -6.9, z: 9 }, { id: 'bushM', k: 'bush', x: -19.3, z: -9.4 }, { id: 'crateC', k: 'crate', x: 11.2, z: 12.6 }
  ],
  puzzles: [
    { k: 'tiles', x: -14, z: 11.6, podium: [-18.6, 11.6] },
    { k: 'shoot', x: 6.6, z: 15.2, podium: [9.7, 15.2] }
  ],
  keys: [{ id: 'pond', nm: 'the pond', icon: '💧', yes: 'It is near a big pond.', x: 10, z: -9.9 }, { id: 'mill', nm: 'the windmill', icon: '🌀', yes: 'It is near the big wings that turn round.', x: -11.8, z: -11.6 },
    { id: 'apples', nm: 'the apple trees', icon: '🍎', yes: 'It is near the apple trees.', x: 15.4, z: 10.3 }, { id: 'scare', nm: 'the scarecrow', icon: '👒', yes: 'It is near someone with a big hat.', x: 6.6, z: 9.7 }]
};
/* ---- landmarks: every world has four; the key hides at one of them. r = size, yes = the clue ---- */
const SITE = {
  pond: { r: 2.7, nm: 'the pond', icon: '💧', yes: 'It is near a pond.' }, waterfall: { r: 2.2, nm: 'the waterfall', icon: '💦', yes: 'It is near a waterfall.' }, oasis: { r: 2.5, nm: 'the oasis', icon: '💧', yes: 'It is near water.' },
  frozen: { r: 2.6, nm: 'the frozen pond', icon: '❄️', yes: 'It is near the ice.' }, waterhole: { r: 2.6, nm: 'the water hole', icon: '💧', yes: 'It is near the water hole.' }, bridge: { r: 2.3, nm: 'the bridge', icon: '🌉', yes: 'It is near a bridge.' },
  fountain: { r: 1.7, nm: 'the fountain', icon: '⛲', yes: 'It is near the fountain.' }, well: { r: 1.15, nm: 'the well', icon: '🪣', yes: 'It is near the well.' }, coconut: { r: 1.5, nm: 'the coconut trees', icon: '🥥', yes: 'It is near the coconut trees.' },
  statue: { r: 1.1, nm: 'the stone statue', icon: '🗿', yes: 'It is near a stone face.' }, pyramid: { r: 2.4, nm: 'the pyramid', icon: '🔺', yes: 'It is near the pyramid.' }, cacti: { r: 1.5, nm: 'the cactus plants', icon: '🌵', yes: 'It is near the cactus plants.' },
  tent: { r: 1.8, nm: 'the tent', icon: '⛺', yes: 'It is near a tent.' }, sunflowers: { r: 1.5, nm: 'the giant sunflowers', icon: '🌻', yes: 'It is near the giant sunflowers.' }, hives: { r: 1.4, nm: 'the beehives', icon: '🐝', yes: 'It is near the bees.' },
  cherry: { r: 1, nm: 'the pink tree', icon: '🌸', yes: 'It is under the pink tree.' }, campfire: { r: 1.2, nm: 'the campfire', icon: '🔥', yes: 'It is near the campfire.' }, peak: { r: 2.3, nm: 'the snowy rock', icon: '🏔️', yes: 'It is near the snowy rock.' },
  logs: { r: 1.5, nm: 'the wood pile', icon: '🪵', yes: 'It is near the pile of wood.' }, shrooms: { r: 1.6, nm: 'the shiny mushrooms', icon: '🍄', yes: 'It is near the shiny mushrooms.' }, snail: { r: 1.5, nm: 'the big snail', icon: '🐌', yes: 'It is near the big snail.' },
  baobab: { r: 1.5, nm: 'the fat tree', icon: '🌳', yes: 'It is near the fat tree.' }, mound: { r: 1.4, nm: 'the ant hill', icon: '🐜', yes: 'It is near the ant hill.' }, grove: { r: 1.6, nm: 'the bamboo', icon: '🎋', yes: 'It is near the bamboo.' },
  lantern: { r: 1.1, nm: 'the stone lamp', icon: '🏮', yes: 'It is near the stone lamp.' }, crystals: { r: 1.8, nm: 'the big crystals', icon: '💎', yes: 'It is near the big crystals.' }, gold: { r: 1.5, nm: 'the gold pile', icon: '🪙', yes: 'It is near the gold.' },
  lake: { r: 2.6, nm: 'the blue lake', icon: '💧', yes: 'It is near the blue lake.' }, volcano: { r: 2.5, nm: 'the volcano', icon: '🌋', yes: 'It is near the volcano.' }, lava: { r: 2.4, nm: 'the lava pool', icon: '🔥', yes: 'It is near the lava pool.' },
  tower: { r: 1.4, nm: 'the rock tower', icon: '🪨', yes: 'It is near the rock tower.' }
};
/* ---- three map plans. Buildings: main (locked), b1 (two rooms), b2 (one room) ---- */
const PLANS = [
  { main: [0, -10.5], b1: [-13, 0], b2: [13, 0], sites: [[-15, -13], [14.8, -13], [-3.9, 4.8], [15.4, 9.4]], puzzle: [-14, 11.6], shoot: [6.4, 15.2],
    paths: [[[0, 18], [0, -6]], [[0, 7.6], [-10.6, 7.6], [-10.6, 4]], [[0, 7.2], [13, 7.2], [13, 4]], [[0, -5], [-12, -8.6]], [[0, -5], [11, -8.8]]],
    spots: [['crate', -13, -5.4], ['barrel', 13, -5.4], ['bush', 1.5, -16.4], ['bush', 8.4, -9], ['crate', 19, 13.6], ['barrel', -6.9, 10.4]], deco: [[7, .6], [-7.4, -8], [6.4, -6.4], [-19.2, 6.4], [19.4, 5.6], [5, -16.6], [-7.6, -16.4], [-4.6, -2.6]],
    coins: [[0, 11], [0, 9], [0, 3], [0, 0], [0, -2.6], [-6, 7.6], [-8.4, 7.6], [6, 7.2], [9, 7.2], [-6, -6.8], [6, -7.2], [19, -6]] },
  { main: [-9.6, -10.5], b1: [11.4, -9], b2: [-13, 3], sites: [[1.2, -13.4], [16, 1.8], [3, .4], [-16.4, 12.6]], puzzle: [12.6, 12], shoot: [-6.6, 15.2],
    paths: [[[0, 18], [0, 9], [-3, 4], [-9.6, -5]], [[-1, 7.6], [-13, 8.4]], [[0, 9], [7.6, 6], [9, -3], [13.8, -4]], [[-7, -1.6], [1.2, -9.4]]],
    spots: [['crate', -19, -4.6], ['barrel', 18.6, -14.6], ['bush', -2.4, -16.6], ['bush', 19.4, 7.6], ['crate', 5.4, 15], ['barrel', -1.4, -5]], deco: [[6.6, 3.6], [-3.6, .6], [4.6, -7], [-19, -16.4], [-19.2, 8.6], [18.8, 16], [7.6, -16.2], [18.8, -2.4]],
    coins: [[0, 12], [0, 9.6], [-3, 4], [-5.4, 0], [-7.6, -3], [4, 7.4], [7.6, 6], [8.4, 1], [13.8, -3.6], [-8, 8], [-1.6, -7], [19, -5]] },
  { main: [0, -3], b1: [-13.4, -11], b2: [13.4, -11], sites: [[-14.6, 1.4], [14.6, 1.4], [0, -14], [-16.6, 12.6]], puzzle: [13, 11.6], shoot: [-7, 15.2],
    paths: [[[0, 18], [0, 2]], [[0, 6], [-9, 4], [-8.6, -4], [-11, -6]], [[0, 6], [9, 4], [8.6, -4], [13.4, -6]], [[-8.6, -8], [-4, -10.4], [4, -10.4], [8.6, -8]]],
    spots: [['crate', -19.6, -5], ['barrel', 19.4, -5.4], ['bush', 0, -9.2], ['bush', -7, -16.6], ['crate', 5.6, 13.6], ['barrel', -7.4, 6.6]], deco: [[6.8, 8], [-4.4, 8.6], [7.4, -.6], [-7.2, 0], [19.4, 6.6], [6.6, -16.4], [-19.4, 6.8], [4, 11]],
    coins: [[0, 12], [0, 9.6], [0, 7], [-6, 4.8], [6, 4.8], [-8.8, 0], [8.8, 0], [-4, -10.4], [4, -10.4], [11, -5.8], [-11, -5.8], [19, 9]] }
];
/* a world is a plan (sometimes mirrored) dressed up with its own colours, buildings and things */
function world(w) {
  const P = PLANS[w.plan], m = w.flip ? -1 : 1, at = p => [p[0] * m, p[1]], bl = (id, p, o) => Object.assign({ id, kind: 'style', x: p[0] * m, z: p[1], w: 10, d: 8, h: 3.1 }, w.mission ? { side: 2.4 } : null, w.build, o), b1 = at(P.b1), b2 = at(P.b2), pz = at(P.puzzle), sh = at(P.shoot);
  const inB1 = (dx, dz) => [b1[0] + dx * m, b1[1] + dz], pot = k => (w.hide && w.hide[k]) || k;
  const o = Object.assign({ X: 21, Z: 18.5, start: [0, 14.5], sun: '#fff1d0', fence: '#ffffff', path: '#e2c08d', groundT: 'grass' }, w, {
    buildings: [bl('main', P.main, { w: 11, h: 4.2, door: 4, locked: true, style: w.style, mainWall: w.mainWall }), bl('b1', P.b1, { door: 1.9, doorX: 2.4 * m, style: w.small || w.style, part: { x: -.4 * m, gap: [.4, 2.6] } }), bl('b2', P.b2, { door: 2.6, doorX: 0, style: w.small || w.style })],
    furniture: [['bed', -3.6, -2.2, 1.7, 2.6], ['table', 2.6, -1.9, 2, 1.3], ['stove', 4.1, -3.2, 1.2, .9], ['shelf', 1, -3.4, 1.6, .6], ['rug', -3, 1.4]].map(f => { const p = inB1(f[1], f[2]); return { k: f[0], x: p[0], z: p[1], w: f[3], d: f[4] }; }),
    props: P.sites.map((p, i) => ({ k: w.sites[i], site: 1, x: p[0] * m, z: p[1], r: SITE[w.sites[i]].r })).concat(P.deco.map((p, i) => ({ k: w.deco[i % w.deco.length], tree: 1, x: p[0] * m, z: p[1], r: .5 }))),
    keys: P.sites.map((p, i) => { const s = SITE[w.sites[i]]; return { id: w.sites[i], nm: s.nm, icon: s.icon, yes: s.yes, x: p[0] * m, z: p[1] + s.r + 1 }; }), paths: P.paths.map(l => l.map(at)), coins: P.coins.map(at),
    spots: P.spots.map((s, i) => ({ id: 'o' + i, k: pot(s[0]), x: s[1] * m, z: s[2] })).concat([['cupboard', -.9, -3.3, 1], ['chest', -3.9, .9, 1], ['barrel', 4.2, 2.7, 1]].map((s, i) => { const p = inB1(s[1], s[2]); return { id: 'i' + i, k: pot(s[0]), x: p[0], z: p[1], in: 'b1' }; }), [{ id: 'i3', k: 'crate', x: b2[0] - 3.7, z: b2[1] - 2.8, in: 'b2' }, { id: 'i4', k: 'chest', x: b2[0] + 3.7, z: b2[1] - 2.8, in: 'b2' }]),
    river: P.river && { z: P.river.z, d: P.river.d, gaps: P.river.gaps.map(g => [g[0] * m, g[1]]) },
    puzzles: w.mission ? [{ k: 'shoot', x: sh[0], z: sh[1], podium: [sh[0] + 3.1 * m, sh[1]] }] : [{ k: 'shoot', x: sh[0], z: sh[1], podium: [sh[0] + 3.1 * m, sh[1]] }, w.pz === 'scale' ? { k: 'scale', x: pz[0], z: pz[1] - .9, podium: [pz[0] + 3.3, pz[1] - .9], sacks: [[-2.4, 1.7], [-.8, 1.7], [.8, 1.7], [2.4, 1.7]].map(s => [pz[0] + s[0], pz[1] + s[1]]) } : { k: 'tiles', x: pz[0], z: pz[1], podium: [pz[0], pz[1] - 4.5] }]
  });
  return o;
}
const bird = (nm, c, c2, call) => ({ nm, c, c2, call });
const JUNGLE = world({ id: 'jungle', plan: 1, pz: 'scale', style: 'temple', small: 'hut', friend: { spec: 'monkey', icon: '🐒', nm: 'Momo the monkey' }, critter: bird('parrot', '#ef4444', '#3b82f6', 'Squawk! Just a parrot!'),
  sky: '#a7ecd6', mist: '#c3d9cc', ground: '#4fa64a', trees: ['palm', 'leafy'], hills: ['#3f8f4a', '#4fa257', '#5bb063'], tuft: ['#2f8f3e', '#57b757'], flowers: ['#f43f5e', '#fb923c', '#e879f9'], fence: '#8a5a34', build: { wall: '#c8a56a', tex: 'plank', roof: '#c9a24a', trim: '#7a4a21', doorC: '#5f7f56' }, mainWall: ['#b5b8a3', 'stone'],
  sites: ['waterfall', 'coconut', 'statue', 'bridge'], deco: ['palm', 'fern', 'leafy', 'rock'],
  things: [['🍌', 'banana', '🌽', 'corn'], ['🥭', 'mango', '🍐', 'pear'], ['🥥', 'coconut', '🌰', 'chestnut'], ['🐍', 'snake', '🐛', 'caterpillar'], ['🦜', 'parrot', '🦆', 'duck'], ['🐯', 'tiger', '🦁', 'lion'], ['🍍', 'pineapple', '🥕', 'carrot'], ['🐸', 'frog', '🐢', 'turtle']] });
const DESERT = world({ id: 'desert', rock: '#d9aa5c', plan: 2, pz: 'tiles', style: 'palace', friend: { spec: 'camel', icon: '🐪', nm: 'Sandy the camel' }, critter: bird('bird', '#d6a868', '#8a5a34', 'Tweet! Just a little bird!'), hide: { bush: 'pot', barrel: 'pot' },
  sky: '#8fd3ff', mist: '#ecd9b8', ground: '#eccb87', groundT: 'dirt', path: '#d9a863', trees: ['cactus', 'palm', 'rock'], hills: ['#e3b96e', '#eac47e', '#d9aa5c'], tuft: ['#b9a04f', '#cdb562'], flowers: ['#f43f5e', '#fde047'], fence: '#c08a4d', build: { wall: '#eccf9b', tex: 'plaster', roof: '#e0b36a', trim: '#b9773a', doorC: '#1d7f8c', dome: '#2bb3c0' },
  sites: ['pyramid', 'oasis', 'tent', 'cacti'], deco: ['cactus', 'rock', 'cactus', 'jar'],
  things: [['🐪', 'camel', '🐴', 'horse'], ['🌵', 'cactus', '🌲', 'pine tree'], ['🌞', 'sun', '🌝', 'moon'], ['🦎', 'lizard', '🐊', 'crocodile'], ['🏺', 'clay pot', '🪣', 'bucket'], ['🦂', 'scorpion', '🦀', 'crab'], ['⛺', 'tent', '🏠', 'house'], ['🕶️', 'sunglasses', '🧢', 'cap']] });
const GARDEN = world({ id: 'garden', plan: 0, flip: 1, pz: 'scale', style: 'glass', small: 'cottage', friend: { spec: '🐰', icon: '🐰', nm: 'Hoppy the bunny' }, critter: bird('bluebird', '#60a5fa', '#fde047', 'Tweet tweet! Just a bluebird!'),
  sky: '#a5dcff', mist: '#ecdcea', ground: '#86cf63', trees: ['cherry', 'round'], hills: ['#8fd173', '#a3da83', '#f5b5d0'], tuft: ['#5da843', '#8bd06a'], flowers: ['#f472b6', '#fde047', '#c084fc'], more: 3, build: { wall: '#fdf2f8', tex: 'plaster', roof: '#ec7fb0', trim: '#ffffff', doorC: '#7ac28f' },
  sites: ['sunflowers', 'fountain', 'hives', 'cherry'], deco: ['flowerpot', 'topiary', 'flowerpot', 'cherry'],
  things: [['🌹', 'rose', '🌷', 'tulip'], ['🌻', 'sunflower', '🌼', 'daisy'], ['🦋', 'butterfly', '🐦', 'bird'], ['🐝', 'bee', '🐞', 'ladybird'], ['🍯', 'honey', '🍦', 'ice cream'], ['🐌', 'snail', '🐢', 'turtle'], ['🍓', 'strawberry', '🍒', 'cherries'], ['🌱', 'little plant', '🍀', 'clover']] });
const MOUNTAIN = world({ id: 'mountain', rock: '#c7d3df', plan: 1, flip: 1, pz: 'tiles', style: 'lodge', friend: { spec: 'goat', icon: '🐐', nm: 'Billy the goat' }, critter: bird('snow bird', '#ffffff', '#93c5fd', 'Tweet! Just a snow bird!'), hide: { bush: 'snowbush' },
  sky: '#9fd0ff', mist: '#dfe8f2', ground: '#e9f1f7', groundT: 'plaster', path: '#b9a58d', trees: ['snowpine', 'snowpine', 'rock'], hills: ['#ffffff', '#dbe7f2', '#c7d6e4'], tuft: ['#8fb0a0', '#c5d9d0'], flowers: ['#93c5fd', '#ffffff'], fence: '#8a5a34', build: { wall: '#9a6231', tex: 'plank', roof: '#7a4a2b', trim: '#fef3c7', doorC: '#8f3b1d' },
  sites: ['peak', 'campfire', 'logs', 'frozen'], deco: ['snowpine', 'rock', 'snowpine', 'snowman'],
  things: [['🧣', 'scarf', '👒', 'sun hat'], ['🧤', 'gloves', '🧦', 'socks'], ['🐐', 'goat', '🐑', 'sheep'], ['🔥', 'fire', '⭐', 'star'], ['🎿', 'skis', '🏏', 'cricket bat'], ['🦅', 'eagle', '🦉', 'owl'], ['⛄', 'snowman', '🧸', 'teddy bear'], ['🌲', 'pine tree', '🌳', 'round tree']] });
const MUSHROOM = world({ id: 'mushroom', plan: 2, flip: 1, pz: 'scale', style: 'mushroom', friend: { spec: 'hedgehog', icon: '🦔', nm: 'Spike the hedgehog' }, critter: bird('robin', '#a16207', '#f97316', 'Tweet! Just a robin!'),
  sky: '#c4b5fd', mist: '#d3cbe6', sun: '#ffe9d6', ground: '#5fae6b', trees: ['mushroom', 'pine', 'mushroom'], hills: ['#4d8f63', '#5a9f86', '#7c6bb0'], tuft: ['#3f9461', '#6fc587'], flowers: ['#f9a8d4', '#a5f3fc'], fence: '#a26a35', build: { wall: '#fdf3dd', tex: 'plaster', roof: '#e0403a', trim: '#c98f55', doorC: '#8a5a34' },
  sites: ['shrooms', 'snail', 'bridge', 'logs'], deco: ['mushroom', 'fern', 'mushroom', 'rock'],
  things: [['🍄', 'mushroom', '🌂', 'umbrella'], ['🐌', 'snail', '🐢', 'turtle'], ['🍁', 'red leaf', '🌹', 'rose'], ['🌰', 'chestnut', '🥔', 'potato'], ['🐿️', 'squirrel', '🐭', 'mouse'], ['🦉', 'owl', '🐧', 'penguin'], ['🦔', 'hedgehog', '🐹', 'hamster'], ['🧺', 'basket', '🎒', 'school bag']] });
const SAVANNA = world({ id: 'savanna', rock: '#b98f5a', plan: 0, pz: 'tiles', hide: { bush: 'pot' }, style: 'hut', friend: { spec: 'elephant', icon: '🐘', nm: 'Ellie the elephant' }, critter: bird('ostrich chick', '#57534e', '#f5d0a9', 'Peep! Just a baby ostrich!'),
  sky: '#ffd9a0', mist: '#ead7b4', sun: '#ffdf9e', ground: '#d2b354', path: '#c98d55', trees: ['acacia', 'acacia', 'rock'], hills: ['#c9a54a', '#b98f3f', '#d6b45e'], tuft: ['#b99a35', '#e0c463'], flowers: ['#f97316', '#fde047'], fence: '#8a5a34', build: { wall: '#c98d55', tex: 'plaster', roof: '#d6ae55', trim: '#7a4a21', doorC: '#8f5a2b' },
  sites: ['baobab', 'waterhole', 'well', 'mound'], deco: ['acacia', 'rock', 'drygrass', 'jar'], pairs: [[0, 3, '⬆️', 'It is near something very tall.'], [1, 2, '💧', 'It is near water.']],
  things: [['🦁', 'lion', '🐯', 'tiger'], ['🦒', 'giraffe', '🐪', 'camel'], ['🦓', 'zebra', '🐴', 'horse'], ['🐘', 'elephant', '🐭', 'mouse'], ['🦏', 'rhino', '🐮', 'cow'], ['🥁', 'drum', '🎺', 'trumpet'], ['🐆', 'leopard', '🐱', 'cat'], ['🌾', 'dry grass', '🌱', 'little plant']] });
const BAMBOO = world({ id: 'bamboo', plan: 1, pz: 'scale', style: 'pagoda', friend: { spec: '🐼', icon: '🐼', nm: 'Bao the panda' }, critter: bird('crane', '#ffffff', '#ef4444', 'Kroo! Just a baby crane!'),
  sky: '#bfe8e0', mist: '#d3e2d6', ground: '#77b65c', path: '#cfc6b4', trees: ['bamboo', 'bamboo', 'cherry'], hills: ['#6fae78', '#86bf8d', '#5b9a70'], tuft: ['#4d9a4a', '#86c46a'], flowers: ['#f9a8d4', '#ffffff'], fence: '#b91c1c', build: { wall: '#fbf1df', tex: 'plaster', roof: '#c0322b', trim: '#b91c1c', doorC: '#9f1d1d' },
  sites: ['pond', 'grove', 'lantern', 'fountain'], deco: ['bamboo', 'rock', 'cherry', 'bamboo'], pairs: [[0, 3, '💧', 'It is near water.'], [1, 2, '⬆️', 'It is near something very tall.']],
  things: [['🐼', 'panda', '🐨', 'koala'], ['🎋', 'bamboo', '🌵', 'cactus'], ['🏮', 'red lantern', '🔦', 'torch'], ['🪁', 'kite', '🎈', 'balloon'], ['🍚', 'rice', '🍦', 'ice cream'], ['🐟', 'fish', '🐬', 'dolphin'], ['🌸', 'pink flower', '🌻', 'sunflower'], ['🍵', 'green tea', '🥛', 'milk']] });
const CAVE = world({ id: 'cave', rock: '#6d5fa3', plan: 2, pz: 'tiles', style: 'crystal', friend: { spec: 'bat', icon: '🦇', nm: 'Bibi the bat' }, critter: bird('glow bird', '#67e8f9', '#f0abfc', 'Tweet! Just a glowing bird!'), hide: { bush: 'pot' },
  sky: '#6d5fb8', mist: '#574b8f', sun: '#e9ddff', ground: '#8577ad', groundT: 'dirt', path: '#b3a6d6', trees: ['crystal', 'rock', 'crystal'], hills: ['#4c3f80', '#5a4b94', '#43376f'], tuft: ['#5eead4', '#a78bfa'], flowers: ['#67e8f9', '#f0abfc'], fence: '#6b5744', build: { wall: '#9a8fc0', tex: 'stone', roof: '#6f62a3', trim: '#d8b4fe', doorC: '#4c3d8f' },
  sites: ['crystals', 'lake', 'waterfall', 'gold'], deco: ['crystal', 'minecart', 'rock', 'crystal'], pairs: [[0, 3, '✨', 'It is near something shiny.'], [1, 2, '💧', 'It is near water.']],
  things: [['💎', 'diamond', '🧊', 'ice cube'], ['🔦', 'torch', '🕯️', 'candle'], ['🦇', 'bat', '🐦', 'bird'], ['🪨', 'rock', '🥔', 'potato'], ['🕷️', 'spider', '🐜', 'ant'], ['⛏️', 'digging axe', '🔨', 'hammer'], ['🗝️', 'old key', '🥄', 'spoon'], ['🕸️', 'web', '🧶', 'wool']] });
const VOLCANO = world({ id: 'volcano', rock: '#6b5349', plan: 0, flip: 1, pz: 'scale', style: 'fort', friend: { spec: 'dragon', icon: '🐲', nm: 'Ember the little dragon' }, critter: bird('fire bird', '#f97316', '#fde047', 'Tweet! Just a fire bird!'), hide: { bush: 'pot' },
  sky: '#ffb48a', mist: '#d9b8a8', sun: '#ffd9b0', ground: '#8b7468', groundT: 'dirt', path: '#c2a68f', trees: ['deadtree', 'rock', 'rock'], hills: ['#6b5349', '#7c6054', '#594339'], tuft: ['#8a9a4a', '#b5b85a'], flowers: ['#f97316', '#fde047'], fence: '#57453c', build: { wall: '#a59a92', tex: 'stone', roof: '#7b6f69', trim: '#e7d8c5', doorC: '#8a3b1d' },
  sites: ['volcano', 'lava', 'statue', 'tower'], deco: ['rock', 'deadtree', 'rock', 'jar'], pairs: [[0, 1, '🔥', 'It is near something very hot.'], [2, 3, '🪨', 'It is near old grey stone.']],
  things: [['🌋', 'volcano', '⛺', 'tent'], ['🔥', 'fire', '🍁', 'red leaf'], ['🦖', 'dinosaur', '🐊', 'crocodile'], ['🪨', 'rock', '🥔', 'potato'], ['🌡️', 'thermometer', '🖍️', 'crayon'], ['🥾', 'boot', '🧦', 'socks'], ['🐲', 'dragon', '🐸', 'frog'], ['🚒', 'fire engine', '🚌', 'bus']] });
const LAYOUTS = { 10: FARM, 11: JUNGLE, 12: DESERT, 13: GARDEN, 14: MOUNTAIN, 15: MUSHROOM, 16: SAVANNA, 17: BAMBOO, 18: CAVE, 19: VOLCANO };
const layoutOf = l => LAYOUTS[l] || FARM;

/* ---- how easy each level is ---- */
function ease(l) {
  const e = l < 13 ? { peek: 12, decoys: 1, code: 2, pad: 4, tiles: 2, scale: 6, sacks: 3, keys: 3, places: 2 } : l < 16 ? { peek: 11, decoys: 1, code: 3, pad: 4, tiles: 3, scale: 8, sacks: 3, keys: 3, places: 3 } : { peek: 10, decoys: 2, code: 3, pad: 6, tiles: 3, scale: 10, sacks: 4, keys: 4, places: 3 };
  e.shoot = ['colour', 'picture', 'count', 'word', 'sum'][clamp(Math.floor((l - 10) / 2), 0, 4)]; return e;
}
/* one easy "yes" clue, or (levels 17-20) a clue that fits two places and a "not" that leaves one */
function clueSet(L, keys, key) {
  if (!L.pairs || keys.length < 4) return [{ icon: key.icon, yes: true, text: key.yes, fits: [key.id] }];
  const i = L.keys.indexOf(key), p = L.pairs.find(x => x[0] === i || x[1] === i), other = L.keys[p[0] === i ? p[1] : p[0]];
  return [{ icon: p[2], yes: true, text: p[3], fits: [key.id, other.id] }, { icon: other.icon, yes: false, text: `It is not at ${other.nm}.`, fits: L.keys.filter(k => k !== other).map(k => k.id) }];
}
/* two sacks weigh exactly as much as the stone, and no single one does */
function scalePlan(max, n) {
  const t = rnd(3, max), a = rnd(1, Math.ceil(t / 2) - 1), s = [a, t - a];
  while (s.length < n) { const v = rnd(1, max); if (!s.includes(v) && v !== t) s.push(v); }
  return { target: t, sacks: shuffle(s) };
}
const BCOL = [['#ef4444', 'red'], ['#2f7df6', 'blue'], ['#facc15', 'yellow'], ['#22c55e', 'green'], ['#a855f7', 'purple']], BPIC = [['⭐', 'star', 'stars'], ['🍎', 'apple', 'apples'], ['🐟', 'fish', 'fish'], ['🌸', 'flower', 'flowers'], ['🚗', 'car', 'cars'], ['🌙', 'moon', 'moons'], ['⚽', 'ball', 'balls']];
/* balloon range: v is what a balloon stands for, goals are the values to pop, one after the other */
function shootPlan(kind, words) {
  const paint = its => { const cs = shuffle(BCOL); return shuffle(its).map((x, i) => Object.assign({ c: cs[i % cs.length][0] }, x)); };
  if (kind === 'colour') { const [a, b, c] = sample(BCOL, 3), its = []; for (let i = 0; i < 4; i++) its.push({ c: a[0], v: 1 }, { c: (i % 2 ? b : c)[0], v: 0 }); return { kind, rounds: [{ items: shuffle(its), goals: [1, 1, 1, 1], dot: a[0], prompt: `Pop the ${a[1]} balloons!`, say: `Tap to shoot! Pop all the ${a[1]} balloons!` }] }; }
  if (kind === 'picture') { const [a, ...o] = sample(BPIC, 5), its = [0, 1, 2].map(() => ({ e: a[0], v: 1 })).concat(o.map(x => ({ e: x[0], v: 0 }))); return { kind, rounds: [{ items: paint(its), goals: [1, 1, 1], pic: a[0], prompt: `Pop every ${a[1]}!`, say: `Tap to shoot! Pop all the ${a[2]}!` }] }; }
  if (kind === 'count') { const n = [1, 2, 3, 4, 5]; return { kind, rounds: [{ items: paint(n.map(v => ({ s: String(v), v }))), goals: n, show: n, call: n.map(String), prompt: 'Pop 1, 2, 3, 4, 5!', say: 'Tap to shoot! Pop the numbers in order. Start with one!', done: 'One, two, three, four, five!' }] }; }
  if (kind === 'word') { const [e, w] = pick(words), W2 = [...w.toUpperCase()], more = sample([...'ABDEGHMNOPRST'].filter(c => !W2.includes(c)), 2); return { kind, word: w, rounds: [{ items: paint(W2.concat(more).map(s => ({ s, v: s }))), goals: W2, show: W2, call: W2.map(c => c.toLowerCase()), pic: e, prompt: `Spell ${w}!`, say: `Tap to shoot! Pop the letters to spell ${w}!`, done: `You spelled ${w}!` }] }; }
  const rounds = [], used = []; while (rounds.length < 3) { const c = rnd(2, 10), a = rnd(1, c - 1), b = c - a, id = a + '+' + b; if (used.includes(id) || rounds.some(x => x.goals[0] === c)) continue; used.push(id); const near = shuffle([c - 2, c - 1, c + 1, c + 2].filter(v => v > 0 && v <= 10)).slice(0, 3); rounds.push({ sum: [a, b], items: paint([c].concat(near).map(v => ({ s: String(v), v }))), goals: [c], show: ['?'], prompt: `${a} + ${b} = ?`, say: `${rounds.length ? '' : 'Tap to shoot! '}What is ${a} plus ${b}?`, done: `${a} plus ${b} is ${c}!` }); }
  return { kind, rounds };
}
const WORDS = [['🐱', 'cat'], ['🐶', 'dog'], ['☀️', 'sun'], ['🐷', 'pig'], ['🚌', 'bus'], ['🎩', 'hat'], ['🦊', 'fox'], ['🐝', 'bee']];
const NOTSAME = { mountain: ['snow'], jungle: ['bamboo'], bamboo: ['jungle'], garden: ['farm', 'mushroom'], farm: ['garden'], mushroom: ['garden', 'jungle', 'bamboo'], cave: ['volcano', 'castle'], volcano: ['cave', 'mountain'], desert: ['savanna', 'beach'], savanna: ['desert', 'jungle'] }; // too alike to be a fair wrong answer
function makePlan(l) {
  const L = layoutOf(l); if (L.mission) return MR.planMission(l, L);
  const H = ease(l), th = sample(L.things, 5), things = th.map(t => ({ e: t[0], nm: t[1] })), decoys = sample(th, H.decoys).map(t => ({ e: t[2], nm: t[3], like: t[1] }));
  const free = 5 - L.puzzles.length, inside = shuffle(L.spots.filter(s => s.in)), rest = shuffle(L.spots.filter(s => !s.in));
  // one hidden thing is always inside a building and one always outside
  const order = [inside[0], rest[0]].concat(shuffle(inside.slice(1).concat(rest.slice(1)))), hide = {};
  order.forEach((s, i) => { hide[s.id] = i < free ? { t: 'thing', i } : i < free + decoys.length ? { t: 'decoy', i: i - free } : { t: i % 2 ? 'coins' : 'bird' }; });
  const keys = L.pairs && H.keys > 3 ? L.keys : sample(L.keys, H.keys), key = pick(keys), seq = [rnd(0, 3)]; while (seq.length < H.tiles) { const v = rnd(0, 3); if (v !== seq[seq.length - 1]) seq.push(v); }
  const me = PLACES.find(p => p[0] === L.id), pad = sample(SYMS, H.pad), no = NOTSAME[L.id] || [];
  return { type: 'run', lvl: l, world: L.id, things, decoys, hide, code: sample(pad, H.code), pad: shuffle(pad), key: key.id, keys: keys.map(k => k.id), clues: clueSet(L, keys, key), seq, scale: scalePlan(H.scale, H.sacks), shoot: shootPlan(H.shoot, MR.words || WORDS), peek: H.peek,
    guess: shuffle([me].concat(sample(PLACES.filter(p => p !== me && !no.includes(p[0])), H.places - 1))), answer: L.id, prompt: 'Look and remember!', say: 'Look at the magic picture. Remember the five lost things!', sig: 'run' + l + Math.random() };
}

/* ---- things you cannot walk through: {x,z,w,d} boxes and {x,z,r} circles ---- */
const WALL = .3;
function wallsOf(b) { // solid wall pieces of a building, leaving the door open
  const o = [], L = b.x - b.w / 2, R = b.x + b.w / 2, N = b.z - b.d / 2, S = b.z + b.d / 2, dx = b.x + (b.doorX || 0), h = b.door / 2;
  o.push({ x: b.x, z: N, w: b.w + WALL, d: WALL }, { x: L, z: b.z, w: WALL, d: b.d }, { x: R, z: b.z, w: WALL, d: b.d });
  o.push({ x: (L + dx - h) / 2, z: S, w: dx - h - L, d: WALL }, { x: (dx + h + R) / 2, z: S, w: R - dx - h, d: WALL });
  if (b.part) { const px = b.x + b.part.x, g0 = b.z + b.part.gap[0], g1 = b.z + b.part.gap[1]; o.push({ x: px, z: (N + g0) / 2, w: .2, d: g0 - N }, { x: px, z: (g1 + S) / 2, w: .2, d: S - g1 }); }
  if (b.locked) o.push({ x: dx, z: S, w: b.door, d: WALL, lock: true });
  return o;
}
function solids(L) {
  const o = []; L.buildings.forEach(b => o.push(...wallsOf(b)));
  L.furniture.concat(L.props).forEach(p => { if (p.w) o.push({ x: p.x, z: p.z, w: p.w, d: p.d }); else if (p.r) o.push({ x: p.x, z: p.z, r: p.r }); });
  L.spots.forEach(s => o.push({ x: s.x, z: s.z, r: .55 }));
  if (L.river) { let x = -L.X - 1; L.river.gaps.slice().sort((a, b) => a[0] - b[0]).concat([[L.X + 1, 0]]).forEach(g => { const e = g[0] - g[1] / 2; o.push({ x: (x + e) / 2, z: L.river.z, w: e - x, d: L.river.d }); x = g[0] + g[1] / 2; }); }
  (L.walls || []).forEach(w => o.push({ x: w.x, z: w.z, w: w.w, d: w.d })); (L.gates || []).forEach((w, i) => o.push({ x: w.x, z: w.z, w: w.w, d: w.d, gate: i }));
  if (L.cow) o.push({ x: L.cow[0], z: L.cow[1], w: 2.6, d: .9 });
  L.puzzles.forEach(p => { o.push({ x: p.podium[0], z: p.podium[1], r: .6 }); if (p.k === 'shoot') o.push({ x: p.x, z: p.z, w: 2.7, d: .6 }, { x: p.x - 1.9, z: p.z, r: .15 }); if (p.k === 'scale') { o.push({ x: p.x, z: p.z, w: 2.6, d: .7 }); p.sacks.forEach(s => o.push({ x: s[0], z: s[1], r: .38, sack: 1 })); } });
  return o;
}
const RAD = .38, CELL = .5;
function hits(s, x, z, rad) {
  if (s.off) return false;
  if (s.r) return Math.hypot(x - s.x, z - s.z) < s.r + rad;
  const dx = Math.max(Math.abs(x - s.x) - s.w / 2, 0), dz = Math.max(Math.abs(z - s.z) - s.d / 2, 0); return Math.hypot(dx, dz) < rad;
}
/* walking grid + shortest path (used for tap-to-run and by the level checks) */
function makeGrid(L, sol) {
  const nx = Math.floor(L.X * 2 / CELL), nz = Math.floor(L.Z * 2 / CELL), free = new Uint8Array(nx * nz), px = i => -L.X + (i + .5) * CELL, pz = j => -L.Z + (j + .5) * CELL;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) free[j * nx + i] = sol.some(s => hits(s, px(i), pz(j), RAD + .04)) ? 0 : 1;
  const at = (x, z) => clamp(Math.floor((z + L.Z) / CELL), 0, nz - 1) * nx + clamp(Math.floor((x + L.X) / CELL), 0, nx - 1);
  const pos = k => [px(k % nx), pz(Math.floor(k / nx))];
  const near = k => { if (free[k]) return k; const [x, z] = pos(k); let b = -1, bd = 1e9; for (let q = 0; q < free.length; q++) if (free[q]) { const [a, c] = pos(q), d = Math.hypot(a - x, c - z); if (d < bd) { bd = d; b = q; } } return b; };
  /* walk from a to the reachable cell closest to b; returns points and how far from b it ends */
  function path(ax, az, bx, bz) {
    const s = near(at(ax, az)), prev = new Int32Array(nx * nz).fill(-2), dist = new Float32Array(nx * nz).fill(1e9), heap = [[0, s]]; prev[s] = -1; dist[s] = 0;
    let best = s, bd = 1e9;
    const push = e => { let i = heap.push(e) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    while (heap.length) {
      const [f, k] = pop(), [x, z] = pos(k), h = Math.hypot(x - bx, z - bz); if (f > dist[k] + h + .001) continue;
      if (h < bd - .001) { bd = h; best = k; } if (h < CELL * .75) break;
      const i = k % nx, j = Math.floor(k / nx);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj; if (!di && !dj || a < 0 || b < 0 || a >= nx || b >= nz) continue; const q = b * nx + a; if (!free[q]) continue;
        if (di && dj && (!free[j * nx + a] || !free[b * nx + i])) continue;
        const d = dist[k] + CELL * (di && dj ? 1.414 : 1); if (d < dist[q] - 1e-4) { dist[q] = d; prev[q] = k; const [u, v] = pos(q); push([d + Math.hypot(u - bx, v - bz), q]); }
      }
    }
    const out = []; for (let k = best; k >= 0; k = prev[k]) out.unshift(pos(k));
    const pts = out.filter((p, n) => !n || n === out.length - 1 || Math.abs((p[0] - out[n - 1][0]) * (out[n + 1][1] - p[1]) - (p[1] - out[n - 1][1]) * (out[n + 1][0] - p[0])) > 1e-6);
    return { pts, gap: bd };
  }
  return { path, free, at };
}
const REACH = 1.75; // how close the buddy must be to use something

const MR = W.MysteryRunner = { GROUPS, PLACES, LAYOUTS, SYMS, ease, makePlan, layoutOf, solids, makeGrid, clueSet, REACH, ready: l => !!LAYOUTS[l], iconOf: l => LAYOUTS[l] ? LAYOUTS[l].icon || PLACES.find(p => p[0] === LAYOUTS[l].id)[2] : '', has3D() {
  if (!W.BI3D) return false; try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return true; } catch (e) { return false; } } };

/* =====================================================================
   PART 2 - THE 3D GAME
   ===================================================================== */
/* ---- painted textures: light grey pictures that get tinted by the colour of each part ---- */
function painter(T, bag) {
  const cache = {};
  const make = (name, size, draw, colour) => cache[name] || (cache[name] = (() => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (colour !== false) t.colorSpace = T.SRGBColorSpace; bag.push(t); return t; })());
  const g = v => `rgb(${v},${v},${v})`, speck = (c, s, n, lo, hi, z) => { for (let i = 0; i < n; i++) { c.fillStyle = g(rnd(lo, hi)); const w = 1 + Math.random() * z; c.fillRect(Math.random() * s, Math.random() * s, w, w); } };
  return {
    plank: () => make('plank', 256, (c, s) => { for (let i = 0; i < 4; i++) { c.fillStyle = g(rnd(222, 250)); c.fillRect(i * 64, 0, 64, s); c.strokeStyle = 'rgba(0,0,0,.09)'; for (let k = 0; k < 7; k++) { const x = i * 64 + rnd(6, 58); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + rnd(-6, 6), 80, x + rnd(-6, 6), 170, x, s); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(i * 64, 0, 3, s); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(i * 64 + 32, 14, 3, 0, 7); c.arc(i * 64 + 32, 242, 3, 0, 7); c.fill(); } }),
    plaster: () => make('plaster', 256, (c, s) => { c.fillStyle = g(246); c.fillRect(0, 0, s, s); speck(c, s, 1500, 232, 255, 3); }),
    stone: () => make('stone', 256, (c, s) => { c.fillStyle = g(150); c.fillRect(0, 0, s, s); for (let r = 0; r < 6; r++) for (let k = -1; k < 5; k++) { const w = 60, h = 42.7, x = k * w + (r % 2) * 30; c.fillStyle = g(rnd(195, 248)); c.beginPath(); c.roundRect(x + 2, r * h + 2, w - 4, h - 4, 9); c.fill(); } speck(c, s, 700, 170, 250, 2); }),
    tiles: () => make('tiles', 256, (c, s) => { c.fillStyle = g(120); c.fillRect(0, 0, s, s); for (let r = 7; r >= -1; r--) for (let k = -1; k < 9; k++) { const x = k * 32 + (r & 1) * 16, y = r * 32; const q = c.createLinearGradient(0, y, 0, y + 40), v = rnd(205, 250); q.addColorStop(0, g(v - 45)); q.addColorStop(1, g(v)); c.fillStyle = q; c.beginPath(); c.roundRect(x + 1, y, 30, 38, [0, 0, 15, 15]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); } }),
    grass: () => make('grass', 512, (c, s) => { c.fillStyle = g(232); c.fillRect(0, 0, s, s); for (let i = 0; i < 42; i++) { const x = Math.random() * s, y = Math.random() * s, r = 30 + Math.random() * 60, q = c.createRadialGradient(x, y, 0, x, y, r), v = pick([210, 250]); q.addColorStop(0, `rgba(${v},${v},${v},.4)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = q; c.fillRect(0, 0, s, s); } for (let i = 0; i < 5200; i++) { c.strokeStyle = g(rnd(196, 255)); const x = Math.random() * s, y = Math.random() * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-2, 2), y - rnd(3, 8)); c.stroke(); } }),
    dirt: () => make('dirt', 256, (c, s) => { c.fillStyle = g(228); c.fillRect(0, 0, s, s); speck(c, s, 2200, 200, 255, 4); }),
    hay: () => make('hay', 256, (c, s) => { c.fillStyle = g(205); c.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i++) { c.strokeStyle = g(rnd(165, 255)); c.lineWidth = 1.6; const x = Math.random() * s, y = Math.random() * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-14, 14), y + rnd(-5, 5)); c.stroke(); } })
  };
}
/* ---- a kit collects many coloured parts and bakes them into one mesh per texture ---- */
function kitMaker(T, tex, bag) {
  const flat = {};
  const matOf = (name, own) => { const mk = () => { const m = name === 'glow' ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: .84, metalness: 0, map: name === 'plain' ? null : tex[name](), side: name === 'tiles' ? T.DoubleSide : T.FrontSide }); bag.push(m); return m; }; return own ? mk() : flat[name] || (flat[name] = mk()); };
  const V = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(1, 1, 1);
  return function kit(own) {
    const parts = {};
    const add = (geo, col, x, y, z, o) => {
      o = o || {}; let g = geo.index ? geo.toNonIndexed() : geo; if (g !== geo) geo.dispose();
      const F = api.off || [0, 0, 0], B = api.big || 1; if (o.pre) { g.rotateY(o.pre); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 16, uv.getY(i) * 2.4); } if (o.s) g.scale(...o.s); if (B !== 1) g.scale(B, B, B); E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); g.applyMatrix4(M.compose(P.set(x * B + F[0], y * B + F[1], z * B + F[2]), Q.setFromEuler(E), S));
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      const n = g.attributes.position.count, c = new T.Color(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
      g.setAttribute('color', new T.BufferAttribute(a, 3)); const t = o.t || 'plain'; (parts[t] = parts[t] || []).push(g); return api;
    };
    const api = {
      T, add,
      /* a box whose texture keeps its real size: u = metres per picture */
      box(w, h, d, col, x, y, z, o) { o = o || {}; const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, u = o.u || 2, sz = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const s = sz[i >> 2]; uv.setXY(i, uv.getX(i) * s[0] / u, uv.getY(i) * s[1] / u); } return add(g, col, x, y, z, o); },
      rbox(w, h, d, col, x, y, z, o) { return add(new T.RoundedBoxGeometry(w, h, d, 3, (o && o.r) || Math.min(w, h, d) * .22), col, x, y, z, o); },
      ball(r, col, x, y, z, o) { const n = r < .07 ? 7 : r < .16 ? 10 : r < .3 ? 14 : 20; return add(new T.SphereGeometry(r, n, Math.ceil(n * .7)), col, x, y, z, o); },
      blob(r, col, x, y, z, o) { return add(new T.IcosahedronGeometry(r, r < .3 ? 1 : 2), col, x, y, z, o); },
      cyl(r0, r1, h, col, x, y, z, o) { return add(new T.CylinderGeometry(r0, r1, h, (o && o.n) || (Math.max(r0, r1) < .1 ? 8 : 18), 1, !!(o && o.open)), col, x, y, z, o); },
      cone(r, h, col, x, y, z, o) { return add(new T.ConeGeometry(r, h, (o && o.n) || 18), col, x, y, z, o); },
      ring(r, t, col, x, y, z, o) { return add(new T.TorusGeometry(r, t, 6, 20), col, x, y, z, o); },
      bake(parent, x, y, z) {
        const grp = new T.Group(); grp.position.set(x || 0, y || 0, z || 0);
        for (const t in parts) { const g = T.mergeGeometries(parts[t]); parts[t].forEach(p => p.dispose()); const m = new T.Mesh(g, matOf(t, own)); m.castShadow = m.receiveShadow = true; grp.add(m); }
        if (parent) parent.add(grp); return grp;
      }
    };
    return api;
  };
}
/* ---- the buddy and the animal friends ---- */
const LOOKS = {
  '🦁': { c: '#f5b041', b: '#fde8bd', ear: 'round', mane: '#b45309', tail: 'tuft' }, '🐼': { c: '#ffffff', b: '#ffffff', ear: 'round', earC: '#27272a', limb: '#27272a', patch: '#27272a' },
  '🐰': { c: '#f3f4f6', b: '#ffffff', ear: 'long', inn: '#f9a8d4', tail: 'puff' }, '🦊': { c: '#f97316', b: '#fff7ed', ear: 'point', tail: 'bushy', limb: '#7c2d12' },
  '🐯': { c: '#fb923c', b: '#fff7ed', ear: 'round', stripes: '#3f1d0b', tail: 'long' }, '🐨': { c: '#a3b1c2', b: '#e5e9ef', ear: 'big', inn: '#f5d0e0', nose: '#334155' },
  '🐸': { c: '#6abf4b', b: '#d9f99d', ear: 'eyes' }, '🦄': { c: '#fdf4ff', b: '#ffffff', ear: 'point', horn: '#fbbf24', mane2: '#e879f9', tail: 'bushy', tailC: '#a78bfa' },
  monkey: { c: '#8a5a34', b: '#f3cf9e', ear: 'big', inn: '#f3cf9e', tail: 'long' }, camel: { c: '#d9a55f', b: '#f0cf98', ear: 'round', hump: 1, tail: 'tuft', limb: '#c58f4c' },
  goat: { c: '#f1ece2', b: '#ffffff', ear: 'flop', face: '#f1ece2', horns: '#8b7355', tail: 'puff', beard: 1 }, hedgehog: { c: '#c79a6b', b: '#f6e0c2', ear: 'round', spikes: '#5b4030' },
  elephant: { c: '#9fb0c3', b: '#b8c6d5', ear: 'big', inn: '#f3c6d3', trunk: 1, tail: 'long', huge: 1.5 }, bat: { c: '#6d5a9c', b: '#a594cf', ear: 'point', wings: '#4b3b78' }, dragon: { c: '#3fae6a', b: '#fde68a', ear: 'none', horns: '#fbbf24', wings: '#f97316', tail: 'long', spikes2: '#f97316' },
  lamb: { c: '#fffdf7', b: '#fffdf7', ear: 'flop', face: '#5b4636', limb: '#5b4636', wool: 1 }
};
function makeBuddy(T, kit, look, shirt) {
  const L = LOOKS[look] || LOOKS['🦁'], g = new T.Group(), limb = L.limb || L.c, body = new T.Group(); g.add(body);
  let k = kit(); // body
  k.add(new T.CapsuleGeometry(.27, .22, 6, 16), shirt || L.c, 0, .62, 0); k.ball(.2, L.b, 0, .6, .13, { s: [1, 1.1, .7] });
  if (shirt) { k.rbox(.36, .4, .2, '#7c3aed', 0, .68, -.28); k.rbox(.24, .17, .1, '#a78bfa', 0, .6, -.4); k.box(.06, .36, .04, '#6d28d9', -.15, .72, .24); k.box(.06, .36, .04, '#6d28d9', .15, .72, .24); }
  if (L.wool) for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .38 + i * .02; k.ball(.12, L.c, Math.cos(a) * .27, y, Math.sin(a) * .27); }
  if (L.tail === 'puff') k.ball(.12, L.c, 0, .45, -.32); if (L.tail === 'bushy') { k.ball(.15, L.tailC || L.c, 0, .48, -.42, { s: [.9, .9, 1.7], rx: -.5 }); if (!L.tailC) k.ball(.1, '#fff', 0, .62, -.62); }
  if (L.tail === 'tuft' || L.tail === 'long') { k.cyl(.035, .035, .5, L.c, 0, .6, -.42, { rx: -.9 }); k.ball(.08, L.mane || L.stripes || L.c, 0, .76, -.62); }
  if (L.hump) k.ball(.24, L.c, 0, .86, -.2, { s: [1, 1.1, 1] }); if (L.spikes) for (let i = 0; i < 34; i++) { const a = Math.PI + (i * 2.4 % 3.1) - 1.55; k.cone(.05, .26, L.spikes, Math.sin(a) * .29, .38 + i * .0145, Math.cos(a) * .29, { n: 5, rx: -1.1 }); } if (L.spikes2) for (let i = 0; i < 4; i++) k.cone(.08, .2, L.spikes2, 0, .5 + i * .14, -.29, { n: 5, rx: -1 });
  if (L.wings) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.ball(.3, L.wings, s * (.36 + i * .17), .86 - i * .06, -.2, { s: [.55, 1.05 - i * .25, .1], rz: -s * .35 });
  if (L.bx) L.bx(k); k.bake(body);
  const head = new T.Group(); head.position.y = 1.12; body.add(head); k = kit();
  const f = L.face || L.c; k.ball(.38, f, 0, .1, 0, { s: [1.06, .96, .98] });
  if (L.mane) for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2; k.ball(.15, L.mane, Math.cos(a) * .4, .12 + Math.sin(a) * .39, -.06); } if (L.mane) k.ball(.37, L.mane, 0, .13, -.13);
  if (L.wool) for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .06 + i * .02; k.ball(.13, L.c, Math.cos(a) * r, .42 - i * .009, Math.sin(a) * r - .04); }
  k.ball(.17, L.b === '#fffdf7' ? '#7a6250' : L.b, 0, 0, .28, { s: [1.15, .8, .8] }); k.ball(.055, L.nose || (L.face ? '#2b2019' : '#3b2417'), 0, .06, .42, { s: [1.3, .9, .8] });
  if (L.ear !== 'eyes') for (const s of [-1, 1]) {
    if (L.patch) k.ball(.12, L.patch, s * .15, .15, .28, { s: [1, 1.2, .6] });
    k.ball(.085, '#ffffff', s * .15, .16, .32); k.ball(.055, '#1e1b2e', s * .15, .16, .375); k.ball(.018, '#ffffff', s * .15 + .02, .19, .42); k.ball(.05, '#fda4af', s * .27, .02, .28, { s: [1, .6, .5] });
  }
  for (const s of [-1, 1]) {
    const e = L.earC || L.c;
    if (L.ear === 'round') { k.ball(.13, e, s * .28, .4, -.02, { s: [1, 1, .6] }); k.ball(.075, L.inn || '#f9c9c0', s * .28, .4, .05, { s: [1, 1, .5] }); }
    if (L.ear === 'big') { k.ball(.2, e, s * .38, .3, -.02, { s: [1, 1, .5] }); k.ball(.13, L.inn, s * .38, .29, .06, { s: [1, 1, .4] }); }
    if (L.ear === 'long') { k.ball(.1, e, s * .15, .64, -.02, { s: [1, 2.7, .7], rz: -s * .16 }); k.ball(.055, L.inn, s * .15, .64, .05, { s: [1, 3.1, .5], rz: -s * .16 }); }
    if (L.ear === 'point') { k.cone(.13, .3, e, s * .23, .47, 0, { rz: -s * .25 }); k.cone(.075, .2, '#fbcfe8', s * .23, .46, .06, { rz: -s * .25 }); }
    if (L.ear === 'flop') k.ball(.1, L.face, s * .42, .12, 0, { s: [1.5, .7, .6], rz: -s * .4 });
    if (L.ear === 'eyes') { k.ball(.15, L.c, s * .2, .42, .06); k.ball(.105, '#ffffff', s * .2, .45, .14); k.ball(.06, '#1e1b2e', s * .2, .46, .215); k.ball(.05, '#fda4af', s * .27, .04, .3, { s: [1, .6, .5] }); }
  }
  if (L.stripes) { for (const s of [-1, 0, 1]) k.box(.05, .16, .05, L.stripes, s * .11, .43 - Math.abs(s) * .03, .1, { rz: -s * .3, rx: -.5 }); for (const s of [-1, 1]) for (const y of [.04, .14]) k.box(.15, .035, .05, L.stripes, s * .37, y, .08, { ry: s * .9 }); }
  if (L.horn) { k.cone(.07, .36, L.horn, 0, .6, .12, { rx: .25 }); for (let i = 0; i < 6; i++) k.ball(.12, ['#e879f9', '#a78bfa', '#60a5fa'][i % 3], 0, .48 - i * .11, -.16 - Math.sin(i / 5 * 3) * .2); }
  if (L.horns) for (const s of [-1, 1]) k.cone(.06, .34, L.horns, s * .15, .53, -.02, { rz: -s * .3, rx: -.3 }); if (L.beard) k.cone(.07, .2, '#ffffff', 0, -.26, .28, { rx: Math.PI }); if (L.trunk) for (let i = 0; i < 6; i++) k.ball(.1 - i * .006, L.c, 0, -.02 - i * .09, .4 + Math.sin(i * .5) * .09); if (L.spikes) for (let i = 0; i < 30; i++) { const a = i * 2.4, q2 = .1 + (i / 30) * .3; k.cone(.05, .24, L.spikes, Math.cos(a) * q2, .42 - q2 * .55, Math.sin(a) * q2 * .7 - .14, { n: 5, rz: -Math.cos(a) * .9, rx: Math.sin(a) * .9 - .3 }); }
  if (L.x) L.x(k); k.bake(head);
  const limbs = []; // left arm, right arm, left leg, right leg
  for (const [x, y, arm] of [[-.29, .78, 1], [.29, .78, 1], [-.14, .36, 0], [.14, .36, 0]]) { const p = new T.Group(); p.position.set(x, y, 0); const q = kit(); q.add(new T.CapsuleGeometry(arm ? .075 : .095, arm ? .22 : .16, 4, 10), arm && shirt ? shirt : limb, 0, arm ? -.15 : -.12, 0); if (arm) q.ball(.09, limb, 0, -.32, 0); else q.rbox(.21, .13, .3, shirt ? '#dc2626' : limb, 0, -.29, .04); q.bake(p); body.add(p); limbs.push(p); }
  g.userData = { body, head, limbs }; return g;
}
function poseBuddy(b, t, sp) { // t: running clock, sp: 0..1 speed
  const u = b.userData, s = Math.sin(t * 13) * sp, c = Math.abs(Math.cos(t * 13)) * sp;
  u.limbs[0].rotation.x = -s * 1.15; u.limbs[1].rotation.x = s * 1.15; u.limbs[2].rotation.x = s * 1.1; u.limbs[3].rotation.x = -s * 1.1; u.limbs[0].rotation.z = -.18; u.limbs[1].rotation.z = .18;
  u.body.position.y = c * .12 + Math.sin(t * 2.4) * .012 * (1 - sp); u.body.rotation.x = sp * .16; u.body.rotation.z = s * .05; u.head.rotation.x = -sp * .1; u.head.rotation.z = Math.sin(t * 1.7) * .04 * (1 - sp);
}

/* ---- buildings: walls with real door and window holes, a roof that can lift away ---- */
function wallRun(k, o) { // o: along x ('x') or z ('z'), from a to b, at position p, height h, holes [{u,w,y,h,door}]
  const put = (u0, u1, y0, y1) => { if (u1 - u0 < .01 || y1 - y0 < .01) return; const c = (u0 + u1) / 2, l = u1 - u0; o.ax === 'x' ? k.box(l, y1 - y0, WALL, o.c, c, (y0 + y1) / 2, o.p, { t: o.t }) : k.box(WALL, y1 - y0, l, o.c, o.p, (y0 + y1) / 2, c, { t: o.t }); };
  let u = o.a; for (const q of (o.holes || []).slice().sort((a, b) => a.u - b.u)) {
    const l = q.u - q.w / 2, r = q.u + q.w / 2, y0 = q.y || 0, y1 = y0 + q.h; put(u, l, 0, o.h); put(l, r, 0, y0); put(l, r, y1, o.h); u = r;
    const at = (w, h, d, c, du, y, off) => o.ax === 'x' ? k.box(w, h, d, c, q.u + du, y, o.p + off * o.out) : k.box(d, h, w, c, o.p + off * o.out, y, q.u + du), f = o.frame || '#ffffff';
    at(.12, q.h + .12, WALL + .12, f, -q.w / 2, y0 + q.h / 2, 0); at(.12, q.h + .12, WALL + .12, f, q.w / 2, y0 + q.h / 2, 0); at(q.w + .24, .14, WALL + .14, f, 0, y1, 0);
    if (!q.door) { at(q.w, q.h, .05, '#a5dcf5', 0, y0 + q.h / 2, 0); at(.06, q.h, .1, f, 0, y0 + q.h / 2, 0); at(q.w, .06, .1, f, 0, y0 + q.h / 2, 0); at(q.w + .4, .1, WALL + .34, f, 0, y0, .04);
      if (o.shut) for (const s of [-1, 1]) { at(.42, q.h + .1, .07, o.shut, s * (q.w / 2 + .28), y0 + q.h / 2, WALL / 2 + .05); for (let i = 0; i < 4; i++) at(.32, .04, .04, '#ffffff', s * (q.w / 2 + .28), y0 + .16 + i * (q.h - .2) / 3.4, WALL / 2 + .1); }
      if (o.flowers) { at(q.w + .3, .2, .26, '#8a5a34', 0, y0 - .14, WALL / 2 + .17); for (let i = 0; i < 6; i++) { const c = pick(['#f43f5e', '#fbbf24', '#f472b6', '#fff']); const du = (i / 5 - .5) * q.w; o.ax === 'x' ? k.ball(.1, c, q.u + du, y0 + .06, o.p + (WALL / 2 + .17) * o.out) : k.ball(.1, c, o.p + (WALL / 2 + .17) * o.out, y0 + .06, q.u + du); } } }
  } put(u, o.b, 0, o.h);
}
function makeBuilding(T, kit, b) {
  const g = new T.Group(); g.position.set(b.x, 0, b.z); const w = b.w, d = b.d, h = b.h, dx = b.doorX || 0, barn = b.kind === 'barn', st = b.kind === 'stable', house = b.kind === 'house', styled = !!b.style, big = barn || (styled && b.locked), sg = dx < 0 ? -1 : 1;
  const wc = barn ? '#b3261e' : (b.locked && b.mainWall ? b.mainWall[0] : b.wall), t = b.locked && b.mainWall ? b.mainWall[1] : b.tex || (house ? 'plaster' : 'plank'), frame = b.trim || '#ffffff', shut = house ? '#2f855a' : null;
  const floor = kit(); floor.box(w, .12, d, house || b.part ? '#c98f55' : '#b99a6b', 0, .02, 0, { t: house || b.part ? 'plank' : 'dirt', u: 3 }); floor.box(w + .5, .16, d + .5, '#a8a29e', 0, -.05, 0, { t: 'stone' });
  floor.box(b.door + .5, .1, 1.1, '#a8a29e', dx, .03, d / 2 + .6, { t: 'stone' }); floor.bake(g);
  const back = kit(true), front = kit(true), roof = kit(true), win = (u, y) => ({ u, w: 1.25, y: y || 1.05, h: 1.15 });
  wallRun(back, { ax: 'x', a: -w / 2, b: w / 2, p: -d / 2, h, c: wc, t, frame, out: -1, holes: big ? [] : [win(-w / 4), win(w / 4)] });
  for (const s of [-1, 1]) wallRun(back, { ax: 'z', a: -d / 2, b: d / 2, p: s * w / 2, h, c: wc, t, frame, out: s, shut, holes: big ? [win(0, 1.7)] : [win(0)] });
  const fh = [{ u: dx, w: b.door, h: big ? 3.4 : 2.35, door: 1 }]; if (house || styled && b.part) fh.push(win(-2.9 * sg), win(-.6 * sg)); if (st || styled && !b.locked && !b.part) fh.push(win(-3.2), win(3.2)); if (big) fh.push(win(-4, 1.5), win(4, 1.5));
  wallRun(front, { ax: 'x', a: -w / 2, b: w / 2, p: d / 2, h, c: wc, t, frame, out: 1, shut, flowers: house, holes: fh });
  for (const x of [-1, 1]) { front.box(.32, h, .32, frame, x * w / 2, h / 2, d / 2 + .02); back.box(.32, h, .32, frame, x * w / 2, h / 2, -d / 2 - .02); }
  if (b.part) { const p = b.part; back.box(.18, h, p.gap[0] + d / 2, wc, p.x, h / 2, (p.gap[0] - d / 2) / 2, { t }); back.box(.18, h, d / 2 - p.gap[1], wc, p.x, h / 2, (d / 2 + p.gap[1]) / 2, { t }); back.box(.18, h - 2.35, p.gap[1] - p.gap[0], wc, p.x, (h + 2.35) / 2, (p.gap[0] + p.gap[1]) / 2, { t }); }
  // roof: ridge runs left to right on the house, front to back on the barn and stable
  const over = .55, gableZ = !house, span = (gableZ ? w : d) / 2, len = (gableZ ? d : w) + over * 2;
  const slab = (x0, y0, x1, y1, col, tx) => { const l = Math.hypot(x1 - x0, y1 - y0), T1 = tx || 'tiles', a = Math.atan2(y1 - y0, x1 - x0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (const s of [-1, 1]) gableZ ? roof.box(l, .2, len, col, s * cx, cy, 0, { t: T1, u: 2.2, rz: s * a }) : roof.box(len, .2, l, col, 0, cy, s * cx, { t: T1, u: 2.2, rx: -s * a }); };
  const tri = (pts, col, tx) => { const t2 = tx || t; const S = new T.Shape(); pts.forEach((p, i) => i ? S.lineTo(p[0], p[1]) : S.moveTo(p[0], p[1])); for (const s of [-1, 1]) { const e = new T.ExtrudeGeometry(S, { depth: .24, bevelEnabled: false }), uv = e.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2); gableZ ? roof.add(e, col, 0, 0, s * d / 2 - .12, { t: t2 }) : roof.add(e, col, s * w / 2 - .12, 0, 0, { t: t2, ry: Math.PI / 2 }); } };
  let top;
  if (styled) STYLES[b.style](roof, front, b, { w, d, h, span, slab, tri });
  else if (barn) { top = h + 3.3; const m = span * .62; slab(span + over * .8, h - .35, m, h + 2.1, '#6b7280'); slab(m + .05, h + 2.05, 0, top, '#7b8494'); tri([[-span, h], [-m, h + 2], [0, top - .1], [m, h + 2], [span, h]], wc);
    roof.box(1.7, 1.5, .1, '#ffffff', 0, h + 1.1, d / 2 + .16); roof.box(1.4, 1.2, .14, '#7f1d1d', 0, h + 1.1, d / 2 + .17, { t: 'plank' }); roof.box(1.8, .13, .16, '#fff', 0, h + 1.1, d / 2 + .19, { rz: .7 }); roof.box(1.8, .13, .16, '#fff', 0, h + 1.1, d / 2 + .19, { rz: -.7 });
    roof.cyl(.05, .05, 1.1, '#334155', 0, top + .5, d / 2 - .4); roof.box(.8, .06, .06, '#334155', 0, top + .75, d / 2 - .4); roof.cone(.13, .3, '#fbbf24', .5, top + .75, d / 2 - .4, { rz: -Math.PI / 2 }); }
  else { top = h + span * .72; slab(span + over, h - over * .72, 0, top, b.roof); tri([[-span, h], [0, top - .05], [span, h]], wc); gableZ ? roof.box(.36, .24, len, b.roof, 0, top + .08, 0) : roof.box(len, .24, .36, b.roof, 0, top + .08, 0); }
  if (house) { roof.box(.9, 2.2, .9, '#c2674a', -w / 4, top - .1, -.9, { t: 'stone', u: 1.4 }); roof.box(1.1, .2, 1.1, '#e7e5e4', -w / 4, top + 1, -.9);
    front.box(2.9, .14, 1.5, b.roof, dx, 2.62, d / 2 + .75, { t: 'tiles', rx: .22 }); for (const s of [-1, 1]) front.cyl(.08, .08, 2.45, '#fff', dx + s * 1.25, 1.22, d / 2 + 1.35);
    front.box(1.7, 2.2, .09, '#7a4a21', dx - b.door / 2 - .1, 1.12, d / 2 - .85, { t: 'plank', ry: Math.PI / 2 }); front.ball(.07, '#fbbf24', dx - b.door / 2, 1.1, d / 2 - 1.5); }
  if (st) { front.box(3, .1, .5, '#fff', 0, 2.75, d / 2 + .2); for (const x of [-4, 4]) { front.cyl(.3, .22, .5, '#8a5a34', x, .25, d / 2 + .5); for (let i = 0; i < 5; i++) front.ball(.13, pick(['#f43f5e', '#fbbf24', '#e879f9']), x + Math.cos(i * 1.3) * .16, .58, d / 2 + .5 + Math.sin(i * 1.3) * .16); } }
  const G = { root: g, def: b, cut: 0, ghost: 1, back: back.bake(g), front: front.bake(g), roof: roof.bake(g), doors: [] };
  if (b.locked) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(dx + s * b.door / 2, 0, d / 2 + .05); const k = kit(true), W2 = b.door / 2, c = -s * W2 / 2; k.box(W2 - .04, 3.35, .16, b.doorC || '#8f1d17', c, 1.7, 0, { t: 'plank' }); for (const y of [.12, 1.7, 3.28]) k.box(W2 - .04, .18, .22, b.trim || '#fff', c, y, 0); for (const x of [0, 1]) k.box(.18, 3.35, .22, b.trim || '#fff', -s * (x ? W2 - .11 : .1), 1.7, 0); k.box(.15, 2.25, .2, b.trim || '#fff', c, .92, 0, { rz: .87 }); k.box(.15, 2.25, .2, b.trim || '#fff', c, 2.5, 0, { rz: -.87 }); k.bake(p); g.add(p); G.doors.push(p); }
  G.mats = []; [G.back, G.front, G.roof].concat(G.doors).forEach(x => x.traverse(m => { if (m.material) G.mats.push(m.material); }));
  G.inside = (x, z) => Math.abs(x - b.x) < w / 2 - .1 && z > b.z - d / 2 && z < b.z + d / 2 + .3;
  G.behind = (x, z) => Math.abs(x - b.x) < w / 2 + (b.side || .8) && z <= b.z - d / 2 && z > b.z - d / 2 - 7;
  return G;
}

/* ---- furniture, landmarks and hiding places ---- */
const PROPS = {
  bed(k, p) { k.rbox(p.w, .3, p.d, '#8a5a34', 0, .28, 0); k.rbox(p.w - .15, .3, p.d - .2, '#fff', 0, .5, 0); k.rbox(p.w - .05, .18, p.d * .62, '#60a5fa', 0, .66, p.d * .17); k.rbox(p.w * .66, .2, .45, '#fef9c3', 0, .72, -p.d / 2 + .42); k.rbox(p.w, 1.15, .16, '#6f4522', 0, .6, -p.d / 2); },
  table(k, p) { k.rbox(p.w, .13, p.d, '#b97a3f', 0, .82, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(.06, .06, .8, '#8a5a34', a * (p.w / 2 - .15), .4, b * (p.d / 2 - .15)); k.cyl(.24, .16, .13, '#38bdf8', .3, .95, 0); k.ball(.1, '#ef4444', .25, 1.05, .05); k.ball(.1, '#84cc16', .4, 1.05, -.04); k.cyl(.1, .1, .22, '#fff', -.45, 1, .1); },
  stove(k, p) { k.rbox(p.w, 1, p.d, '#e2e8f0', 0, .5, 0); k.box(.7, .5, .06, '#334155', 0, .42, p.d / 2); k.cyl(.26, .26, .3, '#dc2626', 0, 1.15, 0); k.cyl(.29, .29, .05, '#991b1b', 0, 1.32, 0); k.cyl(.1, .1, 1.6, '#64748b', .3, 1.8, -.25); },
  shelf(k, p) { k.box(p.w, 1.9, .1, '#6f4522', 0, .95, -p.d / 2 + .05); for (let i = 0; i < 4; i++) k.box(p.w, .08, p.d, '#8a5a34', 0, .1 + i * .58, 0); for (const s of [-1, 1]) k.box(.08, 1.9, p.d, '#8a5a34', s * p.w / 2, .95, 0); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) k.box(.13, .3 + Math.random() * .14, .3, pick(['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#a855f7']), -p.w / 2 + .25 + i * .21, .34 + r * .58, 0); },
  rug(k) { k.cyl(1.25, 1.25, .04, '#f472b6', 0, .1, 0, { n: 32 }); k.cyl(.9, .9, .05, '#fef3c7', 0, .11, 0, { n: 32 }); k.cyl(.5, .5, .06, '#f472b6', 0, .12, 0, { n: 32 }); },
  trough(k, p) { k.rbox(p.w, .5, p.d, '#8a5a34', 0, .35, 0); k.box(p.w - .25, .1, p.d - .25, '#eab308', 0, .6, 0, { t: 'hay' }); },
  well(k) { k.cyl(1.05, 1.12, .95, '#b8b5ae', 0, .47, 0, { t: 'stone', n: 24 }); k.cyl(1.16, 1.16, .16, '#d6d3d1', 0, 1, 0, { n: 24 }); k.cyl(.85, .85, .05, '#38bdf8', 0, 1.07, 0); for (const s of [-1, 1]) k.box(.16, 2, .16, '#7a4a21', s * .95, 1.95, 0, { t: 'plank' }); k.cyl(.08, .08, 1.9, '#5b3716', 0, 2.35, 0, { rz: Math.PI / 2 }); k.box(2.5, .12, 1.15, '#d9482b', 0, 3.05, .45, { t: 'tiles', rx: .62 }); k.box(2.5, .12, 1.15, '#d9482b', 0, 3.05, -.45, { t: 'tiles', rx: -.62 }); k.cyl(.02, .02, .7, '#e7d8b8', .2, 2, 0); k.cyl(.2, .15, .3, '#94a3b8', .2, 1.55, 0); },
  scarecrow(k) { k.cyl(.07, .07, 2.3, '#7a4a21', 0, 1.15, 0); k.cyl(.06, .06, 2.1, '#7a4a21', 0, 1.6, 0, { rz: Math.PI / 2 }); k.rbox(.75, .95, .4, '#2563eb', 0, 1.45, .02); for (const s of [-1, 1]) { k.cyl(.13, .16, .7, '#2563eb', s * .62, 1.6, 0, { rz: Math.PI / 2 }); k.blob(.16, '#eab308', s * 1.05, 1.6, 0, { t: 'hay' }); } k.ball(.34, '#f3cf8e', 0, 2.25, 0); k.ball(.05, '#1e1b2e', -.12, 2.3, .31); k.ball(.05, '#1e1b2e', .12, 2.3, .31); k.cone(.06, .22, '#f97316', 0, 2.21, .4, { rx: Math.PI / 2 }); k.box(.24, .04, .05, '#7f1d1d', 0, 2.08, .3); k.cyl(.58, .58, .06, '#b45309', 0, 2.5, 0); k.cone(.36, .6, '#b45309', 0, 2.8, 0); k.cyl(.35, .35, .1, '#dc2626', 0, 2.58, 0); k.rbox(.2, .22, .04, '#fbbf24', -.15, 1.35, .24); },
  apple(k) { k.cyl(.2, .32, 1.7, '#7a4a21', 0, .85, 0, { t: 'plank' }); const c = ['#3f9142', '#4fa34a', '#5cb354']; k.blob(1.2, c[0], 0, 2.5, 0); k.blob(.9, c[1], .8, 2.2, .3); k.blob(.9, c[2], -.75, 2.3, .35); k.blob(.85, c[2], .1, 3.2, .1); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 1.05 + (i % 3) * .22; k.ball(.15, '#ef2b2b', Math.cos(a) * r, 1.75 + (i % 6) * .28, Math.abs(Math.sin(a)) * r * .9 + .25); } },
  tractor(k) { k.rbox(1.5, .7, .85, '#16a34a', .55, 1, 0); k.box(.06, .5, .6, '#1e293b', 1.31, 1, 0); for (const z of [-.25, .25]) k.ball(.1, '#fef08a', 1.33, 1.2, z); k.rbox(1.2, .5, 1.1, '#15803d', -.65, .9, 0); k.rbox(.5, .5, .6, '#1e293b', -.75, 1.35, 0); for (const x of [-1.1, -.1]) for (const z of [-.5, .5]) k.cyl(.04, .04, 1.3, '#1e293b', x, 1.8, z); k.rbox(1.4, .12, 1.3, '#facc15', -.6, 2.5, 0); k.cyl(.06, .06, .7, '#475569', .9, 1.65, .2); k.ring(.22, .035, '#0f172a', -.2, 1.55, 0, { ry: Math.PI / 2, rx: .4 });
    for (const [x, r, z] of [[-.8, .72, .72], [-.8, .72, -.72], [1, .42, .6], [1, .42, -.6]]) { k.cyl(r, r, .34, '#1f2937', x, r, z, { rx: Math.PI / 2, n: 22 }); k.cyl(r * .55, r * .55, .37, '#facc15', x, r, z, { rx: Math.PI / 2 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.box(.14, .1, .36, '#111827', x + Math.cos(a) * r, r + Math.sin(a) * r, z, { rz: a + Math.PI / 2 }); } } },
  cart(k) { k.box(2.1, .12, 1.2, '#a26a35', 0, .75, 0, { t: 'plank' }); for (const z of [-1, 1]) k.box(2.1, .5, .08, '#b97a3f', 0, 1.05, z * .6, { t: 'plank' }); k.blob(.7, '#eab308', -.2, 1.15, 0, { t: 'hay', s: [1.3, .8, .9] }); for (const z of [-.72, .72]) { k.ring(.55, .07, '#5b3716', 0, .57, z); for (let i = 0; i < 4; i++) k.box(1.05, .06, .06, '#7a4a21', 0, .57, z, { rz: i * Math.PI / 4 }); } k.box(1.3, .09, .09, '#7a4a21', 1.5, .6, .3, { rz: -.3 }); k.box(1.3, .09, .09, '#7a4a21', 1.5, .6, -.3, { rz: -.3 }); },
  hay(k) { k.cyl(.8, .8, 1.3, '#eab94a', 0, .8, 0, { t: 'hay', rx: Math.PI / 2, n: 24 }); for (const z of [-.3, .3]) k.ring(.81, .025, '#b45309', 0, .8, z); }
};
const lidded = { crate: 1, barrel: 1, chest: 1 };
const HIDE = { // [still part, moving part]
  crate: [k => { k.box(.95, .8, .95, '#c08a4d', 0, .4, 0, { t: 'plank', u: 1.4 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(.13, .84, .13, '#8a5a34', x * .45, .42, z * .45); }, k => { k.box(1.05, .12, 1.05, '#a26a35', 0, .06, 0, { t: 'plank', u: 1.4 }); }, .82],
  barrel: [k => { k.cyl(.42, .42, .45, '#b0743a', 0, .7, 0, { t: 'plank' }); k.cyl(.42, .36, .5, '#b0743a', 0, .25, 0, { t: 'plank' }); k.ring(.42, .035, '#64748b', 0, .72, 0, { rx: Math.PI / 2 }); k.ring(.4, .035, '#64748b', 0, .25, 0, { rx: Math.PI / 2 }); }, k => { k.cyl(.43, .43, .09, '#8a5a34', 0, .04, 0); k.ball(.07, '#5b3716', 0, .12, 0); }, .93],
  chest: [k => { k.rbox(1.1, .5, .7, '#a35a1f', 0, .27, 0); for (const x of [-.4, .4]) k.box(.1, .54, .74, '#fbbf24', x, .27, 0); k.box(.2, .22, .06, '#fbbf24', 0, .42, .37); }, k => { k.cyl(.36, .36, 1.1, '#b96a2a', 0, 0, 0, { rz: Math.PI / 2 }); for (const x of [-.4, .4]) k.cyl(.375, .375, .1, '#fbbf24', x, 0, 0, { rz: Math.PI / 2 }); }, .54],
  bush: [k => { k.blob(.55, '#3f9142', 0, .45, 0); k.blob(.42, '#57b04f', .42, .36, .12); k.blob(.42, '#4aa045', -.42, .36, .12); k.blob(.36, '#66bd5c', 0, .75, .1); for (let i = 0; i < 9; i++) k.ball(.06, '#f9a8d4', Math.cos(i * 2.4) * .5, .4 + (i % 4) * .15, Math.abs(Math.sin(i * 2.4)) * .4 + .22); }],
  pot: [k => { k.ball(.45, '#c8733f', 0, .42, 0); k.cyl(.26, .3, .22, '#b9652f', 0, .82, 0); k.ring(.43, .035, '#f3cf8e', 0, .52, 0, { rx: Math.PI / 2 }); k.ring(.4, .03, '#f3cf8e', 0, .32, 0, { rx: Math.PI / 2 }); }, k => { k.cyl(.31, .31, .07, '#d98a55', 0, .04, 0); k.ball(.08, '#8a4a22', 0, .11, 0); }, .93],
  snowbush: [k => { k.blob(.55, '#4b8f6c', 0, .45, 0); k.blob(.42, '#5aa07b', .42, .36, .12); k.blob(.42, '#4b8f6c', -.42, .36, .12); k.blob(.46, '#ffffff', 0, .72, 0, { s: [1.1, .55, 1] }); k.blob(.3, '#ffffff', .42, .58, .1, { s: [1, .5, 1] }); k.blob(.3, '#ffffff', -.42, .58, .1, { s: [1, .5, 1] }); }],
  bale: [k => { k.rbox(1.15, .75, .8, '#eab94a', 0, .38, 0, { t: 'hay' }); for (const x of [-.3, .3]) k.box(.05, .78, .84, '#b45309', x, .38, 0); }],
  cupboard: [k => { k.rbox(1.15, 1.8, .6, '#9a6231', 0, .9, 0, { r: .05 }); k.box(1.25, .1, .7, '#7a4a21', 0, 1.82, 0); k.box(.95, 1.5, .02, '#4a2c12', 0, .92, .3); }, k => { for (const s of [-1, 1]) { k.box(.47, 1.5, .06, '#b97a3f', s * .245, 0, 0, { t: 'plank' }); k.ball(.045, '#fbbf24', s * .07, 0, .06); } }, .92]
};

/* ---- trees and small things used around the worlds ---- */
const TREES = {
  round(k) { k.cyl(.2, .3, 1.7, '#7a4a21', 0, .8, 0); k.blob(1.25, '#4c9a45', 0, 2.6, 0); k.blob(.9, '#5cae53', .75, 2.2, .3); k.blob(.85, '#6abd5f', -.6, 2.9, .3); },
  leafy(k) { k.cyl(.22, .4, 2.6, '#6b4423', 0, 1.3, 0); k.blob(1.3, '#2f7d3b', 0, 3.4, 0); k.blob(1, '#3f9a48', 1, 3, .2); k.blob(1, '#4aa850', -1, 3.1, .3); for (let i = 0; i < 4; i++) k.cyl(.03, .03, 1.1, '#58a84a', Math.cos(i * 1.7) * 1, 2.2, Math.sin(i * 1.7) * .8, { n: 5 }); },
  pine(k) { k.cyl(.2, .28, 1.1, '#6f4522', 0, .5, 0); k.cone(1.35, 1.9, '#2f7d4a', 0, 1.8, 0); k.cone(1.08, 1.7, '#388f55', 0, 2.8, 0); k.cone(.75, 1.4, '#43a163', 0, 3.75, 0); },
  snowpine(k) { k.cyl(.2, .28, 1.1, '#6f4522', 0, .5, 0); [[1.3, 1.5, 1.6], [1.02, 1.4, 2.5], [.7, 1.3, 3.35]].forEach(a => { k.cone(a[0], a[1], '#33795a', 0, a[2], 0); k.cone(a[0] * .74, a[1] * .62, '#ffffff', 0, a[2] + a[1] * .24, 0); }); },
  palm(k) { let x = 0, y = 0; for (let i = 0; i < 6; i++) { k.cyl(.15, .19, .6, i % 2 ? '#a5763f' : '#966a36', x, y + .28, 0, { rz: -i * .05 }); x += i * .035; y += .52; } for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.ball(.8, i % 2 ? '#3f9d46' : '#55b757', x + Math.cos(a) * .85, y + .02, Math.sin(a) * .85, { s: [1.25, .1, .3], rz: -.38, ry: -a }); } for (let i = 0; i < 3; i++) k.ball(.15, '#7a4a21', x + Math.cos(i * 2.1) * .2, y - .16, Math.sin(i * 2.1) * .2 + .08); },
  cactus(k) { k.add(new k.T.CapsuleGeometry(.3, 1.6, 6, 12), '#3f9a5a', 0, 1.05, 0); for (const s of [-1, 1]) { k.cyl(.14, .14, .5, '#3f9a5a', s * .42, .9 + s * .2, 0, { rz: Math.PI / 2 }); k.add(new k.T.CapsuleGeometry(.15, .5, 4, 10), '#4bab68', s * .66, 1.2 + s * .2, 0); } k.ball(.13, '#f472b6', 0, 2.18, 0); for (let i = 0; i < 10; i++) k.cone(.02, .12, '#fefce8', Math.cos(i * 2.4) * .3, .5 + i * .14, Math.abs(Math.sin(i * 2.4)) * .3, { n: 4, rx: 1.4 }); },
  cherry(k) { k.cyl(.16, .3, 1.8, '#6b4a3a', 0, .9, 0); for (const s of [-1, 1]) k.cyl(.08, .13, .9, '#6b4a3a', s * .35, 1.9, 0, { rz: -s * .7 }); k.blob(1.15, '#f9b4d0', 0, 2.8, 0); k.blob(.85, '#fbcfe1', .9, 2.5, .2); k.blob(.85, '#f59fc3', -.9, 2.6, .2); for (let i = 0; i < 8; i++) k.ball(.06, '#f9b4d0', Math.cos(i * 2.4) * 1.1, .05, Math.sin(i * 2.4) * 1.1, { s: [1, .3, 1] }); },
  acacia(k) { k.cyl(.14, .26, 2.4, '#7d5a38', 0, 1.2, 0); for (const s of [-1, 1]) k.cyl(.07, .1, 1.3, '#7d5a38', s * .5, 2.6, 0, { rz: -s * .8 }); k.blob(1.7, '#7f9a3b', 0, 3.2, 0, { s: [1, .27, .9] }); k.blob(1.1, '#94ad48', .9, 3.45, .2, { s: [1, .27, .9] }); k.blob(1, '#8aa442', -1, 3.4, .2, { s: [1, .27, .9] }); },
  bamboo(k) { for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.cos(a) * .4, z = Math.sin(a) * .4, h = 3.2 + (i % 3) * .5; k.cyl(.075, .085, h, i % 2 ? '#7fb24a' : '#93c257', x, h / 2, z, { n: 8 }); for (let j = 1; j < 5; j++) k.cyl(.095, .095, .05, '#5c8c32', x, j * h / 5, z, { n: 8 }); for (let j = 0; j < 3; j++) k.ball(.15, '#68a83f', x + Math.cos(a + j * 2) * .3, h - j * .4, z + Math.sin(a + j * 2) * .3, { s: [2.56, .26, .64], ry: a + j * 2, rz: -.4 }); } },
  mushroom(k) { k.cyl(.24, .34, 1.5, '#fdf3dd', 0, .75, 0); k.add(new k.T.SphereGeometry(1.05, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e0403a', 0, 1.35, 0, { s: [1, .85, 1] }); k.cyl(1.04, .3, .16, '#f7e3c0', 0, 1.3, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .45 + (i % 3) * .2 : 0; k.ball(.15, '#ffffff', Math.cos(a) * r, 1.35 + .85 * Math.sqrt(Math.max(.05, 1.09 - r * r)), Math.sin(a) * r, { s: [1, .55, 1] }); } },
  crystal(k) { const c = ['#a78bfa', '#67e8f9', '#f0abfc']; for (let i = 0; i < 5; i++) { const a = i * 1.26, h = 1 + (i % 3) * .55, r = i ? .42 : 0; k.cyl(.17, .24, h, c[i % 3], Math.cos(a) * r, h / 2, Math.sin(a) * r, { n: 6, t: 'glow', rz: -Math.cos(a) * r * .6, rx: Math.sin(a) * r * .6 }); k.cone(.17, .32, '#f5f3ff', Math.cos(a) * r * (1 + h * .55), h + .1, Math.sin(a) * r * (1 + h * .55), { n: 6, t: 'glow', rz: -Math.cos(a) * r * .6, rx: Math.sin(a) * r * .6 }); } },
  rock(k) { const c = k.rock || '#a8a29e'; k.blob(.72, c, 0, .32, 0, { s: [1.2, .85, 1], t: 'stone' }); k.blob(.42, c, .7, .2, .3, { t: 'stone' }); k.blob(.32, c, -.68, .16, .35, { t: 'stone' }); },
  deadtree(k) { k.cyl(.13, .28, 2.3, '#4a3a32', 0, 1.15, 0); [[.5, 2, -.8], [-.5, 2.3, .8], [.3, 2.7, -.4], [-.35, 1.5, 1.1]].forEach(b => k.cyl(.04, .09, 1.1, '#4a3a32', b[0], b[1], 0, { rz: b[2] })); },
  fern(k) { for (let i = 0; i < 9; i++) { const a = i * .7; k.ball(.55, i % 2 ? '#3b9a45' : '#58b955', Math.cos(a) * .42, .42, Math.sin(a) * .42, { s: [1.15, .1, .28], ry: -a, rz: .5 }); } },
  drygrass(k) { for (let i = 0; i < 12; i++) k.cone(.06, .9 + (i % 3) * .2, i % 2 ? '#d6b24a' : '#c39d38', Math.cos(i * 2.4) * .28, .45, Math.sin(i * 2.4) * .28, { n: 4, rz: -Math.cos(i * 2.4) * .3, rx: Math.sin(i * 2.4) * .3 }); },
  topiary(k) { k.rbox(.7, .5, .7, '#c2674a', 0, .25, 0); k.cyl(.07, .07, .6, '#7a4a21', 0, .7, 0); k.blob(.52, '#3f9142', 0, 1.2, 0); k.blob(.34, '#57b04f', 0, 1.9, 0); k.ball(.09, '#f472b6', .3, 1.4, .32); k.ball(.09, '#f472b6', -.25, 1.1, .42); },
  flowerpot(k) { k.cyl(.5, .36, .6, '#d9774a', 0, .3, 0); k.cyl(.55, .55, .12, '#e58a5c', 0, .6, 0); for (let i = 0; i < 7; i++) { const a = i * .9, c = ['#f472b6', '#fde047', '#c084fc', '#fb7185'][i % 4], x = Math.cos(a) * .3, z = Math.sin(a) * .3; k.cyl(.02, .02, .4, '#4d9a3a', x, .85, z); k.ball(.15, c, x, 1.06, z, { s: [1, .7, 1] }); k.ball(.06, '#f59e0b', x, 1.16, z); } },
  jar(k) { k.ball(.42, '#c8733f', 0, .42, 0); k.cyl(.2, .26, .25, '#b9652f', 0, .85, 0); k.cyl(.28, .28, .07, '#d98a55', 0, .98, 0); k.ring(.4, .03, '#2bb3c0', 0, .5, 0, { rx: Math.PI / 2 }); },
  snowman(k) { k.ball(.52, '#ffffff', 0, .45, 0); k.ball(.38, '#ffffff', 0, 1.15, 0); k.ball(.28, '#ffffff', 0, 1.68, 0); k.cone(.05, .28, '#f97316', 0, 1.68, .38, { rx: Math.PI / 2 }); for (const s of [-1, 1]) k.ball(.035, '#111', s * .1, 1.78, .25); k.ring(.28, .07, '#dc2626', 0, 1.45, 0, { rx: Math.PI / 2 }); k.cyl(.2, .2, .28, '#1e293b', 0, 2, 0); k.cyl(.32, .32, .04, '#1e293b', 0, 1.88, 0); },
  minecart(k) { k.rbox(1.2, .6, .8, '#8b5a2b', 0, .65, 0); k.box(1.3, .08, .9, '#64748b', 0, .95, 0); for (const x of [-.4, .4]) for (const z of [-.42, .42]) k.cyl(.2, .2, .08, '#334155', x, .22, z, { rx: Math.PI / 2 }); for (let i = 0; i < 6; i++) k.blob(.2, ['#67e8f9', '#f0abfc', '#fde047'][i % 3], -.4 + i * .16, 1.05, (i % 2 - .5) * .35, { t: 'glow' }); }
};
/* ---- the landmarks. c.water adds a pool, c.puff smoke or steam ---- */
const stones = (k, r, cols) => { for (let i = 0, n = Math.round(r * 6.5); i < n; i++) { const a = i / n * Math.PI * 2; k.blob(.36 + (i % 3) * .08, cols[i % cols.length], Math.cos(a) * r, .08, Math.sin(a) * r, { s: [1.2, .7, 1] }); } };
const at2 = (k, x, z, f) => { const o = k.off; k.off = [x, 0, z]; f(k); k.off = o; };
const SITES = {
  pond(k, c) { c.water(2.5, '#2fa8e0'); stones(k, 2.5, ['#b8b5ae', '#a8a29e', '#cfcac3']); for (let i = 0; i < 5; i++) { const a = 1 + i * 1.3; k.cyl(.32, .32, .04, '#4aa045', Math.cos(a) * 1.5, .12, Math.sin(a) * 1.5); if (i % 2) k.ball(.12, '#f9a8d4', Math.cos(a) * 1.5, .2, Math.sin(a) * 1.5); } for (let i = 0; i < 3; i++) k.ball(.15, '#f97316', Math.cos(i * 2) * .7, .1, Math.sin(i * 2) * .7, { s: [1.7, .3, .7], ry: i }); },
  oasis(k, c) { c.water(2, '#25b7c9'); stones(k, 2, ['#d9b377', '#c79f63']); at2(k, -2, -1.2, TREES.palm); at2(k, 1.7, -1.6, TREES.palm); for (let i = 0; i < 7; i++) k.cone(.06, .8, '#5fae4d', 2 - i * .1, .4, .8 + i * .1, { n: 4 }); },
  frozen(k, c) { c.water(2.4, '#c9ecff'); stones(k, 2.4, ['#ffffff', '#e2edf6']); for (let i = 0; i < 4; i++) k.box(1.2, .02, .04, '#ffffff', Math.cos(i * 1.9) * .9, .1, Math.sin(i * 1.9) * .9, { ry: i * 1.3 }); at2(k, -1.6, -1.6, TREES.snowman); },
  waterhole(k, c) { c.water(2.4, '#4aa3b5'); stones(k, 2.4, ['#a97f4a', '#b98d55']); at2(k, 1.9, -1.5, TREES.drygrass); at2(k, -1.8, -1.6, TREES.drygrass); },
  lake(k, c) { c.water(2.4, '#22d3ee', 1); stones(k, 2.4, ['#6d5fa3', '#7f71b5']); at2(k, -1.7, -1.7, TREES.crystal); },
  lava(k, c) { c.water(2.2, '#ff6a13', 1); stones(k, 2.2, ['#3f332e', '#57453c']); for (let i = 0; i < 5; i++) k.blob(.3, '#ffd34d', Math.cos(i * 1.3) * 1.1, .06, Math.sin(i * 1.3) * 1.1, { t: 'glow', s: [1.4, .2, 1] }); c.puff(0, .3, 0, ['#ffd34d', '#ff8a3d']); },
  waterfall(k, c) { const g = c.dark ? '#6d5fa3' : '#8d9488'; for (const s of [-1, 1]) { k.blob(1.05, g, s * 1.35, .9, -.8, { t: 'stone', s: [1, 1.7, 1] }); k.blob(.8, g, s * 1.1, 2.5, -1, { t: 'stone', s: [1, 1.3, 1] }); } k.box(2.4, 3.6, 1, g, 0, 1.7, -1.3, { t: 'stone' }); for (let i = 0; i < 6; i++) k.box(.24, 3.3, .12, i % 2 ? '#7fd8f7' : '#d8f5ff', -.6 + i * .24, 1.75, -.72, { t: 'glow' }); c.water(1.6, '#3bb9ea', 0, .5); for (let i = 0; i < 6; i++) k.blob(.2, '#ffffff', -.6 + i * .25, .14, -.45); if (!c.dark) for (let i = 0; i < 5; i++) k.blob(.4, '#4fa64a', -1.5 + i * .75, 3.7 - Math.abs(i - 2) * .25, -1); c.puff(0, .3, -.3, ['#ffffff', '#d8f5ff']); },
  bridge(k, c) { c.water(1.75, '#3bb0e2', 0, 0); stones(k, 1.75, ['#a8a29e', '#8d9488']); for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1; k.box(.44, .1, 1.1, i % 2 ? '#b97a3f' : '#a26a35', t * 2, .35 + (1 - t * t) * .55, 0, { rz: -t * .5 }); } for (const z of [-.55, .55]) { for (const x of [-2.1, -.7, .7, 2.1]) k.cyl(.07, .07, 1, '#7a4a21', x, .75 + (1 - x * x / 4.41) * .5, z); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6 * 2 - 1; k.cyl(.035, .035, .76, '#e7d8b8', t * 2.1, 1.12 + (1 - t * t) * .5, z, { rz: Math.PI / 2 - t * .5 }); } } },
  fountain(k, c) { k.cyl(1.6, 1.65, .5, '#e7e5e4', 0, .25, 0, { n: 28 }); k.cyl(1.4, 1.4, .06, '#4cc3ee', 0, .52, 0, { n: 28 }); k.cyl(.16, .24, 1.1, '#f5f5f4', 0, .9, 0); k.cyl(.8, .4, .24, '#e7e5e4', 0, 1.45, 0); k.cyl(.7, .7, .05, '#7fd8f7', 0, 1.58, 0); k.cyl(.1, .14, .7, '#f5f5f4', 0, 1.8, 0); k.ball(.18, '#bfeaff', 0, 2.25, 0); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.cyl(.03, .05, .85, '#d8f5ff', Math.cos(a) * .85, 1.08, Math.sin(a) * .85, { t: 'glow' }); } c.puff(0, 2.2, 0, ['#d8f5ff', '#ffffff']); },
  well(k) { PROPS.well(k); },
  coconut(k) { at2(k, -.9, -.3, TREES.palm); at2(k, .8, -.8, TREES.palm); at2(k, .5, .7, TREES.palm); for (let i = 0; i < 4; i++) k.ball(.18, '#7a4a21', -1 + i * .7, .16, 1.1); },
  statue(k) { const g = '#a3a398'; k.box(1.7, .4, 1.5, '#8d8d83', 0, .2, 0, { t: 'stone' }); k.rbox(1.25, 2.3, 1.05, g, 0, 1.5, 0); k.box(1.35, .26, .5, '#8d8d83', 0, 2.2, .42); for (const s of [-1, 1]) { k.box(.34, .2, .1, '#3f3f3a', s * .33, 1.95, .54); k.rbox(.22, .8, .4, '#8d8d83', s * .72, 1.7, 0); } k.box(.26, .62, .42, '#8d8d83', 0, 1.68, .56); k.box(.72, .15, .1, '#3f3f3a', 0, 1.08, .54); k.blob(.4, '#5fae4d', -.3, 2.66, 0, { s: [1.2, .4, 1] }); },
  pyramid(k) { for (let i = 0; i < 7; i++) { const w = 4.5 - i * .62; k.box(w, .5, w, i % 2 ? '#e2b765' : '#d9aa55', 0, .25 + i * .5, 0, { t: 'stone' }); } k.cone(.42, .5, '#fde047', 0, 3.7, 0, { n: 4, ry: Math.PI / 4 }); k.box(.8, 1.1, .3, '#5b3f1c', 0, .55, 2.2); k.box(1.2, .22, .4, '#f0cf8b', 0, 1.2, 2.22); },
  cacti(k) { at2(k, -.7, -.4, TREES.cactus); at2(k, .8, .1, TREES.cactus); for (let i = 0; i < 3; i++) k.blob(.35, '#4bab68', -.2 + i * .5, .25, .95 - i * .3, { s: [1, .8, 1] }); k.ball(.12, '#f472b6', -.2, .55, .95); },
  tent(k) { const c = ['#e0533d', '#fff3dc']; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.box(1.32, 1.3, .08, c[i % 2], Math.sin(a) * 1.55, .65, Math.cos(a) * 1.55, { ry: a }); } k.cone(2.05, 1.6, '#e0533d', 0, 2.1, 0, { n: 8, ry: Math.PI / 8 }); k.box(.75, 1.1, .1, '#4a2c12', 0, .55, 1.56); k.cyl(.03, .03, .7, '#7a4a21', 0, 3.1, 0); k.box(.45, .26, .03, '#fde047', .24, 3.3, 0); },
  sunflowers(k) { [[-.9, 2.9, -.3], [.1, 3.5, -.6], [1, 2.6, 0], [-.2, 2, .7]].forEach(f => { k.cyl(.07, .09, f[1], '#4d9a3a', f[0], f[1] / 2, f[2]); for (const s of [-1, 1]) k.ball(.35, '#5fae4d', f[0] + s * .3, f[1] * .45, f[2], { s: [1.1, .14, .5], rz: s * .5 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.ball(.22, '#facc15', f[0] + Math.cos(a) * .48, f[1] + Math.sin(a) * .48, f[2] + .1, { s: [1.3, .6, .35], rz: a }); } k.ball(.36, '#6b4423', f[0], f[1], f[2] + .14, { s: [1, 1, .5] }); for (const s of [-1, 1]) k.ball(.05, '#fff', f[0] + s * .12, f[1] + .07, f[2] + .32); }); },
  hives(k) { for (const [x, z] of [[-.8, 0], [.8, -.3]]) { k.box(.9, .1, .9, '#8a5a34', x, .5, z); for (const s of [-1, 1]) k.box(.09, .5, .7, '#8a5a34', x + s * .35, .25, z); for (let i = 0; i < 4; i++) k.cyl(.5 - i * .1, .54 - i * .09, .3, i % 2 ? '#f5b63a' : '#fbcf5d', x, .7 + i * .28, z); k.ball(.12, '#5b3716', x, .75, z + .5); } for (let i = 0; i < 7; i++) { const x = Math.cos(i * 2) * 1.2, y = 1 + (i % 4) * .4, z = Math.sin(i * 2) * .8 + .3; k.ball(.09, '#fde047', x, y, z, { s: [1.5, 1, 1] }); k.ball(.05, '#1e293b', x + .1, y, z); k.ball(.08, '#ffffff', x, y + .1, z, { s: [.6, .3, 1.2] }); } },
  cherry(k) { const o = k.big; k.big = 1.45; TREES.cherry(k); k.big = o; },
  campfire(k, c) { for (let i = 0; i < 9; i++) { const a = i * .7; k.blob(.2, '#8d8d83', Math.cos(a) * .75, .12, Math.sin(a) * .75); } for (let i = 0; i < 4; i++) k.cyl(.09, .09, 1.1, '#7a4a21', 0, .2, 0, { rx: Math.PI / 2 - .2, ry: i * .8 }); k.cone(.4, 1.1, '#f97316', 0, .75, 0, { t: 'glow', n: 8 }); k.cone(.26, .8, '#fde047', 0, .65, .1, { t: 'glow', n: 8 }); c.puff(0, 1.2, 0, ['#fb923c', '#fde047']); for (const s of [-1, 1]) k.cyl(.22, .22, 1.2, '#8a5a34', s * 1.25, .24, .1, { rx: Math.PI / 2 }); },
  peak(k) { k.cone(2.1, 3.6, '#8896a5', 0, 1.7, -.2, { n: 7 }); k.cone(1.05, 1.8, '#ffffff', 0, 2.65, -.2, { n: 7 }); k.cone(1.2, 2, '#7b8997', 1.2, .95, .4, { n: 6 }); k.cone(.55, .95, '#ffffff', 1.2, 1.5, .4, { n: 6 }); k.cone(1, 1.5, '#95a3b1', -1.2, .7, .6, { n: 6 }); k.cone(.44, .7, '#ffffff', -1.2, 1.12, .6, { n: 6 }); },
  logs(k) { [[-.8, .3], [0, .3], [.8, .3], [-.4, .92], [.4, .92], [0, 1.52]].forEach(p => { k.cyl(.36, .36, 2, '#8a5a34', p[0], p[1] + .05, 0, { rx: Math.PI / 2, t: 'plank' }); for (const z of [-1.01, 1.01]) { k.cyl(.3, .3, .03, '#e2b98a', p[0], p[1] + .05, z, { rx: Math.PI / 2 }); k.cyl(.14, .14, .04, '#c4935c', p[0], p[1] + .05, z, { rx: Math.PI / 2 }); } }); },
  shrooms(k) { [[0, -.5, 1.7, '#67e8f9'], [-1, .1, 1.1, '#f0abfc'], [.95, .2, 1.3, '#a7f3d0'], [-.2, .8, .7, '#fde68a'], [.5, .9, .5, '#f0abfc']].forEach(m => { k.cyl(.11 * m[2], .15 * m[2], m[2], '#fdf3dd', m[0], m[2] / 2, m[1]); k.add(new k.T.SphereGeometry(.5 * m[2], 18, 8, 0, 7, 0, Math.PI / 2), m[3], m[0], m[2] * .92, m[1], { t: 'glow', s: [1, .8, 1] }); }); },
  snail(k) { k.add(new k.T.CapsuleGeometry(.4, 1.8, 6, 12), '#f3cf9e', 0, .35, 0, { rz: Math.PI / 2 }); k.ball(1, '#c2674a', -.2, 1.2, -.05, { s: [1, 1, .6] }); k.ring(.68, .12, '#e9a07d', -.2, 1.2, .42); k.ring(.36, .11, '#e9a07d', -.2, 1.2, .52); k.ball(.42, '#f3cf9e', 1.15, .8, 0); for (const s of [-1, 1]) { k.cyl(.04, .04, .5, '#f3cf9e', 1.2, 1.35, s * .18); k.ball(.12, '#ffffff', 1.2, 1.65, s * .18); k.ball(.06, '#111', 1.26, 1.66, s * .18 + .07); } k.ball(.07, '#f9a8d4', 1.25, .78, .38); },
  baobab(k) { k.cyl(.75, 1.15, 3.2, '#a67c57', 0, 1.6, 0); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.cyl(.1, .24, 1.6, '#a67c57', Math.cos(a) * .85, 3.7, Math.sin(a) * .85, { rz: -Math.cos(a) * .8, rx: Math.sin(a) * .8 }); k.blob(.62, i % 2 ? '#7f9a3b' : '#94ad48', Math.cos(a) * 1.5, 4.3, Math.sin(a) * 1.5, { s: [1.2, .6, 1.2] }); } },
  mound(k) { k.cone(1.3, 3.2, '#b9683a', 0, 1.6, 0, { n: 9 }); k.cone(.8, 2.1, '#c97845', .7, 1, .3, { n: 8 }); k.cone(.7, 1.6, '#a95c32', -.7, .8, .4, { n: 8 }); for (let i = 0; i < 5; i++) k.ball(.13, '#4a2410', -.5 + i * .25, .6 + (i % 3) * .5, .95 - (i % 3) * .2); for (let i = 0; i < 6; i++) k.ball(.08, '#1c1917', -1 + i * .4, .08, 1.35, { s: [1.7, 1, 1] }); },
  grove(k) { at2(k, -.9, -.3, TREES.bamboo); at2(k, .6, -.7, TREES.bamboo); at2(k, .7, .6, TREES.bamboo); },
  lantern(k) { const g = '#b8b5ae'; k.cyl(.7, .85, .3, g, 0, .15, 0, { n: 6 }); k.cyl(.22, .32, 1.5, g, 0, 1, 0, { t: 'stone' }); k.cyl(.62, .34, .3, g, 0, 1.85, 0, { n: 6 }); k.cyl(.36, .36, .62, '#ffd97a', 0, 2.3, 0, { n: 6, t: 'glow' }); for (let i = 0; i < 6; i++) k.box(.09, .64, .09, '#8d8a83', Math.cos(i * 1.047) * .4, 2.3, Math.sin(i * 1.047) * .4); k.cone(.95, .6, g, 0, 2.9, 0, { n: 6 }); k.ball(.16, g, 0, 3.26, 0); },
  crystals(k) { const c = ['#a78bfa', '#67e8f9', '#f0abfc', '#86efac']; for (let i = 0; i < 8; i++) { const a = i * .9, r = i ? .55 + (i % 3) * .32 : 0, h = i ? 1.2 + (i % 4) * .5 : 3.3, w = i ? .25 : .42, x = Math.cos(a) * r, z = Math.sin(a) * r; k.cyl(w * .8, w, h, c[i % 4], x, h / 2, z, { n: 6, t: 'glow' }); k.cone(w * .8, w * 1.8, '#f5f3ff', x, h + w * .85, z, { n: 6, t: 'glow' }); } k.blob(1.3, '#5a4b94', 0, .05, 0, { s: [1.1, .3, 1.1] }); },
  gold(k) { k.cone(1.35, 1, '#f5b52e', 0, .5, 0); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 1.35 * Math.sqrt(i / 46); k.cyl(.17, .17, .06, i % 3 ? '#fbbf24' : '#fde047', Math.cos(a) * r, 1.05 - r * .74 + .05, Math.sin(a) * r, { rx: .5 * Math.sin(a), rz: -.5 * Math.cos(a), n: 10 }); } for (let i = 0; i < 5; i++) k.blob(.17, ['#ef4444', '#22c55e', '#38bdf8'][i % 3], Math.cos(i * 1.6) * .6, .85, Math.sin(i * 1.6) * .6, { t: 'glow' }); },
  volcano(k, c) { k.cyl(.75, 2.4, 3.4, '#5f4a41', 0, 1.7, 0, { n: 12 }); k.cyl(.62, .62, .1, '#ff7a1a', 0, 3.4, 0, { t: 'glow' }); for (let i = 0; i < 5; i++) { const a = .4 + i * .55; k.box(.24, 1.3 + (i % 3) * .5, .1, i % 2 ? '#ff7a1a' : '#ffc02e', Math.cos(a) * 1.2, 2.55 - (i % 3) * .2, Math.sin(a) * 1.2, { t: 'glow', ry: Math.PI / 2 - a, rx: -.44 }); } c.puff(0, 3.7, 0, ['#ffd34d', '#ff8a3d', '#a8a29e']); },
  tower(k) { [[1.1, .9, .4], [.92, .75, 1.15], [.74, .65, 1.85], [.55, .55, 2.45], [.36, .42, 2.95]].forEach((s, i) => k.blob(s[0], i % 2 ? '#a59a92' : '#8f837b', (i % 2 - .5) * .16, s[2], 0, { s: [1.1, s[1] * .75, 1], t: 'stone' })); }
};
/* ---- roofs (and other extras) for the building styles. H: helpers from makeBuilding ---- */
const STYLES = {
  hut(roof, front, b, H) { roof.cone(1, 1, b.roof, 0, H.h + 1.5, 0, { t: 'hay', n: 24, s: [H.w * .66, 3.2, H.d * .7] }); roof.cone(1, 1, '#b98f3f', 0, H.h + 2.75, 0, { t: 'hay', n: 24, s: [H.w * .24, 1.3, H.d * .25] }); roof.ball(.22, b.trim, 0, H.h + 3.5, 0); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; roof.cone(.3, .6, '#c39d38', Math.cos(a) * H.w * .6, H.h - .1, Math.sin(a) * H.d * .62, { n: 5, rx: Math.PI }); } },
  temple(roof, front, b, H) { for (let i = 0; i < 4; i++) roof.box(H.w + .8 - i * 2.2, .85, H.d + .8 - i * 1.7, i % 2 ? '#a5a992' : '#b9bda6', 0, H.h + .42 + i * .85, 0, { t: 'stone' }); for (const x of [-1, 1]) { front.cyl(.34, .4, H.h, '#c9ccb8', x * 2.75, H.h / 2, H.d / 2 + .55, { t: 'stone' }); front.box(1, .3, 1, '#a5a992', x * 2.75, H.h - .1, H.d / 2 + .55); for (let i = 0; i < 4; i++) roof.blob(.45, '#4fa64a', x * (5.6 - i * 1), H.h + .9 + i * .8, H.d / 2 - .1 - i * .8, { s: [1.3, .5, 1] }); } roof.rbox(1.2, 1.1, .5, '#d8c26a', 0, H.h + 1.6, H.d / 2 - .2); for (const s of [-1, 1]) roof.ball(.14, '#2f5d3a', s * .3, H.h + 1.75, H.d / 2 + .06); roof.box(.6, .13, .1, '#2f5d3a', 0, H.h + 1.3, H.d / 2 + .06); },
  palace(roof, front, b, H) { roof.box(H.w + .3, .3, H.d + .3, b.wall, 0, H.h + .1, 0); for (let i = 0; i <= 9; i++) for (const z of [-1, 1]) roof.box(.5, .45, .3, b.wall, -H.w / 2 + i * H.w / 9, H.h + .45, z * H.d / 2); const dome = (x, z, r) => { roof.cyl(r * .95, r, r * .5, b.wall, x, H.h + .25 + r * .25, z); roof.ball(r, b.dome, x, H.h + r * .95, z, { s: [1, 1.1, 1] }); roof.cone(r * .16, r * .8, '#fbbf24', x, H.h + r * 2.3, z); }; if (b.locked) { dome(0, 0, 2.1); for (const x of [-1, 1]) dome(x * 4, 1.6, 1); } else dome(0, 0, 1.7); if (b.locked) for (const x of [-1, 1]) { front.cyl(.42, .5, H.h + .6, b.wall, x * 2.75, H.h / 2 + .3, H.d / 2 + .45); front.ball(.5, b.dome, x * 2.75, H.h + .85, H.d / 2 + .45); front.cone(.08, .45, '#fbbf24', x * 2.75, H.h + 1.5, H.d / 2 + .45); } },
  glass(roof, front, b, H) { H.slab(H.span + .4, H.h - .2, 0, H.h + 3.1, '#bfe9f5', 'plain'); for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) roof.box(Math.hypot(H.span + .4, 3.3), .1, .12, '#ffffff', s * (H.span + .4) / 2, H.h + 1.57, -H.d / 2 + i * H.d / 6, { rz: -s * Math.atan2(3.3, H.span + .4) }); H.tri([[-H.span, H.h], [0, H.h + 3], [H.span, H.h]], '#d8f3fa', 'plain'); roof.box(.2, .2, H.d + 1, '#ffffff', 0, H.h + 3.25, 0); for (const x of [-1, 0, 1]) roof.box(.12, x ? 1.7 : 3, .3, '#fff', x * 2.6, H.h + (x ? .8 : 1.5), H.d / 2); },
  cottage(roof, front, b, H) { const t = H.h + H.span * .72; H.slab(H.span + .55, H.h - .4, 0, t, b.roof); H.tri([[-H.span, H.h], [0, t - .05], [H.span, H.h]], b.wall, 'plaster'); roof.box(.36, .24, H.d + 1.1, b.roof, 0, t + .08, 0); roof.ring(.42, .09, '#fff', 0, H.h + 1.3, H.d / 2 + .15); roof.ball(.34, '#f9a8d4', 0, H.h + 1.3, H.d / 2 + .08, { s: [1, 1, .3] }); },
  lodge(roof, front, b, H) { const t = H.h + H.span * .8; H.slab(H.span + .6, H.h - .45, 0, t, b.roof); H.tri([[-H.span, H.h], [0, t - .05], [H.span, H.h]], b.wall); const l = Math.hypot(H.span, H.span * .8); for (const s of [-1, 1]) roof.rbox(l * .8, .26, H.d + 1.2, '#ffffff', s * H.span * .4, H.h + H.span * .8 * .6 + .2, 0, { rz: -s * Math.atan2(.8, 1), r: .12 }); roof.rbox(1, .4, H.d + 1.2, '#ffffff', 0, t + .12, 0, { r: .15 }); roof.box(.9, 2.4, .9, '#8896a5', H.w / 4, t - .8, -1, { t: 'stone' }); for (let i = 0; i < 9; i++) roof.cone(.09, .5, '#d8f0ff', -H.w / 2 + i * H.w / 8, H.h - .35 + (H.span - Math.abs(-H.w / 2 + i * H.w / 8)) * .8, H.d / 2 + .5, { rx: Math.PI, n: 5 }); },
  mushroom(roof, front, b, H) { const g = new roof.T.SphereGeometry(1, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2); roof.add(g, b.roof, 0, H.h - .15, 0, { s: [H.w * .66, H.w * .42, H.d * .72] }); roof.cyl(1, .8, .3, '#f7e3c0', 0, H.h - .2, 0, { s: [H.w * .65, 1, H.d * .71], n: 28 }); for (let i = 0; i < 17; i++) { const a = i * 2.4, r = i ? .25 + (i % 4) * .19 : 0; roof.ball(.55, '#ffffff', Math.cos(a) * r * H.w * .66, H.h - .15 + Math.sqrt(1 - r * r) * H.w * .42, Math.sin(a) * r * H.d * .72, { s: [1.1, .3, 1.1], rz: -Math.cos(a) * r, rx: Math.sin(a) * r }); } },
  pagoda(roof, front, b, H) { const tier = (y, w, d, h) => { roof.add(new roof.T.CylinderGeometry(.42, 1, 1, 4, 1), b.roof, 0, y + h / 2, 0, { ry: 0, t: 'tiles', pre: Math.PI / 4, s: [w * .72, h, d * .72] }); for (const x of [-1, 1]) for (const z of [-1, 1]) { roof.cone(.16, .7, '#fbbf24', x * w * .5, y + .2, z * d * .5, { rz: -x * .8, rx: z * .8 }); } }; tier(H.h - .1, H.w + 2, H.d + 2, 1.5); roof.box(H.w * .5, 1.3, H.d * .5, b.wall, 0, H.h + 1.9, 0); for (const x of [-1, 0, 1]) roof.box(.7, .7, .1, '#fde68a', x * H.w * .15, H.h + 1.9, H.d * .25 + .04); tier(H.h + 2.4, H.w * .68, H.d * .72, 1.4); roof.cyl(.1, .16, 1.1, '#fbbf24', 0, H.h + 4.2, 0); roof.ball(.24, '#fbbf24', 0, H.h + 4.7, 0); for (const x of [-1, 1]) { roof.ball(.3, '#ef4444', x * (H.w / 2 - .6), H.h - .6, H.d / 2 + .75, { t: 'glow', s: [1, .85, 1] }); } },
  crystal(roof, front, b, H) { roof.box(H.w + .5, .5, H.d + .5, b.roof, 0, H.h + .2, 0, { t: 'stone' }); const c = ['#a78bfa', '#67e8f9', '#f0abfc', '#c4b5fd']; for (let i = 0; i < 17; i++) { const x = ((i * 37) % 17 / 16 - .5) * (H.w - 1), z = ((i * 11) % 17 / 16 - .5) * (H.d - 1), h = (1 + (i % 4) * .5) * (b.locked ? 1.25 : 1); roof.cyl(.24, .34, h, c[i % 4], x, H.h + .4 + h / 2, z, { n: 6, t: 'glow', rz: -x * .05 }); roof.cone(.24, .5, '#f5f3ff', x * 1.02 + x * .05 * h * .4, H.h + .6 + h, z, { n: 6, t: 'glow' }); } if (b.locked) for (const x of [-1, 1]) for (let i = 0; i < 3; i++) front.cone(.4 - i * .08, 3.4 - i, c[i], x * (2.6 + i * .5), 1.7 - i * .5, H.d / 2 + .5, { n: 6, t: 'glow' }); },
  fort(roof, front, b, H) { roof.box(H.w + .3, .3, H.d + .3, b.roof, 0, H.h + .1, 0, { t: 'stone' }); const n = 8; for (let i = 0; i <= n; i++) for (const z of [-1, 1]) if (i % 2 === 0) roof.box(.95, .8, .5, b.wall, -H.w / 2 + i * H.w / n, H.h + .6, z * H.d / 2, { t: 'stone' }); for (let i = 1; i < 6; i += 2) for (const x of [-1, 1]) roof.box(.5, .8, .95, b.wall, x * H.w / 2, H.h + .6, -H.d / 2 + i * H.d / 6, { t: 'stone' }); if (b.locked) for (const x of [-1, 1]) { roof.cyl(1.1, 1.15, 2.6, b.wall, x * H.w / 2, H.h + 1, H.d / 2 - .4, { t: 'stone' }); roof.cone(1.4, 1.7, '#c2412d', x * H.w / 2, H.h + 3.1, H.d / 2 - .4, { t: 'tiles' }); roof.cyl(.04, .04, .9, '#334155', x * H.w / 2, H.h + 4.2, H.d / 2 - .4); roof.box(.7, .4, .04, '#fbbf24', x * H.w / 2 + .35, H.h + 4.4, H.d / 2 - .4); } }
};

MR.start = function (r, area, api, env) {
  const T = W.BI3D, L = layoutOf(r.lvl), bag = [], cleanup = [], calm = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const say = env.say, snd = n => env.Sound.play(n), note = (f, d) => { if (env.Sound.on) try { env.Sound.tone(f, 0, d || .35, { type: 'triangle', vol: .2 }); } catch (e) { } };
  const later = (fn, ms) => env.later(() => { if (!dead) fn(); }, ms); let dead = false, M = null; /* M: the mission of levels 21-50 */
  area.innerHTML = `<div class="mr"><div class="mr-hud"><div class="mr-things">${r.things.map((_, i) => `<i data-t="${i}">?</i>`).join('')}</div><div class="mr-code" aria-label="door code">${r.code.map(() => '<i>🔒</i>').join('')}</div><i class="mr-key">🔑</i></div>
    <div class="mr-side"><button data-a="eye" aria-label="Show the picture again">👁️</button><button data-a="hint" aria-label="Show me the way">💡</button></div>
    <div class="mr-coins"><span>🪙</span> <b>0</b></div><button class="mr-act" hidden></button><div class="mr-stick" hidden><i></i></div><div class="mr-strip"></div><button class="mr-jump" hidden aria-label="Jump">⬆️</button><div class="mr-tip">Drag to run • tap to go there</div><div class="mr-cards"></div></div>`;
  const root = area.firstElementChild, q = s => root.querySelector(s), cards = q('.mr-cards'), actB = q('.mr-act'), stick = q('.mr-stick');
  root.querySelectorAll('.mr-side button,.mr-key,.mr-coins span,.mr-code i,.mr-jump').forEach(e => { e.innerHTML = env.pic(e.textContent); });
  const goal = t => { r.prompt = t; const p = document.getElementById('g-prompt'); if (p) p.textContent = t; };
  const tell = (t, s, done) => { goal(t); r.say = s || t; say(r.say, done); };

  /* ---- scene ---- */
  const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); let pr = Math.min(2, W.devicePixelRatio || 1); ren.setPixelRatio(pr);
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.12; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; root.prepend(ren.domElement); const cv = ren.domElement; cv.className = 'mr-cv';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .5, 150), mist = new T.Color(L.mist), sky = new T.Color(L.sky); scene.background = mist.clone(); scene.fog = new T.Fog(L.mist, 15, 34);
  scene.add(new T.HemisphereLight(L.id === 'cave' || L.dark ? '#e4dcff' : '#e6f4ff', L.id === 'farm' ? '#8fae6c' : L.ground, 1.75)); const sun = new T.DirectionalLight(L.sun, 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -19; sc.right = sc.top = 19; sc.near = 1; sc.far = 70; sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
  const tex = painter(T, bag), kit = kitMaker(T, tex, bag);
  const track = o => { o.traverse(m => { if (m.geometry) bag.push(m.geometry); if (m.material) bag.push(m.material); }); return o; };
  const picTex = {}; // an emoji picture as a sprite texture
  const picOf = e => picTex[e] || (picTex[e] = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; bag.push(t); const u = env.imgUrl(e); if (u) { const im = new Image(); im.onload = () => { x.drawImage(im, 4, 4, 152, 152); t.needsUpdate = true; }; im.src = u; } else { x.font = '120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 80, 88); } return t; })());
  const sprite = (e, s, onTop) => { const m = new T.SpriteMaterial({ map: picOf(e), transparent: true, fog: !onTop, depthTest: !onTop, toneMapped: false }); bag.push(m); const p = new T.Sprite(m); p.scale.set(s, s, 1); if (onTop) p.renderOrder = 9; return p; };
  const label = (txt, s) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#1e3a8a'; x.stroke(); x.fillStyle = '#1e3a8a'; x.font = '900 72px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 70); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.SpriteMaterial({ map: t, fog: false, toneMapped: false }); bag.push(t, m); const p = new T.Sprite(m); p.scale.set(s, s, 1); return p; };

  /* ground, paths, field, fence, trees outside */
  const flatMesh = (geo, col, t, rep, y) => { const m = new T.MeshStandardMaterial({ color: col, map: t ? tex[t]() : null, roughness: 1 }), uv = geo.attributes.uv, p = geo.attributes.position; if (rep) for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / rep, p.getY(i) / rep); const o = new T.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true; scene.add(o); return o; };
  flatMesh(new T.PlaneGeometry(170, 170), L.ground, L.groundT, L.groundT === 'grass' ? 7 : 5, 0);
  { const gs = []; for (const p of L.paths) p.forEach((a, i) => { gs.push(new T.CircleGeometry(1.05, 20).toNonIndexed().translate(a[0], -a[1], 0)); const b = p[i + 1]; if (b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); gs.push(new T.PlaneGeometry(l, 2.1).toNonIndexed().rotateZ(Math.atan2(-(b[1] - a[1]), b[0] - a[0])).translate((a[0] + b[0]) / 2, -(a[1] + b[1]) / 2, 0)); } });
    const g = T.mergeGeometries(gs); gs.forEach(x => x.dispose()); flatMesh(g, L.path, 'dirt', 3, .025); const f = L.corn; if (f) flatMesh(new T.PlaneGeometry(f.x1 - f.x0, f.z1 - f.z0).translate((f.x0 + f.x1) / 2, -(f.z0 + f.z1) / 2, 0), '#8f6238', 'dirt', 2, .035); }
  const nearFence = [], dummy = new T.Object3D(), inst = (k, list) => { const g = k.bake(null), made = []; g.children.forEach(m => { const I = new T.InstancedMesh(m.geometry, m.material, list.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; list.forEach((p, i) => { dummy.position.set(p[0], 0, p[1]); dummy.rotation.y = p[2] || 0; dummy.scale.setScalar(p[3] || 1); dummy.updateMatrix(); I.setMatrixAt(i, dummy.matrix); }); scene.add(I); made.push(I); cleanup.push(() => I.dispose()); }); return made; };
  { const posts = [], south = [], rails = kit(), rail2 = kit(), X = L.X + .4, Z = L.Z + .4; for (let x = -X; x <= X + .1; x += X / 8) posts.push([x, -Z]), south.push([x, Z]); for (let z = -Z; z <= Z + .1; z += Z / 7) posts.push([-X, z], [X, z]); const post = () => { const k = kit(); k.box(.2, 1.1, .2, L.fence, 0, .55, 0); k.cone(.17, .18, L.fence, 0, 1.18, 0, { n: 4, ry: Math.PI / 4 }); return k; }; inst(post(), posts); nearFence.push(...inst(post(), south)); for (const y of [.45, .85]) { rails.box(X * 2, .12, .08, L.fence, 0, y, -Z); rail2.box(X * 2, .12, .08, L.fence, 0, y, Z); for (const x of [-X, X]) rails.box(.08, .12, Z * 2, L.fence, x, y, 0); } rails.bake(scene); nearFence.push(rail2.bake(scene));
    const woods = L.trees.map(() => []), hill = kit(); for (let i = 0; i < 74; i++) { const a = i / 74 * Math.PI * 2, d = 1.14 + Math.random() * .5, x = Math.cos(a) * X * d * 1.25, z = Math.sin(a) * Z * d * 1.3; if (Math.abs(x) < X + 1.8 && Math.abs(z) < Z + 1.8) continue; if (z > Z) continue; /* nothing between the camera and the world */ pick(woods).push([x, z, Math.random() * 6, .85 + Math.random() * .7]); }
    let k; L.trees.forEach((t, i) => { if (!woods[i].length) return; k = kit(); k.rock = L.rock || '#a8a29e'; TREES[t](k); inst(k, woods[i]); });
    for (let i = 0; i < 9; i++) hill.ball(12 + Math.random() * 8, pick(L.hills), -56 + i * 14, -4, -44 - Math.random() * 12, { s: [1.3, L.id === 'mountain' || L.id === 'volcano' ? 1.05 : .65, 1] }); hill.bake(scene);
    const tuft = [], flower = [], taken = solids(L); for (let i = 0; i < 520; i++) { const x = (Math.random() * 2 - 1) * X, z = (Math.random() * 2 - 1) * Z; if (taken.some(s => hits(s, x, z, .5)) || L.buildings.some(b => Math.abs(x - b.x) < b.w / 2 + .5 && Math.abs(z - b.z) < b.d / 2 + 1.4) || nearPath(x, z) || L.puzzles.some(p => Math.hypot(x - p.x, z - p.z) < 4)) continue; (i % (L.more || 5) ? tuft : flower).push([x, z, Math.random() * 6, .7 + Math.random() * .7]); }
    k = kit(); for (let i = 0; i < 5; i++) k.cone(.05, .34, L.tuft[i % 2], Math.cos(i * 1.26) * .1, .16, Math.sin(i * 1.26) * .1, { n: 4, rz: -Math.cos(i * 1.26) * .35, rx: Math.sin(i * 1.26) * .35 }); inst(k, tuft);
    L.flowers.forEach((c, n) => { const f = flower.filter((_, i) => i % L.flowers.length === n); if (!f.length) return; const y = kit(); y.cyl(.02, .02, .3, '#4d9a3a', 0, .15, 0, { n: 5 }); for (let i = 0; i < 5; i++) y.ball(.06, c, Math.cos(i * 1.26) * .08, .32, Math.sin(i * 1.26) * .08, { s: [1, .5, 1] }); y.ball(.05, '#f59e0b', 0, .34, 0); inst(y, f); }); }
  function nearPath(x, z) { const f = L.corn; if (f && x > f.x0 - .3 && x < f.x1 + .3 && z > f.z0 - .3 && z < f.z1 + .3) return true; return L.paths.some(p => p.some((a, i) => { const b = p[i + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) < 1.25; })); }
  if (L.corn) { const f = L.corn, l = []; for (let x = f.x0 + .5; x < f.x1; x += 1.05) for (let z = f.z0 + .4; z < f.z1; z += .8) if (Math.hypot(x - 6.6, z - 8.9) > 1.7) l.push([x, z, Math.random() * 6, .8 + Math.random() * .3]); const k = kit(); k.cyl(.04, .05, 1.25, '#5a9e3a', 0, .62, 0, { n: 6 }); for (let i = 0; i < 5; i++) k.ball(.3, i % 2 ? '#6bb547' : '#7fc95a', Math.cos(i * 2.2) * .2, .35 + i * .17, Math.sin(i * 2.2) * .2, { s: [1, .12, .28], ry: -i * 2.2, rz: .5 }); k.cyl(.07, .08, .3, '#facc15', .12, .85, .06, { rz: -.3 }); inst(k, l); }

  /* buildings, furniture, landmarks */
  const blds = L.buildings.map(b => { const g = makeBuilding(T, kit, b); scene.add(g.root); return g; }), main = blds.find(b => b.def.locked), tall = [];
  let sails = null, water = null, puffT = 0; const puffs = [];
  const pool = (x, z, rad, col, glow, y) => { const g = new T.CircleGeometry(rad, 36), m = glow ? new T.MeshBasicMaterial({ color: col }) : new T.MeshStandardMaterial({ color: col, roughness: .12, metalness: .15 }), o = new T.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.position.set(x, y || .07, z); o.receiveShadow = !glow; scene.add(o); return o; };
  for (const p of L.furniture.concat(L.props)) {
    if (p.tree) { const k = kit(); k.rock = L.rock || '#a8a29e'; k.big = /palm|leafy|cherry|bamboo|mushroom|snowpine|acacia|deadtree/.test(p.k) ? .8 : 1; TREES[p.k](k); k.bake(scene, p.x, 0, p.z); continue; }
    if (p.site) { const k = kit(), n0 = scene.children.length; SITES[p.k](k, { dark: L.id === 'cave', water: (rad, col, glow, dz) => pool(p.x, p.z + (dz || 0), rad, col, glow), puff: (x, y, z, cols) => puffs.push([p.x + x, y, p.z + z, cols]) }); k.bake(scene, p.x, 0, p.z); if (L.mission && Math.abs(p.x - main.def.x) < 2.5) tall.push([p.z, scene.children.slice(n0)]); continue; }
    if (PROPS[p.k]) { const k = kit(); PROPS[p.k](k, p); k.bake(scene, p.x, 0, p.z); continue; }
    if (p.k === 'mill') { const k = kit(); k.cyl(1.5, 2.2, 5.6, '#e8e2d6', p.x, 2.8, p.z, { t: 'stone', n: 26 }); k.cone(1.95, 1.7, '#c2412d', p.x, 6.4, p.z, { t: 'tiles', n: 26 }); k.box(1, 1.9, .3, '#7a4a21', p.x, .95, p.z + 2.02, { t: 'plank', rx: -.12 }); for (const y of [2.9, 4.4]) { k.ring(.36, .07, '#fff', p.x, y, p.z + 2.33 - y * .14); k.cyl(.34, .34, .1, '#a5dcf5', p.x, y, p.z + 2.28 - y * .14, { rx: Math.PI / 2 }); } k.bake(scene);
      const s = kit(); s.cyl(.22, .22, .7, '#5b3716', 0, 0, -.1, { rx: Math.PI / 2 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), n = Math.sin(a); s.box(.12, 3.3, .1, '#7a4a21', -n * 1.65, c * 1.65, .15, { rz: a }); s.box(.75, 2.4, .05, '#fffbeb', -n * 1.95 + c * .4, c * 1.95 + n * .4, .15, { rz: a }); for (let j = 0; j < 4; j++) s.box(.8, .06, .08, '#a26a35', -n * (1 + j * .62) + c * .4, c * (1 + j * .62) + n * .4, .17, { rz: a }); } sails = s.bake(scene, p.x, 5.2, p.z + 2.05); }
    if (p.k === 'pond') { const k = kit(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; k.blob(.42 + Math.random() * .2, pick(['#b8b5ae', '#a8a29e', '#cfcac3']), p.x + Math.cos(a) * p.r, .08, p.z + Math.sin(a) * p.r, { s: [1.2, .7, 1] }); } for (let i = 0; i < 6; i++) { const a = 1 + i * 1.1, x = p.x + Math.cos(a) * (1.4 + i % 3 * .6), z = p.z + Math.sin(a) * (1.4 + i % 3 * .6); k.cyl(.36, .36, .04, '#4aa045', x, .12, z); if (i % 2) k.ball(.13, '#f9a8d4', x, .2, z); } for (let i = 0; i < 9; i++) { const a = 3.6 + i * .13; k.cyl(.03, .03, 1.3, '#5a9e3a', p.x + Math.cos(a) * 3.4, .6, p.z + Math.sin(a) * 3.4, { n: 5 }); k.cyl(.07, .07, .3, '#7a4a21', p.x + Math.cos(a) * 3.4, 1.2, p.z + Math.sin(a) * 3.4, { n: 6 }); } k.bake(scene);
      water = new T.Mesh(new T.CircleGeometry(p.r, 40), new T.MeshStandardMaterial({ color: '#2fa8e0', roughness: .12, metalness: .15 })); water.rotation.x = -Math.PI / 2; water.position.set(p.x, .07, p.z); water.receiveShadow = true; scene.add(water); }
  }
  if (!calm && L.id !== 'cave' && !L.dark) for (let i = 0; i < 6; i++) { const k = kit(); for (let j = 0; j < 4; j++) k.blob(1.3 + Math.random(), '#ffffff', j * 1.5 - 2, Math.random() * .6, 0, { s: [1, .6, 1] }); const c = k.bake(scene, -40 + i * 15, 17 + Math.random() * 4, -26 - Math.random() * 10); c.children.forEach(m => { m.castShadow = false; }); c.userData.cloud = 1; movers(c); }
  function movers(o) { (movers.list = movers.list || []).push(o); } const clouds = movers.list || [];

  /* chickens and a cow */
  const birds = [], cr = L.critter; const bird = (x, z, home) => { const k = kit(); k.ball(.24, cr.c, 0, .34, 0, { s: [.85, .9, 1.15] }); k.ball(.15, cr.c, 0, .62, .17); k.cone(.05, .13, '#f59e0b', 0, .61, .35, { rx: Math.PI / 2 }); k.ball(.055, cr.c2, 0, .78, .17); k.ball(.045, cr.c2, 0, .52, .29); for (const s of [-1, 1]) { k.ball(.025, '#111', s * .07, .66, .29); k.ball(.13, cr.c, s * .2, .36, -.02, { s: [.4, .8, 1.2] }); k.cyl(.02, .02, .18, '#f59e0b', s * .08, .09, 0, { n: 5 }); } k.cone(.14, .3, cr.c, 0, .5, -.27, { rx: -.9 }); const g = k.bake(scene, x, 0, z); birds.push({ g, x, z, hx: x, hz: z, tx: x, tz: z, w: Math.random() * 3, r: home || 2.6 }); };
  for (let i = 0, n = 0; i < 60 && n < 5; i++) { const x = (Math.random() * 2 - 1) * 16, z = (Math.random() * 2 - 1) * 14, bs = solids(L); if (bs.some(s => hits(s, x, z, .6)) || L.buildings.some(b => Math.abs(x - b.x) < b.w / 2 + .6 && Math.abs(z - b.z) < b.d / 2 + .6)) continue; bird(x, z); n++; }
  if (L.cow) { const k = kit(); k.rbox(1.7, .95, .85, '#fff', 0, 1.05, 0, { r: .3 }); k.ball(.32, '#292524', .35, 1.2, .3, { s: [1, .8, .5] }); k.ball(.3, '#292524', -.45, 1.1, .3, { s: [1, 1, .5] }); k.ball(.3, '#292524', 0, 1.42, 0, { s: [1, .4, 1] }); k.rbox(.55, .55, .5, '#fff', 1.08, 1.45, 0, { r: .16 }); k.rbox(.26, .32, .44, '#f9a8d4', 1.36, 1.35, 0, { r: .1 }); for (const s of [-1, 1]) { k.ball(.045, '#111', 1.26, 1.58, s * .22); k.cone(.05, .2, '#fde68a', 1.05, 1.82, s * .17); k.ball(.13, '#292524', .95, 1.6, s * .34, { s: [.6, .5, 1.2] }); for (const x of [-.6, .6]) k.cyl(.11, .1, .7, '#fff', x, .35, s * .28); } k.cyl(.03, .03, .7, '#fff', -.9, 1.1, 0, { rz: -.25 }); k.ball(.08, '#292524', -1, .75, 0); k.bake(scene, 10, 0, 2.2).position.set(L.cow[0], 0, L.cow[1]); }

  /* ---- what can be walked into, and the hero ---- */
  const sol = solids(L); const lock = sol.find(s => s.lock); let grid = makeGrid(L, sol);
  const me = makeBuddy(T, kit, env.avatar, '#ef4444'); me.scale.setScalar(1.05); scene.add(me); const P = { x: L.start[0], z: L.start[1], face: Math.PI, sp: 0, t: 0, path: null, then: null, y: 0, vy: 0, slow: 0 };
  const guide = new T.Group(); { const k = kit(); k.cone(.3, .6, '#facc15', 0, 0, .55, { rx: Math.PI / 2 }); k.box(.2, .2, .55, '#facc15', 0, 0, .05); k.bake(guide); guide.traverse(m => { if (m.material) { m.castShadow = false; } }); guide.visible = false; scene.add(guide); }
  const mark = new T.Mesh(new T.RingGeometry(.34, .5, 28), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8, depthWrite: false })); mark.rotation.x = -Math.PI / 2; mark.position.y = .07; mark.visible = false; scene.add(mark);

  /* small flying bits */
  const bits = []; const bitG = new T.SphereGeometry(.09, 6, 5), bitM = {}; bag.push(bitG);
  function burst(x, y, z, n, cols, up) { for (let i = 0; i < n; i++) { if (bits.length > 90) return; const c = pick(cols), m = bitM[c] || (bitM[c] = new T.MeshBasicMaterial({ color: c })); const o = new T.Mesh(bitG, m), a = Math.random() * 6.3, s = 1 + Math.random() * 2.5; o.position.set(x, y, z); scene.add(o); bits.push({ o, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: (up || 3.5) * (.6 + Math.random() * .7), l: .9 }); } }
  const STARS = ['#fde047', '#ffffff', '#f9a8d4', '#7dd3fc'];

  /* tweens */
  const tw = []; const tween = (ms, f, done) => { tw.push({ t: 0, d: ms / 1000, f, done }); }; const ease = t => 1 - Math.pow(1 - t, 3), hop = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  /* ---- hiding places ---- */
  const S = { phase: 'intro', found: 0, code: 0, coins: 0, looks: 0, idle: 0, busy: true, key: false, over: false }, uses = [];
  for (const s of L.spots) {
    const [still, move, y] = HIDE[s.k], g = new T.Group(); g.position.set(s.x, 0, s.z); scene.add(g); let k = kit(); still(k); k.bake(g); let lid = null; if (move) { lid = new T.Group(); lid.position.set(0, y, s.k === 'cupboard' ? .33 : 0); k = kit(); move(k); k.bake(lid); g.add(lid); }
    const u = { id: s.id, kind: 'spot', def: s, x: s.x, z: s.z, icon: '🔍', g, lid, has: r.hide[s.id], open: false }; u.on = () => !u.open && S.phase === 'search'; u.act = () => openSpot(u); uses.push(u);
  }
  function lidMove(u, open) { const L0 = u.lid, k = u.def.k; if (!L0) { tween(450, t => { u.g.rotation.z = Math.sin(t * 22) * .16 * (1 - t); u.g.scale.y = 1 + Math.sin(t * 16) * .1 * (1 - t); }); return; }
    if (k === 'cupboard') { tween(400, t => { L0.scale.x = open ? 1 - .92 * ease(t) : .08 + .92 * ease(t); }); return; } const y = HIDE[k][2];
    tween(450, t => { const e = open ? ease(t) : 1 - ease(t); L0.rotation.x = -e * 1.25; L0.position.set(0, y + e * .32, -e * .52); }); }
  function openSpot(u) {
    u.open = true; S.busy = true; snd('whoosh'); lidMove(u, true); const h = u.has, top = u.def.k === 'cupboard' ? 1.2 : 1;
    if (h.t === 'coins' || h.t === 'bird') { later(() => { if (h.t === 'coins') { S.coins += 5; q('.mr-coins b').textContent = S.coins; burst(u.x, top, u.z, 14, ['#fbbf24', '#fde047'], 5); snd('sparkle'); say('Five coins!'); } else { bird(u.x, u.z + .9, 1.6); burst(u.x, top, u.z, 8, ['#fff'], 3); snd('pop'); say(cr.call); } S.busy = false; }, 420); return; }
    if (M) { M.found(u, h.i, top); return; } const it = h.t === 'thing' ? r.things[h.i] : r.decoys[h.i], sp = sprite(it.e, .1, true); sp.position.set(u.x, top, u.z); scene.add(sp); u.sp = sp;
    tween(600, t => { const e = hop(t); sp.scale.set(1.35 * e, 1.35 * e, 1); sp.position.y = top + 1.15 * ease(t); });
    later(() => { snd('pop'); const c = card(`<div class="mr-big">${env.art(it.e)}</div><p>Was the <b>${it.nm}</b> in the magic picture?</p><div class="mr-row"><button class="btn" data-v="1">👍 Yes, take it</button><button class="btn orange" data-v="0">👎 No, leave it</button></div>`);
      say(`You found ${/^(milk|corn|cheese|bread)$/.test(it.nm) ? '' : /^[aeiou]/.test(it.nm) ? 'an ' : 'a '}${it.nm}! Was it in the magic picture?`);
      c.el.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { const yes = b.dataset.v === '1', right = yes === (h.t === 'thing');
        if (!right) { api.no(b, () => { const o = c.el.querySelector(`[data-v="${yes ? 0 : 1}"]`); o.classList.add('glow'); }); return; }
        c.close(); if (h.t === 'thing') take(h.i, sp, u.x, u.z); else { api.part(null, `Great remembering! The ${it.nm} was not in the picture.`); tween(400, t => { sp.scale.setScalar(1.35 * (1 - t) + .001); }, () => { scene.remove(sp); lidMove(u, false); }); S.busy = false; S.idle = 0; } })); }, 700);
  }
  /* a lost thing is collected: it flies to the buddy, then maybe shows the next door symbol */
  function collect(i, sp, x, z, pic) { S.busy = true; S.idle = 0; S.found++; snd('chime'); burst(x, 1.6, z, 18, STARS, 4.5); if (sp) { const from = sp.position.clone(), s0 = sp.scale.x; tween(700, t => { sp.position.set(from.x + (P.x - from.x) * t, from.y + Math.sin(t * Math.PI) * 1.4 * (1 - t * .3), from.z + (P.z - from.z) * t); sp.scale.setScalar(s0 * (1 - t * .8)); }, () => scene.remove(sp)); } cheer(); const slot = q(`.mr-things [data-t="${i}"]`); if (slot && pic) { slot.classList.add('got'); slot.innerHTML = env.pic(pic); } api.part(null); clearMist(S.found / 5 * .75); }
  function take(i, sp, x, z) { if (M) { M.take(i, sp, x, z); return; }
    S.busy = true; S.idle = 0; S.found++; const n = S.found; snd('chime'); burst(x, 1.6, z, 18, STARS, 4.5); const from = sp.position.clone(), s0 = sp.scale.x; tween(700, t => { sp.position.set(from.x + (P.x - from.x) * t, from.y + Math.sin(t * Math.PI) * 1.4 * (1 - t * .3), from.z + (P.z - from.z) * t); sp.scale.setScalar(s0 * (1 - t * .8)); }, () => scene.remove(sp));
    cheer(); const slot = q(`.mr-things [data-t="${i}"]`); slot.classList.add('got'); slot.innerHTML = env.pic(r.things[i].e); api.part(null); clearMist(n / 5 * .75);
    // spread the symbols over the five finds: the last one always comes with the last thing
    const due = Math.round(n * r.code.length / 5);
    later(() => { if (due > S.code) showSymbol(S.code++, after); else { say(`You found the ${r.things[i].nm}! ${5 - n} more to find.`); after(); } }, 750);
    function after() { S.busy = false; if (n === 5) later(riddle, 500); else goal(`Find the lost things! ${n} of 5`); }
  }
  function showSymbol(k, done) { const [e, nm] = r.code[k], w = ['first', 'second', 'third', 'fourth', 'fifth'][k]; q('.mr-code').children[k].classList.add('got'); const c = card(`<h3>Door code number ${k + 1}</h3><div class="mr-big pop">${env.art(e)}</div><p>Remember it! You will need it at the big door.</p><div class="mr-row"><button class="btn">🧠 Got it!</button></div>`); say(`A piece of the door code! The ${w} one is the ${nm}. Remember it!`); snd('sparkle'); c.el.querySelector('.btn').addEventListener('click', () => { c.close(); snd('pop'); done(); }); }
  let clear = 0; function clearMist(to) { const a = clear; tween(1600, t => { clear = a + (to - a) * t; setMist(); }); } function setMist() { scene.fog.near = (16 + clear * 34) * wide; scene.fog.far = (36 + clear * 80) * wide; scene.fog.color.copy(mist).lerp(sky, clear); scene.background.copy(scene.fog.color); }

  /* ---- glass domes that open when their puzzle is solved ---- */
  const pz = L.puzzles.map((p, n) => {
    const i = 5 - L.puzzles.length + n, [x, z] = p.podium, g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const k = kit(); k.cyl(.5, .58, .7, '#e7e5e4', 0, .35, 0, { t: 'stone', n: 24 }); k.cyl(.6, .6, .12, '#fbbf24', 0, .74, 0, { n: 24 }); k.bake(g);
    const glass = new T.Mesh(new T.SphereGeometry(.58, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: '#bfe9ff', transparent: true, opacity: .33, roughness: .05, depthWrite: false })); glass.scale.y = 1.7; glass.position.y = .8; g.add(glass);
    const sp = sprite(r.things[i].e, .8); sp.position.set(x, 1.25, z); scene.add(sp);
    let lift = null; if (L.mission) { const b = kit(); [[-.4, '#ef4444'], [0, '#facc15'], [.4, '#3b82f6']].forEach((c, j) => { b.ball(.34, c[1], c[0], 3.7 + (j % 2) * .35, 0, { s: [1, 1.15, 1] }); b.cyl(.012, .012, 1.3, '#e2e8f0', c[0] * .6, 3, 0, { n: 4, rz: -c[0] * .5 }); }); b.cyl(.62, .62, .08, '#fbbf24', 0, 1.98, 0, { n: 24 }); lift = b.bake(g); glass.position.y += 1.2; sp.position.y += 1.2; }
    const u = { id: p.k, kind: 'puzzle', def: p, x, z, icon: p.k === 'shoot' ? '🎯' : '🧠', solved: false, live: false, thing: i }; u.on = () => !u.solved && !u.live && S.phase === 'search' && !(M && M.holdShoot && M.holdShoot()); u.act = () => begin(u); uses.push(u);
    u.finish = () => { if (lift) { const y0 = lift.position.y; tween(900, t => { const d = -1.2 * ease(t); lift.position.y = y0 + d; glass.position.y = 2 + d; sp.position.y = 2.45 + d; }, () => { lift.visible = false; burst(x, 2.6, z, 20, ['#ef4444', '#facc15', '#3b82f6'], 3); lift = null; u.finish(); }); return; } u.solved = true; u.live = false; snd('chime'); tween(700, t => { glass.position.y = .8 + ease(t) * 2.4; glass.material.opacity = .33 * (1 - t); }, () => { glass.visible = false; }); later(() => take(i, sp, x, z), 750); }; return u;
  });
  function begin(u) { u.live = true; S.idle = 0; u.def.k === 'tiles' ? tilesStart(u) : u.def.k === 'scale' ? scaleStart(u) : shootStart(u); }

  /* puzzle 1: step on the tiles in the order they lit up */
  const tz = pz.find(u => u.def.k === 'tiles'), tiles = []; let tileOn = -1, tileK = 0, tileListen = false, tileWrong = 0;
  if (tz) { const p = tz.def; [[0, -2.1], [2.1, 0], [0, 2.1], [-2.1, 0]].forEach((o, n) => { const g = new T.RoundedBoxGeometry(1.6, .2, 1.6, 3, .08), m = new T.MeshStandardMaterial({ color: TILES[n].c, emissive: TILES[n].c, emissiveIntensity: .06, roughness: .4 }), t = new T.Mesh(g, m); t.position.set(p.x + o[0], .06, p.z + o[1]); t.receiveShadow = true; scene.add(t); tiles.push({ m: t, x: p.x + o[0], z: p.z + o[1], v: 0 }); }); const k = kit(); k.cyl(3.7, 3.7, .06, '#d6d3d1', p.x, .01, p.z, { t: 'stone', n: 40 }); k.bake(scene); }
  const lightTile = (n, ms) => { tiles[n].v = 1; tiles[n].hold = (ms || 420) / 1000; note(TILES[n].f); };
  function tilesStart(u) { tileWrong = 0; tell('Watch the lights!', 'Watch the lights on the floor. Then step on them in the same order!', () => 0); P.path = grid.path(P.x, P.z, u.def.x, u.def.z).pts; P.then = null; later(() => tilesShow(u), 2600); }
  function tilesShow(u) { tileListen = false; tileK = 0; r.seq.forEach((n, i) => later(() => lightTile(n, 480), i * 750)); later(() => { tileListen = true; tileOn = overTile(); tell(`Your turn! Step on ${r.seq.length} colours`, 'Your turn!'); }, r.seq.length * 750 + 150); }
  const overTile = () => tiles.findIndex(t => Math.abs(P.x - t.x) < .8 && Math.abs(P.z - t.z) < .8);
  function tilesTick() { if (!tz || !tz.live || !tileListen) return; const n = overTile(); if (n === tileOn) return; tileOn = n; if (n < 0) return; lightTile(n, 260);
    if (n === r.seq[tileK]) { tileK++; burst(P.x, .4, P.z, 5, [TILES[n].c], 2.5); if (tileK === r.seq.length) { tileListen = false; tz.finish(); } }
    else { tileListen = false; tileWrong++; api.no(null); later(() => { say('Watch again!'); tilesShow(tz); }, 1900); } }

  /* puzzle 2: put sacks on the scale until both sides weigh the same */
  const cz = pz.find(u => u.def.k === 'scale'); let beam, panR, sacks = [], tilt = -.2, wantTilt = -.2;
  if (cz) { const p = cz.def, g = new T.Group(); g.position.set(p.x, 0, p.z); scene.add(g); let k = kit(); k.rbox(1.6, .2, .7, '#7a4a21', 0, .12, 0); k.cyl(.1, .14, 1.9, '#fbbf24', 0, 1.1, 0); k.ball(.17, '#f59e0b', 0, 2.1, 0); k.bake(g); beam = new T.Group(); beam.position.y = 2; g.add(beam); k = kit(); k.rbox(2.8, .12, .14, '#fbbf24', 0, 0, 0); k.bake(beam);
    const pan = s => { const q2 = new T.Group(); q2.position.x = s * 1.32; beam.add(q2); const c = kit(); for (const x of [-.4, .4]) c.cyl(.015, .015, .95, '#94a3b8', x * .5, -.42, 0, { rz: x * .9, n: 5 }); c.cyl(.56, .4, .13, '#e2b04a', 0, -.9, 0, { n: 24 }); c.bake(q2); return q2; }; const panL = pan(-1); panR = pan(1); k = kit(); k.blob(.36, '#94a3b8', 0, -.56, 0, { s: [1.1, .85, 1], t: 'stone' }); k.bake(panL); const l = label(r.scale.target, .55); l.position.set(0, -.5, .5); panL.add(l);
    sol.filter(o => o.sack).slice(r.scale.sacks.length).forEach(o => { o.off = true; }); r.scale.sacks.forEach((v, n) => { const [x, z] = p.sacks[n], s = new T.Group(); s.position.set(x, 0, z); scene.add(s); const c = kit(); c.ball(.34, '#d6a868', 0, .3, 0, { s: [1, .9, .9] }); c.cone(.2, .28, '#c2955a', 0, .68, 0); c.ring(.11, .03, '#b91c1c', 0, .6, 0, { rx: Math.PI / 2 }); c.bake(s); const b = label(v, .46); b.position.set(0, .34, .42); s.add(b); const so = sol.find(o => o.sack && o.x === x && o.z === z); const o = { v, s, x, z, on: false };
      const u = { id: 'sack' + n, kind: 'sack', x, z, icon: '✋', reach: 1.15 }; u.on = () => cz.live && !cz.wait; u.act = () => moveSack(o, so); sacks.push(o); o.u = u; uses.push(u); }); }
  function moveSack(o, so) { o.on = !o.on; snd('tap'); so.off = o.on; const up = sacks.filter(s => s.on), n = up.indexOf(o); if (o.on) { const a = o.s.getWorldPosition(new T.Vector3()); panR.attach(o.s); const f = o.s.position.clone(), to = new T.Vector3((n % 2 ? .22 : -.22) * (up.length > 1 ? 1 : 0), -.84 + (n > 1 ? .4 : 0), .02); tween(480, t => { o.s.position.lerpVectors(f, to, ease(t)); o.s.position.y += Math.sin(t * Math.PI) * .7; o.s.scale.setScalar(1 - .22 * t); }); } else { scene.attach(o.s); const f = o.s.position.clone(); tween(480, t => { o.s.position.set(f.x + (o.x - f.x) * t, f.y * (1 - t) + Math.sin(t * Math.PI) * .7, f.z + (o.z - f.z) * t); o.s.rotation.set(0, 0, 0); o.s.scale.setScalar(.78 + .22 * t); }); }
    const sum = sacks.reduce((t, s) => t + (s.on ? s.v : 0), 0), T2 = r.scale.target; wantTilt = clamp((T2 - sum) * -.045, -.2, .2); cz.wait = true;
    later(() => { cz.wait = false; if (sum === T2) { cz.wait = true; const w = up.map(s => s.v).join(' plus '); say(`Balanced! ${w} makes ${T2}!`); goal(`${up.map(s => s.v).join(' + ')} = ${T2}`); later(() => cz.finish(), 1500); } else if (sum > T2) { api.no(null); goal(`${sum} is too heavy! Take a sack off. We need ${T2}`); } else { api.part(null); goal(sum ? `${sum} so far. We need ${T2}` : `Make ${T2} on the scale`); if (sum) say(`${sum}. We need ${T2}.`); } }, 650); }
  function scaleStart() { tell(`Make ${r.scale.target} on the scale`, `The stone weighs ${r.scale.target}. Put sacks on the other side until it is balanced!`); }

  /* puzzle 3: the balloon range - tap a balloon and the bubble blaster shoots it */
  const gz = pz.find(u => u.def.k === 'shoot'), aim = { on: false, t: 0, bal: [], shots: [], wait: false, miss: 0, round: 0, k: 0, x: 0, y: 3, z: 0, d: 5, look: 3 }; let blaster = null, wall = null, sign = null; const strip = q('.mr-strip');
  if (gz) { const p = gz.def; aim.x = p.x; aim.z = p.z; let k = kit(); k.rbox(2.6, .9, .55, '#f8fafc', 0, .45, 0); for (let i = 0; i < 6; i++) k.box(.2, .8, .57, '#ef4444', -1.05 + i * .42, .45, 0); k.box(2.8, .1, .75, '#b97a3f', 0, .94, 0, { t: 'plank' }); k.bake(scene, p.x, 0, p.z); k = kit(); k.cyl(.06, .08, 2.6, '#7a4a21', -1.9, 1.3, 0); [[.62, '#ef4444'], [.46, '#ffffff'], [.3, '#3b82f6'], [.13, '#fde047']].forEach((c, i) => k.cyl(c[0], c[0], .08, c[1], -1.9, 2.5, .06 + i * .025, { rx: Math.PI / 2, n: 24 })); sign = k.bake(scene, p.x, 0, p.z);
    k = kit(); k.cyl(.12, .15, .7, '#38bdf8', 0, 0, -.2, { rx: Math.PI / 2 }); k.cyl(.2, .13, .16, '#fde047', 0, 0, -.6, { rx: Math.PI / 2 }); k.ball(.2, '#f472b6', 0, .2, .05); k.rbox(.13, .32, .15, '#7c3aed', 0, -.2, .12); blaster = k.bake(scene, p.x, 1.15, p.z); blaster.rotation.y = -.7;
    k = kit(); for (let i = 0; i < 10; i++) k.box(1.2, 8, .16, i % 2 ? '#dbeafe' : '#bfdbfe', -5.4 + i * 1.2, 3.4, 0); for (let i = 0; i < 16; i++) k.cone(.3, .6, ['#f43f5e', '#fbbf24', '#22c55e', '#3b82f6'][i % 4], -5.4 + i * .72, 7, .16, { n: 4, rx: Math.PI }); wall = k.bake(scene, p.x, -9, p.z - 5.4); wall.visible = false; }
  const BALL = new T.SphereGeometry(.56, 24, 18), KNOT = new T.ConeGeometry(.1, .16, 8), BUB = new T.SphereGeometry(.17, 14, 10); bag.push(BALL, KNOT, BUB);
  const bubM = new T.MeshStandardMaterial({ color: '#7dd3fc', transparent: true, opacity: .75, roughness: .1, fog: false }); bag.push(bubM);
  const textTex = {}; const textOf = s => textTex[s] || (textTex[s] = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); x.font = `900 ${s.length > 1 ? 92 : 118}px "Trebuchet MS",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 18; x.lineJoin = 'round'; x.strokeStyle = '#1e293b'; x.strokeText(s, 80, 88); x.fillStyle = '#fff'; x.fillText(s, 80, 88); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; bag.push(t); return t; })());
  function shootStart() { aim.on = true; S.busy = true; P.path = null; mark.visible = false; endStick(); actB.hidden = true; root.classList.add('aim'); wall.visible = true; aim.round = 0; blaster.rotation.set(0, 0, 0); q('.mr-tip').classList.add('bye'); snd('whoosh'); later(rangeRound, 700); }
  const frame = n => { const cols = Math.min(n, cam.aspect < 1.2 ? 3 : cam.aspect < 1.5 ? 4 : 5), rows = Math.ceil(n / cols), t = Math.tan(cam.fov * Math.PI / 360), top = 1 - 2 * (strip.offsetTop + strip.offsetHeight + 6) / (root.clientHeight || 1), low = -.45, tall = (rows - 1) * 1.6 + 1.85, D = Math.max(10.1, (cols * 1.5 + .4 + (r.shoot.rounds[aim.round] && r.shoot.rounds[aim.round].move ? 1.3 : 0)) / (2 * t * cam.aspect), tall / (t * Math.max(.3, top - low))); /* the balloons fill the space between the task strip and the buddy */ aim.d = D - 5.1; aim.y = 2.55 + rows * .3; aim.look = aim.y - (top + low) / 2 * t * D; return [cols, rows]; };
  function rangeRound() { const R = r.shoot.rounds[aim.round], n = R.items.length; aim.k = 0; drawStrip(); const [cols, rows] = frame(n); aim.miss = 0; aim.wait = false; aim.n = n; aim.bal.forEach(b => scene.remove(b.g)); aim.bal = R.items.map((it, i) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: it.c, emissive: it.c, emissiveIntensity: .12, roughness: .25, fog: false }); bag.push(m); const b = new T.Mesh(BALL, m); b.scale.y = 1.12; const kn = new T.Mesh(KNOT, m); kn.position.y = -.68; g.add(b, kn);
      if (it.e || it.s) { const sm = new T.SpriteMaterial({ map: it.e ? picOf(it.e) : textOf(it.s), fog: false, toneMapped: false, depthWrite: false, depthTest: false }); bag.push(sm); const sp = new T.Sprite(sm); sp.scale.setScalar(it.e ? .82 : .86); sp.renderOrder = 5; g.add(sp); }
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols); g.position.set(aim.x + ((i % cols) - (inRow - 1) / 2) * 1.5, -2, aim.z - 4); scene.add(g); return { g, m, v: it.v, x: g.position.x, y: aim.y + ((rows - 1) / 2 - row) * 1.6, ph: i * 1.7, up: -i * .07, shake: 0, off: false }; });
    tell(R.prompt, R.say); }
  function drawStrip() { const R = r.shoot.rounds[aim.round]; strip.innerHTML = (R.row || []).map(e => `<span class="p">${env.art(e)}</span>`).join('') + (R.pic ? `<span class="p">${env.art(R.pic)}</span>` : '') + (R.dot ? `<span class="dot" style="background:${R.dot}"></span>` : '') + R.goals.map((g, i) => `<i class="${i < aim.k ? 'got' : i === aim.k ? 'now' : ''}">${R.show ? R.show[i] : i < aim.k ? '✓' : ''}</i>`).join(''); }
  function rangeFit() { const n = aim.n, [cols, rows] = frame(n); aim.bal.forEach((b, i) => { const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols); b.x = aim.x + ((i % cols) - (inRow - 1) / 2) * 1.5; b.y = aim.y + ((rows - 1) / 2 - row) * 1.6; }); }
  const rightOne = b => { const R = r.shoot.rounds[aim.round]; return !b.off && (R.any ? R.goals.includes(b.v) : b.v === R.goals[aim.k]); };
  function shootAt(px, py) { if (aim.wait) return; let hitB = null, bd = 1e9; for (const b of aim.bal) if (!b.off) { const [a, c] = screen(b.g.position.x, b.g.position.y, b.g.position.z), [e] = screen(b.g.position.x + .56, b.g.position.y, b.g.position.z), R0 = Math.max(26, (e - a) * 1.2), d = Math.hypot(a - px, c - py); if (d < R0 && d < bd) { bd = d; hitB = b; } }
    const to = new T.Vector3(); if (hitB) to.copy(hitB.g.position); else { const b = cv.getBoundingClientRect(); ndc.set((px - b.left) / b.width * 2 - 1, 1 - (py - b.top) / b.height * 2); ray.setFromCamera(ndc, cam); const k = (aim.z - 4.4 - ray.ray.origin.z) / ray.ray.direction.z; to.copy(ray.ray.origin).addScaledVector(ray.ray.direction, k); }
    aim.wait = true; blaster.lookAt(blaster.position.x * 2 - to.x, blaster.position.y * 2 - to.y, blaster.position.z * 2 - to.z); snd('shoot'); const o = new T.Mesh(BUB, bubM), from = blaster.position.clone(); scene.add(o); tween(260, t => { o.position.lerpVectors(from, to, t); o.scale.setScalar(1 + t * .8); }, () => { scene.remove(o); land(hitB, to); }); }
  function land(b, at) { aim.wait = false; if (!b) { burst(at.x, at.y, at.z, 4, ['#bae6fd'], 1.5); return; } const R = r.shoot.rounds[aim.round];
    if (!rightOne(b)) { b.shake = 1; aim.miss++; api.no(null); return; }
    b.off = true; b.g.visible = false; aim.miss = 0; aim.k++; burst(b.g.position.x, b.g.position.y, b.g.position.z, 16, ['#' + b.m.color.getHexString(), '#ffffff', '#fde047'], 4); api.part(null, aim.k < R.goals.length ? (R.call ? R.call[aim.k - 1] : '') : ''); drawStrip();
    if (aim.k === R.goals.length) { aim.wait = true; snd('chime'); if (R.done) say(R.done); later(() => { if (++aim.round < r.shoot.rounds.length) rangeRound(); else rangeEnd(); }, R.done ? 1700 : 900); } }
  function rangeEnd() { aim.on = false; root.classList.remove('aim'); aim.bal.forEach(b => { b.off = true; b.g.visible = false; }); snd('fanfare'); tween(700, t => { wall.position.y = -9 * t; }, () => { wall.visible = false; }); blaster.rotation.set(0, -.7, 0); blaster.position.set(gz.def.x, 1.15, gz.def.z); goal(M ? M.goalText() : `Find the lost things! ${S.found} of 5`); later(() => gz.finish(), 500); }
  function aimTick(dt) { if (!gz) return; aim.t = clamp(aim.t + (aim.on ? dt : -dt) / .7, 0, 1); if (!aim.on) return; wall.position.y += (0 - wall.position.y) * Math.min(1, dt * 7); const sx = aim.x, sz = aim.z + 1.15, m = Math.min(1, dt * 9); P.x += (sx - P.x) * m; P.z += (sz - P.z) * m; P.face = Math.PI; blaster.position.set(sx + .42, 1.42, aim.z + .75); me.userData.limbs[1].rotation.x = -1.5;
    for (const b of aim.bal) { if (b.off) continue; b.up = Math.min(1, b.up + dt * 1.6); const e = b.up < 0 ? 0 : hop(b.up); if (b.shake > 0) b.shake = Math.max(0, b.shake - dt * 1.6); b.g.position.set(b.x + Math.sin(P.t * 28) * .16 * b.shake + (r.shoot.rounds[aim.round] && r.shoot.rounds[aim.round].move ? Math.sin(P.t * .8) * .6 : Math.sin(P.t * .9 + b.ph) * .07), -2 + (b.y + 2) * e + Math.sin(P.t * 1.7 + b.ph) * .1, aim.z - 4); const help = aim.miss >= 1 && rightOne(b); b.g.scale.setScalar(help ? 1.1 + Math.sin(P.t * 8) * .1 : 1); b.m.emissiveIntensity = help ? .55 + Math.sin(P.t * 8) * .3 : .12; } }

  /* ---- the key riddle ---- */
  const digs = L.keys.filter(k => r.keys.includes(k.id)).map(k => { const g = kit(); g.cyl(.62, .72, .14, '#8f6238', 0, .05, 0, { t: 'dirt', n: 20 }); g.box(.8, .05, .16, '#fff', 0, .14, 0, { ry: .78 }); g.box(.8, .05, .16, '#fff', 0, .14, 0, { ry: -.78 }); const o = g.bake(scene, k.x, 0, k.z); o.visible = false; const u = { id: 'dig' + k.id, kind: 'dig', def: k, x: k.x, z: k.z, icon: '⛏️', g: o, dug: false }; u.on = () => S.phase === 'key' && !u.dug; u.act = () => dig(u); uses.push(u); return u; });
  const clueHtml = () => r.clues.map(c => `<li><span class="${c.yes ? 'yes' : 'not'}">${env.art(c.icon)}</span>${c.text}</li>`).join(''), clueSay = () => r.clues.map(c => c.text).join(' ');
  function riddle() { S.phase = 'key'; S.busy = true; digs.forEach(d => { d.g.visible = true; }); const c = card(`<h3>🔑 Where is the key?</h3><p>Look for a white ✖ in the right place.</p><ul class="mr-clues">${clueHtml()}</ul><div class="mr-row"><button class="btn">🏃 Let's go!</button></div>`); r.say = `You found all five! Now find the key. ${clueSay()}`; say(r.say); goal('Find the key! ' + r.clues.map(c => c.text).join(' ')); c.el.querySelector('.btn').addEventListener('click', () => { c.close(); snd('pop'); S.busy = false; S.idle = 0; }); }
  function dig(u) { S.busy = true; burst(u.x, .3, u.z, 16, ['#8f6238', '#b98a56'], 4); snd('bump'); later(() => { if (u.def.id !== r.key) { u.dug = true; u.g.visible = false; api.no(null); later(() => { say(`No key at ${u.def.nm}. Think again! ${clueSay()}`); S.busy = false; }, 1500); return; }
    u.dug = true; S.phase = 'door'; S.key = true; const sp = sprite('🔑', 1.3, true); scene.add(sp); snd('fanfare'); burst(u.x, 1, u.z, 24, STARS, 5); cheer(); tween(1500, t => { sp.position.set(u.x, .4 + ease(t) * 2.3, u.z); sp.scale.setScalar(1.3 * Math.min(1, (1 - t) * 6) + .001); }, () => scene.remove(sp)); q('.mr-key').classList.add('got'); digs.forEach(d => { d.g.visible = false; }); clearMist(.85); api.part(null); tell('Take the key to the big door!', `You found the key at ${u.def.nm}! Now run to the big door!`); later(() => { S.busy = false; }, 900); }, 450); }

  /* ---- the big door: key, code, place ---- */
  const dz = main.def.z + main.def.d / 2 + .9, dxx = main.def.x + (main.def.doorX || 0); const doorU = { id: 'door', kind: 'door', x: dxx, z: dz, icon: '🚪', reach: 2.4 }; doorU.on = () => S.phase === 'door' || S.phase === 'search' || S.phase === 'key'; doorU.act = () => { if (S.phase !== 'door') { snd('bump'); tween(350, t => { main.doors.forEach((d, i) => { d.rotation.y = Math.sin(t * 25) * .03 * (1 - t); }); }); say(M ? M.locked() : S.phase === 'key' ? 'It is locked. Find the key first!' : 'It is locked. Find the five lost things first!'); return; } if (M && !r.code.length) finale(); else codePad(); }; uses.push(doorU);
  const padlock = sprite('🔒', 1.05); padlock.position.set(dxx, 1.75, main.def.z + main.def.d / 2 + .45); scene.add(padlock);
  function codePad() { S.busy = true; let k = 0; const pad = r.pad; const c = card(`<h3>🔑 The key fits! Now the door code</h3><div class="mr-slots">${r.code.map(() => '<i>?</i>').join('')}</div><div class="mr-pad${pad.length === 4 ? ' four' : ''}">${pad.map((s, i) => `<button data-i="${i}" aria-label="${s[1]}">${env.art(s[0])}</button>`).join('')}</div>`), sl = c.el.querySelectorAll('.mr-slots i'), bs = [...c.el.querySelectorAll('.mr-pad button')]; r.say = 'The key fits! Now tap the door code in the same order!'; say(r.say); goal('Tap the door code in order');
    bs.forEach((b, i) => b.addEventListener('click', () => { if (k >= r.code.length) return; if (pad[i] !== r.code[k]) { api.no(b, () => bs[pad.indexOf(r.code[k])].classList.add('glow')); return; } bs.forEach(x => x.classList.remove('glow')); sl[k].innerHTML = env.pic(pad[i][0]); sl[k].classList.add('got'); k++; note(392 + k * 70); if (k === r.code.length) { api.part(null); snd('chime'); later(() => { c.close(); if (M) finale(); else where(); }, 800); } else api.part(b); })); }
  function where() { const c = card(`<h3>Last question. Where are we?</h3><div class="mr-found">${r.things.map(t => env.art(t.e)).join('')}</div><div class="mr-pad three">${r.guess.map(g => `<button data-g="${g[0]}">${env.art(g[2])}<small>${g[1]}</small></button>`).join('')}</div>`); r.say = `You found ${r.things.map(t => t.nm).join(', ')}. Where are we? ${r.guess.map(g => g[1]).join(', or ')}?`; say(r.say); goal('Where are we?'); const bs = [...c.el.querySelectorAll('[data-g]')]; bs.forEach(b => b.addEventListener('click', () => { if (b.dataset.g !== r.answer) { api.no(b, () => bs.find(x => x.dataset.g === r.answer).classList.add('glow')); return; } api.part(b); later(() => { c.close(); finale(); }, 500); })); }
  let show = null; // camera target during the finale
  function finale() { S.phase = 'end'; S.busy = true; S.over = true; P.path = null; const nm = L.nm || PLACES.find(p => p[0] === r.answer)[1]; const here = L.at || `at the ${nm}`; goal(`We are ${here}!`); tall.forEach(o => { if (o[0] > dz + 2) o[1].forEach(m => { m.visible = false; }); }); scene.remove(padlock); snd('fanfare'); lock.off = true; clearMist(1); show = { x: dxx, z: dz - .4 };
    const Z = main.def.z + .6, ch = new T.Group(); ch.position.set(dxx + 1.5, .1, Z); ch.scale.setScalar(1.5); scene.add(ch); let k = kit(); HIDE.chest[0](k); for (let i = 0; i < 22; i++) k.ball(.09, pick(['#fbbf24', '#fde047', '#38bdf8', '#f472b6', '#4ade80']), (Math.random() - .5) * .85, .55 + Math.random() * .14, (Math.random() - .5) * .45); k.bake(ch); const lid = new T.Group(); lid.position.set(0, .8, -.42); lid.rotation.x = -1.2; k = kit(); HIDE.chest[1](k); k.bake(lid); ch.add(lid);
    const fr = makeBuddy(T, kit, L.friend.spec); fr.position.set(dxx - 1.3, .1, Z - .5); fr.scale.setScalar(L.friend.spec === 'elephant' ? 1.15 : .9); scene.add(fr); const a0 = P.x, b0 = P.z; tween(700, t => { P.x = a0 + (dxx - a0) * t; P.z = b0 + (dz + 1.6 - b0) * t; P.face = Math.PI; });
    later(() => { snd('whoosh'); tween(1500, t => { const e = ease(t); main.doors[0].rotation.y = -e * 1.95; main.doors[1].rotation.y = e * 1.95; }); }, 750);
    later(() => { burst(dxx, 1.5, dz - 1, 40, STARS, 6); snd('sparkle'); const z0 = fr.position.z; tween(1500, t => { fr.position.z = z0 + (dz + .3 - z0) * t; fr.position.x = dxx - 1.3 * (1 - t * .15); fr.position.y = .1 + Math.abs(Math.sin(t * Math.PI * 4)) * .45; poseBuddy(fr, t * 3, 1); }, () => { party = fr; }); say(`Hooray! We are ${here}! ${L.friend.nm} is your new friend!`); }, 2100);
    later(() => { env.friend(L.friend.icon); burst(dxx, 2.4, dz, 40, STARS, 6); api.ok(null, 'You opened the treasure room!'); }, 7200); }
  let party = null;

  /* ---- cards over the game ---- */
  function card(html) { P.path = null; endStick(); actB.hidden = true; const el = document.createElement('div'); el.className = 'mr-card'; el.innerHTML = `<div class="mr-box">${html}</div>`; cards.appendChild(el); return { el, close() { el.remove(); } }; }
  function picture(sec, done) { S.busy = true; const c = card(`<h3>🔮 The magic picture</h3><div class="mr-pics">${r.things.map(t => `<span>${env.art(t.e)}<small>${t.nm}</small></span>`).join('')}</div><div class="mr-time"><i style="animation-duration:${sec}s"></i></div>`); let ended = false; const end = () => { if (ended || dead) return; ended = true; snd('whoosh'); c.el.classList.add('bye'); later(() => { c.close(); S.busy = false; done(); }, 380); }; later(end, sec * 1000); }
  q('[data-a=eye]').addEventListener('click', () => { if (S.busy) return; if (M) { if (M.eye) M.eye(); return; } if (S.phase !== 'search') return; S.looks++; if (S.looks > 2) api.slip(.5); say('Look again!'); picture(4, () => { S.idle = 0; }); });
  function targets() { if (M && (S.phase !== 'door' || M.blocked && M.blocked())) return M.targets(); if (S.phase === 'search') return uses.filter(u => u.on() && (u.kind === 'puzzle' || u.kind === 'spot' && u.has.t === 'thing')); if (S.phase === 'key') return digs.filter(d => d.def.id === r.key); if (S.phase === 'door') return [doorU]; return []; }
  const nearest = l => l.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; let guideT = 0, guideU = null;
  q('[data-a=hint]').addEventListener('click', () => { if (S.busy) return; const t = nearest(targets()); if (!t) return; if (S.phase === 'key') { say(clueSay()); if (!S.keyHint) { S.keyHint = true; return; } } if (M && M.hint) M.hint(); guideU = t; guideT = 6; snd('sparkle'); if (S.phase !== 'key') say('Follow the yellow arrow!'); });

  /* ---- controls: drag = joystick, tap = go there, keys = steer ---- */
  const key = {}, joy = { x: 0, z: 0, on: false }; let ptr = null;
  const endStick = () => { ptr = null; joy.on = false; joy.x = joy.z = 0; stick.hidden = true; };
  const down = e => { if (aim.on) { shootAt(e.clientX, e.clientY); return; } if (S.busy || ptr) return; ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } };
  const moveP = e => { if (!ptr || e.pointerId !== ptr.id) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y, d = Math.hypot(dx, dy); if (!joy.on && d > 14) { joy.on = true; P.path = null; P.then = null; const b = root.getBoundingClientRect(); stick.hidden = false; stick.style.left = ptr.x - b.left + 'px'; stick.style.top = ptr.y - b.top + 'px'; q('.mr-tip').classList.add('bye'); } if (joy.on) { const m = Math.min(1, d / 55); joy.x = dx / (d || 1) * m; joy.z = dy / (d || 1) * m; stick.firstElementChild.style.transform = `translate(${joy.x * 42}px,${joy.z * 42}px)`; } };
  const up = e => { if (!ptr || e.pointerId !== ptr.id) return; const tap = !joy.on && e.type === 'pointerup'; endStick(); if (tap && !S.busy) tapAt(e.clientX, e.clientY); };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', moveP); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const ray = new T.Raycaster(), ndc = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(), prj = new T.Vector3();
  const screen = (x, y, z) => { prj.set(x, y, z).project(cam); const b = cv.getBoundingClientRect(); return [b.left + (prj.x + 1) / 2 * b.width, b.top + (1 - prj.y) / 2 * b.height]; };
  function tapAt(x, y) { let best = null, bd = 58; for (const u of uses) if (u.on()) { const [a, b] = screen(u.x, u.kind === 'door' ? 1.6 : .6, u.z), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = u; } } if (best) { goUse(best); return; } const b = cv.getBoundingClientRect(); ndc.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); ray.setFromCamera(ndc, cam); if (ray.ray.intersectPlane(ground, hit)) goTo(clamp(hit.x, -L.X + .5, L.X - .5), clamp(hit.z, -L.Z + .5, L.Z - .5)); }
  function goTo(x, z, then) { const p = grid.path(P.x, P.z, x, z); P.path = p.pts.slice(1); P.then = then || null; const e = p.pts[p.pts.length - 1]; mark.position.set(e[0], .13, e[1]); mark.visible = true; mark.scale.setScalar(1); q('.mr-tip').classList.add('bye'); }
  function goUse(u) { if (Math.hypot(u.x - P.x, u.z - P.z) < (u.reach || REACH) - .15) { P.path = null; use(u); } else goTo(u.x, u.z, u); }
  function use(u) { if (S.busy || !u.on()) return; P.face = Math.atan2(u.x - P.x, u.z - P.z); u.act(); }
  let cand = null; actB.addEventListener('click', () => { if (cand) use(cand); });
  const kd = e => { if (e.target && /INPUT|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (/^arrow/.test(k)) e.preventDefault(); if ((k === ' ' || k === 'enter') && !S.busy) { e.preventDefault(); if (cand && !e.repeat) use(cand); else if (M && M.jump) jump(); return; } key[k] = 1; }, ku = e => { key[e.key.toLowerCase()] = 0; }, blur = () => { for (const k in key) key[k] = 0; endStick(); };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', blur); cleanup.push(() => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', blur); });
  const jumpB = q('.mr-jump'); function jump() { if (S.busy || P.y > 0) return; P.vy = 6.4; P.y = .01; snd('pop'); } jumpB.addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
  let cheerT = 0; function cheer() { cheerT = 1; }

  /* coins on the paths */
  const coins = []; { const k = kit(); k.cyl(.24, .24, .07, '#fbbf24', 0, 0, 0, { rx: Math.PI / 2, n: 20 }); k.cyl(.16, .16, .09, '#fde68a', 0, 0, 0, { rx: Math.PI / 2, n: 20 }); const proto = k.bake(null); L.coins.forEach(p => { if ((r.hurdles || []).some(h => Math.hypot(h.x - p[0], h.z - p[1]) < .9) || sol.some(s => hits(s, p[0], p[1], .3))) return; const c = proto.clone(); c.position.set(p[0], .65, p[1]); scene.add(c); coins.push(c); }); cleanup.push(() => track(proto)); }

  /* ---- size, camera, main loop ---- */
  let wide = 1; const fit = () => { const w = root.clientWidth || 1, h = root.clientHeight || 1; ren.setSize(w, h, false); cam.aspect = w / h; wide = clamp(1.25 / cam.aspect, .92, 1.6); cam.updateProjectionMatrix(); setMist(); if (aim.on && aim.n) { rangeFit(); } }; fit(); addEventListener('resize', fit); cleanup.push(() => removeEventListener('resize', fit));
  const C = { x: P.x, z: P.z, h: 11, b: 11, y: .9 }; let swoop = calm ? 1 : 0, raf = 0, last = 0, slow = 0, frames = 0, stepT = 0, dust = 0;
  function step(x, z) { x = clamp(x, -L.X + RAD, L.X - RAD); z = clamp(z, -L.Z + RAD, L.Z - RAD); if (!sol.some(s => hits(s, x, z, RAD))) { P.x = x; P.z = z; return true; } return false; }
  function tick(dt) {
    P.t += dt; let vx = 0, vz = 0;
    if (!S.busy) { vx = (key.arrowright || key.d ? 1 : 0) - (key.arrowleft || key.a ? 1 : 0); vz = (key.arrowdown || key.s ? 1 : 0) - (key.arrowup || key.w ? 1 : 0); if (vx || vz) { const m = Math.hypot(vx, vz); vx /= m; vz /= m; P.path = null; P.then = null; q('.mr-tip').classList.add('bye'); } else if (joy.on) { vx = joy.x; vz = joy.z; } }
    if (P.y > 0) { P.vy -= 17 * dt; P.y = Math.max(0, P.y + P.vy * dt); } if (P.slow > 0) P.slow -= dt; const v = P.slow > 0 ? 2.8 : 5.6; if (P.path && !S.over && (!S.busy || tz && tz.live)) { if (!P.path.length) { P.path = null; mark.visible = false; const u = P.then; P.then = null; if (u && Math.hypot(u.x - P.x, u.z - P.z) < (u.reach || REACH) + .5) use(u); } else { const [a, b] = P.path[0], d = Math.hypot(a - P.x, b - P.z); if (d < v * dt + .02) { P.x = a; P.z = b; P.path.shift(); } vx = (a - P.x) / (d || 1); vz = (b - P.z) / (d || 1); } }
    const m = Math.min(1, Math.hypot(vx, vz)); if (m > .08) { const nx = P.x + vx * v * dt, nz = P.z + vz * v * dt; if (P.path) { P.x = nx; P.z = nz; } else if (!step(nx, nz) && !step(nx, P.z) && !step(P.x, nz)) { /* slide around round things */ const s = Math.sign(vx * .3 + vz * .7) || 1; step(P.x - vz * s * v * dt * .7, P.z + vx * s * v * dt * .7) || step(P.x + vz * s * v * dt * .7, P.z - vx * s * v * dt * .7); }
      let da = Math.atan2(vx, vz) - P.face; da = Math.atan2(Math.sin(da), Math.cos(da)); P.face += da * Math.min(1, dt * 13); stepT += dt * m; if (stepT > .24) { stepT = 0; if (env.Sound.on) try { env.Sound.tone(150 + Math.random() * 60, 0, .06, { type: 'triangle', vol: .05 }); } catch (e) { } if (++dust % 2 && !calm) burst(P.x, .08, P.z, 1, ['#e8d3ad'], .9); } }
    P.sp += (m - P.sp) * Math.min(1, dt * 12); if (m < .08 && !P.path) mark.visible = false; if (mark.visible) mark.scale.setScalar(1 + Math.sin(P.t * 7) * .12);
    const inB = blds.find(b => b.inside(P.x, P.z)); me.position.set(P.x, (inB ? .08 : 0) + P.y, P.z); if (M) M.tick(dt, vx, vz, m); me.rotation.y = P.face; poseBuddy(me, P.t, P.sp); if (cheerT > 0) { cheerT -= dt; me.position.y += Math.abs(Math.sin(cheerT * 9)) * .5; me.userData.limbs[0].rotation.x = me.userData.limbs[1].rotation.x = -2.8; } if (party) { party.position.y = .02 + Math.abs(Math.sin(P.t * 5)) * .35; me.position.y = Math.abs(Math.cos(P.t * 5)) * .35; me.userData.limbs[0].rotation.x = me.userData.limbs[1].rotation.x = party.userData.limbs[0].rotation.x = party.userData.limbs[1].rotation.x = -2.8; me.rotation.y = .35; party.rotation.y = 0; }
    // buildings open up when the buddy is inside, and fade when it is behind
    for (const b of blds) { const c = b.inside(P.x, P.z) || (S.over && b === main) ? 1 : 0; b.cut += (c - b.cut) * Math.min(1, dt * 7); const e = b.cut; b.roof.position.y = e * 5; b.front.scale.y = b === main ? 1 : 1 - .86 * e; b.back.scale.y = 1 - .45 * e; b.roof.visible = e < .93; b.root.visible = !(S.over && b !== main && b.def.z > main.def.z); const gh = b.behind(P.x, P.z) ? .28 : 1; b.ghost += (gh - b.ghost) * Math.min(1, dt * 8); const o = b.ghost; if (Math.abs((b.op || 1) - Math.min(o, 1)) > .004 || b.rc !== e) { b.op = o; b.rc = e; const tr = o < .985; b.mats.forEach(q2 => { if (q2.transparent !== tr) { q2.transparent = tr; q2.depthWrite = !tr; q2.needsUpdate = true; } q2.opacity = tr ? o : 1; }); b.roof.children.forEach(x => { const t2 = tr || e > .02; if (x.material.transparent !== t2) { x.material.transparent = t2; x.material.needsUpdate = true; } x.material.opacity = Math.min(o, 1 - e); }); } }
    // camera
    const t = show || P, inside = inB && !S.over ? 1 : 0, back = (inside ? 7.8 : show ? 10 : 12.4) * wide, high = (inside ? 9.8 : show ? 5 : 11) * wide; C.x += (t.x - C.x) * Math.min(1, dt * 5); C.z += (t.z - C.z) * Math.min(1, dt * 5); C.b += (back - C.b) * Math.min(1, dt * 2.6); C.h += (high - C.h) * Math.min(1, dt * 2.6); if (swoop < 1) swoop = Math.min(1, swoop + dt / 2.6); const s = 1 - ease(swoop); cam.position.set(C.x + s * 14, C.h + s * 12, C.z + C.b + s * 9); cam.lookAt(C.x, C.y + (show ? .9 : 0), C.z - (show || inside ? 1.1 : 2.4)); aimTick(dt); nearFence.forEach(o => { o.visible = aim.t < .3; }); if (sign) sign.visible = aim.t < .3; if (aim.t > 0) { const e = ease(aim.t), tx = aim.x, ty = aim.look, tz2 = aim.z - 4; cam.position.lerp(prj.set(tx, aim.look + .85, aim.z + 1.1 + aim.d), e); const lx = C.x + (tx - C.x) * e, ly = C.y + (ty - C.y) * e, lz = C.z - 2.4 + (tz2 - C.z + 2.4) * e; cam.lookAt(lx, ly, lz); }
    sun.position.set(C.x - 13, 24, C.z + 12); sun.target.position.set(C.x, 0, C.z);
    // things that move by themselves
    if (sails && !calm) sails.rotation.z -= dt * .8; if (water) water.material.color.setHSL(.555, .72, .5 + Math.sin(P.t * 1.6) * .025); if (!calm && puffs.length && (puffT += dt) > .22) { puffT = 0; const f = pick(puffs); if (bits.length < 60) { burst(f[0], f[1], f[2], 1, f[3], 1.2); const b = bits[bits.length - 1]; b.g = -.6; b.vx *= .15; b.vz *= .15; b.l = 1.5; } } clouds.forEach(c => { c.position.x += dt * .5; if (c.position.x > 48) c.position.x = -48; });
    for (const b of birds) { const dp = Math.hypot(b.x - P.x, b.z - P.z), scared = dp < 1.7; if (scared) { const a = Math.atan2(b.x - P.x, b.z - P.z); b.tx = b.x + Math.sin(a) * 2; b.tz = b.z + Math.cos(a) * 2; b.w = .4; } else if ((b.w -= dt) < 0) { b.w = 1.5 + Math.random() * 3; b.tx = b.hx + (Math.random() * 2 - 1) * b.r; b.tz = b.hz + (Math.random() * 2 - 1) * b.r; } const dx = b.tx - b.x, dz2 = b.tz - b.z, d = Math.hypot(dx, dz2); if (d > .1) { const sp = (scared ? 4 : 1) * dt, nx = b.x + dx / d * sp, nz = b.z + dz2 / d * sp; if (Math.abs(nx) < L.X - .4 && Math.abs(nz) < L.Z - .4 && !sol.some(s2 => hits(s2, nx, nz, .25))) { b.x = nx; b.z = nz; } else b.w = 0; b.g.rotation.y = Math.atan2(dx, dz2); b.g.position.set(b.x, Math.abs(Math.sin(P.t * (scared ? 20 : 9))) * (scared ? .22 : .05), b.z); } else b.g.rotation.x = Math.max(0, Math.sin(P.t * 5 + b.hx)) * .35; }
    for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.rotation.y = P.t * 3; if (Math.hypot(c.position.x - P.x, c.position.z - P.z) < .8) { scene.remove(c); coins.splice(i, 1); S.coins++; q('.mr-coins b').textContent = S.coins; snd('step'); burst(c.position.x, .8, c.position.z, 5, ['#fde047'], 3); } }
    tiles.forEach((n, i) => { if (n.hold > 0) n.hold -= dt; else n.v = Math.max(0, n.v - dt * 4); const help = tileWrong >= 1 && tileListen && r.seq[tileK] === i; n.m.material.emissiveIntensity = .06 + n.v * 1.1 + (help ? .45 + Math.sin(P.t * 8) * .3 : 0); n.m.position.y = .06 - n.v * .04; }); tilesTick();
    if (beam) { tilt += ((cz.live || cz.solved ? wantTilt : -.2) * -1 - tilt) * Math.min(1, dt * 4); beam.rotation.z = tilt; beam.children.forEach((c, i) => { if (i) c.rotation.z = -tilt; }); }
    for (let i = tw.length - 1; i >= 0; i--) { const a = tw[i]; a.t += dt; const k = Math.min(1, a.t / a.d); a.f(k); if (k >= 1) { tw.splice(i, 1); if (a.done) a.done(); } }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.l -= dt; b.vy -= (b.g === undefined ? 11 : b.g) * dt; b.o.position.x += b.vx * dt; b.o.position.y = Math.max(.05, b.o.position.y + b.vy * dt); b.o.position.z += b.vz * dt; b.o.scale.setScalar(Math.max(.01, b.l)); if (b.l <= 0) { scene.remove(b.o); bits.splice(i, 1); } }
    // the action button, idle help and the arrow
    cand = null; if (!S.busy) { let bd = 9; for (const u of uses) if (u.on()) { const d = Math.hypot(u.x - P.x, u.z - P.z); if (d < (u.reach || REACH) && d < bd) { bd = d; cand = u; } } } const id = cand ? cand.id : ''; if (actB.dataset.u !== id || actB.hidden === !!cand) { actB.dataset.u = id; actB.hidden = !cand; if (cand) actB.innerHTML = env.pic(cand.icon); }
    if (cand && cand.g && cand.kind === 'spot' && !calm) cand.g.rotation.y = Math.sin(P.t * 14) * .05;
    if (!S.busy && S.phase === 'search' && !pz.some(u => u.live) || M && !S.busy && S.phase === 'hunt') { S.idle += dt; if (S.idle > 20) { const n = nearest(targets()); if (n && Math.floor(S.idle * 2) !== Math.floor((S.idle - dt) * 2)) burst(n.x, 1.3, n.z, 4, STARS, 3); } }
    if (guideT > 0 && guideU && !S.busy) { guideT -= dt; guide.visible = guideU.on(); guide.position.set(P.x, 2.5 + Math.sin(P.t * 6) * .12, P.z); guide.rotation.y = Math.atan2(guideU.x - P.x, guideU.z - P.z); } else guide.visible = false;
  }
  function loop(now) { if (dead) return; raf = requestAnimationFrame(loop); if (!cv.isConnected) { stop(); return; } const ms = now - (last || now); last = now; if (env.paused() || document.hidden) return; tick(Math.min(.05, ms / 1000)); ren.render(scene, cam);
    // on slow devices: fewer pixels first, then no shadows
    if (ms > 0 && ms < 400) { slow += ms; if (++frames === 50) { const avg = slow / 50; slow = frames = 0; if (avg > 30) { if (pr > 1) { pr = Math.max(1, pr - .5); ren.setPixelRatio(pr); fit(); } else if (sun.castShadow) { sun.castShadow = false; } else if (pr > .7) { pr = .7; ren.setPixelRatio(pr); fit(); } } } } }
  function stop() { if (dead) return; dead = true; cancelAnimationFrame(raf); cleanup.forEach(f => { try { f(); } catch (e) { } }); track(scene); new Set(bag).forEach(o => { try { o.dispose(); } catch (e) { } }); Object.values(bitM).forEach(m => m.dispose()); ren.dispose(); try { ren.forceContextLoss(); } catch (e) { } cv.remove(); }
  api.onClean(stop);
  if (W.BI_DEBUG) W.BI_DEBUG.run = { r, S, P, L, uses, goUse, use, aim, screen, tileReady: () => tileListen, tiles, sacks, blds, ren, step: tick, get grid() { return grid; } };
  raf = requestAnimationFrame(loop);

  /* ---- story ---- */
  if (L.mission) M = MR.mission({ T, W, scene, ren, cam, kit, L, r, S, P, uses, sol, me, blds, main, env, api, root, q, cv, later, tween, burst, snd, note, say, tell, goal, card, sprite, label, makeBuddy: (look, shirt) => makeBuddy(T, kit, look, shirt), poseBuddy, picture, collect, showSymbol, clearMist, cheer, codePad, lidMove, STARS, hits, pool, doorU, padlock, gz, aim, calm, jumpB, track, regrid: () => { grid = makeGrid(L, sol); }, path: (a, b, c, d) => grid.path(a, b, c, d), goTo, use });
  if (W.BI_DEBUG && M) W.BI_DEBUG.run.M = M;
  goal('Mystery World: ? ? ?'); if (M) { later(M.start, calm ? 900 : 2700); return; }
  later(() => picture(r.peek, () => { S.phase = 'search'; tell('Find the lost things! 0 of 5', 'The picture is gone! Run and find those five things. Open boxes, look in the houses, and look behind them too!'); }), calm ? 900 : 2700);
};
/* the worlds and missions of levels 21-50 live in their own files and use these */
MR.lib = { rnd, pick, shuffle, sample, clamp, SITE, PLANS, PROPS, SITES, TREES, STYLES, LOOKS, HIDE, LAYOUTS, GROUPS, SYMS, TILES, BCOL, BPIC, WORDS, world, bird, stones, at2, shootPlan, REACH };
})(typeof window !== 'undefined' ? window : globalThis);
