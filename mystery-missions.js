/* Mystery Runner, levels 21-50: the four missions (chase, rescue, detective, escape) and the levels that join two.
   Part 1 makes the level plans and has no 3D in it, so it can be checked without a browser. Part 2 plays them. */
(function (W) {
'use strict';
const MR = W.MysteryRunner, { rnd, pick, shuffle, sample, clamp, SYMS, BCOL, BPIC, shootPlan, REACH } = MR.lib;
const PI = Math.PI;

/* =====================================================================
   PART 1 - PLANS
   ===================================================================== */
/* small steps up: [levels 21-30, 31-40, 41-50] */
const EASY = { suspects: [4, 5, 6], clues: [2, 3, 3], order: [3, 4, 4], back: [3, 3, 4], sum: [10, 12, 15], follow: [2, 2, 3], homes: [3, 3, 4], boxes: [1, 1, 2], lever: [8, 10, 12] };
const BABIES = [['chick', '🐥', 'chick'], ['piglet', '🐷', 'piglet'], ['cub', '🦁', 'lion cub'], ['🐰', '🐰', 'bunny'], ['🐼', '🐼', 'little panda'], ['mouse', '🐭', 'little mouse'], ['🐨', '🐨', 'little koala'], ['penguin', '🐧', 'little penguin'], ['frog', '🐸', 'little frog'], ['dog', '🐶', 'puppy'], ['cat', '🐱', 'kitten'], ['owl', '🦉', 'little owl']];
const PEOPLE = [['🐼', '🐼', 'Panda'], ['🐨', '🐨', 'Koala'], ['🦊', '🦊', 'Fox'], ['cat', '🐱', 'Cat'], ['bear', '🐻', 'Bear'], ['dog', '🐶', 'Dog'], ['piglet', '🐷', 'Pig'], ['mouse', '🐭', 'Mouse'], ['frog', '🐸', 'Frog'], ['penguin', '🐧', 'Penguin'], ['🐯', '🐯', 'Tiger'], ['monkey', '🐵', 'Monkey']];
const HATS = [['red', '#ef4444'], ['blue', '#2563eb'], ['yellow', '#facc15']], SCARVES = [['green', '#16a34a'], ['pink', '#ec4899']];
const OPP = [['☀️', 'day', '🌙', 'night'], ['🔥', 'hot', '❄️', 'cold'], ['😊', 'happy', '😢', 'sad'], ['🐘', 'big', '🐭', 'small'], ['⬆️', 'up', '⬇️', 'down'], ['🐇', 'fast', '🐢', 'slow']];
const MIX = [['orange', '#f97316', 0, 1], ['green', '#22c55e', 1, 2], ['purple', '#a855f7', 0, 2]], PAINT = [['red', '#ef4444'], ['yellow', '#facc15'], ['blue', '#2f7df6']];

/* new balloon tasks */
function moreShoot(kind) {
  const paint = its => { const cs = shuffle(BCOL); return shuffle(its).map((x, i) => Object.assign({ c: cs[i % cs.length][0] }, x)); }, num = v => ({ s: String(v), v });
  if (kind === 'move') { const s = shootPlan('picture'); s.kind = kind; s.rounds.forEach(R => { R.move = true; R.say = 'The balloons are moving! ' + R.say; }); return s; }
  if (kind === 'pattern') return { kind, rounds: [0, 1, 2].map(n => { const [a, b, c] = sample(BPIC, 3), row = n < 2 ? [a, b, a, b] : [a, a, b, a, a], go = n < 2 ? a : b; return { row: row.map(x => x[0]), items: paint([go, go === a ? b : a, c].map(x => ({ e: x[0], v: x[0] }))), goals: [go[0]], show: ['?'], prompt: 'What comes next?', say: `${n ? '' : 'Tap to shoot! '}${row.map(x => x[1]).join(', ')}. What comes next?`, done: `Yes! The ${go[1]}!` }; }) };
  if (kind === 'odd') { const e = rnd(0, 1), good = sample(e ? [2, 4, 6, 8, 10] : [1, 3, 5, 7, 9], 3), bad = sample(e ? [1, 3, 5, 7, 9] : [2, 4, 6, 8, 10], 3), w = e ? 'even' : 'odd'; return { kind, odd: !e, rounds: [{ any: true, items: paint(good.concat(bad).map(num)), goals: good, prompt: `Pop the ${w} numbers!`, say: `Tap to shoot! Pop the ${w} numbers. ${e ? 'Two, four, six, eight and ten are even.' : 'One, three, five, seven and nine are odd.'}` }] }; }
  if (kind === 'opposite') { const ps = sample(OPP, 6); return { kind, rounds: [0, 1, 2].map(n => { const p = ps[n], f = rnd(0, 1), q = f ? [p[2], p[3]] : [p[0], p[1]], a = f ? [p[0], p[1]] : [p[2], p[3]], more = [ps[3], ps[4], ps[5]].map(x => x[rnd(0, 1) * 2]); return { pic: q[0], items: paint([a[0]].concat(more).map(x => ({ e: x, v: x }))), goals: [a[0]], show: ['?'], prompt: `The opposite of ${q[1]}?`, say: `${n ? '' : 'Tap to shoot! '}What is the opposite of ${q[1]}?`, done: `${q[1]} and ${a[1]}!` }; }) }; }
  // two balloons that make ten
  const as = sample([1, 2, 3, 4], 2); return { kind: 'ten', rounds: as.map((a, n) => { const b = 10 - a, more = []; for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (more.length < 3 && v !== a && v !== b && !more.includes(10 - v)) more.push(v); return { any: true, items: paint([a, b].concat(more).map(num)), goals: [a, b], prompt: 'Pop two that make 10!', say: `${n ? 'Again! ' : 'Tap to shoot! '}Find two numbers that make ten!`, done: `${a} plus ${b} is ten!` }; }) };
}
const SHOTS = ['move', 'pattern', 'odd', 'opposite', 'ten'];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* suspects with a hat, glasses, a scarf; the clues fit exactly one, and every clue rules somebody out */
const fits = (c, s) => c.k === 'hat' ? (c.val ? s.hat === c.val : (s.hat !== null) === c.yes) : c.k === 'scarf' ? (c.val ? s.scarf === c.val : (s.scarf !== null) === c.yes) : c.k === 'big' ? s.big === c.yes : s.glasses === c.yes;
function suspectPlan(g, v, skip) {
  const n = EASY.suspects[g], nc = EASY.clues[g];
  for (;;) {
    const list = sample(PEOPLE.filter(p => p[1] !== skip), n).map(p => ({ spec: p[0], icon: p[1], nm: p[2], hat: pick(['red', 'blue', 'yellow', null]), glasses: Math.random() < .5, scarf: pick(['green', 'pink', null]), big: v === 2 && Math.random() < .5 }));
    const who = rnd(0, n - 1), s = list[who], all = [];
    if (s.hat) all.push({ k: 'hat', val: s.hat, yes: true, icon: '🧢', text: `The one we look for wears a ${s.hat} hat.` }); else if (v) all.push({ k: 'hat', yes: false, icon: '🧢', text: 'The one we look for has no hat.' });
    if (s.scarf) all.push({ k: 'scarf', val: s.scarf, yes: true, icon: '🧣', text: `The one we look for has a ${s.scarf} scarf.` }); else if (v) all.push({ k: 'scarf', yes: false, icon: '🧣', text: 'The one we look for has no scarf.' });
    if (s.glasses || v) all.push({ k: 'glasses', yes: s.glasses, icon: '👓', text: s.glasses ? 'The one we look for wears glasses.' : 'The one we look for has no glasses.' });
    if (v === 2) all.push({ k: 'big', yes: s.big, icon: s.big ? '🐘' : '🐜', text: s.big ? 'The one we look for is tall.' : 'The one we look for is small.' });
    if (all.length < nc) continue; const clues = sample(all, nc); let left = list, ok = true;
    for (const c of clues) { const next = left.filter(x => fits(c, x)); if (next.length === left.length) { ok = false; break; } left = next; }
    if (ok && left.length === 1) return { list, who, clues };
  }
}
/* which baby lives where */
function homePlan(L, g, v, joined) {
  const babies = sample(BABIES.filter(b => b[1] !== L.friend.icon), 5).map(b => ({ spec: b[0], e: b[1], nm: b[2] })); let homes;
  if (joined) { const y = L.rooms[5]; homes = [['⭐', 'star'], ['🌙', 'moon'], ['💙', 'heart']].map((h, i) => ({ x: y.x + (i - 1) * 4.2, z: y.z + y.hd - 1.5, icon: h[0], nm: `the ${h[1]} house` })); }
  else homes = sample(L.keys, EASY.homes[g]).map(k => ({ x: k.x, z: k.z, icon: k.icon, nm: k.nm, yes: k.yes }));
  const used = []; homes.forEach((h, i) => { let n; do n = rnd(4, EASY.sum[g]); while (used.includes(n)); used.push(n); h.num = n; h.i = i; });
  const at = shuffle([0, 1, 2, 3, 4]); at.forEach((b, i) => { babies[b].home = i < homes.length ? i : rnd(0, homes.length - 1); });
  babies.forEach(b => { const h = homes[b.home]; if (v === 1) { const a = rnd(1, h.num - 1); b.sum = [a, h.num - a]; b.text = `${a} + ${h.num - a}`; b.say = `My house number is ${a} plus ${h.num - a}.`; } else if (v === 2) { b.text = h.yes.replace(/^It is/, 'My home is'); b.say = b.text; } else { b.text = 'Where do I live?'; b.say = 'Do you remember where I live?'; } });
  return { babies, homes, v, max: joined ? 5 : EASY.follow[g] };
}
/* where the runner stops, and what lies on the way */
function chasePlan(L, g, v, legs) {
  const pool = L.keys.map(k => [k.x, k.z]).concat(L.coins), pod = L.puzzles[0].podium, end = [pod[0] + (pod[0] > 0 ? -1 : 1) * .2, pod[1] - 2.6]; let stops;
  for (let t = 0; ; t++) { stops = []; let p = L.start; for (let i = 0; i < legs; i++) { const o = pool.filter(q => { const d = far(p, q); return d > (i ? 8 : 5) - t * .02 && d < (i ? 24 : 11) + t * .02 && !stops.includes(q) && far(q, end) > 5; }); if (!o.length) break; p = pick(o); stops.push(p); } if (stops.length === legs) break; }
  const hurdles = sample(L.coins.filter(c => far(c, L.start) > 2.5 && !stops.some(s => far(s, c) < 1.8)), 6).map((c, i) => ({ x: c[0], z: c[1], k: i % 2 ? 'log' : 'puddle' }));
  return { stops, end, hurdles, n: v === 2 ? EASY.back[g] : EASY.order[g], v };
}
/* five rooms: what opens each door */
function roomPlan(L, g, v, joined) {
  const three = [['levers', 'boxes', 'pattern'], ['mix', 'levers', 'boxes'], ['boxes', 'mix', 'levers']][joined ? (g === 1 ? 1 : 0) : v].slice(), kinds = []; for (let i = 0; i < 5; i++) kinds.push(i === L.shootRoom ? 'shoot' : three.length ? three.shift() : joined ? 'pattern' : 'code');
  if (joined && g === 2) kinds[4] = 'mix';
  const rooms = kinds.map(k => {
    if (k === 'levers') { if (v === 2) { const n = rnd(5, EASY.lever[g]), a = rnd(1, Math.ceil(n / 2) - 1), nums = [a, n - a]; let c; do c = rnd(1, 9); while (nums.includes(c) || c + a === n || c * 2 === n && 0 || c === n); nums.push(c); return { k, mode: 'sum', sum: n, nums: shuffle(nums) }; } return { k, mode: v ? 'lamps' : 'order', order: shuffle([0, 1, 2]) }; }
    if (k === 'boxes') { const m = EASY.boxes[g]; return { k, boxes: m === 2 ? [[-1, 1], [1, 1]] : g ? [[-1, 1]] : [[0, 1]], marks: m === 2 ? [[-1, -1], [1, -1]] : g ? [[1, -1]] : [[0, -1]] }; }
    if (k === 'pattern') { const [a, b, c] = sample(BPIC, 3), row = g === 0 ? [a, b, a, b, a] : pick([[a, a, b, a, a], [a, b, c, a, b]]), ans = g === 0 ? b : row[1] === a ? b : c; return { k, row: row.map(x => x[0]), ans: ans[0], pads: shuffle([a[0], b[0], c[0]]), names: row.map(x => x[1]) }; }
    if (k === 'mix') { const m = pick(MIX); return { k, nm: m[0], col: m[1], need: [m[2], m[3]] }; }
    if (k === 'code') { const pad = sample(SYMS, g ? 6 : 4); return { k, code: sample(pad, g ? 3 : 2), pad }; } return { k };
  });
  return { rooms };
}

MR.planMission = function (l, L) {
  const g = clamp(Math.floor((l - 20) / 10), 0, 2), v = L.v || 0, ms = L.mission.split('+'), has = m => ms.includes(m), joined = ms.length > 1;
  const r = { type: 'run', lvl: l, world: L.id, mission: L.mission, v, g, things: [], decoys: [], hide: {}, code: [], pad: [], keys: [], key: null, clues: [], seq: [], scale: null, guess: [], answer: L.id, shoot: moreShoot(SHOTS[(l - 20) % 5]), prompt: 'Mystery World: ? ? ?', say: 'A new mystery world!', sig: 'run' + l + Math.random() };
  if (has('chase')) { r.chase = chasePlan(L, g, v, joined ? 3 : 4); r.hurdles = r.chase.hurdles; }
  if (has('rescue')) { r.rescue = homePlan(L, g, v, joined); r.things = r.rescue.babies.map(b => ({ e: b.e, nm: b.nm })); }
  if (has('detective')) { r.detective = suspectPlan(g, joined ? 0 : v, L.friend.icon); const nc = r.detective.clues.length; r.finds = nc === 2 ? ['clue', 'code', 'clue', 'code', 'code'] : ['clue', 'code', 'clue', 'code', 'clue']; r.things = r.finds.map(() => ({ e: '📜', nm: 'clue' })); r.detective.at = detectiveSpots(L, r.detective.list.length); }
  if (has('escape')) { r.escape = roomPlan(L, g, v, joined); if (!r.things.length) r.things = [0, 1, 2, 3, 4].map(() => ({ e: '🧩', nm: 'key piece' })); }
  if (!r.things.length) r.things = sample(L.things, 5).map(t => ({ e: t[0], nm: t[1] }));
  const len = has('detective') ? r.finds.filter(f => f === 'code').length : has('rescue') && v && !joined ? (g ? 3 : 2) : 0;
  if (len) { const pad = sample(SYMS, g ? 6 : 4); r.code = sample(pad, len); r.pad = shuffle(pad); }
  // four things hide in boxes, the fifth floats under the balloons
  if (has('escape')) { let i = 0; L.spots.forEach(s => { r.hide[s.id] = { t: 'coins' }; }); L.rooms.slice(0, 5).forEach((c, n) => { if (n === L.shootRoom) return; const o = pick(L.spots.filter(s => s.room === n)); r.hide[o.id] = { t: 'thing', i: i++ }; L.spots.forEach(s => { if (s.room === n && s !== o) r.hide[s.id] = { t: pick(['coins', 'bird']) }; }); }); }
  else { const inn = shuffle(L.spots.filter(s => s.in)), out = shuffle(L.spots.filter(s => !s.in)), order = [inn[0], out[0], inn[1], out[1]].concat(shuffle(inn.slice(2).concat(out.slice(2)))); order.forEach((s, i) => { r.hide[s.id] = i < 4 && !(has('chase') && !joined) ? { t: 'thing', i } : { t: i % 2 ? 'coins' : 'bird' }; }); }
  return r;
};
function detectiveSpots(L, n) {
  if (L.rooms) { const y = L.rooms[5]; return Array.from({ length: n }, (_, i) => [y.x + (i - (n - 1) / 2) * 2, y.z + y.hd - 1.2 - (i % 2) * .7]); }
  const pool = L.keys.map(k => [k.x, k.z + .4]).concat(L.coins), o = []; for (let gap = 6.5; o.length < n; gap -= .5) { o.length = 0; for (const p of shuffle(pool)) if (o.length < n && far(p, L.start) > 4 && far(p, L.puzzles[0].podium) > 3.5 && !L.spots.some(s => far([s.x, s.z], p) < 1.6) && o.every(q => far(p, q) > gap)) o.push(p); } return o;
}
Object.assign(MR.lib, { EASY, fits, SHOTS, moreShoot, MIX });

/* =====================================================================
   PART 2 - PLAYING
   ===================================================================== */
MR.mission = function (c) {
  const { T, scene, kit, L, r, S, P, uses, sol, api, q, root, env, later, tween, burst, snd, note, say, tell, goal, card, sprite, label, STARS } = c, g = r.g, joined = r.mission.includes('+');
  const M = { v: r.v, jump: false }, ticks = [], art = env.art, ease = t => 1 - Math.pow(1 - t, 3), solo = m => r.mission === m;
  const free = () => { S.busy = false; S.idle = 0; }, slot = i => q(`.mr-things [data-t="${i}"]`);
  let clock = 0, helpU = null; const help = u => { helpU = u; };
  M.tick = (dt, vx, vz, m) => { clock += dt; if (helpU && !S.busy && Math.floor(clock * 2.5) !== Math.floor((clock - dt) * 2.5)) burst(helpU.x, 1.2, helpU.z, 5, STARS, 3); ticks.forEach(f => f(dt, vx, vz, m)); };
  M.goalText = () => `Found ${S.found} of 5`; M.locked = () => 'It is locked. We need the key!'; M.targets = () => [];
  const eyeB = q('[data-a=eye]'), noEye = () => { eyeB.style.display = 'none'; }, spotsLeft = () => uses.filter(u => u.on() && (u.kind === 'puzzle' || u.kind === 'spot' && u.has.t === 'thing'));

  /* the key rises, and the big door can be opened */
  function keyTime(x, z, text) {
    S.phase = 'door'; S.key = true; S.busy = true; helpU = null; const sp = sprite('🔑', 1.3, true); scene.add(sp); snd('fanfare'); burst(x, 1, z, 24, STARS, 5); c.cheer(); tween(1500, t => { sp.position.set(x, .4 + ease(t) * 2.3, z); sp.scale.setScalar(1.3 * Math.min(1, (1 - t) * 6) + .001); }, () => scene.remove(sp));
    q('.mr-key').classList.add('got'); c.clearMist(.85); api.part(null); tell('Take the key to the big door!', text + ' Now run to the big door!'); later(free, 1000);
  }
  /* tap things in the right order (door codes, what fell first) */
  function askOrder(o, done) {
    S.busy = true; let k = 0; M.quiz = o; const cd = card(`<h3>${o.title}</h3>${o.note ? `<p>${o.note}</p>` : ''}<div class="mr-slots">${o.seq.map((_, i) => `<i>${i + 1}</i>`).join('')}</div><div class="mr-pad${o.pad.length === 4 ? ' four' : ''}">${o.pad.map(p => `<button data-k="${p[0]}" aria-label="${p[1]}">${art(p[0])}</button>`).join('')}</div>`), sl = cd.el.querySelectorAll('.mr-slots i'), bs = [...cd.el.querySelectorAll('.mr-pad button')]; r.say = o.say; say(o.say); goal(o.goal || o.title.replace(/^\S+ /, ''));
    bs.forEach(b => b.addEventListener('click', () => { if (k >= o.seq.length || b.classList.contains('used')) return; if (b.dataset.k !== o.seq[k]) { api.no(b, () => bs.find(x => x.dataset.k === o.seq[k]).classList.add('glow')); return; } bs.forEach(x => x.classList.remove('glow')); b.classList.add('used'); sl[k].innerHTML = env.pic(o.seq[k]); sl[k].classList.add('got'); k++; note(392 + k * 70); if (k === o.seq.length) { api.part(null); snd('chime'); later(() => { cd.close(); done(); }, 800); } else api.part(b); }));
  }
  /* one question with a few pictures */
  function askOne(o, done) {
    S.busy = true; M.quiz = o; const cd = card(`<h3>${o.title}</h3>${o.top || ''}<div class="mr-pad three">${o.pads.map(p => `<button data-k="${p[0]}">${art(p[0])}${p[1] ? `<small>${p[1]}</small>` : ''}</button>`).join('')}</div>`), bs = [...cd.el.querySelectorAll('.mr-pad button')]; r.say = o.say; say(o.say); let over = false;
    bs.forEach(b => b.addEventListener('click', () => { if (over) return; if (b.dataset.k !== o.ans) { api.no(b, () => bs.find(x => x.dataset.k === o.ans).classList.add('glow')); return; } over = true; api.part(b); later(() => { cd.close(); done(); }, 650); }));
  }
  /* a card that goes away by itself */
  function lookCard(html, sec, done) { S.busy = true; const cd = card(`${html}<div class="mr-time"><i style="animation-duration:${sec}s"></i></div>`); later(() => { snd('whoosh'); cd.el.classList.add('bye'); later(() => { cd.close(); done(); }, 380); }, sec * 1000); }
  const poseWalk = (o, sp) => c.poseBuddy(o.g, clock + (o.ph || 0), sp), turn = (o, x, z, k) => { const a = Math.atan2(x - o.x, z - o.z), d = a - o.g.rotation.y; o.g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * k; };
  let looks = 0; const lookAgain = f => { if (S.busy) return; if (++looks > 2) api.slip(.5); f(); };
  /* a hidden thing comes out of its box: engine calls found() for boxes and take() for the balloon box */
  let got = () => {};
  M.found = (u, i, top) => { const sp = sprite(r.things[i].e, .1, true); sp.position.set(u.x, top, u.z); scene.add(sp); u.sp = sp; tween(500, t => { sp.scale.setScalar(.1 + 1.2 * ease(t)); sp.position.y = top + 1.1 * ease(t); }, () => got(i, sp, u.x, u.z, u)); };
  M.take = (i, sp, x, z) => got(i, sp, x, z, null);

  /* ================= CHASE ================= */
  const mover = (look, x, z, s) => { const o = { g: c.makeBuddy(look), x, z, path: null, sp: 0, ph: Math.random() * 5 }; o.g.scale.setScalar(s || .9); o.g.position.set(x, 0, z); scene.add(o.g); return o; };
  function walkOn(o, dt, v) { if (!o.path) { o.sp += (0 - o.sp) * Math.min(1, dt * 10); return false; } let left = v * dt; while (left > 0 && o.path.length) { const [a, b] = o.path[0], d = Math.hypot(a - o.x, b - o.z); if (d <= left) { o.x = a; o.z = b; left -= d; o.path.shift(); } else { turn(o, a, b, Math.min(1, dt * 14)); o.x += (a - o.x) / d * left; o.z += (b - o.z) / d * left; left = 0; } } o.sp += (1 - o.sp) * Math.min(1, dt * 10); if (!o.path.length) o.path = null; return true; }
  function hurdles() {
    M.jump = true; c.jumpB.hidden = false; const hs = r.hurdles.map(h => { const k = kit(); if (h.k === 'log') { k.cyl(.27, .27, 1.7, '#8a5a34', 0, .27, 0, { rz: PI / 2, t: 'plank' }); for (const s of [-1, 1]) k.cyl(.2, .2, .05, '#e9c899', s * .86, .27, 0, { rz: PI / 2 }); } else { k.cyl(.85, .85, .04, '#4aa9dd', 0, .05, 0, { n: 26, s: [1.1, 1, .75] }); k.cyl(.5, .5, .05, '#7cc9ee', -.1, .055, -.05, { n: 20, s: [1.1, 1, .6] }); } k.bake(scene, h.x, 0, h.z); return Object.assign({ wait: 0, was: false }, h); });
    ticks.push((dt, vx, vz, m) => { for (const h of hs) { if (h.wait > 0) h.wait -= dt; const near = Math.hypot(P.x - h.x, P.z - h.z) < .75; if (near && !S.busy && m > .1 && h.wait <= 0) { h.wait = 2; if (P.y > .2) { snd('sparkle'); burst(h.x, .8, h.z, 10, ['#fde047', '#fff'], 4); if (!h.was) { h.was = true; S.coins += 3; q('.mr-coins b').textContent = S.coins; } } else { P.slow = .9; snd('soft'); burst(h.x, .2, h.z, 12, h.k === 'log' ? ['#a97b4d', '#e9c899'] : ['#4aa9dd', '#cfeefc'], 3.5); } } } });
  }
  function chase(done) { // the whole mission, levels with only a chase
    const C = r.chase, nm = L.runner[1], run = mover(L.runner[0], C.stops[0][0], C.stops[0][1], .95), ground = []; let k = 0, gone = false; M.run = run; M.ground = ground; noEye(); hurdles();
    r.things.forEach((_, i) => { slot(i).classList.remove('got'); });
    M.goalText = () => `Catch the ${nm}! ${S.found} of 5`; M.locked = () => `The ${nm} has the key!`; M.holdShoot = () => k < 4 || ground.length > 0;
    M.targets = () => ground.length ? ground : k < 4 ? [{ x: run.x, z: run.z, on: () => true }] : uses.filter(u => u.kind === 'puzzle' && u.on());
    M.start = () => { S.phase = 'search'; free(); tell(`Catch the ${nm}!`, `Look! A ${nm} took our things! Run after it. Jump over logs and puddles. Remember what it drops first, second and third!`); };
    ticks.push(dt => {
      const moving = walkOn(run, dt, 7.2), d = Math.hypot(P.x - run.x, P.z - run.z); if (!moving) turn(run, P.x, P.z, Math.min(1, dt * 6)); poseWalk(run, run.sp); run.g.position.set(run.x, moving ? 0 : Math.abs(Math.sin(clock * 5)) * .18, run.z);
      if (!moving && !gone && !S.busy && S.phase === 'search' && k < 4 && !ground.length && d < 2.5) {
        const t = r.things[k], sp = sprite(t.e, 1.15), it = { i: k, sp, x: run.x, z: run.z, on: () => true, age: 0 }; sp.position.set(it.x, 1.2, it.z); scene.add(sp); ground.push(it); k++; snd('whoosh'); burst(run.x, 1.4, run.z, 12, STARS, 4); say(`${['First', 'Next', 'Then', 'And then'][it.i]}, it dropped the ${t.nm}!`); goal(`Pick it up! ${S.found} of 5`);
        const to = k < 4 ? C.stops[k] : C.end; run.path = c.path(run.x, run.z, to[0], to[1]).pts.slice(1);
      }
      for (let i = ground.length - 1; i >= 0; i--) { const it = ground[i]; it.age += dt; it.sp.position.y = .85 + Math.abs(Math.sin(clock * 3)) * .25; if (it.age > .5 && !S.busy && Math.hypot(P.x - it.x, P.z - it.z) < 1.4) { ground.splice(i, 1); c.collect(it.i, it.sp, it.x, it.z, '🎁'); later(() => { free(); if (k < 4) goal(M.goalText()); else tell('Shoot the balloons! Get the last one', 'The last thing is up there under the balloons! Go to the red and white stand and shoot!'); }, 750); } }
    });
    got = (i, sp, x, z) => { c.collect(i, sp, x, z, '🎁'); say(`Last of all, the ${r.things[i].nm}!`); later(() => quiz(() => { keyTime(run.x, run.z, `You remember everything! The ${nm} laughs and gives you the key!`); if (done) done(); }), 2200); };
    function quiz(ok) {
      const all = r.things.map(t => [t.e, t.nm]);
      if (C.v === 1) { const qs = sample([0, 1, 2, 3], 3).sort(); const ask = n => { if (n === 3) { ok(); return; } const a = all[qs[n]], b = all[qs[n] + 1]; goal('What fell next?'); askOne({ title: '🧠 What fell next?', top: `<div class="mr-big sm">${art(a[0])}</div>`, pads: shuffle([b].concat(sample(all.filter(x => x !== a && x !== b), 2))), ans: b[0], say: `The ${nm} asks: what fell just after the ${a[1]}?` }, () => ask(n + 1)); }; ask(0); return; }
      const back = C.v === 2, seq = (back ? all.slice().reverse() : all).slice(0, C.n), w = ['', 'one', 'two', 'three', 'four', 'five'][C.n];
      askOrder({ title: back ? '🧠 Backwards! What fell last?' : '🧠 What fell first?', note: back ? 'Start with the last one.' : 'Tap them in the order they fell.', seq: seq.map(s => s[0]), pad: shuffle(all), say: back ? `Now backwards! Tap the last ${w} things. Start with the very last one!` : `Do you remember? Tap the first ${w} things in the order they fell!` }, ok);
    }
  }
  /* joined with the detective: the one we look for runs away first */
  function runaway(o, done) { const C = r.chase; let k = 0; hurdles(); S.phase = 'hunt'; goal(`Catch the ${o.nm}!`); say(`Hee hee! Catch me if you can!`); const go = () => { o.path = c.path(o.x, o.z, C.stops[k][0], C.stops[k][1]).pts.slice(1); k++; }; o.run = true; go(); free();
    ticks.push(dt => { if (o.caught || !o.run) return; walkOn(o, dt, 7.2); if (!o.path && !S.busy && Math.hypot(P.x - o.x, P.z - o.z) < 2.3) { burst(o.x, 1.4, o.z, 12, STARS, 4); if (k < C.stops.length) { snd('whoosh'); say(pick(['Too slow! Hee hee!', 'Almost!', 'Over here!'])); go(); } else { o.caught = true; done(); } } }); }

  /* ================= RESCUE ================= */
  function rescue() {
    const R = r.rescue, line = [], trail = [[P.x, P.z]], homes = []; let home = 0, wrongs = 0; M.line = line; M.homes = homes;
    const COL = ['#f472b6', '#38bdf8', '#facc15', '#4ade80'];
    R.homes.forEach((h, i) => { const k = kit(); k.cyl(1.15, 1.2, .08, COL[i], 0, .05, 0, { n: 30 }); k.cyl(.85, .85, .1, '#fffbeb', 0, .06, 0, { n: 30 }); k.cyl(.05, .06, 2, '#7a4a21', 1.05, 1, -.35); k.rbox(.9, .8, .1, '#fffbeb', 1.05, 2.1, -.35); k.cone(.75, .5, '#ef4444', 1.05, 2.75, -.35, { n: 4, ry: PI / 4, s: [1, 1, .5] }); k.bake(scene, h.x, 0, h.z);
      const sg = R.v === 1 ? label(h.num, .85) : sprite(R.v === 2 ? '🏠' : h.icon, .75); sg.position.set(h.x + 1.05, 2.1, h.z + .1); scene.add(sg);
      const u = { id: 'home' + i, kind: 'home', def: h, x: h.x, z: h.z, icon: '🏠', i, n: 0 }; u.on = () => S.phase === 'search' && line.length > 0; u.act = () => arrive(u); uses.push(u); homes.push(u); });
    M.goalText = () => { const b = line[0]; return !b ? `Babies at home: ${home} of 5` : R.v ? `${b.def.nm}: ${b.def.text}` : `Take the ${b.def.nm} home! ${home} of 5`; };
    M.locked = () => 'Take all the babies home first!';
    const homeOf = b => homes[b.def.home];
    M.targets = () => { const l = spotsLeft(); return line.length && (line.length >= R.max || !l.length) ? [homeOf(line[0])] : joined ? null : l; };
    const show = sec => lookCard(`<h3>🏠 Who lives where?</h3><div class="mr-homes">${R.homes.map((h, i) => `<div>${R.babies.filter(b => b.home === i).map(b => art(b.e)).join('')}<b>➡️</b><span>${art(h.icon)}<small>${h.nm.replace(/^the /, '')}</small></span></div>`).join('')}</div>`, sec, () => { free(); goal(M.goalText()); });
    M.eye = () => lookAgain(() => { if (!R.v) { say('Look again! Who lives where?'); show(5); } else if (line.length) say(line.map(b => `${b.def.nm}: ${b.def.say}`).join(' ')); else say('Find a lost baby first!'); });
    M.hint = () => { if (line.length) say(line[0].def.say); };
    M.start = () => { const go = () => { S.phase = 'search'; free(); tell('Find the 5 lost babies!', 'Five babies are lost! Look in the boxes and houses. They will follow you. Then take each one home!'); }; if (R.v) go(); else { say('Look! Remember who lives where!'); show(13 + g); later(go, (13 + g) * 1000 + 450); } };
    got = (i, sp, x, z, u) => {
      if (u && line.length >= R.max) { scene.remove(sp); u.open = false; if (u.lid) c.lidMove(u, false); say(`Two little ones are already with you! Take them home first.`.replace('Two', ['', 'One', 'Two', 'Three'][R.max] || 'The')); free(); help(homeOf(line[0])); later(() => help(null), 6000); return; }
      const b = R.babies[i]; scene.remove(sp); const o = mover(b.spec, x, z + .9, .52); o.def = b; o.i = i; line.push(o); c.collect(i, null, x, z, b.e); slot(i).classList.add('out'); say(`Hello, little ${b.nm.replace('little ', '')}! ${b.say}`); later(() => { free(); goal(M.goalText()); }, 900);
    };
    function arrive(u) {
      const mine = line.filter(b => homeOf(b) === u); if (!mine.length) { wrongs++; api.no(null); say(`This is not our home! ${line[0].def.say}`); help(homeOf(line[0])); return; }
      S.busy = true; helpU = null; mine.forEach((b, n) => { line.splice(line.indexOf(b), 1); b.at = u; const a = b.g.position.clone(), tx = u.x + (u.n % 3 - 1) * .6, tz = u.z + (u.n > 2 ? .5 : -.1); u.n++; home++; tween(700 + n * 200, t => { b.g.position.set(a.x + (tx - a.x) * t, Math.sin(t * PI) * 1.2, a.z + (tz - a.z) * t); }, () => { b.x = tx; b.z = tz; b.g.rotation.y = 0; }); slot(b.i).classList.remove('out'); slot(b.i).classList.add('home'); });
      snd('chime'); burst(u.x, 1.4, u.z, 24, STARS, 5); c.cheer(); api.part(null, `Hooray! The ${mine.map(b => b.def.nm).join(' and the ')} ${mine.length > 1 ? 'are' : 'is'} home!`);
      const next = () => { const due = Math.round(home * r.code.length / 5); if (S.code < due) { c.showSymbol(S.code++, next); return; } if (home === 5) keyTime(u.x, u.z, 'All the babies are home! Their mother gives you the key!'); else { free(); goal(M.goalText()); } }; later(next, 1300);
    }
    ticks.push(dt => { const t0 = trail[0]; if (Math.hypot(P.x - t0[0], P.z - t0[1]) > .2) { trail.unshift([P.x, P.z]); if (trail.length > 60) trail.pop(); }
      line.forEach((b, n) => { const t = trail[Math.min(trail.length - 1, 4 + n * 4)], d = Math.hypot(t[0] - b.x, t[1] - b.z), v = Math.min(d * 5, 9) * dt; if (d > .12) { turn(b, t[0], t[1], Math.min(1, dt * 12)); b.x += (t[0] - b.x) / d * v; b.z += (t[1] - b.z) / d * v; } b.sp += ((d > .3 ? 1 : 0) - b.sp) * Math.min(1, dt * 10); poseWalk(b, b.sp); b.g.position.set(b.x, Math.abs(Math.sin(clock * 8 + n)) * .12 * b.sp, b.z); });
    });
  }

  /* ================= DETECTIVE ================= */
  function dress(b, s) {
    const u = b.userData; let k = kit(); if (s.hat) { const h = HATS.find(x => x[0] === s.hat)[1]; k.cyl(.46, .46, .06, h, 0, .42, 0, { n: 24 }); k.cyl(.29, .33, .36, h, 0, .6, 0, { n: 24 }); k.cyl(.335, .345, .08, '#ffffff', 0, .5, 0, { n: 24 }); }
    if (s.glasses) { for (const e of [-1, 1]) { k.ring(.12, .026, '#111827', e * .15, .16, .41); } k.box(.08, .03, .03, '#111827', 0, .17, .43); } if (s.hat || s.glasses) k.bake(u.head);
    if (s.scarf) { k = kit(); const h = SCARVES.find(x => x[0] === s.scarf)[1]; k.ring(.25, .085, h, 0, .9, .02, { rx: PI / 2 }); k.rbox(.15, .4, .07, h, .12, .7, .28); k.bake(u.body); }
  }
  function photos(list) { // a small portrait of everybody for the clue board
    const s2 = new T.Scene(), cm = new T.PerspectiveCamera(30, 1, .1, 20), w = root.clientWidth || 1, h = root.clientHeight || 1, pr = c.ren.getPixelRatio(); s2.background = new T.Color('#dff1fb'); s2.add(new T.HemisphereLight('#ffffff', '#b9c4cf', 2.4)); const d = new T.DirectionalLight('#fff', 2); d.position.set(-2, 4, 5); s2.add(d); cm.position.set(0, 1.15, 4); cm.lookAt(0, .98, 0); c.ren.setPixelRatio(1); c.ren.setSize(170, 170, false);
    const out = list.map(s => { const b = c.makeBuddy(s.spec); dress(b, s); b.rotation.y = .12; if (s.big === false && r.v === 2 && !joined) b.scale.setScalar(.74); s2.add(b); c.poseBuddy(b, 0, 0); c.ren.render(s2, cm); const u = c.cv.toDataURL('image/png'); s2.remove(b); c.track(b); return u; }); c.ren.setPixelRatio(pr); c.ren.setSize(w, h, false); return out;
  }
  function detective() {
    const D = r.detective, out = new Set(), pics = photos(D.list), men = []; let known = 0; M.men = men; M.D = D;
    D.list.forEach((s, i) => { const o = mover(s.spec, D.at[i][0], D.at[i][1], r.v === 2 && !joined ? (s.big ? 1.25 : .8) : 1); dress(o.g, s); o.hx = o.x; o.hz = o.z; o.w = Math.random() * 2; o.tx = o.x; o.tz = o.z; o.nm = s.nm; o.i = i; men.push(o);
      const u = { id: 'man' + i, kind: 'man', get x() { return o.x; }, get z() { return o.z; }, icon: '💬', reach: 1.9 }; u.on = () => (S.phase === 'hunt' || S.phase === 'search') && !o.run; u.act = () => talk(o); uses.push(u); o.u = u; });
    M.goalText = () => `Look for clues! ${S.found} of 5`; M.locked = () => 'Somebody borrowed the key. Find out who!'; M.targets = () => S.phase === 'hunt' ? [men[D.who].u.on() ? men[D.who].u : { x: men[D.who].x, z: men[D.who].z, on: () => true }] : joined && r.escape ? null : spotsLeft();
    eyeB.innerHTML = env.pic('🔍'); eyeB.setAttribute('aria-label', 'Open the clue board'); M.eye = () => { if (S.phase === 'search' || S.phase === 'hunt') board(-1); };
    M.start = () => { S.phase = 'search'; free(); tell('Look for clues! 0 of 5', `The big door is locked, and somebody borrowed the key! Was it ${D.list.slice(0, 3).map(s => s.nm).join(', ')}, or another friend? Look for five clues!`); };
    const row = k => { const q2 = D.clues[k], col = q2.k === 'hat' && q2.val ? HATS.find(h => h[0] === q2.val)[1] : q2.k === 'scarf' && q2.val ? SCARVES.find(h => h[0] === q2.val)[1] : null; return `<li><span class="${q2.yes || q2.k === 'big' ? 'yes' : 'not'}">${art(q2.icon)}</span>${col ? `<u style="background:${col}"></u>` : ''}${q2.text.replace('The one we look for', 'The one')}</li>`; };
    function board(k, done) { // k >= 0: a new clue, cross out everybody who does not fit
      S.busy = true; const cd = card(`<h3>${k < 0 ? '🔍 The clue board' : '🔍 A clue!'}</h3><ul class="mr-clues">${k < 0 ? (known ? D.clues.slice(0, known).map((_, i) => row(i)).join('') : '<li>No clues yet. Look in the boxes!</li>') : row(k)}</ul>${k < 0 ? '' : '<p>Tap everybody it can <b>not</b> be!</p>'}<div class="mr-people">${pics.map((u, i) => `<button data-p="${i}" class="${out.has(i) ? 'out' : ''}"><img src="${u}" alt=""><small>${D.list[i].nm}</small></button>`).join('')}</div>${k < 0 ? '<div class="mr-row"><button class="btn ok">👍 OK</button></div>' : ''}`), bs = [...cd.el.querySelectorAll('[data-p]')];
      if (k < 0) { cd.el.querySelector('.ok').addEventListener('click', () => { cd.close(); snd('pop'); free(); }); if (known) say(D.clues.slice(0, known).map(x => x.text).join(' ')); return; }
      const q2 = D.clues[k], bad = i => !fits(q2, D.list[i]), left = () => bs.filter((_, i) => bad(i) && !out.has(i)); goal('Who can it not be?'); r.say = `A clue! ${q2.text} Tap everybody it can not be!`; say(r.say); let over = false;
      const end = () => { over = true; snd('chime'); later(() => { cd.close(); done(); }, 1100); };
      bs.forEach((b, i) => b.addEventListener('click', () => { if (over || out.has(i)) return; if (!bad(i)) { api.no(b, () => left().forEach(x => x.classList.add('glow'))); return; } out.add(i); b.classList.remove('glow'); b.classList.add('out'); api.part(b); if (!left().length) end(); }));
    }
    got = (i, sp, x, z) => { const f = r.finds[S.found]; c.collect(i, sp, x, z, f === 'clue' ? '🔍' : '🔢'); later(() => { const next = () => { if (S.found === 5) hunt(); else { free(); goal(M.goalText()); } if (M.after) M.after(); }; if (f === 'clue') board(known++, next); else c.showSymbol(S.code++, next); }, 800); };
    function hunt() { S.phase = 'hunt'; free(); tell('Only one is left! Go and talk to them', 'Good thinking! Only one friend is left. Who is it? Run and talk to them!'); }
    function talk(o) {
      turn(o, P.x, P.z, 1); if (S.phase === 'search') { const s = D.list[o.i]; say(pick([`Hello! I am ${s.nm}. Look in the boxes for clues!`, `Hi! I am ${s.nm}. Somebody borrowed the key!`])); burst(o.x, 1.8, o.z, 4, STARS, 3); return; }
      if (o.i !== D.who) { api.no(null); later(() => say(`It was not me! Look at your clue board.`), 1200); help(men[D.who].u); return; }
      helpU = null; const give = () => { o.run = true; o.caught = true; keyTime(o.x, o.z, `${o.nm} laughs and says: Sorry! I only wanted to surprise you. Here is the key!`); }; snd('sparkle'); burst(o.x, 1.6, o.z, 20, STARS, 5); if (r.chase) { S.busy = true; api.part(null, 'You found me!'); later(() => runaway(o, give), 900); } else give();
    }
    ticks.push(dt => { for (const o of men) { if (!o.run) { const near = Math.hypot(P.x - o.x, P.z - o.z) < 3; if (near) { o.path = null; turn(o, P.x, P.z, Math.min(1, dt * 6)); o.sp += (0 - o.sp) * Math.min(1, dt * 8); } else { if ((o.w -= dt) < 0) { o.w = 2 + Math.random() * 3; o.tx = o.hx + (Math.random() * 2 - 1) * (joined && r.escape ? .4 : 1.3); o.tz = o.hz + (Math.random() * 2 - 1) * .5; } const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz), nx = o.x + dx / (d || 1) * dt * 1.3, nz = o.z + dz / (d || 1) * dt * 1.3; const go = d > .1 && !sol.some(s => c.hits(s, nx, nz, .4)); if (go) { turn(o, o.tx, o.tz, Math.min(1, dt * 8)); o.x = nx; o.z = nz; } o.sp += ((go ? .5 : 0) - o.sp) * Math.min(1, dt * 8); } } poseWalk(o, o.sp); o.g.position.set(o.x, 0, o.z); } });
  }

  /* ================= ESCAPE ROOMS ================= */
  function escape() {
    const E = r.escape, doors = [], rooms = []; let open = 0, here = -1; M.rooms = rooms; Object.defineProperty(M, 'open', { get: () => open });
    { const k = kit(), wc = L.wallC || ['#a8a29e', '#d6d3d1']; L.walls.forEach(w => { k.box(w.w, 1.5, w.d, wc[0], w.x, .75, w.z, { t: 'stone' }); k.box(w.w + .16, .2, w.d + .16, wc[1], w.x, 1.58, w.z); }); L.gates.forEach(w => { for (const s of [-1, 1]) { const x = w.ax === 'x' ? w.x : w.x + s * 1.5, z = w.ax === 'x' ? w.z + s * 1.5 : w.z; k.box(.6, 2.1, .6, wc[1], x, 1.05, z, { t: 'stone' }); k.ball(.32, '#fbbf24', x, 2.3, z); } }); k.bake(scene); }
    L.gates.forEach((w, i) => { const k = kit(), a = w.ax === 'x'; k.box(a ? .2 : 2.5, 1.7, a ? 2.5 : .2, '#a26a35', 0, .85, 0, { t: 'plank' }); for (const y of [.35, 1.35]) k.box(a ? .28 : 2.5, .16, a ? 2.5 : .28, '#fbbf24', 0, y, 0); const o = k.bake(scene, w.x, 0, w.z), lk = sprite('🔒', .8); lk.position.set(w.x, 2.2, w.z + .1); scene.add(lk); doors.push({ o, lk, so: sol.find(s => s.gate === i), w }); });
    const openDoor = i => { if (rooms[i].solved) return; rooms[i].solved = true; helpU = null; open = Math.max(open, i + 1); const d = doors[i]; d.so.off = true; c.regrid(); snd('fanfare'); burst(d.w.x, 1.5, d.w.z, 26, STARS, 5); d.lk.visible = false; tween(900, t => { d.o.position.y = -1.9 * ease(t); }, () => { d.o.visible = false; }); say(i < 4 ? 'The door is open! Go to the next room!' : 'The last door is open!'); goal('The door is open! ➡️'); };
    M.openDoor = openDoor;
    const near = (id, x, z, icon, act, o) => { const u = Object.assign({ id, kind: 'tool', x, z, icon, reach: 1.5 }, o); u.act = act; uses.push(u); return u; };
    const make = {
      levers(R, C, i) { // three levers: copy the sign, copy the lights, or make a number
        const xs = [-2.1, 0, 2.1], cols = [['red', '#ef4444'], ['blue', '#2f7df6'], ['yellow', '#facc15']], sz = C.z - 1.2, lv = [], lamps = []; let at = 0, showing = false; const k = kit(); k.rbox(3.4, 1.3, .16, '#7a4a21', C.x, 1.7, sz - 1.5); k.cyl(.07, .08, 1.2, '#5b3716', C.x - 1.4, .5, sz - 1.5); k.cyl(.07, .08, 1.2, '#5b3716', C.x + 1.4, .5, sz - 1.5); xs.forEach(x => k.rbox(.8, .35, .6, '#57606d', C.x + x, .18, sz)); k.bake(scene); sol.push({ x: C.x, z: sz - 1.5, w: 3.2, d: .3 });
        if (R.mode === 'sum') { const b = label(R.sum, 1.15); b.position.set(C.x, 1.72, sz - 1.25); scene.add(b); } else R.order.forEach((n, j) => { const m = new T.Mesh(new T.SphereGeometry(.3, 18, 12), new T.MeshStandardMaterial({ color: R.mode === 'order' ? cols[n][1] : '#4b5563', emissive: cols[n][1], emissiveIntensity: R.mode === 'order' ? .25 : 0, roughness: .4 })); m.position.set(C.x + (j - 1) * 1, 1.72, sz - 1.36); scene.add(m); lamps.push(m); });
        xs.forEach((x, n) => { const p = new T.Group(); p.position.set(C.x + x, .3, sz); const h = kit(); h.cyl(.06, .06, .95, '#cbd5e1', 0, .48, 0); h.ball(.2, R.mode === 'sum' ? '#f97316' : cols[n][1], 0, 1, 0); h.bake(p); p.rotation.x = -.5; scene.add(p); sol.push({ x: C.x + x, z: sz, r: .4 }); if (R.mode === 'sum') { const b = label(R.nums[n], .5); b.position.set(C.x + x, .3, sz + .45); scene.add(b); } const o = { p, n, on: false }; lv.push(o); o.u = near('lever' + n, C.x + x, sz, '✋', () => pull(o)); o.u.on = () => ready(i) && !o.on && !showing; });
        const swing = (o, on) => { o.on = on; const a = o.p.rotation.x, b = on ? .5 : -.5; tween(260, t => { o.p.rotation.x = a + (b - a) * t; }); }, next = () => R.mode === 'sum' ? lv.find(o => !o.on && (lv.some(x => x.on) ? R.nums[o.n] + R.nums[lv.find(x => x.on).n] === R.sum : R.nums.some((v, j) => j !== o.n && v + R.nums[o.n] === R.sum))) : lv[R.order[at]];
        const reset = () => { at = 0; later(() => { lv.forEach(o => o.on && swing(o, false)); if (R.mode === 'lamps') { say('Watch the lights again!'); flash(); } else later(() => help(next().u), 300); }, 900); };
        function flash() { showing = true; S.busy = true; lamps.forEach((m, j) => { later(() => { m.material.color.set(cols[R.order[j]][1]); m.material.emissiveIntensity = 1; note([392, 494, 587][R.order[j]]); }, 500 + j * 800); later(() => { m.material.color.set('#4b5563'); m.material.emissiveIntensity = 0; }, 1150 + j * 800); }); later(() => { showing = false; free(); goal('Pull the levers in the same order!'); }, 3000); }
        function pull(o) { swing(o, true); snd('tap'); helpU = null; if (R.mode === 'sum') { const up = lv.filter(x => x.on); if (up.length < 2) { say(`${R.nums[o.n]}. We need ${R.sum}.`); api.part(null); return; } if (R.nums[up[0].n] + R.nums[up[1].n] === R.sum) { say(`${R.nums[up[0].n]} plus ${R.nums[up[1].n]} is ${R.sum}!`); openDoor(i); } else { api.no(null); reset(); } return; }
          if (R.order[at] === o.n) { at++; note(392 + at * 90); api.part(null); if (at === 3) openDoor(i); } else { api.no(null); reset(); } }
        return { text: R.mode === 'sum' ? `Pull 2 levers that make ${R.sum}` : R.mode === 'lamps' ? 'Watch the lights!' : 'Pull the levers like the sign', say: R.mode === 'sum' ? `Pull two levers that make ${R.sum}!` : R.mode === 'lamps' ? 'Watch the three lights. Then pull the levers in the same order!' : 'Look at the three colours on the sign. Pull the levers in the same order!', enter: R.mode === 'lamps' ? () => later(flash, 2600) : null, target: () => next().u, again: R.mode === 'lamps' ? () => { if (!at && !S.busy) flash(); } : null };
      },
      boxes(R, C, i) { // push the boxes onto the marks
        const ST = 1.6, bs = []; const pos = p => [C.x + p[0] * ST, C.z + p[1] * ST]; R.marks.forEach(p => { const k = kit(), [x, z] = pos(p); k.box(1.35, .05, 1.35, '#fbbf24', x, .05, z); k.box(1.05, .06, 1.05, '#fef3c7', x, .055, z); k.bake(scene); const s = sprite('⬇️', .6); s.position.set(x, .75, z); scene.add(s); bs.marks = (bs.marks || []).concat(s); });
        R.boxes.forEach((p, n) => { const g2 = new T.Group(), k = kit(), [x, z] = pos(p); k.box(1.1, 1.1, 1.1, '#c08a4d', 0, .55, 0, { t: 'plank', u: 1.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.16, 1.14, .16, '#7a4a21', a * .5, .57, b * .5); k.box(.9, .16, 1.13, '#ef4444', 0, .55, 0); k.bake(g2); g2.position.set(x, 0, z); scene.add(g2); const so = { x, z, w: 1.1, d: 1.1 }; sol.push(so); const o = { g: g2, so, p: p.slice() }; o.u = near('box' + n, x, z, '✋', () => shove(o), { reach: 1.7 }); o.u.on = () => ready(i); bs.push(o); });
        const at = p => bs.find(b => b.p[0] === p[0] && b.p[1] === p[1]), isMark = p => R.marks.some(m => m[0] === p[0] && m[1] === p[1]), inn = p => Math.abs(p[0]) < 2 && Math.abs(p[1]) < 2;
        function way(o) { const goals = R.marks.filter(m => !at(m) || at(m) === o), seen = {}, q2 = [[o.p, null]]; while (q2.length) { const [p, first] = q2.shift(); if (goals.some(m => m[0] === p[0] && m[1] === p[1])) return first; if (seen[p]) continue; seen[p] = 1; for (const d of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const t = [p[0] + d[0], p[1] + d[1]]; if (inn(t) && !(at(t) && at(t) !== o)) q2.push([t, first || d]); } } return null; }
        function shove(o, dir) { if (rooms[i].solved) return; const dx = o.so.x - P.x, dz = o.so.z - P.z, d = dir || (Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)]), t = [o.p[0] + d[0], o.p[1] + d[1]]; helpU = null; if (!inn(t) || at(t)) { snd('bump'); say('It can not go that way. Push from another side!'); const w = way(o); if (w) help({ x: o.so.x - w[0] * 1.3, z: o.so.z - w[1] * 1.3 }); return; }
          S.busy = true; o.p = t; const [x, z] = pos(t), a = o.so.x, b = o.so.z, px = P.x, pz = P.z; snd('bump'); tween(420, k => { o.so.x = o.u.x = a + (x - a) * k; o.so.z = o.u.z = b + (z - b) * k; o.g.position.set(o.so.x, 0, o.so.z); P.x = px + (x - a) * k * .98; P.z = pz + (z - b) * k * .98; if (Math.random() < .3) burst(o.so.x, .1, o.so.z, 1, ['#e8d3ad'], 1); }, () => { c.regrid(); free(); if (isMark(t)) { snd('chime'); burst(x, 1.4, z, 12, STARS, 4); api.part(null); } if (bs.every(y => isMark(y.p))) openDoor(i); }); }
        let push = 0; ticks.push((dt, vx, vz, m) => { if (here !== i || rooms[i].solved || S.busy || m < .5 || P.path) { push = 0; return; } const o = bs.find(b => { const dx = b.so.x - P.x, dz = b.so.z - P.z; return Math.max(Math.abs(dx), Math.abs(dz)) < 1.05 && Math.min(Math.abs(dx), Math.abs(dz)) < .55 && (Math.abs(dx) > Math.abs(dz) ? Math.sign(dx) * vx : Math.sign(dz) * vz) > .7; }); if (!o) { push = 0; return; } push += dt; if (push > .22) { push = -.3; shove(o); } });
        M.boxes = bs; M.way = way; return { text: R.boxes.length > 1 ? 'Push the boxes onto the yellow marks' : 'Push the box onto the yellow mark', say: `Push the ${R.boxes.length > 1 ? 'boxes' : 'box'} onto the yellow ${R.boxes.length > 1 ? 'marks' : 'mark'}! Walk against a box to push it.`, target: () => { const o = bs.find(b => !isMark(b.p)) || bs[0], w = way(o) || [0, -1]; return { x: o.so.x - w[0] * 1.3, z: o.so.z - w[1] * 1.3, on: () => !rooms[i].solved }; } };
      },
      pattern(R, C, i) { const k = kit(), z = C.z - 1.8; k.rbox(3.8, 1.5, .18, '#7a4a21', 0, 1.6, 0); k.rbox(3.5, 1.2, .06, '#fffbeb', 0, 1.6, .1); for (const s of [-1, 1]) k.cyl(.08, .09, 1.2, '#5b3716', s * 1.5, .5, 0); k.bake(scene, C.x, 0, z); sol.push({ x: C.x, z, w: 3.4, d: .3 }); R.row.concat('❓').forEach((e, j, a) => { const s = sprite(e, .52); s.position.set(C.x + (j - (a.length - 1) / 2) * .58, 1.62, z + .3); scene.add(s); });
        const u = near('pattern', C.x, z + .3, '🧩', () => { goal('What comes next?'); askOne({ title: '🧩 What comes next?', top: `<div class="mr-found">${R.row.map(art).join('')}<b>?</b></div>`, pads: R.pads.map(p => [p]), ans: R.ans, say: `${R.names.join(', ')}. What comes next?` }, () => { free(); openDoor(i); }); }, { reach: 2 }); u.on = () => ready(i); return { text: 'Finish the pattern on the board', say: 'Look at the big board. What comes next? Go to the board!', target: () => u }; },
      mix(R, C, i) { const xs = [-2.1, 0, 2.1], z = C.z - 1, pots = [], in2 = []; const k = kit(); xs.forEach((x, n) => { k.cyl(.55, .45, .85, '#94a3b8', C.x + x, .43, z); k.cyl(.48, .48, .06, PAINT[n][1], C.x + x, .86, z); k.ring(.55, .05, '#64748b', C.x + x, .85, z, { rx: PI / 2 }); sol.push({ x: C.x + x, z, r: .55 }); }); k.cyl(.7, .55, .9, '#475569', C.x, .45, z - 2.2); k.rbox(1.5, 1.5, .1, '#fffbeb', C.x, 2.4, z - 2.7); k.cyl(.07, .07, 1.8, '#7a4a21', C.x, .9, z - 2.75); k.ball(.52, R.col, C.x, 2.4, z - 2.62, { s: [1, 1, .25] }); k.bake(scene); sol.push({ x: C.x, z: z - 2.4, r: .75 });
        const soup = new T.Mesh(new T.CircleGeometry(.62, 28), new T.MeshStandardMaterial({ color: '#e5e7eb', roughness: .3 })); soup.rotation.x = -PI / 2; soup.position.set(C.x, .92, z - 2.2); scene.add(soup);
        const next = () => pots[R.need.find(n => !in2.includes(n))];
        xs.forEach((x, n) => { const u = near('pot' + n, C.x + x, z, '🎨', () => { in2.push(n); snd('pop'); S.busy = true; helpU = null; const m = new T.Mesh(new T.SphereGeometry(.22, 14, 10), new T.MeshStandardMaterial({ color: PAINT[n][1] })); scene.add(m); tween(600, t => { m.position.set(C.x + x * (1 - t), 1 + Math.sin(t * PI) * 1.6, z - 2.2 * t); }, () => { scene.remove(m); c.track(m); burst(C.x, 1.1, z - 2.2, 10, [PAINT[n][1]], 3); if (in2.length === 1) { soup.material.color.set(PAINT[n][1]); free(); api.part(null); say(`${PAINT[n][0]}! And now one more colour.`); return; } const ok = R.need.every(v => in2.includes(v)), mx = MIX.find(q2 => in2.includes(q2[2]) && in2.includes(q2[3])); soup.material.color.set(mx[1]); say(`${PAINT[in2[0]][0]} and ${PAINT[in2[1]][0]} make ${mx[0]}!`); if (ok) { free(); later(() => openDoor(i), 900); } else { later(() => { api.no(null); in2.length = 0; soup.material.color.set('#e5e7eb'); free(); goal(`Mix 2 colours to make ${R.nm}`); help(next()); }, 1700); } }); }); u.on = () => ready(i) && !in2.includes(n) && in2.length < 2; pots.push(u); });
        return { text: `Mix 2 colours to make ${R.nm}`, say: `This door likes ${R.nm}! Which two colours make ${R.nm}?`, target: next }; },
      code(R, C, i) { const w = doors[i].w, ax = w.ax === 'x', dx = ax ? Math.sign(C.x - w.x) : 0, dz = ax ? 0 : Math.sign(C.z - w.z), u = near('code', w.x + dx * .9, w.z + dz * .9, '🔢', () => askOrder({ title: '🔒 The secret code', seq: R.code.map(s => s[0]), pad: R.pad, say: 'Do you remember the sign in the first room? Tap the code in the same order!' }, () => { free(); openDoor(i); }), { reach: 1.9 }); u.on = () => ready(i); return { text: 'Tap the code from the first room', say: 'This door needs the secret code from the first room. Do you remember it?', target: () => u }; },
      shoot() { return { text: 'Shoot the balloons at the stand', say: 'A shooting stand! Go to the red and white stand and pop the right balloons!', target: () => uses.find(u => u.id === 'shoot' && u.on()) }; }
    };
    const playing = () => S.phase === 'search' || S.phase === 'hunt' || S.phase === 'door'; M.blocked = () => rooms.some(o => !o.solved);
    const ready = i => playing() && !rooms[i].solved && open >= i;
    E.rooms.forEach((R, i) => { const o = { R, C: L.rooms[i], solved: false }; rooms.push(o); Object.assign(o, make[R.k](R, L.rooms[i], i)); }); c.regrid();
    const codeR = E.rooms.find(R => R.k === 'code'), sign = sec => lookCard(`<h3>🔮 A secret code</h3><div class="mr-found big">${codeR.code.map(s => art(s[0])).join('')}</div><p>Remember it for the last room!</p>`, sec, () => { free(); });
    if (solo('escape')) { M.goalText = () => rooms[here] && !rooms[here].solved ? rooms[here].text : `Key pieces: ${S.found} of 5`; M.locked = () => `We need all five key pieces! You have ${S.found}.`; if (codeR) M.eye = () => lookAgain(() => { say('Look again!'); sign(4); }); else noEye(); }
    const enter = i => { here = i; const o = rooms[i]; if (o.seen) return; o.seen = true; tell(o.text, o.say); if (o.enter) o.enter(); };
    const t0 = M.targets; M.targets = () => { const l = uses.filter(u => u.kind === 'spot' && u.on() && u.has.t === 'thing' && u.def.room <= open); if (l.length) return l; const j = rooms.findIndex(o => !o.solved); if (j >= 0) { const t = rooms[j].target(); return t ? [t] : []; } return t0() || []; };
    const h0 = M.hint; M.hint = () => { const j = rooms.findIndex(o => !o.solved); if (j >= 0) { say(rooms[j].say); if (rooms[j].again && here === j) rooms[j].again(); } else if (h0) h0(); };
    M.start = () => { const go = () => { S.phase = 'search'; free(); tell('Escape! Open 5 doors', joined ? 'Five rooms and five locked doors! Look in every box, and solve every room!' : 'Five rooms and five locked doors! Every room hides a piece of the big key. Look in the boxes, and open the doors!', null); later(() => enter(0), 5200); }; if (r.rescue) { const s0 = r.startLook; if (s0) { s0(go); return; } } if (codeR) { say('Look! A secret code! Remember it for the last room!'); sign(7); later(go, 7450); } else go(); };
    /* after a short message, the goal shows the puzzle of this room again (or, with every door open, the last job) */
    let shown = '', since = 0; ticks.push(dt => {
      if (r.prompt !== shown) { shown = r.prompt; since = 0; } since += dt; if (S.busy || !playing() || since < 3 || !rooms[0].seen) return; const o = rooms[here];
      if (o && !o.solved) { if (shown !== o.text && shown !== 'Watch the lights!') goal(o.text); } else if (!M.blocked() && /door is open/.test(shown)) goal(S.phase === 'door' ? 'Take the key to the big door!' : S.phase === 'hunt' ? 'Only one is left! Go and talk to them' : M.goalText());
    });
    ticks.push(() => { if (S.busy || !playing()) return; const i = L.rooms.findIndex(q2 => Math.abs(P.x - q2.x) < q2.hw - .5 && Math.abs(P.z - q2.z) < q2.hd - .5); if (i >= 0 && i < 5 && i !== here && rooms[0].seen) enter(i); });
    const g0 = got; got = (i, sp, x, z, u) => { if (!u) openDoor(L.shootRoom); if (!solo('escape')) { g0(i, sp, x, z, u); return; }
      c.collect(i, sp, x, z, '🧩'); later(() => { if (S.found === 5) { keyTime(P.x, P.z - 1, 'Five pieces! Click, click, click! They make the big key!'); } else { say(`A key piece! ${5 - S.found} more to find.`); free(); goal(M.goalText()); } }, 800); };
  }

  if (r.rescue) { rescue(); if (joined) { const R = r.rescue; r.startLook = go => { say('Look! Remember who lives where!'); lookCard(`<h3>🏠 Who lives where?</h3><div class="mr-homes">${R.homes.map((h, i) => `<div>${R.babies.filter(b => b.home === i).map(b => art(b.e)).join('')}<b>➡️</b><span>${art(h.icon)}<small>${h.nm.replace(/^the /, '')}</small></span></div>`).join('')}</div>`, 14, go); }; } }
  if (r.detective) detective();
  if (r.escape) escape();
  if (solo('chase')) chase();

  /* things in the sky and on the ground of this world */
  if (L.river) { const R = L.river, w = L.X * 2 + 40, m = new T.Mesh(new T.PlaneGeometry(w, R.d), new T.MeshStandardMaterial({ color: '#2fa8e0', roughness: .15, metalness: .15 })); m.rotation.x = -PI / 2; m.position.set(0, .06, R.z); m.receiveShadow = true; scene.add(m); const k = kit(); for (let x = -L.X; x <= L.X; x += 1.1) { if (R.gaps.some(q2 => Math.abs(x - q2[0]) < q2[1] / 2 + .4)) continue; for (const s of [-1, 1]) k.blob(.34, x % 2 > 0 ? '#b8b5ae' : '#a8a29e', x, .06, R.z + s * R.d / 2, { s: [1.5, .6, .9] }); } R.gaps.forEach(q2 => { for (let j = 0; j < 9; j++) k.box(q2[1] - .3, .1, R.d / 7 - .06, j % 2 ? '#b97a3f' : '#a26a35', q2[0], .1, R.z - R.d / 2 - R.d / 14 + j * R.d / 8, { t: 'plank' }); for (const s of [-1, 1]) { k.box(.12, .12, R.d + .6, '#7a4a21', q2[0] + s * (q2[1] / 2 - .1), .95, R.z); for (const e of [-1, 0, 1]) k.box(.14, .95, .14, '#7a4a21', q2[0] + s * (q2[1] / 2 - .1), .48, R.z + e * (R.d / 2 + .15)); } }); k.bake(scene); }
  if (L.stars) { const n = 220, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() * 2 - 1) * 90; a[i * 3 + 1] = 6 + Math.random() * 45; a[i * 3 + 2] = -50 - Math.random() * 25; } const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(a, 3)); if (T.Points) scene.add(new T.Points(ge, new T.PointsMaterial({ color: '#fff7d6', size: .5, fog: false }))); }
  M.kinds = r.escape ? r.escape.rooms.map(R => R.k) : null;
  return M;
};
})(typeof window !== 'undefined' ? window : globalThis);
