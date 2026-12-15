// Uso: node tests/freestyle_test.js index.html
// Prueba la lógica real de Freestyle (el mismo código de index.html) con toques simulados.
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const a = js.indexOf('// ---------- Freestyle'), b = js.indexOf('// ---- Botones ----');
const code = js.slice(a, b);
for (const [W, H] of [[390, 780], [360, 600], [430, 860]]) {
  const handlers = {};
  const ctx2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true) });
  const cv = { clientWidth: W, clientHeight: H, width: 0, height: 0, getContext: () => ctx2d, addEventListener: (n, f) => handlers[n] = f, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  const el = () => ({ hidden: false, onclick: null, setAttribute() {}, closest() {} });
  const log = [];
  const fake = m => { const v = { m0: m, sets: [], stopped: false }; log.push(v); return { set(x) { v.sets.push(x); }, stop(fast) { v.stopped = true; v.fast = !!fast; } }; };
  const plk = []; let clk = 0; const perf = { now: () => clk };
  const sb = { document: { getElementById: id => id === 'freeCv' ? cv : el(), querySelectorAll: () => [] }, window: { devicePixelRatio: 3 }, performance: perf, Math, master: 'MASTER', pizzVoice: (m, to) => plk.push({ m, to }), ac: { state: 'running', resume() {} }, celloVoice: fake, pianoVoice: m => { const v = { m0: m, keys: [m], stopped: false, piano: true }; log.push(v); return { set(x) { v.keys.push(x); }, stop() { v.stopped = true; } }; } };
  vm.createContext(sb); vm.runInContext(code + '\n;openFree();this.free=free;this.g={step:freeStep(),cw:freeColW(),ry:freeRY(),rx:freeRX(),pad:FREE_PAD};this.openFree=openFree;', sb);
  const g = sb.g;
  const ev = (x, y, id = 1, type) => ({ type, clientX: x, clientY: y, pointerId: id, preventDefault() {} });
  const down = (x, y, id) => handlers.pointerdown(ev(x, y, id)), move = (x, y, id) => handlers.pointermove(ev(x, y, id)), up = id => handlers.pointerup(ev(0, 0, id));
  const tap = (x, y) => { log.length = 0; down(x, y); up(); return log.slice(); };
  const Y = s => H - g.pad - (s + 0.5) * g.step, X = c => (c + 0.5) * g.cw;
  let bad = 0; const fail = (...x) => { bad++; console.log('  FAIL', ...x); };
  console.log(`Pantalla ${W}x${H}: paso entre notas ${g.step.toFixed(1)} px, zona del puntico ±${g.ry.toFixed(1)} px alto x ±${g.rx.toFixed(1)} px ancho, libre entre punticos ${(g.step - 2 * g.ry).toFixed(1)} px`);
  for (let c = 0; c < 4; c++) for (let s = 0; s < 12; s++) { const r = tap(X(c), Y(s)); if (r.length !== 1 || r[0].m0 !== 36 + 12 * c + s || !r[0].stopped) fail('center', c, s, r); }
  let n = 0;
  for (let c = 0; c < 4; c++) for (let s = 0; s < 12; s++) for (const [dx, dy] of [[0, .27], [0, -.27], [.85, .1], [-.85, -.1], [.6, .2], [-.6, -.2]]) { n++;
    const r = tap(X(c) + dx * g.rx, Y(s) + dy * g.step); if (r[0].m0 !== 36 + 12 * c + s) fail('offset', c, s, dx, dy, r[0].m0); }
  for (let c = 0; c < 4; c++) for (let s = 0; s < 11; s++) {
    const r = tap(X(c), (Y(s) + Y(s + 1)) / 2); if (Math.abs(r[0].m0 - (36 + 12 * c + s + .5)) > .01) fail('between', c, s, r[0].m0);
    const q = tap(X(c), Y(s) - .4 * g.step); if (Number.isInteger(q[0].m0)) fail('outside zone snapped', c, s, q[0].m0);
    const e = tap(X(c) + 0.47 * g.cw, Y(s) - 0.1 * g.step); if (Number.isInteger(e[0].m0)) fail('column edge snapped', c, s, e[0].m0);
  }
  // deslizar 4 notas hacia arriba desde un puntico
  log.length = 0; down(X(1), Y(2)); for (let k = 1; k <= 80; k++) move(X(1), Y(2) - (k * 4 / 80 + (k < 80 ? 0.013 : 0)) * g.step); up();
  const sets = log[0].sets, stuck = sets.slice(0, -1).filter(m => Number.isInteger(m) && m !== 50);
  let mono = true; for (let i = 1; i < sets.length; i++) if (sets[i] < sets[i - 1] - 1e-9) mono = false;
  if (log.length !== 1 || log[0].m0 !== 50 || stuck.length || !mono || Math.abs(sets.at(-1) - 54) > .02) fail('slide', log[0].m0, stuck, mono, sets.at(-1));
  // deslizar hacia abajo cruzando sostenidos
  log.length = 0; down(X(2), (Y(9) + Y(10)) / 2); for (let k = 1; k <= 80; k++) move(X(2), (Y(9) + Y(10)) / 2 + (k * 6 / 80 + 0.013) * g.step); up();
  if (log[0].sets.some(m => Number.isInteger(m))) fail('slide down stuck');
  // temblor del dedo sobre un puntico
  log.length = 0; down(X(0), Y(6)); for (const d of [.3, -.4, .6, -.2, .8, -.7, 0]) move(X(0) + d * g.rx * .5, Y(6) + d * g.ry); up();
  if (log[0].m0 !== 42 || log[0].sets.some(m => m !== 42)) fail('tremble', log[0]);
  // dos dedos
  log.length = 0; down(X(0), Y(0), 1); down(X(3), Y(4), 2); up(2); up(1);
  if (log.length !== 2 || log[0].m0 !== 36 || log[1].m0 !== 76 || !log.every(v => v.stopped)) fail('multi', log);
  // pizzicato: tocar y soltar rápido con el cello
  const rel = (id = 1, type = 'pointerup') => handlers[type](ev(0, 0, id, type));
  const quick = (x, y, ms, dx = 0, dy = 0, id = 1) => { clk += 1000; down(x, y, id); clk += ms / 2; if (dx || dy) move(x + dx, y + dy, id); clk += ms / 2; rel(id); };
  let pz = 0;
  sb.free.snd = 'cello';
  for (let c = 0; c < 4; c++) for (let s = 0; s < 12; s++) { pz++; log.length = 0; plk.length = 0; quick(X(c), Y(s), 120);
    if (plk.length !== 1 || plk[0].m !== 36 + 12 * c + s || plk[0].to !== 'MASTER' || !log[0].stopped || !log[0].fast) fail('pizz center', c, s, plk, log[0]); }
  plk.length = 0; log.length = 0; quick(X(1), (Y(4) + Y(5)) / 2, 100);
  if (plk.length !== 1 || Math.abs(plk[0].m - 52.5) > .01) fail('pizz between', plk);
  plk.length = 0; quick(X(2), Y(3), 180, 6, -5);
  if (plk.length !== 1) fail('pizz with small wobble', plk);
  plk.length = 0; log.length = 0; quick(X(2), Y(3), 400);
  if (plk.length || log[0].fast) fail('long hold made pizz', plk);
  plk.length = 0; quick(X(2), Y(3), 120, 0, -2.5 * g.step);
  if (plk.length) fail('fast swipe made pizz', plk);
  plk.length = 0; clk += 1000; down(X(0), Y(0)); clk += 80; rel(1, 'pointercancel');
  if (plk.length) fail('cancel made pizz');
  plk.length = 0; clk += 1000; down(X(0), Y(0), 1); down(X(3), Y(7), 2); clk += 100; rel(1); rel(2);
  if (plk.length !== 2 || plk[0].m !== 36 || plk[1].m !== 79) fail('two quick fingers', plk);
  sb.free.snd = 'piano'; plk.length = 0; log.length = 0; quick(X(1), Y(1), 100);
  if (plk.length || !log[0].piano || log[0].m0 !== 49 || !log[0].stopped) fail('piano tap', plk, log[0]);
  // piano: entre punticos suena la tecla más cercana; al deslizar golpea una tecla por nota, sin repetir
  log.length = 0; down(X(2), (Y(4) + Y(5)) / 2 + 3); up();
  if (!Number.isInteger(log[0].m0)) fail('piano fractional key', log[0].m0);
  log.length = 0; clk += 1000; down(X(1), Y(2)); for (let k = 1; k <= 80; k++) move(X(1), Y(2) - (k * 4 / 80 + 0.013) * g.step); up();
  const ks = log[0].keys; if (ks.join() !== '50,51,52,53,54') fail('piano slide keys', ks.join());
  sb.free.snd = 'cello';
  console.log(`  pizzicato: ${pz} toques rápidos en cada puntico, entre punticos, con temblor, nota larga, deslizada rápida, cancelado, dos dedos; piano (toque, tecla entera, deslizada 5 teclas): ${bad ? 'ver fallas' : 'ok'}`);
  console.log(`  48 centros, ${n} toques desviados, ${4 * 11 * 3} toques fuera de punticos, 2 deslizadas, temblor y dos dedos: ${bad ? bad + ' FALLAS' : 'todo ok'}`);
}
