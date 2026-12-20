// Uso: node tests/range_test.js index.html
// Prueba con el código real de index.html la selección de compases y tiempos, copiar, cortar y pegar,
// simulando el dedo sobre la línea de tiempo (rápido = compases, despacio = tiempos).
const fs = require('fs'), vm = require('vm');
const js = fs.readFileSync(process.argv[2], 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const code = js.slice(js.indexOf('// ---------- Línea de tiempo en miniatura'), js.indexOf('// ---------- Guardar en el celular'));
let clock = 0;
const el = () => new Proxy({ hidden: false, textContent: '', classList: { add() {}, remove() {} }, style: {} }, { get: (t, k) => k in t ? t[k] : (k === 'getContext' ? () => new Proxy({}, { get: () => () => {} }) : k === 'getBoundingClientRect' ? () => ({ left: 0, top: 0 }) : k === 'clientWidth' ? 360 : k === 'clientHeight' ? 60 : () => {}) });
const els = {};
const toasts = [];
const sb = {
  document: { getElementById: id => els[id] || (els[id] = el()) }, window: { addEventListener() {}, dispatchEvent() {}, devicePixelRatio: 1 }, Event: function () {},
  performance: { now: () => clock }, Math, navigator: {}, BEAT: 0.5, notes: [], clips: [], songTime: 0, running: false, rec: false, ac: {}, game: {}, live: new Map(), rings: new Map(),
  MAX_SONG: 120, stopRun() {}, stopPlaying() {}, pushHistory() {}, toast: m => toasts.push(m), updateButtons() {}, scheduleSave() {},
};
sb.songEnd = () => Math.max(0, ...sb.notes.map(n => n.end), ...sb.clips.map(c => c.t + c.dur));
sb.track = () => {}; // los datos de uso no se mandan en la prueba
vm.createContext(sb);
vm.runInContext(code + '\n;this.rng=rng;this.R={enterRange,rangeDown,rangeMove,rangeUp,takePiece,pastePiece,miniX,miniT,posTxt,spanTxt,resizeMini};', sb);
vm.runInContext('BAR = 4 * BEAT; resizeMini();', sb);
const { rng, R } = sb, BEAT = 0.5;
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL', m); } };
const N = (t, b) => ({ layer: 0, pts: [{ t, b }], end: t + 0.2, bow: [[t, 1]] });
const song = () => { sb.notes = []; for (let k = 0; k < 32; k++) sb.notes.push(N(k * BEAT + 0.05, k)); sb.clips = []; }; // 8 compases, una nota por tiempo
const X = beat => R.miniX(beat * BEAT);
// arrastra una manija de x0 a x1 en pasos, a cierta velocidad (px por ms)
function drag(x0, x1, speed, steps = 30) { R.rangeDown(x0); for (let i = 1; i <= steps; i++) { clock += Math.abs(x1 - x0) / steps / speed; R.rangeMove(x0 + (x1 - x0) * i / steps); } R.rangeUp(); clock += 500; }
const order = () => sb.notes.slice().sort((p, q) => p.pts[0].t - q.pts[0].t).map(x => x.pts[0].b);

// 1) al abrir, queda elegido el compás donde estás parado
song(); sb.songTime = 2.3 * 4 * BEAT; // en el compás 3
R.enterRange(sb.songTime); ok(rng.a === 8 && rng.b === 12, 'selecciona el compás donde estás (compás 3): ' + rng.a + '-' + rng.b);
ok(els.rmTxt.textContent === 'Bar 3', 'texto: ' + els.rmTxt.textContent);
sb.songTime = 0; R.enterRange(0); ok(rng.a === 0 && rng.b === 4, 'compás 1 al estar al inicio');

// 2) manija rápida: se pega a compases
song(); R.enterRange(0);
drag(X(4), X(13.4), 1.5); ok(rng.b === 12, 'rápido: el final cae en raya de compás (12) y no en 13: ' + rng.b);
drag(X(12), X(17.6), 1.2); ok(rng.b === 16, 'rápido de nuevo: compás entero (16): ' + rng.b);
// 3) manija despacio: también se queda en compases enteros (los tiempos se ajustan en el lienzo)
const ppb = Math.max(14, X(1) - X(0));
R.enterRange(0); drag(X(4), X(4) + 2 * ppb, 0.03, 40); ok(rng.b % 4 === 0, 'despacio: sigue en compás entero: ' + rng.b);
R.enterRange(0); drag(X(4), X(6.5), 0.03, 40); ok(rng.b === 8, 'despacio pasado medio compás: salta al siguiente compás (8): ' + rng.b);
R.enterRange(4 * BEAT); drag(X(4), X(6), 0.5, 10); ok(rng.a === 4 && rng.b === 8, 'el inicio no puede pasar el final (mínimo un compás): ' + rng.a + '-' + rng.b);
// 4) copiar un compás y pegarlo: no duplica sobre el original, sí donde lo sueltas, y deja la marca
song(); R.enterRange(4 * BEAT); ok(rng.a === 4 && rng.b === 8, 'compás 2 elegido');
R.takePiece(false); ok(rng.piece && rng.piece.beats === 4 && rng.piece.notes.length === 4 && rng.at === 8, 'copia de 1 compás, lista en el compás 3');
let before = sb.notes.length;
drag(X(6), X(6.3), 0.5, 6); ok(sb.notes.length === before, 'soltar la copia sobre su original no pega nada (' + toasts.at(-1) + ')');
drag(X(6), X(10.2), 1, 20); ok(sb.notes.length === before + 4 && rng.marks.length === 1, 'pegada en el compás 3 con marca verde');
ok(order().slice(8, 16).join() === '4,5,6,7,8,9,10,11', 'las notas pegadas quedan en el compás 3 y el resto se corre: ' + order().slice(8, 16).join());
ok(Math.abs(rng.marks[0].T - 8 * BEAT) < 1e-9 && Math.abs(rng.marks[0].len - 4 * BEAT) < 1e-9, 'la marca está donde se pegó');
drag(X(18), X(2.2), 1, 20); ok(sb.notes.length === before + 8 && rng.marks.length === 2, 'otra copia antes del original');
ok(Math.abs(rng.marks[0].T - 12 * BEAT) < 1e-9, 'la primera marca se corrió con lo que se movió');
drag(X(9), X(10), 0.5, 6); ok(sb.notes.length === before + 8, 'el original se corrió y soltar encima sigue sin pegar nada');
// 5) cortar y soltar en el mismo lugar: la canción queda igual
song(); const orig = order().join(); R.enterRange(4 * BEAT); R.takePiece(true); ok(sb.notes.length === 28, 'cortar quita el compás 2');
R.rangeDown(X(6)); for (let i = 1; i <= 20; i++) { clock += 10; R.rangeMove(X(6 + 6 * Math.sin(Math.PI * i / 20))); } R.rangeMove(X(6)); R.rangeUp(); clock += 500;
ok(order().join() === orig && sb.notes.length === 32, 'cortar y volver a soltar donde estaba: sin notas repetidas ni perdidas');
// 6) cortar un compás y moverlo
song(); R.enterRange(0); R.takePiece(true); drag(X(2), X(6.2), 1, 20);
ok(order().slice(0, 8).join() === '4,5,6,7,0,1,2,3', 'cortar el compás 1 y soltarlo en el 2: ' + order().slice(0, 8).join());
ok(rng.marks.length === 1 && Math.abs(rng.marks[0].T - 4 * BEAT) < 1e-9, 'marca verde donde quedó');
// 7) copia de compases enteros: cae cada 4 compases como antes
song(); sb.songTime = 0; R.enterRange(0); drag(X(4), X(16), 1.5); ok(rng.b === 16, '4 compases');
R.takePiece(false); ok(rng.at === 16, 'copia lista en el compás 5'); drag(X(18), X(23), 1, 10); ok(rng.piece.doneAt === 16 && rng.at === 32, 'soltada cerca del compás 6 cae en el 5 (saltos de 4 compases) y la siguiente copia espera en el 9: ' + rng.piece.doneAt);
// 8) un toque en el recuadro azul (sin arrastrar) pega ahí; la siguiente copia espera al lado y otro toque la pega
const tapAt = x => { R.rangeDown(x); R.rangeUp(); clock += 500; };
song(); R.enterRange(4 * BEAT); R.takePiece(false); before = sb.notes.length;
tapAt(X(10)); ok(sb.notes.length === before + 4 && rng.piece.doneAt === 8 && rng.at === 12, 'un toque en el recuadro azul pega en el compás 3: ' + rng.piece.doneAt);
ok(order().slice(8, 12).join() === '4,5,6,7', 'lo pegado con el toque son las notas del compás 2: ' + order().slice(8, 12).join());
tapAt(X(13)); ok(sb.notes.length === before + 8 && rng.piece.doneAt === 12, 'otro toque pega la siguiente copia en el compás 4');
ok(/Tap the blue box/.test(els.rmTxt.textContent), 'el texto dice que tocar pega: ' + els.rmTxt.textContent);
// 9) un toque lejos del recuadro no pega: el recuadro va hasta ahí, y un toque encima pega
song(); R.enterRange(4 * BEAT); R.takePiece(false); before = sb.notes.length;
tapAt(X(22)); ok(sb.notes.length === before && rng.at === 20, 'tocar lejos mueve el recuadro al compás 6 sin pegar: ' + rng.at);
tapAt(X(21)); ok(sb.notes.length === before + 4 && rng.piece.doneAt === 20, 'y tocarlo pega ahí');
// 10) cortar y tocar el recuadro: vuelve a su lugar, sin notas repetidas ni perdidas
song(); const orig2 = order().join(); R.enterRange(4 * BEAT); R.takePiece(true); tapAt(X(6));
ok(order().join() === orig2 && sb.notes.length === 32 && !rng.piece, 'cortar y tocar el recuadro lo deja donde estaba');
// 11) arrastrar sigue funcionando igual después de un toque
song(); R.enterRange(0); R.takePiece(false); tapAt(X(6)); drag(X(10), X(18.2), 1, 20);
ok(rng.piece.doneAt === 16 && sb.notes.length === 40, 'tras un toque, arrastrar y soltar pega donde sueltas: ' + rng.piece.doneAt);
console.log(n + ' pruebas: ' + (bad ? bad + ' FALLAS' : 'todo ok'));
process.exitCode = bad ? 1 : 0;
