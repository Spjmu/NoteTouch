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
  const fake = m => { const v = { m0: m, sets: [], vibs: [], stopped: false }; log.push(v); return { set(x) { v.sets.push(x); }, vib(d, r) { v.vibs.push([d, r]); }, stop(fast) { v.stopped = true; v.fast = !!fast; } }; };
  const plk = [], timers = []; let clk = 0; const perf = { now: () => clk };
  const sb = { document: { getElementById: id => id === 'freeCv' ? cv : el(), querySelectorAll: () => [] }, window: { devicePixelRatio: 3 }, performance: perf, Math, track() {}, trackScreen() {}, endFreeSession() {}, setTimeout: (f, ms) => timers.push({ f, ms }), master: 'MASTER', pizzVoice: (m, to) => plk.push({ m, to }), ac: { state: 'running', resume() {} }, celloVoice: fake, pianoVoice: m => { const v = { m0: m, keys: [m], stopped: false, piano: true }; log.push(v); return { set(x) { v.keys.push(x); }, stop() { v.stopped = true; } }; } };
  vm.createContext(sb); vm.runInContext(code + '\n;openFree();this.free=free;this.g={step:freeStep(),cw:freeColW(),ry:freeRY(),rx:freeRX(),pad:FREE_PAD};this.openFree=openFree;this.freeVibTick=freeVibTick;', sb);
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
  // piano: el toque corto es un "pim": la tecla suena un instante y luego se apaga sola
  sb.free.snd = 'piano'; plk.length = 0; log.length = 0; timers.length = 0; quick(X(1), Y(1), 100);
  if (plk.length || !log[0].piano || log[0].m0 !== 49 || log[0].stopped || timers.length !== 1 || timers[0].ms < 200) fail('piano pim', plk, log[0], timers);
  else { timers[0].f(); if (!log[0].stopped) fail('piano pim never stops'); }
  log.length = 0; timers.length = 0; quick(X(1), Y(1), 400);
  if (!log[0].stopped || timers.length) fail('piano long hold should stop at once', timers);
  // piano: entre punticos suena la tecla más cercana; al deslizar golpea una tecla por nota, sin repetir
  log.length = 0; down(X(2), (Y(4) + Y(5)) / 2 + 3); up();
  if (!Number.isInteger(log[0].m0)) fail('piano fractional key', log[0].m0);
  log.length = 0; clk += 1000; down(X(1), Y(2)); for (let k = 1; k <= 80; k++) move(X(1), Y(2) - (k * 4 / 80 + 0.013) * g.step); up();
  const ks = log[0].keys; if (ks.join() !== '50,51,52,53,54') fail('piano slide keys', ks.join());
  // ---- vibrato ----
  sb.free.snd = 'cello';
  const tp = id => sb.free.touches.get(id);
  // mantiene el dedo y lo hace temblar: hz vueltas por segundo, amp px a cada lado, durante ms; eje 'y' o 'x'
  const shake = (id, x, y, hz, amp, ms, ax = 'y') => { for (let u = 0; u < ms; u += 16) { clk += 16; const d = amp * Math.sin(2 * Math.PI * hz * u / 1000); move(ax === 'x' ? x + d : x, ax === 'y' ? y + d : y, id); } };
  const hold = (id, x, y, ms) => { for (let u = 0; u < ms; u += 16) { clk += 16; move(x, y, id); } };
  let vn = 0; const vok = (name, cond, ...x) => { vn++; if (!cond) fail('vibrato ' + name, ...x); };
  const rng = a => [Math.min(...a), Math.max(...a)];
  for (let c = 0; c < 4; c++) for (const s of [0, 5, 11]) {           // sobre un puntico
    log.length = 0; clk += 1000; down(X(c), Y(s)); hold(1, X(c), Y(s), 250); shake(1, X(c), Y(s), 6, 4, 900);
    const m = 36 + 12 * c + s, vb = log[0].vibs.at(-1) || [];
    vok('on dot', tp(1) && tp(1).vib && tp(1).vibOn && log[0].sets.every(q => q === m) && vb[0] === .5 && Math.abs(vb[1] - 6) < .8, c, s, log[0].sets.slice(-3), vb); up();
  }
  log.length = 0; clk += 1000; { const y0 = (Y(4) + Y(5)) / 2; down(X(1), y0); hold(1, X(1), y0, 250); shake(1, X(1), y0, 7, 3, 800);
    const vb = log[0].vibs.at(-1) || []; vok('between dots', tp(1).vibOn && Math.abs(log[0].sets.at(-1) - 52.5) < .1 && vb[0] === .5 && Math.abs(vb[1] - 7) < 1, log[0].sets.at(-1), vb); up(); }
  log.length = 0; clk += 1000; down(X(2), Y(7)); hold(1, X(2), Y(7), 250); shake(1, X(2), Y(7), 6, 5, 800, 'x');
  { const vb = log[0].vibs.at(-1) || []; vok('sideways shake', tp(1).vibOn && log[0].sets.every(q => q === 67) && vb[0] === .5 && Math.abs(vb[1] - 6) < .8, log[0].sets.slice(-3), vb); up(); }
  // un acorde: solo vibra el dedo que tiembla
  log.length = 0; clk += 1000; down(X(1), Y(0), 1); down(X(1), Y(4), 2); down(X(2), Y(7), 3);
  for (let u = 0; u < 1100; u += 16) { clk += 16; const d = u > 250 ? 4 * Math.sin(2 * Math.PI * 6 * u / 1000) : 0; move(X(1), Y(4) + d, 2); move(X(1) + (u % 32 ? .5 : -.5), Y(0), 1); move(X(2), Y(7), 3); }
  vok('chord: only one finger', tp(2).vib && !tp(1).vib && !tp(3).vib && log[0].sets.every(m => m === 48) && log[2].sets.every(m => m === 67) && log[1].vibs.length && !log[0].vibs.length && !log[2].vibs.length, log[0].sets.slice(-3), log[2].sets.slice(-3)); up(1); up(2); up(3);
  // un dedo quieto con el pulso normal (1 px) no vibra
  log.length = 0; clk += 1000; down(X(0), Y(3)); for (let u = 0; u < 1500; u += 16) { clk += 16; move(X(0) + (u % 48 ? 1 : -1), Y(3) + (u % 32 ? 1 : 0)); }
  vok('still finger', !tp(1).vib && !log[0].vibs.length && log[0].sets.every(m => m === 39), log[0].sets.slice(-3)); up();
  // ir y volver despacio buscando la nota (1 vuelta por segundo) no es vibrato
  log.length = 0; clk += 1000; down(X(1), Y(6)); hold(1, X(1), Y(6), 250); shake(1, X(1), Y(6), 1, .35 * g.step, 2500);
  vok('slow search', !tp(1).vib, tp(1).vib); up();
  // deslizada normal con tiempo real: nunca vibrato y llega a su nota
  log.length = 0; clk += 1000; down(X(1), Y(2)); hold(1, X(1), Y(2), 300); for (let k = 1; k <= 60; k++) { clk += 16; move(X(1), Y(2) - k / 60 * 5 * g.step); }
  vok('slide', !tp(1).vib && !log[0].vibs.length && Math.abs(log[0].sets.at(-1) - 55) < .02, log[0].sets.at(-1)); up();
  // deslizada rápida de ida y vuelta entre dos notas lejanas: no es vibrato
  log.length = 0; clk += 1000; down(X(1), Y(2)); hold(1, X(1), Y(2), 300); shake(1, X(1), Y(2) - 1.5 * g.step, 5, 1.5 * g.step, 1000);
  vok('wide back and forth', !tp(1).vib); up();
  // vibrar y luego deslizar: sale del vibrato y la nota sigue al dedo
  log.length = 0; clk += 1000; down(X(2), Y(2)); hold(1, X(2), Y(2), 250); shake(1, X(2), Y(2), 6, 4, 800);
  const wasVib = !!tp(1).vib; for (let k = 1; k <= 60; k++) { clk += 16; move(X(2), Y(2) - k / 60 * 3 * g.step); }
  vok('vibrato then slide', wasVib && !tp(1).vib && !tp(1).vibOn && log[0].vibs.at(-1)[0] === 0 && Math.abs(log[0].sets.at(-1) - 65) < .02, wasVib, log[0].sets.at(-1)); up();
  // vibrar y quedarse quieto sin soltar: el vibrato se apaga solo y la nota sigue sonando limpia
  log.length = 0; clk += 1000; down(X(1), Y(3)); hold(1, X(1), Y(3), 250); shake(1, X(1), Y(3), 6, 4, 700);
  const onBefore = !!tp(1).vibOn; hold(1, X(1), Y(3), 300); sb.freeVibTick(clk); const midway = !!tp(1).vibOn; clk += 300; sb.freeVibTick(clk);
  vok('stop trembling, keep holding', onBefore && !tp(1).vibOn && log[0].vibs.at(-1)[0] === 0 && !log[0].stopped && log[0].sets.every(q => q === 51), onBefore, midway, log[0].vibs.at(-1));
  shake(1, X(1), Y(3), 6, 4, 500); vok('tremble again', tp(1).vibOn && log[0].vibs.at(-1)[0] === .5, log[0].vibs.at(-1)); up();
  // al soltar después de vibrar, se calla normal (no es pizzicato)
  log.length = 0; plk.length = 0; clk += 1000; down(X(0), Y(0)); hold(1, X(0), Y(0), 250); shake(1, X(0), Y(0), 6, 4, 500); up();
  vok('release after vibrato', log[0].stopped && !log[0].fast && !plk.length);
  // piano: el temblor no cambia la tecla
  sb.free.snd = 'piano'; log.length = 0; clk += 1000; down(X(1), Y(5)); hold(1, X(1), Y(5), 250); shake(1, X(1), Y(5), 6, 5, 800);
  vok('piano ignores tremble', !tp(1).vib && log[0].keys.join() === '53', log[0].keys.join()); up();
  sb.free.snd = 'cello';
  console.log(`  vibrato: ${vn} pruebas (sobre punticos, entre punticos, de lado, acorde con un solo dedo vibrando, dedo quieto, búsqueda lenta, deslizada, ida y vuelta amplia, vibrar y deslizar, vibrar y quedarse quieto, volver a temblar, soltar, piano): ${bad ? 'ver fallas' : 'ok'}`);
  console.log(`  pizzicato: ${pz} toques rápidos en cada puntico, entre punticos, con temblor, nota larga, deslizada rápida, cancelado, dos dedos; piano (toque, tecla entera, deslizada 5 teclas): ${bad ? 'ver fallas' : 'ok'}`);
  console.log(`  48 centros, ${n} toques desviados, ${4 * 11 * 3} toques fuera de punticos, 2 deslizadas, temblor y dos dedos: ${bad ? bad + ' FALLAS' : 'todo ok'}`);
}
