// Uso: node tests/analytics_test.js index.html
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
let code = js.slice(js.indexOf('// ---------- Datos de uso'), js.indexOf('// ---------- Arranque'));
const run = (gaId, saved) => {
  const els = {}, docL = {}, winL = {}, ls = Object.assign({}, saved), head = [];
  const el = id => els[id] || (els[id] = { id, hidden: false, textContent: '', onclick: null, closest: s => s === 'button[id]' ? els[id] : null });
  const freeL = {};
  const sb = {
    location: { origin: 'https://spjmu.github.io', pathname: '/NoteTouch/', href: 'https://spjmu.github.io/NoteTouch/#nivel=SECRET' },
    store: (k, v) => v === undefined ? ls[k] || '' : (ls[k] = v),
    document: { getElementById: el, createElement: () => ({}), head: { appendChild: x => head.push(x) }, addEventListener: (n, f) => (docL[n] = docL[n] || []).push(f), visibilityState: 'visible' },
    window: {}, performance: { now: () => clk }, toast: () => {}, APP_VER: 76,
    game: { lv: { id: 'koro', title: 'Korobeiniki' }, layer: 1, diff: 'easy', active: true, done: false },
    LAYERS: [{ id: 'cello' }, { id: 'bass' }], BUILTIN: [{ id: 'koro' }], now: () => 41.6, songEnd: () => 95.2,
    free: { snd: 'cello', on: false }, freeCv: { addEventListener: (n, f) => freeL[n] = f },
  };
  let clk = 0;
  sb.window.addEventListener = (n, f) => winL[n] = f;
  sb.addEventListener = sb.window.addEventListener;
  sb.$ = el;
  vm.createContext(sb);
  sb.window = sb; // en el navegador window es el global
  vm.runInContext(code.replace("const GA_ID = '';", "const GA_ID = " + JSON.stringify(gaId) + ";"), sb);
  const ev = () => (sb.dataLayer || []).filter(a => a[0] === 'event').map(a => [a[1], a[2]]);
  return { sb, els, docL, winL, freeL, head, ls, ev, tick: ms => clk += ms, click: id => docL.click.forEach(f => f({ target: el(id) })) };
};
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// 1) sin ID: no carga nada, no hay aviso
let t = run('', {});
ok(!t.sb.dataLayer && t.head.length === 0, 'sin ID no carga script');
ok(t.els.statsNote.hidden && t.els.statsTgl.hidden, 'sin ID no hay aviso');
t.sb.track('x', {}); ok(!t.sb.dataLayer, 'sin ID track no hace nada');
// 2) con ID, primera vez
t = run('G-TEST123', {});
const cfg = t.sb.dataLayer.find(a => a[0] === 'config');
ok(t.head.length === 1 && /gtag\/js\?id=G-TEST123/.test(t.head[0].src), 'carga gtag');
ok(cfg && cfg[2].page_location === 'https://spjmu.github.io/NoteTouch/' && cfg[2].send_page_view === false && cfg[2].allow_google_signals === false, 'config sin # ni señales');
ok(!t.els.statsNote.hidden && t.els.statsTgl.hidden, 'aviso visible la primera vez');
ok(t.ev()[0][0] === 'page_view' && t.ev()[0][1].page_title === 'Home', 'page_view Home');
// Jugar
t.sb.game.endSent = false; t.sb.track('song_start', t.sb.songParams());
t.sb.trackSongEnd('quit'); t.sb.trackSongEnd('quit');
let e = t.ev().filter(x => x[0] === 'song_end');
ok(e.length === 1 && e[0][1].song === 'koro' && e[0][1].song_title === 'Korobeiniki' && e[0][1].instrument === 'bass' && e[0][1].level === 'easy' && e[0][1].at_second === 42 && e[0][1].result === 'quit', 'song_end quit una vez ' + JSON.stringify(e));
t.sb.game.endSent = false; t.sb.game.result = { score: 12345, acc: 0.873, stars: 2 }; t.sb.trackSongEnd('finished');
e = t.ev().filter(x => x[0] === 'song_end').pop();
ok(e[1].score === 12345 && e[1].accuracy === 87 && e[1].stars === 2, 'finished con puntaje');
t.sb.game.lv = { id: 'c-abc', com: 'abc', title: 'Mi canción de Ana' }; t.sb.game.endSent = false; t.sb.trackSongEnd('quit');
e = t.ev().filter(x => x[0] === 'song_end').pop();
ok(e[1].song === 'community' && !('song_title' in e[1]), 'comunidad sin título');
// pagehide cierra la canción a medias
t.sb.game.endSent = false; t.winL.pagehide();
e = t.ev().filter(x => x[0] === 'song_end').pop();
ok(e[1].result === 'closed' && e[1].transport_type === 'beacon', 'pagehide closed');
// Crear
t.sb.startCreateSession(); t.sb.createNotes = 0;
vm.runInContext('createNotes = 7', t.sb); t.tick(65000);
t.click('rmCopy'); t.click('tapBtn'); t.click('tapBtn'); t.click('tapBtn'); t.click('play');
e = t.ev().filter(x => x[0] === 'create_tool').map(x => x[1].tool);
ok(JSON.stringify(e) === '["copy_bars","tap_tempo"]', 'herramientas ' + JSON.stringify(e));
t.sb.endCreateSession(); t.sb.endCreateSession();
e = t.ev().filter(x => x[0] === 'create_session');
ok(e.length === 1 && e[0][1].seconds === 65 && e[0][1].notes_played === 7, 'create_session ' + JSON.stringify(e));
// Freestyle con ida al fondo
t.sb.free.on = true; t.sb.startFreeSession(); t.freeL.pointerdown(); t.freeL.pointerdown(); t.tick(10000);
t.sb.document.visibilityState = 'hidden'; t.docL.visibilitychange.forEach(f => f());
t.sb.document.visibilityState = 'visible'; t.docL.visibilitychange.forEach(f => f()); t.freeL.pointerdown(); t.tick(5000);
t.sb.endFreeSession();
e = t.ev().filter(x => x[0] === 'freestyle_session');
ok(e.length === 2 && e[0][1].touches === 2 && e[0][1].seconds === 10 && e[1][1].touches === 1 && e[1][1].seconds === 5, 'freestyle ' + JSON.stringify(e));
// compartir puntaje
t.click('rShare'); ok(t.ev().pop()[0] === 'share_score', 'share_score');
// OK al aviso
t.els.statsOk.onclick(); ok(t.ls['nt-stats'] === 'on' && t.els.statsNote.hidden && !t.els.statsTgl.hidden && /On$/.test(t.els.statsTgl.textContent), 'OK');
// apagar
t.els.statsTgl.onclick(); const n = t.ev().length; t.sb.track('x', {});
ok(t.ls['nt-stats'] === 'off' && t.ev().length === n && t.sb['ga-disable-G-TEST123'] === true && /Off$/.test(t.els.statsTgl.textContent), 'apagado no manda');
t.els.statsTgl.onclick(); ok(t.ls['nt-stats'] === 'on' && t.sb['ga-disable-G-TEST123'] === false && t.ev().length > n, 'prender otra vez');
// 3) ya apagado de antes: no carga nada
t = run('G-TEST123', { 'nt-stats': 'off' });
ok(t.head.length === 0 && !t.sb.dataLayer && t.els.statsNote.hidden && !t.els.statsTgl.hidden, 'apagado de antes no carga');
// 4) gtag roto: no rompe
t = run('G-TEST123', {}); vm.runInContext('gtag = () => { throw new Error("blocked"); }', t.sb);
let threw = false; try { t.sb.track('x', {}); t.sb.trackSongEnd('quit'); } catch (err) { threw = true; } ok(!threw, 'falla en silencio');
// nada lleva el código del #
ok(!JSON.stringify(run('G-TEST123', {}).sb.dataLayer).includes('SECRET'), 'sin código de canción');
console.log(bad ? bad + ' fallas' : 'datos de uso: todo ok');
