// Uso: node tests/launch_test.js index.html
// Revisa lo de v77 para el lanzamiento con el código real de index.html: filtro de palabras, retos con puntaje
// en el enlace, version.json igual a appVer, metadatos para la vista previa y las canciones de Play.
const fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.argv[2], 'utf8'), dir = path.dirname(process.argv[2]);
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const cut = (a, b) => { const i = js.indexOf(a), j = js.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no encuentro ' + a); return js.slice(i, j); };
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const ls = {};
const sb = { store: (k, v) => v === undefined ? ls[k] || '' : (ls[k] = v), URLSearchParams,
  LAYERS: [{ id: 'cello' }, { id: 'piano' }, { id: 'synth' }, { id: 'bass' }, { id: 'drums' }, { id: 'voice' }],
  MECH: { drums: 1, bass: 1, piano: 1, cello: 1 }, DIFFS: { beat: {}, steady: {}, easy: {}, normal: {} } };
vm.createContext(sb);
vm.runInContext([cut('// ---- Filtro de palabras', '// ---- Comunidad: canciones publicadas'),
  cut('let challenge = null;', 'async function readHash'),
  cut('function challengeTail', '$('), cut('const myName', '\n')].join('\n').replace(/^const |^let /gm, 'var ') + '\nthis.out = { isBad, readChallenge, challengeTail, myName, pubTimes, hiddenSongs, hideSong };', sb);
const T = sb.out;
// 1) filtro
for (const w of ['fuck you', 'F U C K', 'Hijueputa song', 'mi canción de mierda', 'P0RN', 'puuuta', 'gonorreaaa', 'shit!!', 'La Malparida', 'n1gger']) ok(T.isBad(w), 'filtra: ' + w);
for (const w of ['My song', 'Mi canción', 'Cálculo', 'Sussex nights', 'Classic', 'Spj', 'Dickens', 'Penélope', 'Jingle Bells', 'Pelusa', 'Scunthorpe', 'Assassin']) ok(!T.isBad(w), 'no filtra: ' + w);
// 2) reto: lo que se pone en el enlace se lee igual
ls['nt-artist'] = 'Spj';
const tail = T.challengeTail(12340.4, 'drums', 'steady');
ok(tail === '&s=12340&i=drums&d=steady&n=Spj', 'cola del reto: ' + tail);
const c = T.readChallenge(tail.slice(1));
ok(c && c.s === 12340 && c.i === 'drums' && c.d === 'steady' && c.n === 'Spj', 'lee el reto');
ls['nt-artist'] = 'Artist'; ok(!/&n=/.test(T.challengeTail(5, 'piano', 'beat')), 'sin nombre por defecto');
ls['nt-artist'] = 'José & María'; ok(T.readChallenge(T.challengeTail(5, 'piano', 'beat').slice(1)).n === 'José & María', 'nombre con & y tildes');
ls['nt-artist'] = 'puta'; ok(!/&n=/.test(T.challengeTail(5, 'piano', 'beat')), 'nombre filtrado no viaja');
ok(T.readChallenge('s=10&i=voice&d=beat') === null, 'instrumento inválido');
ok(T.readChallenge('s=-3&i=bass&d=beat') === null, 'puntaje inválido');
ok(T.readChallenge('s=10&i=bass&d=hard') === null, 'nivel inválido');
ok(T.readChallenge('s=10&i=bass&d=beat&n=%3Cb%3Ex').n === 'bx', 'sin < >');
ok(T.readChallenge('s=10&i=bass&d=beat&n=puta').n === '', 'nombre feo no se muestra');
// 3) límite de publicación y canciones escondidas
ls['nt-pub-times'] = JSON.stringify([Date.now() - 1000, Date.now() - 25 * 3600 * 1000]); ok(T.pubTimes().length === 1, 'solo cuenta 24 h');
T.hideSong('abc'); T.hideSong('abc'); ok(JSON.stringify(T.hiddenSongs()) === '["abc"]', 'esconder sin repetir');
// 4) versión
const appVer = +html.match(/id="appVer"[^>]*>v(\d+)/)[1], vj = JSON.parse(fs.readFileSync(path.join(dir, 'version.json'), 'utf8'));
ok(vj.v === appVer, 'version.json (' + vj.v + ') igual a appVer (' + appVer + ')');
// 5) vista previa al compartir
for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) ok(new RegExp('(property|name)="' + k + '"').test(html), 'meta ' + k);
ok(fs.existsSync(path.join(dir, 'og.png')) && fs.existsSync(path.join(dir, 'privacy.html')), 'og.png y privacy.html');
// 6) canciones de Play
const ids = [...js.match(/const BUILTIN = \[([^\]]+)\]/)[1].split(',')].map(x => x.trim());
ok(['KORO', 'JINGLE', 'WELL', 'CAN', 'BOSS'].every(x => ids.includes(x)), 'canciones: ' + ids.join(' '));
console.log(bad ? bad + ' fallas' : 'lanzamiento: todo ok');
process.exit(bad ? 1 : 0);
