// Uso: npm install jsdom (en cualquier carpeta) y luego NODE_PATH=esa_carpeta/node_modules node tests/smoke_test.js index.html
// Abre la app completa en jsdom (sin sonido ni dibujo reales) y recorre: primera visita, reto con puntaje, Crear y Community.
const fs = require('fs'), { JSDOM, VirtualConsole } = require('jsdom');
let LASTERR = []; process.on('uncaughtException', e => { LASTERR.push(String(e.stack).slice(0, 400)); });
const html = fs.readFileSync(process.argv[2], 'utf8');
function fake() {
  const f = function () {};
  return new Proxy(f, {
    get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (k === 'length') return 0;
      if (k === 'currentTime' || k === 'sampleRate' || k === 'value' || k === 'width' || k === 'height' || k === 'duration' || k === 'numberOfChannels') return k === 'sampleRate' ? 44100 : k === 'numberOfChannels' ? 1 : 0;
      if (k === 'getChannelData') return () => new Float32Array(16);
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'decodeAudioData') return () => Promise.resolve(fake());
      if (k === 'audioWorklet') return { addModule: () => Promise.resolve() };
      if (k === 'resume' || k === 'suspend' || k === 'close') return () => Promise.resolve();
      if (!(k in t)) t[k] = fake(); return t[k]; },
    set(t, k, v) { t[k] = v; return true; }, apply() { return fake(); }, construct() { return fake(); } });
}
async function run(hash, setup) {
  const errors = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push(String(e && (e.detail || e.message || e)).slice(0, 300)));
  const dom = new JSDOM(html, { url: 'https://spjmu.github.io/NoteTouch/' + (hash || ''), runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.AudioContext = w.webkitAudioContext = w.OfflineAudioContext = function () { return fake(); };
      w.HTMLCanvasElement.prototype.getContext = () => fake();
      w.fetch = () => Promise.reject(new Error('offline'));
      w.indexedDB = { open() { const r = {}; setTimeout(() => r.onerror && r.onerror({}), 0); return r; } };
      w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
      w.Element.prototype.scrollTo = function () {}; w.confirm = () => true; w.navigator.vibrate = () => {};
      let n = 0; w.requestAnimationFrame = f => (n++ < 200 && !w.__dead ? setTimeout(() => { if (!w.__dead) f(performance.now()); }, 16) : 0);
      w.addEventListener('error', e => errors.push('error: ' + (e.message || e.error)));
      w.addEventListener('unhandledrejection', e => errors.push('rejection: ' + (e.reason && e.reason.message)));
      if (setup) setup(w);
    } });
  const w = dom.window, $ = id => w.document.getElementById(id);
  await new Promise(r => setTimeout(r, 300));
  return { w, $, errors, dom };
}
(async () => {
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  // 1) first visit: Play starts Korobeiniki on drums right away
  let t = await run('');
  ok(/first song/.test(t.$('hPlay').textContent), 'home invites to play first song');
  t.$('hPlay').click(); await new Promise(r => setTimeout(r, 200));
  ok(!t.$('tut').hidden, 'drums tutorial shows');
  t.$('tutNext').click(); await new Promise(r => setTimeout(r, 300));
  ok(!t.$('hud').hidden && t.$('gTitle').textContent === 'Korobeiniki', 'game starts: ' + t.$('gTitle').textContent);
  ok(t.$('calib').hidden, 'no timing screen before the first song');
  ok(t.w.localStorage.getItem('nt-played') === '1', 'marks played');
  console.log('errors:', t.errors.slice(0, 5));
  ok(t.errors.length === 0, 'no errors on first visit');
  t.w.__dead = true;
  // 2) challenge link with score
  t = await run('#jugar=jingle&s=4321&i=piano&d=steady&n=Ana', w => w.localStorage.setItem('nt-played', '1'));
  await new Promise(r => setTimeout(r, 300));
  ok(/Ana scored 4,321 on "Jingle Bells"/.test(t.$('hPlay').textContent), 'challenge on home: ' + t.$('hPlay').textContent.trim());
  t.$('hPlay').click(); await new Promise(r => setTimeout(r, 400));
  ok(!t.$('pickSheet').hidden && t.$('pickTitle').textContent === 'Jingle Bells', 'pick sheet opens on the song');
  const pressed = [...t.$('pickInst').children].find(b => b.getAttribute('aria-pressed') === 'true');
  ok(pressed && /Piano/.test(pressed.textContent), 'instrument preselected');
  ok([...t.$('pickDiff').children].find(b => b.getAttribute('aria-pressed') === 'true').dataset.d === 'steady', 'level preselected');
  ok(t.w.location.hash === '', 'hash cleaned');
  console.log('errors:', t.errors.slice(0, 5));
  ok(t.errors.length === 0, 'no errors on challenge');
  t.$('pickGo').click(); await new Promise(r => setTimeout(r, 300));
  for (let k = 0; k < 3 && !t.$('tut').hidden; k++) { t.$('tutNext').click(); await new Promise(r => setTimeout(r, 200)); }
  ok(!t.$('hud').hidden && t.$('gTitle').textContent === 'Jingle Bells', 'challenge game starts');
  t.w.finishGame(); await new Promise(r => setTimeout(r, 100));
  ok(/Ana\u2019s 4,321 still stands: 4,322 to go/.test(t.$('rBest').textContent), 'result vs challenge: ' + t.$('rBest').textContent);
  t.$('rMenu').click(); await new Promise(r => setTimeout(r, 300));
  ok(!t.$('songs').hidden && t.$('pickSheet').hidden, 'Pick another song shows the list, not the same song');
  t.w.__dead = true;
  // 3) carousel has 5 songs, Create opens on piano
  t = await run('', w => w.localStorage.setItem('nt-played', '1'));
  t.$('hPlay').click(); await new Promise(r => setTimeout(r, 300));
  ok(t.$('carousel').children.length === 5, 'carousel songs: ' + [...t.$('carousel').children].map(c => c.querySelector('b').textContent).join(', '));
  t.$('songsClose').click(); t.$('hCreate').click(); await new Promise(r => setTimeout(r, 200));
  const lp = [...t.$('layers').children].find(b => b.getAttribute('aria-pressed') === 'true');
  ok(lp && /Piano/.test(lp.textContent) && t.$('tut').hidden, 'Create opens on piano without tutorial');
  console.log('errors:', t.errors.slice(0, 5));
  ok(t.errors.length === 0, 'no errors in Create');
  t.w.__dead = true;
  // 4) Community: filtered names are hidden, flag reports and hides
  const docs = [['aaaaaaaaaaaaaaaaaaaaaaaa', 'Nice tune', 'Ana'], ['bbbbbbbbbbbbbbbbbbbbbbbb', 'puta madre', 'X'], ['cccccccccccccccccccccccc', 'Ok song', 'Hijueputa'], ['dddddddddddddddddddddddd', 'Snow', 'Leo']];
  const posts = [];
  t = await run('', w => { w.localStorage.setItem('nt-played', '1'); w.fetch = (u, o) => { if (o && o.method === 'POST') { posts.push(JSON.parse(o.body)); return Promise.resolve({ ok: true, json: () => ({}) }); }
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ documents: docs.map(([id, ti, au]) => ({ name: 'x/songs/' + id, fields: { title: { stringValue: ti }, author: { stringValue: au }, created: { timestampValue: '2026-12-20T00:00:00Z' } } })) }) }); }; });
  t.$('hPlay').click(); await new Promise(r => setTimeout(r, 300));
  t.$('tabCom').click(); await new Promise(r => setTimeout(r, 300));
  const titles = () => [...t.$('comList').querySelectorAll('.shareCard b')].map(b => b.textContent);
  ok(JSON.stringify(titles()) === '["Nice tune","Snow"]', 'community filtered: ' + titles().join(', '));
  t.$('comList').querySelector('.comFlag').click(); await new Promise(r => setTimeout(r, 200));
  ok(JSON.stringify(titles()) === '["Snow"]' && posts.length === 1 && posts[0].writes[0].update.fields.song.stringValue === 'aaaaaaaaaaaaaaaaaaaaaaaa', 'report hides and sends');
  t.$('tabCom').click(); await new Promise(r => setTimeout(r, 300));
  ok(JSON.stringify(titles()) === '["Snow"]', 'reported stays hidden');
  console.log('errors:', t.errors.slice(0, 5)); ok(t.errors.length === 0, 'no errors in Community');
  console.log('uncaught:', LASTERR); if (LASTERR.length) bad++; console.log(bad ? bad + ' FAIL' : 'smoke: all ok');
  process.exit(bad ? 1 : 0);
})();
