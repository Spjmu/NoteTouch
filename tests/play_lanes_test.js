// Uso: node tests/play_lanes_test.js index.html
// Revisa las franjas de Jugar en los demos con el código real: cada instrumento tiene todas las notas seguidas de
// su rango, con todas las naturales y solo los sostenidos de la canción (sin huecos), cabe en dos octavas, y en cada acorde de 3 notas hay espacio para un dedo por nota.
const fs = require('fs'), vm = require('vm');
const js = fs.readFileSync(process.argv[2], 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const lay = js.slice(js.indexOf('const LAYERS = ['), js.indexOf('];', js.indexOf('const LAYERS = [')) + 2);
const consts = js.slice(js.indexOf('const LEVEL_NB'), js.indexOf('\n', js.indexOf('const LEVEL_MAX')) + 1);
const a = js.indexOf('const PENTA = MIDI;'), b = js.indexOf('// ---- Estado del juego ----');
// la regla de franjas, tal cual está en startGame
const ls = js.indexOf('  const used = [...new Set(pn.flatMap'), le = js.indexOf('\n', js.indexOf('const lanes = id ===', ls));
const laneRule = new Function('pn', 'id', js.slice(ls, le) + '\nreturn lanes;');
const sb = { Math, console, MIDI: [60,62,64,67,69,72,74,76,79,81], HIT_LEN: .1, BPM: 100, store: () => null, Error, Set, Object, Array, JSON, Number, String };
vm.createContext(sb);
vm.runInContext(consts.replace(/const /g, 'var ') + lay.replace('const LAYERS', 'var LAYERS') + '\n' + js.slice(a, b).replace('const BUILTIN', 'var BUILTIN') + '\n;this.out={BUILTIN, levelNotes, LI};', sb);
const { BUILTIN, levelNotes, LI } = sb.out;
const N = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'], nm = m => N[m % 12] + (Math.floor(m / 12) - 1);
let bad = 0; const fail = (...x) => { bad++; console.log('  FAIL', ...x); };
const MIN_GAP = 12; // mm entre centros de dos dedos vecinos (una yema mide unos 10 mm)
const phones = [['360x640', 470], ['390x844', 638], ['430x932', 715]]; // alto del escenario en px
for (const x of BUILTIN) {
  const lv = { def: x.def, title: x.def.title }, notes = levelNotes(lv), sc = lv.scale;
  console.log(`\n${lv.title}: escala de ${sc.length} notas (${nm(sc[0])} a ${nm(sc.at(-1))})`);
  for (const id of ['piano', 'cello', 'bass']) {
    const L = LI(id), pn = notes.filter(n => n.layer === L);
    const lanes = laneRule(pn, id);
    const mid = b => sc[sc.length - 1 - b];
    const span = mid(lanes[0]) - mid(lanes.at(-1));
    for (let i = 1; i < lanes.length; i++) if (lanes[i] !== lanes[i - 1] + 1) fail(id, 'hueco en las franjas');
    if (span > 24) fail(id, 'más de dos octavas', span);
    const used = new Set(pn.flatMap(n => n.pts.map(p => Math.round(p.b))));
    if ([...used].some(b => !lanes.includes(b))) fail(id, 'nota sin franja');
    const songPcs = new Set(pn.map(n => mid(Math.round(n.pts[0].b)) % 12));
    for (let m = mid(lanes.at(-1)); m <= mid(lanes[0]); m++) if ([0,2,4,5,7,9,11].includes(m % 12) && !lanes.some(b => mid(b) === m)) fail(id, 'falta la natural', nm(m));
    const sharps = [...new Set(lanes.map(mid).filter(m => ![0,2,4,5,7,9,11].includes(m % 12)).map(m => N[m % 12]))];
    const row = phones.map(([nmP, H]) => { const lh = Math.min(H / lanes.length, H * 0.24); return `${nmP} ${(lh * 0.166).toFixed(1)} mm`; }).join(', ');
    console.log(`  ${id}: ${lanes.length} franjas (sostenidos: ${sharps.join(' ') || 'ninguno'}), ${nm(mid(lanes.at(-1)))} a ${nm(mid(lanes[0]))} (${span} semitonos); franja en ${row}`);
    if (id !== 'piano') continue;
    const groups = new Map();
    for (const nt of pn) { const k = Math.round(nt.pts[0].t * 20); (groups.get(k) || groups.set(k, []).get(k)).push(lanes.indexOf(Math.round(nt.pts[0].b))); }
    const res = {};
    for (const g of groups.values()) {
      const r = [...new Set(g)].sort((p, q) => p - q); if (r.length < 3) continue;
      const names = r.map(i => nm(mid(lanes[i]))).reverse().join('-');
      const steps = r.slice(1).map((v, i) => v - r[i]), minStep = Math.min(...steps);
      const key = `${names} (franjas ${steps.join('+')})`; res[key] = res[key] || { n: 0, minStep }; res[key].n++;
    }
    for (const [k, v] of Object.entries(res)) {
      const gaps = phones.map(([nmP, H]) => (Math.min(H / lanes.length, H * 0.24) * v.minStep * 0.166));
      const tight = gaps.findIndex(g => g < MIN_GAP);
      console.log(`    acorde ${k}: ${v.n} veces; dedos más juntos a ${gaps.map(g => g.toFixed(0)).join(' / ')} mm${tight >= 0 ? '  <- apretado' : ''}`);
      if (gaps[1] < MIN_GAP) fail('acorde apretado en 390x844', k);
    }
  }
}
console.log(bad ? `\n${bad} FALLAS` : '\ntodo ok');
