/* ============================================================
   Isla Melodía — contenido educativo
   Niveles: 1 = 3.º de Primaria · 2 = 3.º-5.º · 3 = 5.º-6.º
   Formato del banco: [tema, nivel, pregunta, correcta, [incorrectas] | 'order', explicación, emoji grande]
   ============================================================ */

const SUBJECTS = {
  math:    { name: 'Matemáticas', zone: 'Cueva de los Números', icon: '🔢', lang: 'es', color: 'var(--c-math)' },
  lengua:  { name: 'Lengua',      zone: 'Faro de las Palabras', icon: '📖', lang: 'es', color: 'var(--c-lengua)' },
  english: { name: 'English',     zone: 'Puerto English',       icon: '⚓', lang: 'en', color: 'var(--c-english)' },
  science: { name: 'Science',     zone: 'Selva Science',        icon: '🔬', lang: 'en', color: 'var(--c-science)' },
  stage:   { name: 'Gran Escenario', zone: 'Gran Escenario',    icon: '🎤', lang: 'es', color: 'var(--c-stage)' },
};

const CASES = {
  math: [
    ['Las maracas perdidas', '🐒'], ['El tambor sin ritmo', '🐘'], ['La cuenta del concierto', '🦩'],
    ['Huellas con números', '🐢'], ['El cofre de las tablas', '🐼'], ['La flauta partida en trozos', '🦜'],
    ['El mapa de las medidas', '🦒'], ['La caja fuerte de Bongo', '🐒'], ['El código de la cueva', '🦊'],
    ['El tesoro de los números', '🐘'],
  ],
  lengua: [
    ['La carta borrosa', '🦉'], ['Palabras desordenadas', '🐰'], ['El poema perdido', '🦩'],
    ['La canción sin tildes', '🐱'], ['El diccionario mágico', '🦉'], ['Rimas escondidas', '🐶'],
    ['El mensaje del faro', '🐢'], ['La biblioteca encantada', '🐨'], ['El libro de los verbos', '🦉'],
    ['La última palabra', '🐨'],
  ],
  english: [
    ['The lost suitcase', '🦜'], ['Messages in bottles', '🐬'], ['The pirate parrot', '🦜'],
    ["The ship's menu", '🐧'], ['The dancing crabs', '🦀'], ['The storm at sea', '🐬'],
    ["The captain's diary", '🦜'], ['The secret port', '🐧'], ['The golden anchor', '🐬'],
    ['The big voyage', '🐬'],
  ],
  science: [
    ['The silent jungle', '🐸'], ['Footprints in the mud', '🐒'], ['The secret garden', '🦋'],
    ['The sleeping volcano', '🦎'], ['The river mystery', '🐸'], ['The night sky', '🦉'],
    ["The bee's message", '🐝'], ['The magnet cave', '🦇'], ['The rainbow waterfall', '🦋'],
    ['The heart of the jungle', '🐸'],
  ],
  stage: [
    ['Ensayo general', '🦩'], ['Las luces apagadas', '🐒'], ['El micrófono mudo', '🦜'],
    ['El vestuario revuelto', '🐼'], ['La partitura rota', '🐘'], ['Los bailarines perdidos', '🦩'],
    ['El telón atascado', '🦒'], ['Las huellas del gato', '🦊'], ['¿Quién es el Gato Silencio?', '🐈‍⬛'],
    ['¡El Gran Baile!', '🦄'],
  ],
};

/* Animales que se rescatan al resolver los casos 5 y 10 de cada zona */
const GIFTS = {
  math: { 4: '🐒', 9: '🦊' }, lengua: { 4: '🦉', 9: '🐨' }, english: { 4: '🦜', 9: '🐬' },
  science: { 4: '🐸', 9: '🦋' }, stage: { 4: '🦩', 9: '🦄' },
};

/* Tienda de la isla: [emoji, nombre, precio en notas, tipo, solo regalo] */
const ITEMS = [
  ['🐰', 'Conejo', 8, 'animal'], ['🐱', 'Gatito', 8, 'animal'], ['🐶', 'Perrito', 8, 'animal'],
  ['🐢', 'Tortuga', 10, 'animal'], ['🦜', 'Loro', 10, 'animal'], ['🐧', 'Pingüino', 12, 'animal'],
  ['🦩', 'Flamenco', 12, 'animal'], ['🐒', 'Mono', 12, 'animal'], ['🦊', 'Zorro', 14, 'animal'],
  ['🦦', 'Nutria', 14, 'animal'], ['🐨', 'Koala', 16, 'animal'], ['🐬', 'Delfín', 16, 'animal'],
  ['🐼', 'Panda', 18, 'animal'], ['🦒', 'Jirafa', 18, 'animal'], ['🐘', 'Elefante', 20, 'animal'],
  ['🦄', 'Unicornio', 45, 'animal'],
  ['🦉', 'Búho', 0, 'animal', 1], ['🐸', 'Rana', 0, 'animal', 1], ['🦋', 'Mariposa', 0, 'animal', 1],
  ['🎂', 'Tarta de cumpleaños', 0, 'deco', 1],
  ['🎷', 'Saxofón', 6, 'music'], ['🥁', 'Tambor', 8, 'music'], ['🎸', 'Guitarra', 10, 'music'],
  ['🎺', 'Trompeta', 12, 'music'], ['🎻', 'Violín', 12, 'music'], ['🎹', 'Piano', 14, 'music'],
  ['🔊', 'Altavoz', 16, 'music'], ['🎤', 'Micrófono', 18, 'music'], ['✨', 'Luces mágicas', 25, 'music'],
  ['🌺', 'Flor', 3, 'deco'], ['🌻', 'Girasol', 3, 'deco'], ['🍄', 'Seta', 4, 'deco'],
  ['🌴', 'Palmera', 5, 'deco'], ['🌵', 'Cactus', 5, 'deco'], ['🌳', 'Árbol', 6, 'deco'],
  ['🌈', 'Arcoíris', 20, 'deco'],
  ['⛺', 'Tienda de campaña', 8, 'build'], ['🛖', 'Cabaña', 12, 'build'], ['🏠', 'Casita', 15, 'build'],
  ['⛲', 'Fuente', 20, 'build'], ['🎪', 'Carpa de circo', 30, 'build'], ['🎠', 'Tiovivo', 35, 'build'],
  ['🎡', 'Noria', 40, 'build'], ['🏰', 'Castillo', 60, 'build'],
].map(([e, n, p, k, g]) => ({ e, n, p, k, gift: !!g }));
const ITEM = Object.fromEntries(ITEMS.map(i => [i.e, i]));

const TOPIC_NAMES = {
  sumas: 'Sumas', restas: 'Restas', tablas: 'Multiplicación', division: 'División', posicional: 'Valor de posición',
  redondeo: 'Redondeo', series: 'Series', dobles: 'Doble, triple y mitad', fracciones: 'Fracciones',
  problemas: 'Problemas', geometria: 'Geometría', medidas: 'Medidas y tiempo', romanos: 'Números romanos',
  decimales: 'Decimales', porcentajes: 'Porcentajes', multiplos: 'Múltiplos, divisores y primos', potencias: 'Potencias',
  vocab: 'Vocabulary', listening: 'Listening', spelling: 'Spelling', numbers: 'Numbers',
};

/* ---------- utilidades ---------- */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* ============================================================
   PAÍSES DE HABLA HISPANA
   start: mes en que empieza el curso (0 = enero)
   cut:   fecha límite para haber cumplido 6 años y entrar a 1.º (mismo año en que empieza el curso)
   Son las reglas más comunes; varían por región o colegio, por eso el curso se puede ajustar.
   ============================================================ */
const COUNTRIES = {
  AR: { n: 'Argentina', loc: 'es-AR', cur: ['$', ''], start: 2, cut: [5, 30], style: 'grado', en: 'US', south: true },
  BO: { n: 'Bolivia', loc: 'es-BO', cur: ['Bs ', ''], start: 1, cut: [2, 31], style: 'grado', en: 'US', south: true },
  CL: { n: 'Chile', loc: 'es-CL', cur: ['$', ''], start: 2, cut: [2, 31], style: 'cl', en: 'US', south: true },
  CO: { n: 'Colombia', loc: 'es-CO', cur: ['$', ''], start: 1, cut: [2, 31], style: 'co', en: 'US' },
  CR: { n: 'Costa Rica', loc: 'es-CR', cur: ['₡', ''], start: 1, cut: [1, 15], style: 'grado', en: 'US' },
  CU: { n: 'Cuba', loc: 'es-CU', cur: ['$', ''], start: 8, cut: [11, 31], style: 'grado', en: 'US' },
  EC: { n: 'Ecuador', loc: 'es-EC', cur: ['$', ''], start: 8, cut: [11, 31], style: 'egb', en: 'US' },
  SV: { n: 'El Salvador', loc: 'es-SV', cur: ['$', ''], start: 0, cut: [11, 31], style: 'grado', en: 'US', prevYearCut: true },
  ES: { n: 'España', loc: 'es-ES', cur: ['', ' €'], start: 8, cut: [11, 31], style: 'es', en: 'GB' },
  US: { n: 'Estados Unidos', loc: 'es-US', cur: ['$', ''], start: 7, cut: [8, 1], style: 'grado', en: 'US' },
  GQ: { n: 'Guinea Ecuatorial', loc: 'es-GQ', cur: ['', ' FCFA'], start: 8, cut: [11, 31], style: 'grado', en: 'US' },
  GT: { n: 'Guatemala', loc: 'es-GT', cur: ['Q', ''], start: 0, cut: [11, 31], style: 'grado', en: 'US', prevYearCut: true },
  HN: { n: 'Honduras', loc: 'es-HN', cur: ['L ', ''], start: 1, cut: [2, 31], style: 'grado', en: 'US' },
  MX: { n: 'México', loc: 'es-MX', cur: ['$', ''], start: 7, cut: [11, 31], style: 'mx', en: 'US' },
  NI: { n: 'Nicaragua', loc: 'es-NI', cur: ['C$', ''], start: 1, cut: [2, 31], style: 'grado', en: 'US' },
  PA: { n: 'Panamá', loc: 'es-PA', cur: ['B/.', ''], start: 2, cut: [2, 31], style: 'grado', en: 'US' },
  PY: { n: 'Paraguay', loc: 'es-PY', cur: ['₲', ''], start: 1, cut: [2, 31], style: 'grado', en: 'US', south: true },
  PE: { n: 'Perú', loc: 'es-PE', cur: ['S/ ', ''], start: 2, cut: [2, 31], style: 'grado', en: 'US', south: true },
  PR: { n: 'Puerto Rico', loc: 'es-PR', cur: ['$', ''], start: 7, cut: [11, 31], style: 'grado', en: 'US' },
  DO: { n: 'República Dominicana', loc: 'es-DO', cur: ['RD$', ''], start: 7, cut: [11, 31], style: 'grado', en: 'US' },
  UY: { n: 'Uruguay', loc: 'es-UY', cur: ['$', ''], start: 2, cut: [3, 30], style: 'grado', en: 'US', south: true },
  VE: { n: 'Venezuela', loc: 'es-VE', cur: ['Bs. ', ''], start: 8, cut: [11, 31], style: 'grado', en: 'US' },
  XX: { n: 'Otro país', loc: 'es', cur: ['$', ''], start: 8, cut: [11, 31], style: 'grado', en: 'US' },
};
let CC = 'ES';                                  // país activo
const CTRY = () => COUNTRIES[CC] || COUNTRIES.ES;
const fmt = n => Number(n).toLocaleString(CTRY().loc, { maximumFractionDigits: 2 });
const dec = n => (Math.round(n * 100) / 100).toLocaleString(CTRY().loc, { maximumFractionDigits: 2 });
const money = n => CTRY().cur[0] + (Number.isInteger(n) ? fmt(n) : dec(n)) + CTRY().cur[1];
const DIV = () => (CC === 'ES' ? ':' : '÷');
const DEC_WORD = () => ((1.5).toLocaleString(CTRY().loc).includes(',') ? 'la coma' : 'el punto');

/* Palabras que cambian entre España y América */
const ES_LATAM = { patata: 'papa', patatas: 'papas', bocadillo: 'sándwich', zumo: 'jugo', vaqueros: 'jeans', zapatillas: 'zapatos deportivos',
  gafas: 'lentes', 'Gafas': 'Lentes', coche: 'carro', 'pantalón corto': 'short', vosotros: 'ustedes', ordenador: 'computadora', móvil: 'celular' };
const EN_US = { biscuit: 'cookie', trainers: 'sneakers', colour: 'color', Colour: 'Color', colours: 'colors', favourite: 'favorite', spelt: 'spelled', rubbish: 'trash' };
function swapWords(s, map) {
  if (!s || typeof s !== 'string') return s;
  return s.replace(/[\p{L}]+(?: corto)?/gu, w => (map[w] !== undefined ? map[w] : w));
}
const esLocal = s => (CC === 'ES' ? s : swapWords(s, ES_LATAM));
const enLocal = s => (CTRY().en === 'GB' ? s : swapWords(s, EN_US));
function setCountry(code) { CC = COUNTRIES[code] ? code : 'ES'; }


function numWrongs(a, opts) {
  const o = opts || {};
  const steps = o.steps || [1, -1, 2, -2, 10, -10];
  const s = new Set([a]);
  let guard = 0;
  while (s.size < 4 && guard++ < 80) {
    const v = a + pick(steps);
    if (v >= (o.min ?? 0)) s.add(v);
  }
  return [...s].slice(1).map(o.f || fmt);
}

/* ============================================================
   MATEMÁTICAS (generadas: nunca se acaban)
   ============================================================ */
const PEOPLE = ['la flamenca Lola', 'el mono Bongo', 'la tortuga Tula', 'el loro Coco', 'la panda Mei', 'el delfín Nilo', 'la jirafa Jazz', 'el elefante Tambo'];
const THINGS = [['maracas', 'maraca'], ['pulseras', 'pulsera'], ['entradas', 'entrada'], ['flautas', 'flauta'], ['helados', 'helado'], ['camisetas', 'camiseta']];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function MQ(t, q, correct, x, wrongs, big) {
  return wrongs
    ? { s: 'math', t, q, type: 'choice', correct: String(correct), wrongs: [...new Set(wrongs.map(String))].filter(w => w !== String(correct)), x, big }
    : { s: 'math', t, q, type: 'num', correct: String(correct), x, big };
}

function toRoman(n) {
  const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let r = ''; for (const [v, s] of m) while (n >= v) { r += s; n -= v; } return r;
}

const MATH_GENS = [
  { t: 'sumas', g: [3, 6], f(g, h) {
    const a = g >= 5 ? R(1200, h ? 68000 : 9800) : R(h ? 245 : 105, h ? 2890 : 680);
    const b = g >= 5 ? R(900, h ? 39000 : 7900) : R(h ? 168 : 102, h ? 1990 : 319);
    return MQ('sumas', `${fmt(a)} + ${fmt(b)} = ?`, a + b, `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}. Suma de derecha a izquierda y no olvides «las que te llevas».`);
  } },
  { t: 'restas', g: [3, 6], f(g, h) {
    const a = g >= 5 ? R(5000, h ? 90000 : 12000) : R(h ? 400 : 120, h ? 1500 : 999);
    const b = g >= 5 ? R(1000, a - 500) : R(h ? 108 : 51, a - 20);
    return MQ('restas', `${fmt(a)} − ${fmt(b)} = ?`, a - b, `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}. Comprueba: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}.`);
  } },
  { t: 'tablas', g: [3, 6], f(g, h) {
    if (g <= 3 || (g === 4 && !h)) {
      const a = h ? R(6, 9) : R(2, 9), b = R(2, 10);
      return MQ('tablas', `${a} × ${b} = ?`, a * b, `${a} × ${b} = ${a * b}. Es sumar ${a} un total de ${b} veces.`);
    }
    const a = h ? R(12, 48) : R(13, 99), b = h ? R(11, 35) : R(3, 9);
    return MQ('tablas', `${a} × ${b} = ?`, a * b, `${a} × ${b} = ${fmt(a * b)}.`);
  } },
  { t: 'division', g: [3, 6], f(g, h) {
    let b, c;
    if (g <= 3) { b = R(2, h ? 9 : 5); c = R(2, h ? 10 : 9); }
    else if (g === 4) { b = R(3, 9); c = R(6, h ? 60 : 20); }
    else { b = h ? R(12, 25) : R(3, 9); c = h ? R(4, 30) : R(12, 120); }
    const a = b * c;
    return MQ('division', `${fmt(a)} ${DIV()} ${b} = ?`, c, `${fmt(a)} ${DIV()} ${b} = ${c}, porque ${c} × ${b} = ${fmt(a)}.`);
  } },
  { t: 'posicional', g: [3, 6], f(g, h) {
    if (g <= 4) {
      const n = R(1000, 9999), d = String(n).split('');
      const names = ['unidades de millar', 'centenas', 'decenas', 'unidades'];
      const i = R(0, 3);
      const wrongs = [...new Set(d.filter((x, j) => j !== i && x !== d[i]))];
      while (wrongs.length < 2) { const r = String(R(0, 9)); if (r !== d[i] && !wrongs.includes(r)) wrongs.push(r); }
      return MQ('posicional', `¿Qué cifra ocupa las ${names[i]} en el número ${n}?`, d[i], `En ${n}: ${d[0]} unidades de millar, ${d[1]} centenas, ${d[2]} decenas y ${d[3]} unidades.`, wrongs.slice(0, 3));
    }
    const n = R(h ? 1000000 : 100000, h ? 9999999 : 999999), s = String(n);
    let i; do { i = R(0, s.length - 1); } while (s[i] === '0');
    const val = Number(s[i]) * 10 ** (s.length - 1 - i);
    const wrongs = [val * 10, val / 10, val * 100].filter(v => v >= 1 && Number.isInteger(v)).map(fmt);
    return MQ('posicional', `¿Cuánto vale la cifra ${s[i]} que está en la posición ${i + 1}.ª de ${fmt(n)}?`, fmt(val), `Esa cifra ${s[i]} está en el lugar de las ${['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar', 'centenas de millar', 'unidades de millón'][s.length - 1 - i]}: vale ${fmt(val)}.`, wrongs);
  } },
  { t: 'redondeo', g: [3, 6], f(g, h) {
    if (g <= 3) {
      if (!h) { const n = R(11, 99); const r = Math.round(n / 10) * 10; return MQ('redondeo', `Redondea ${n} a la decena más cercana.`, r, `${n} está más cerca de ${r}. Si la unidad es 5 o más, redondeamos hacia arriba.`); }
      const n = R(110, 990); const r = Math.round(n / 100) * 100; return MQ('redondeo', `Redondea ${n} a la centena más cercana.`, r, `Mira las decenas: ${n} → ${r}.`);
    }
    const n = R(1100, h ? 98999 : 9899); const r = Math.round(n / 1000) * 1000;
    return MQ('redondeo', `Redondea ${fmt(n)} al millar más cercano.`, r, `Mira la cifra de las centenas: si es 5 o más, sube. ${fmt(n)} → ${fmt(r)}.`);
  } },
  { t: 'series', g: [3, 6], f(g, h) {
    if (g <= 4) {
      const step = pick(h ? [3, 4, 6, 7, 9, 25] : [2, 5, 10, 3]); const down = h && Math.random() < .4;
      const start = down ? R(step * 4, step * 4 + 60) : R(0, 30); const sq = [0, 1, 2, 3].map(k => start + (down ? -1 : 1) * step * k);
      const nx = start + (down ? -1 : 1) * step * 4;
      return MQ('series', `¿Qué número sigue? ${sq.join(', ')}, …`, nx, `La serie ${down ? 'baja' : 'sube'} de ${step} en ${step}: ${sq[3]} ${down ? '−' : '+'} ${step} = ${nx}.`);
    }
    if (Math.random() < .5) { const st = R(2, 7); const sq = [st, st * 2, st * 4, st * 8]; return MQ('series', `¿Qué número sigue? ${sq.join(', ')}, …`, st * 16, `Cada número es el doble del anterior: ${st * 8} × 2 = ${st * 16}.`); }
    const step = pick([25, 50, 75, 125, 250]); const st = R(1, 20) * 25; const sq = [0, 1, 2, 3].map(k => st + step * k);
    return MQ('series', `¿Qué número sigue? ${sq.map(fmt).join(', ')}, …`, st + step * 4, `Suma ${step} cada vez: ${fmt(sq[3])} + ${step} = ${fmt(st + step * 4)}.`);
  } },
  { t: 'dobles', g: [3, 4], f(g, h) {
    const k = R(0, h ? 2 : 1);
    if (k === 0) { const n = R(6, h ? 75 : 45); return MQ('dobles', `¿Cuál es el doble de ${n}?`, n * 2, `El doble es multiplicar por 2: ${n} × 2 = ${n * 2}.`); }
    if (k === 1) { const n = R(5, h ? 99 : 49) * 2; return MQ('dobles', `¿Cuál es la mitad de ${n}?`, n / 2, `La mitad es dividir entre 2: ${n} ${DIV()} 2 = ${n / 2}.`); }
    const n = R(4, 33); return MQ('dobles', `¿Cuál es el triple de ${n}?`, n * 3, `El triple es multiplicar por 3: ${n} × 3 = ${n * 3}.`);
  } },
  { t: 'fracciones', g: [3, 4], f(g, h) {
    if (Math.random() < .55) {
      const d = R(2, h ? 8 : 6), k = R(1, d - 1);
      const big = '🟧'.repeat(k) + '⬜'.repeat(d - k);
      const w = new Set([`${d - k}/${d}`, `${k}/${d + 1}`, `${d}/${k}`, `${k + 1}/${d}`].filter(x => x !== `${k}/${d}`));
      return MQ('fracciones', '¿Qué fracción de la barra está pintada?', `${k}/${d}`, `Hay ${d} partes iguales (denominador) y ${k} pintadas (numerador): ${k}/${d}.`, [...w].slice(0, 3), big);
    }
    const d = pick(h ? [2, 3, 4, 5, 10] : [2, 4]); const n = d * R(2, h ? 12 : 10);
    const word = { 2: 'la mitad (1/2)', 3: 'un tercio (1/3)', 4: 'un cuarto (1/4)', 5: 'un quinto (1/5)', 10: 'un décimo (1/10)' }[d];
    return MQ('fracciones', `¿Cuánto es ${word} de ${n}?`, n / d, `Para calcular 1/${d} de ${n} dividimos ${n} ${DIV()} ${d} = ${n / d}.`);
  } },
  { t: 'fracciones', g: [4, 6], f(g, h) {
    const k = R(0, 3);
    if (k === 0) { const b = R(3, 8), a = R(2, b - 1), n = b * R(3, 12); return MQ('fracciones', `¿Cuánto es ${a}/${b} de ${n}?`, n / b * a, `Divide entre el denominador y multiplica por el numerador: ${n} ${DIV()} ${b} = ${n / b}; ${n / b} × ${a} = ${n / b * a}.`); }
    if (k === 1) { const b = R(3, 7), a = R(1, b - 1), m = R(2, 4); return MQ('fracciones', `¿Qué fracción es equivalente a ${a}/${b}?`, `${a * m}/${b * m}`, `Si multiplicas el numerador y el denominador por el mismo número (${m}), obtienes una fracción equivalente: ${a * m}/${b * m}.`, [`${a + m}/${b + m}`, `${a * m}/${b}`, `${b}/${a}`]); }
    if (k === 2) { const d = R(5, 12); let a = R(1, d - 1), b; do { b = R(1, d - 1); } while (b === a); const c = Math.max(a, b);
      return MQ('fracciones', '¿Qué fracción es mayor?', `${c}/${d}`, `Con el mismo denominador, es mayor la que tiene el numerador más grande: ${c}/${d}.`, [`${Math.min(a, b)}/${d}`]); }
    const d = R(5, 12), a = R(1, d - 3), b = R(1, d - a - 1);
    return MQ('fracciones', `${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, `Con el mismo denominador se suman los numeradores y el denominador se queda igual: ${a + b}/${d}.`, [`${a + b}/${d * 2}`, `${a * b}/${d}`, `${a + b + 1}/${d}`, `${a + b - 1}/${d}`]);
  } },
  { t: 'problemas', g: [3, 6], f(g, h) {
    const who = pick(PEOPLE), [pl] = pick(THINGS), k = R(0, 3);
    if (g <= 3) {
      if (k === 0) { const n = R(2, h ? 9 : 5), p = R(2, h ? 9 : 5); return MQ('problemas', `${cap(who)} compra ${n} ${pl} a ${money(p)} cada una. ¿Cuánto paga?`, n * p, `${n} × ${money(p)} = ${money(n * p)}.`); }
      if (k === 1) { const t = R(h ? 30 : 15, h ? 90 : 50), s = R(5, t - 3); return MQ('problemas', `${cap(who)} tiene ${money(t)} y gasta ${money(s)} en ${pl}. ¿Cuánto dinero le queda?`, t - s, `Es una resta: ${t} − ${s} = ${money(t - s)}.`); }
      if (k === 2) { const r = R(2, h ? 9 : 5), c = R(3, 9); return MQ('problemas', `En el gran baile hay ${r} filas con ${c} bailarines en cada fila. ¿Cuántos bailarines hay?`, r * c, `${r} filas × ${c} bailarines = ${r * c}.`); }
      const kids = R(2, 6), each = R(2, h ? 9 : 6); return MQ('problemas', `${cap(who)} reparte ${kids * each} ${pl} entre ${kids} amigos a partes iguales. ¿Cuántas recibe cada uno?`, each, `Es una división: ${kids * each} ${DIV()} ${kids} = ${each}.`);
    }
    if (k === 0) { const n = R(3, 9), p = R(12, 35), tot = n * p, bill = [50, 100, 200, 500].find(b => b > tot); return MQ('problemas', `${cap(who)} compra ${n} ${pl} a ${money(p)} cada una y paga con un billete de ${money(bill)}. ¿Cuánto le devuelven?`, bill - tot, `Primero multiplica: ${n} × ${p} = ${money(tot)}. Después resta: ${bill} − ${tot} = ${money(bill - tot)}.`); }
    if (k === 1) { const shows = R(3, 8), seats = R(45, 160); return MQ('problemas', `Un teatro tiene ${seats} butacas. Si se llena en ${shows} funciones, ¿cuántas entradas se venden en total?`, seats * shows, `${seats} × ${shows} = ${fmt(seats * shows)} entradas.`); }
    if (k === 2) { const groups = R(4, 9), per = R(12, 28), extra = R(1, groups - 1); return MQ('problemas', `${cap(who)} tiene ${groups * per + extra} pegatinas y las pega en páginas de ${per}. ¿Cuántas páginas llena completas?`, groups, `${fmt(groups * per + extra)} ${DIV()} ${per} = ${groups} y sobran ${extra}.`); }
    const a = R(120, 480), b = R(60, 300), c = R(50, a + b - 20); return MQ('problemas', `En una fiesta había ${a} personas, llegaron ${b} más y se fueron ${c}. ¿Cuántas personas quedan?`, a + b - c, `${a} + ${b} = ${a + b}; ${a + b} − ${c} = ${a + b - c}.`);
  } },
  { t: 'geometria', g: [3, 6], f(g, h) {
    const polys = [['triángulo', 3], ['cuadrilátero', 4], ['pentágono', 5], ['hexágono', 6], ['octógono', 8]];
    if (g <= 3) {
      const k = R(0, 2);
      if (k === 0) { const [n, s] = pick(polys); return MQ('geometria', `¿Cuántos lados tiene un ${n}?`, s, `Un ${n} tiene ${s} lados.`); }
      if (k === 1) { const l = R(2, h ? 15 : 9); return MQ('geometria', `Un cuadrado tiene lados de ${l} cm. ¿Cuál es su perímetro en cm?`, l * 4, `El perímetro es la suma de todos los lados: ${l} × 4 = ${l * 4} cm.`); }
      const a = R(3, 12), b = R(2, 9); return MQ('geometria', `Un rectángulo mide ${a} cm de largo y ${b} cm de ancho. ¿Cuál es su perímetro en cm?`, 2 * (a + b), `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} cm.`);
    }
    const k = R(0, 3);
    if (k === 0) { const a = R(4, 25), b = R(3, 15); return MQ('geometria', `¿Cuál es el área de un rectángulo de ${a} m de largo y ${b} m de ancho? (en m²)`, a * b, `Área = largo × ancho = ${a} × ${b} = ${a * b} m².`); }
    if (k === 1) { const b = R(2, 12) * 2, hh = R(3, 14); return MQ('geometria', `Un triángulo tiene ${b} cm de base y ${hh} cm de altura. ¿Cuál es su área en cm²?`, b * hh / 2, `Área = base × altura ${DIV()} 2 = ${b} × ${hh} ${DIV()} 2 = ${b * hh / 2} cm².`); }
    if (k === 2) { const d = pick([R(10, 85), 90, R(95, 175), 180]); const name = d < 90 ? 'agudo' : d === 90 ? 'recto' : d < 180 ? 'obtuso' : 'llano';
      return MQ('geometria', `Un ángulo de ${d}° es…`, name, 'Agudo: menos de 90°. Recto: 90°. Obtuso: entre 90° y 180°. Llano: 180°.', ['agudo', 'recto', 'obtuso', 'llano'].filter(x => x !== name)); }
    const a = R(30, 90), b = R(20, 150 - a); return MQ('geometria', `Dos ángulos de un triángulo miden ${a}° y ${b}°. ¿Cuántos grados mide el tercero?`, 180 - a - b, `Los ángulos de un triángulo suman 180°: 180 − ${a} − ${b} = ${180 - a - b}°.`);
  } },
  { t: 'medidas', g: [3, 6], f(g, h) {
    if (g <= 3) {
      const opts = [
        ['¿Cuántos centímetros hay en 1 metro?', 100, '1 m = 100 cm.'],
        ['¿Cuántos minutos hay en media hora?', 30, 'Una hora tiene 60 minutos; la mitad son 30.'],
        ['¿Cuántos minutos hay en un cuarto de hora?', 15, `60 ${DIV()} 4 = 15 minutos.`],
        ['¿Cuántos días tiene una semana?', 7, 'Lunes, martes, miércoles, jueves, viernes, sábado y domingo: 7.'],
        ['¿Cuántos meses tiene un año?', 12, 'De enero a diciembre hay 12 meses.'],
        ['¿Cuántos gramos hay en 1 kilo?', 1000, '1 kg = 1000 g.'],
      ];
      if (h || Math.random() < .5) { const n = R(2, 6); return Math.random() < .5
        ? MQ('medidas', `¿Cuántos centímetros son ${n} metros?`, n * 100, `1 m = 100 cm, así que ${n} m = ${n * 100} cm.`)
        : MQ('medidas', `¿Cuántos minutos son ${n} horas?`, n * 60, `1 hora = 60 minutos, así que ${n} × 60 = ${n * 60}.`); }
      const [q, a, x] = pick(opts); return MQ('medidas', q, a, x);
    }
    const k = R(0, 4);
    if (k === 0) { const n = R(2, 15); return MQ('medidas', `¿Cuántos metros son ${n} km?`, n * 1000, `1 km = 1000 m: ${n} × 1000 = ${fmt(n * 1000)} m.`); }
    if (k === 1) { const n = R(2, 9); return MQ('medidas', `¿Cuántos mililitros son ${n} litros?`, n * 1000, `1 l = 1000 ml: ${fmt(n * 1000)} ml.`); }
    if (k === 2) { const n = R(12, 95) * 10; return MQ('medidas', `${n} cm son… ¿cuántos metros?`, dec(n / 100), `Divide entre 100: ${n} ${DIV()} 100 = ${dec(n / 100)} m.`, [dec(n / 10), dec(n / 1000), dec(n / 100 + 1)]); }
    if (k === 3) { const n = R(2, 8), m = R(1, 9) * 100; return MQ('medidas', `¿Cuántos gramos son ${n} kg y ${m} g?`, n * 1000 + m, `${n} kg = ${fmt(n * 1000)} g; más ${m} g = ${fmt(n * 1000 + m)} g.`); }
    const hh = R(2, 5), mm = pick([15, 30, 45]); return MQ('medidas', `Una película dura ${hh} horas y ${mm} minutos. ¿Cuántos minutos dura en total?`, hh * 60 + mm, `${hh} × 60 = ${hh * 60}; ${hh * 60} + ${mm} = ${hh * 60 + mm} minutos.`);
  } },
  { t: 'romanos', g: [3, 6], f(g, h) {
    const n = g <= 3 ? R(1, h ? 50 : 20) : R(h ? 40 : 10, h ? 2030 : 400);
    const ws = new Set(); let guard = 0; while (ws.size < 3 && guard++ < 50) { const v = n + pick([1, -1, 10, -10, 5, -5, 4, -4]); if (v > 0 && v !== n) ws.add(v); }
    if (Math.random() < .5) return MQ('romanos', `¿Qué número es ${toRoman(n)}?`, n, `${toRoman(n)} = ${n}. Recuerda: I=1, V=5, X=10, L=50, C=100, D=500, M=1000.`, [...ws]);
    return MQ('romanos', `¿Cómo se escribe ${n} en números romanos?`, toRoman(n), `${n} = ${toRoman(n)}.`, [...ws].map(toRoman));
  } },
  { t: 'decimales', g: [4, 6], f(g, h) {
    const k = R(0, 2);
    if (k === 0) { const a = R(11, 99) / 10, b = R(11, 99) / 10; const s = Math.round((a + b) * 10) / 10;
      return MQ('decimales', `${dec(a)} + ${dec(b)} = ?`, dec(s), `Coloca ${DEC_WORD()} debajo de ${DEC_WORD()}: ${dec(a)} + ${dec(b)} = ${dec(s)}.`, [dec(s + 0.1), dec(s - 1), dec(s * 10)]); }
    if (k === 1) { const x = R(2, 9) / 10; let yc; do { yc = R(11, 99); } while (yc % 10 === 0); const y = yc / 100; const big = Math.max(x, y);
      return MQ('decimales', '¿Qué número es mayor?', dec(big), `Piensa en centésimas: ${dec(x)} = ${dec(x)}0 y ${dec(y)}. El mayor es ${dec(big)}.`, [dec(Math.min(x, y))]); }
    const p = R(2, 9) + pick([0.5, 0.25, 0.75]), n = R(2, 4); const t = p * n;
    return MQ('decimales', `Una entrada cuesta ${money(p)}. ¿Cuánto cuestan ${n} entradas?`, money(t), `${dec(p)} × ${n} = ${money(t)}.`, [money(t + 1), money(t - 0.5), money(p + n), money(t + 0.5)]);
  } },
  { t: 'porcentajes', g: [5, 6], f(g, h) {
    const p = pick(h ? [10, 20, 25, 50, 75] : [10, 50, 25]); const base = { 10: 10, 20: 5, 25: 4, 50: 2, 75: 4 }[p]; const n = base * R(2, 25) * (p === 10 ? 1 : 1);
    const v = n * p / 100;
    return MQ('porcentajes', `¿Cuánto es el ${p} % de ${n}?`, v, p === 50 ? `El 50 % es la mitad: ${n} ${DIV()} 2 = ${v}.` : p === 25 ? `El 25 % es la cuarta parte: ${n} ${DIV()} 4 = ${v}.` : p === 10 ? `El 10 % es dividir entre 10: ${n} ${DIV()} 10 = ${v}.` : `${n} × ${p} ${DIV()} 100 = ${v}.`);
  } },
  { t: 'multiplos', g: [5, 6], f(g, h) {
    const k = R(0, 2);
    if (k === 0) { const b = R(3, 9), m = b * R(3, 12); const ws = new Set(); while (ws.size < 3) { const v = m + R(1, b - 1) * pick([1, -1]); if (v % b) ws.add(v); }
      return MQ('multiplos', `¿Cuál es múltiplo de ${b}?`, m, `${m} = ${b} × ${m / b}, así que es múltiplo de ${b}.`, [...ws]); }
    if (k === 1) { const n = pick([12, 18, 20, 24, 30, 36, 40, 42, 48]); const divs = []; for (let i = 2; i < n; i++) if (n % i === 0) divs.push(i); const d = pick(divs);
      const ws = new Set(); while (ws.size < 3) { const v = R(2, n - 1); if (n % v) ws.add(v); }
      return MQ('multiplos', `¿Cuál es divisor de ${n}?`, d, `${n} ${DIV()} ${d} = ${n / d}, división exacta, así que ${d} es divisor de ${n}.`, [...ws]); }
    const pr = pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]); const comp = shuffle([9, 15, 21, 25, 27, 33, 35, 39, 49, 51, 57, 12, 14]).slice(0, 3);
    return MQ('multiplos', '¿Cuál es un número primo?', pr, `Un número primo solo se puede dividir de forma exacta entre 1 y entre sí mismo. ${pr} es primo.`, comp);
  } },
  { t: 'potencias', g: [5, 6], f(g, h) {
    const b = R(2, h ? 10 : 6), e = b > 5 ? 2 : R(2, 3); const sup = { 2: '²', 3: '³' }[e];
    return MQ('potencias', `${b}${sup} = ?`, b ** e, `${b}${sup} = ${Array(e).fill(b).join(' × ')} = ${b ** e}. ¡Ojo! No es ${b} × ${e}.`);
  } },
];

function genMath(grade, hard) {
  const g = Math.max(3, Math.min(6, grade));
  const gens = MATH_GENS.filter(x => g >= x.g[0] && g <= x.g[1]);
  const q = pick(gens).f(g, hard);
  q.id = 'm:' + q.q + '=' + q.correct;
  return q;
}

/* ============================================================
   LENGUA
   ============================================================ */
const SPELL = [
  ['ambulancia', 'anbulancia', 'ambulansia', 1, 'Antes de b siempre va m: «mb».'],
  ['campana', 'canpana', 'canpanna', 1, 'Antes de p siempre va m: «mp».'],
  ['tambor', 'tanbor', 'tamvor', 1, 'Antes de b siempre va m: «mb».'],
  ['cumpleaños', 'cunpleaños', 'cumpleanos', 1, 'Antes de p va m («mp») y lleva ñ.'],
  ['cantaba', 'cantava', 'kantaba', 1, 'Los verbos terminados en -aba se escriben con b.'],
  ['bailaba', 'bailava', 'vailaba', 1, 'Los verbos terminados en -aba van con b: bailaba.'],
  ['bailarina', 'vailarina', 'bailarína', 1, 'Bailarina viene de «bailar», con b.'],
  ['guitarra', 'gitarra', 'guitara', 1, 'Para el sonido «gui» escribimos gu, y entre vocales la r fuerte es rr.'],
  ['queso', 'keso', 'cueso', 1, 'El sonido /k/ delante de e, i se escribe qu.'],
  ['zapato', 'sapato', 'capato', 1, 'Za, zo, zu se escriben con z.'],
  ['cereza', 'zereza', 'seresa', 1, 'Ce, ci se escriben con c; za, zo, zu con z.'],
  ['hormiga', 'ormiga', 'hormija', 1, 'Hormiga empieza por h y se escribe con g.'],
  ['huevo', 'güevo', 'uevo', 1, 'Las palabras que empiezan por hue- llevan h.'],
  ['jirafa', 'girafa', 'jiraffa', 1, 'Jirafa se escribe con j.'],
  ['llave', 'yave', 'llabe', 1, 'Llave se escribe con ll y con v.'],
  ['ballena', 'vallena', 'ballenna', 1, 'Ballena se escribe con b y con ll.'],
  ['nube', 'nuve', 'nubbe', 1, 'Nube se escribe con b.'],
  ['vaso', 'baso', 'vazo', 1, 'Vaso (para beber) se escribe con v.'],
  ['girasol', 'jirasol', 'girazol', 2, 'Girasol viene de «girar» y «sol»: con g.'],
  ['hielo', 'yelo', 'ielo', 2, 'Las palabras que empiezan por hie- llevan h.'],
  ['lluvia', 'yuvia', 'llubia', 2, 'Lluvia: ll al principio y v en medio.'],
  ['escribir', 'escrivir', 'escrebir', 2, 'Los verbos terminados en -bir se escriben con b (menos hervir, servir y vivir).'],
  ['vivir', 'bibir', 'vibir', 2, 'Vivir es una excepción de la regla -bir: se escribe con v.'],
  ['cigüeña', 'cigueña', 'sigüeña', 2, 'Ponemos diéresis (ü) para que suene la u: güe.'],
  ['pingüino', 'pinguino', 'pingüíno', 2, 'La diéresis hace sonar la u: güi.'],
  ['invierno', 'imbierno', 'inbierno', 2, 'Después de n se escribe v: «nv».'],
  ['ratón', 'raton', 'rratón', 2, 'Al principio de palabra la r ya suena fuerte. Ratón es aguda terminada en n: lleva tilde.'],
  ['música', 'musica', 'múzica', 2, 'Música es esdrújula: las esdrújulas siempre llevan tilde.'],
  ['canción', 'cancion', 'canzión', 2, 'Canción es aguda terminada en n: lleva tilde.'],
  ['murciélago', 'murcielago', 'murziélago', 2, 'Murciélago es esdrújula: siempre lleva tilde.'],
  ['hacer', 'aser', 'acer', 2, 'Hacer se escribe con h y con c.'],
  ['árbol', 'arbol', 'árvol', 3, 'Árbol es llana y termina en l (no en n, s o vocal): lleva tilde.'],
  ['lápiz', 'lapiz', 'lápis', 3, 'Lápiz es llana terminada en z: lleva tilde.'],
  ['examen', 'exámen', 'esamen', 3, 'Examen es llana terminada en n: no lleva tilde.'],
  ['joven', 'jóven', 'joben', 3, 'Joven es llana terminada en n: no lleva tilde.'],
  ['exámenes', 'examenes', 'esámenes', 3, 'Exámenes es esdrújula: siempre lleva tilde.'],
  ['había', 'habia', 'avía', 3, 'Había lleva h (verbo haber) y tilde en la í porque forma hiato.'],
  ['dirección', 'direción', 'dirreción', 3, 'Dirección lleva «cc» porque tenemos «director» (con c).'],
  ['ayer', 'aller', 'ayyer', 3, 'Ayer se escribe con y.'],
  ['tuvo', 'tubo', 'tuvó', 3, '«Tuvo» (del verbo tener) se escribe con v. «Tubo» es un cilindro hueco.'],
];

const LENGUA = [
  ['gramática', 1, '¿Qué palabra es un sustantivo?', 'elefante', ['saltar', 'alegre'], 'Un sustantivo nombra personas, animales, cosas o lugares.'],
  ['gramática', 1, '¿Qué palabra es un adjetivo?', 'divertido', ['bailar', 'mesa'], 'Un adjetivo dice cómo es un sustantivo: «un baile divertido».'],
  ['gramática', 1, '¿Qué palabra es un verbo?', 'cantar', ['canción', 'feliz'], 'Los verbos expresan acciones: cantar, bailar, saltar…'],
  ['gramática', 1, '¿Cuál es un nombre propio?', 'Madrid', ['ciudad', 'río'], 'Los nombres propios nombran a un ser concreto y empiezan por mayúscula.'],
  ['gramática', 1, '¿Cuál es el plural de «pez»?', 'peces', ['pezes', 'pezs'], 'Las palabras que terminan en z forman el plural con -ces: pez → peces.'],
  ['gramática', 1, '¿Cuál es el femenino de «actor»?', 'actriz', ['actora', 'actriza'], 'Actor → actriz.'],
  ['gramática', 1, '¿Cuál es el femenino de «caballo»?', 'yegua', ['caballa', 'vaca'], 'Algunos animales tienen una palabra distinta para el femenino: caballo → yegua.'],
  ['gramática', 1, '¿Cuál es el diminutivo de «perro»?', 'perrito', ['perrazo', 'perrera'], 'Los diminutivos (-ito, -illo) hacen las cosas pequeñas.'],
  ['gramática', 1, '¿Cuál es el aumentativo de «casa»?', 'casona', ['casita', 'caserío'], 'Los aumentativos (-ón, -ona, -azo) hacen las cosas grandes.'],
  ['vocabulario', 1, '¿Cuál es el antónimo (lo contrario) de «alegre»?', 'triste', ['contento', 'feliz'], 'Los antónimos significan lo contrario: alegre ↔ triste.'],
  ['vocabulario', 1, '¿Cuál es el antónimo de «rápido»?', 'lento', ['veloz', 'ligero'], 'Rápido ↔ lento.'],
  ['vocabulario', 1, '¿Cuál es el antónimo de «abrir»?', 'cerrar', ['empezar', 'abrazar'], 'Abrir ↔ cerrar.'],
  ['vocabulario', 1, '¿Cuál es un sinónimo de «bonito»?', 'precioso', ['feo', 'grande'], 'Los sinónimos significan lo mismo o casi lo mismo.'],
  ['vocabulario', 1, '¿Cuál es un sinónimo de «empezar»?', 'comenzar', ['terminar', 'parar'], 'Empezar y comenzar significan lo mismo.'],
  ['vocabulario', 1, '¿Cuál es un sinónimo de «contento»?', 'feliz', ['enfadado', 'cansado'], 'Contento y feliz son sinónimos.'],
  ['sílabas', 1, '¿Cuántas sílabas tiene «mariposa»?', '4', ['3', '5'], 'Ma-ri-po-sa: 4 sílabas.'],
  ['sílabas', 1, '¿Cuántas sílabas tiene «elefante»?', '4', ['3', '5'], 'E-le-fan-te: 4 sílabas.'],
  ['sílabas', 1, '¿Cuántas sílabas tiene «sol»?', '1', ['2', '3'], 'Sol tiene una sola sílaba: es monosílaba.'],
  ['sílabas', 1, '«Pato» tiene dos sílabas. ¿Cómo se llama?', 'bisílaba', ['monosílaba', 'trisílaba'], 'Mono = 1, bi = 2, tri = 3, poli = muchas.'],
  ['orden alfabético', 1, '¿Qué palabra va primero en el diccionario?', 'abeja', ['burro', 'casa'], 'Se ordenan por la primera letra: a, b, c…'],
  ['orden alfabético', 2, '¿Qué palabra va primero en el diccionario?', 'bailar', ['baile', 'bajo'], 'Si empiezan igual, miramos la siguiente letra: baila-r va antes que baile porque a va antes que e.'],
  ['puntuación', 1, '¿Qué frase está bien escrita?', '¿Bailamos juntas?', ['Bailamos juntas?', '¿Bailamos juntas'], 'En español las preguntas se abren con ¿ y se cierran con ?'],
  ['puntuación', 1, '¿Qué frase está bien escrita?', 'Mi perro se llama Toby.', ['mi perro se llama Toby.', 'Mi perro se llama toby.'], 'Mayúscula al empezar la frase y en los nombres propios.'],
  ['comprensión', 1, 'Lola ensaya cada tarde para el festival. Está nerviosa, pero muy feliz. ¿Cómo se siente Lola?', 'nerviosa y feliz', ['triste y aburrida', 'enfadada'], 'El texto dice: «Está nerviosa, pero muy feliz».'],
  ['comprensión', 1, 'El mono Bongo perdió su tambor en la playa. Lo buscó detrás de las palmeras y lo encontró dentro de una cueva. ¿Dónde estaba el tambor?', 'en una cueva', ['detrás de las palmeras', 'en el mar'], 'Lee hasta el final: «lo encontró dentro de una cueva».'],
  ['ordenar', 1, 'Ordena la frase', 'Las jirafas bailan en la playa', 'order', 'Sujeto (Las jirafas) + verbo (bailan) + dónde (en la playa).'],
  ['ordenar', 1, 'Ordena la frase', 'Mi hermana toca la guitarra', 'order', '¿Quién? Mi hermana. ¿Qué hace? Toca la guitarra.'],
  ['ordenar', 2, 'Ordena la frase', 'Los delfines saltan muy alto', 'order', '¿Quién? Los delfines. ¿Qué hacen? Saltan muy alto.'],
  ['vocabulario', 2, '¿Qué palabra es de la familia de «mar»?', 'marinero', ['mariposa', 'martes'], 'Marinero viene de «mar». Mariposa y martes empiezan igual, pero no tienen nada que ver.'],
  ['vocabulario', 2, '¿Cuál es una palabra compuesta?', 'sacapuntas', ['lapicero', 'cuaderno'], 'Saca + puntas = sacapuntas: dos palabras unidas.'],
  ['vocabulario', 2, '¿Cuál es un sinónimo de «veloz»?', 'rápido', ['lento', 'pesado'], 'Veloz y rápido significan lo mismo.'],
  ['gramática', 2, '¿Cuál es el plural de «canción»?', 'canciones', ['canciónes', 'cancions'], 'Canción → canciones. ¡En el plural ya no lleva tilde!'],
  ['gramática', 2, '«Bailaremos» está en tiempo…', 'futuro', ['pasado', 'presente'], 'Bailaremos = lo haremos más adelante: futuro.'],
  ['gramática', 2, 'Completa: Ayer ___ en el concierto.', 'canté', ['cantaré', 'canto'], '«Ayer» indica pasado: canté.'],
  ['gramática', 2, '¿Cuál es el infinitivo de «bebían»?', 'beber', ['bebido', 'bebiendo'], 'El infinitivo es el nombre del verbo y termina en -ar, -er o -ir.'],
  ['gramática', 2, 'En «Las ballenas cantan en el mar», ¿cuál es el sujeto?', 'Las ballenas', ['cantan en el mar', 'el mar'], 'El sujeto es quien realiza la acción: ¿quién canta? Las ballenas.'],
  ['gramática', 2, '¿Cuál es un pronombre personal?', 'nosotras', ['mesa', 'bonita'], 'Yo, tú, él, ella, nosotros, nosotras, vosotros, ustedes, ellos… son pronombres personales.'],
  ['ortografía', 2, 'Completa: Las ___ del mar son enormes.', 'olas', ['holas', 'ollas'], '«Ola» (del mar) no lleva h. «Hola» es un saludo.'],
  ['gramática', 3, 'En «Nosotros cantamos», ¿qué persona es?', '1.ª persona del plural', ['3.ª persona del plural', '1.ª persona del singular'], 'Nosotros = 1.ª persona del plural.'],
  ['gramática', 3, '¿De qué conjugación es el verbo «partir»?', '3.ª conjugación', ['1.ª conjugación', '2.ª conjugación'], '-ar = 1.ª, -er = 2.ª, -ir = 3.ª.'],
  ['gramática', 3, 'En «Mi hermana baila salsa», ¿cuál es el núcleo del predicado?', 'baila', ['salsa', 'hermana'], 'El núcleo del predicado es el verbo: baila.'],
  ['gramática', 3, 'En «esta guitarra», la palabra «esta» es un…', 'determinante demostrativo', ['pronombre personal', 'adjetivo calificativo'], 'Este, esta, ese, aquel… acompañan al sustantivo e indican cercanía: demostrativos.'],
  ['gramática', 3, '¿Qué palabra tiene un prefijo?', 'reescribir', ['escritor', 'escribir'], 'Re- es un prefijo: va delante y significa «otra vez».'],
  ['gramática', 3, '¿Qué significa el prefijo «des-» en «deshacer»?', 'lo contrario', ['muchas veces', 'antes'], 'Des- indica lo contrario: hacer ↔ deshacer.'],
  ['acentuación', 3, '«Canción» es una palabra…', 'aguda', ['llana', 'esdrújula'], 'La sílaba más fuerte es la última (can-CIÓN): aguda.'],
  ['acentuación', 3, '«Árbol» es una palabra…', 'llana', ['aguda', 'esdrújula'], 'La sílaba fuerte es la penúltima (ÁR-bol): llana.'],
  ['acentuación', 3, '«Pájaro» es una palabra…', 'esdrújula', ['llana', 'aguda'], 'La sílaba fuerte es la antepenúltima (PÁ-ja-ro): esdrújula.'],
  ['acentuación', 3, '¿Cuál de estas palabras lleva tilde?', 'sofá', ['reloj', 'pared'], 'Las agudas llevan tilde si terminan en vocal, n o s: so-FÁ.'],
  ['acentuación', 3, 'Completa: ¿Quieres ___ zumo?', 'más', ['mas'], '«Más» con tilde indica cantidad.'],
  ['acentuación', 3, 'Completa: ___ es mi mejor amigo.', 'Él', ['El'], '«Él» con tilde es un pronombre (una persona). «El» sin tilde es un artículo: el perro.'],
  ['acentuación', 3, 'Completa: ¿Es ___ mochila?', 'tu', ['tú'], '«Tu» sin tilde indica posesión: tu mochila. «Tú» con tilde es la persona: tú bailas.'],
  ['acentuación', 3, 'Completa: ___ bailas muy bien.', 'Tú', ['Tu'], '«Tú» con tilde es el pronombre personal.'],
  ['ortografía', 3, 'Completa: Voy a ___ la basura.', 'echar', ['hechar', 'hecharr'], '«Echar» (tirar) se escribe sin h.'],
  ['ortografía', 3, 'Completa: Me he ___ daño en la rodilla.', 'hecho', ['echo', 'hechó'], '«Hecho» viene del verbo hacer y lleva h.'],
  ['literatura', 3, '«Tus ojos brillan como estrellas» es una…', 'comparación', ['personificación', 'rima'], 'Usa «como» para comparar dos cosas.'],
  ['literatura', 3, '«El viento canta entre los árboles» es una…', 'personificación', ['comparación', 'exageración'], 'El viento no canta: le damos una acción de persona.'],
  ['literatura', 3, 'Un texto que explica cómo hacer una receta es…', 'instructivo', ['narrativo', 'poético'], 'Los textos instructivos dan pasos para hacer algo.'],
  ['vocabulario', 3, '«Banco» puede significar…', 'un asiento y un lugar para el dinero', ['solo un pez', 'solo un color'], 'Las palabras polisémicas tienen varios significados.'],
  ['ordenar', 3, 'Ordena la frase', 'Mañana bailaremos en el festival de la isla', 'order', 'Cuándo (Mañana) + verbo (bailaremos) + dónde (en el festival de la isla).'],
];
SPELL.forEach(([c, w1, w2, l, x]) => LENGUA.push(['ortografía', l, '¿Cuál está bien escrita?', c, [w1, w2], x]));

/* ============================================================
   ENGLISH
   ============================================================ */
const VOCAB = [
  // [categoría, nivel, emoji, inglés, español]
  ['animals', 1, '🐶', 'dog', 'perro'], ['animals', 1, '🐱', 'cat', 'gato'], ['animals', 1, '🐘', 'elephant', 'elefante'],
  ['animals', 1, '🦒', 'giraffe', 'jirafa'], ['animals', 1, '🐒', 'monkey', 'mono'], ['animals', 1, '🦁', 'lion', 'león'],
  ['animals', 1, '🐯', 'tiger', 'tigre'], ['animals', 1, '🐻', 'bear', 'oso'], ['animals', 1, '🐰', 'rabbit', 'conejo'],
  ['animals', 1, '🐢', 'turtle', 'tortuga'], ['animals', 1, '🐬', 'dolphin', 'delfín'], ['animals', 1, '🐧', 'penguin', 'pingüino'],
  ['animals', 1, '🐸', 'frog', 'rana'], ['animals', 1, '🐍', 'snake', 'serpiente'], ['animals', 1, '🦋', 'butterfly', 'mariposa'],
  ['animals', 1, '🐴', 'horse', 'caballo'], ['animals', 1, '🐄', 'cow', 'vaca'], ['animals', 1, '🐑', 'sheep', 'oveja'],
  ['animals', 1, '🦆', 'duck', 'pato'], ['animals', 1, '🐭', 'mouse', 'ratón'], ['animals', 2, '🦉', 'owl', 'búho'],
  ['animals', 2, '🦊', 'fox', 'zorro'], ['animals', 2, '🦓', 'zebra', 'cebra'], ['animals', 2, '🦩', 'flamingo', 'flamenco'],
  ['animals', 2, '🐙', 'octopus', 'pulpo'], ['animals', 2, '🐌', 'snail', 'caracol'], ['animals', 2, '🐜', 'ant', 'hormiga'],
  ['animals', 2, '🦀', 'crab', 'cangrejo'], ['animals', 2, '🐳', 'whale', 'ballena'], ['animals', 2, '🦘', 'kangaroo', 'canguro'],
  ['animals', 2, '🐝', 'bee', 'abeja'], ['animals', 2, '🦈', 'shark', 'tiburón'], ['animals', 3, '🦇', 'bat', 'murciélago'],
  ['animals', 3, '🦔', 'hedgehog', 'erizo'], ['animals', 3, '🦎', 'lizard', 'lagarto'], ['animals', 3, '🐿️', 'squirrel', 'ardilla'],
  ['food', 1, '🍎', 'apple', 'manzana'], ['food', 1, '🍌', 'banana', 'plátano'], ['food', 1, '🍓', 'strawberry', 'fresa'],
  ['food', 1, '🍊', 'orange', 'naranja'], ['food', 1, '🍇', 'grapes', 'uvas'], ['food', 1, '🍞', 'bread', 'pan'],
  ['food', 1, '🧀', 'cheese', 'queso'], ['food', 1, '🥚', 'egg', 'huevo'], ['food', 1, '🥛', 'milk', 'leche'],
  ['food', 1, '🍕', 'pizza', 'pizza'], ['food', 1, '🍰', 'cake', 'pastel'], ['food', 1, '🍦', 'ice cream', 'helado'],
  ['food', 2, '🍉', 'watermelon', 'sandía'], ['food', 2, '🍐', 'pear', 'pera'], ['food', 2, '🍋', 'lemon', 'limón'],
  ['food', 2, '🥕', 'carrot', 'zanahoria'], ['food', 2, '🍅', 'tomato', 'tomate'], ['food', 2, '🥔', 'potato', 'patata'],
  ['food', 2, '🍪', 'biscuit', 'galleta'], ['food', 2, '🥪', 'sandwich', 'bocadillo'], ['food', 2, '🍚', 'rice', 'arroz'],
  ['food', 3, '🍯', 'honey', 'miel'], ['food', 3, '🥗', 'salad', 'ensalada'], ['food', 3, '🍄', 'mushroom', 'champiñón'],
  ['music', 1, '🎸', 'guitar', 'guitarra'], ['music', 1, '🥁', 'drum', 'tambor'], ['music', 1, '🎹', 'piano', 'piano'],
  ['music', 2, '🎺', 'trumpet', 'trompeta'], ['music', 2, '🎻', 'violin', 'violín'], ['music', 2, '🎤', 'microphone', 'micrófono'],
  ['music', 2, '🎧', 'headphones', 'auriculares'], ['music', 3, '🎷', 'saxophone', 'saxofón'],
  ['clothes', 1, '👕', 'T-shirt', 'camiseta'], ['clothes', 1, '👗', 'dress', 'vestido'], ['clothes', 1, '🧦', 'socks', 'calcetines'],
  ['clothes', 1, '👒', 'hat', 'sombrero'], ['clothes', 2, '👖', 'jeans', 'vaqueros'], ['clothes', 2, '🧣', 'scarf', 'bufanda'],
  ['clothes', 2, '🧤', 'gloves', 'guantes'], ['clothes', 2, '🧥', 'coat', 'abrigo'], ['clothes', 2, '👟', 'trainers', 'zapatillas'],
  ['clothes', 3, '🩳', 'shorts', 'pantalón corto'], ['clothes', 3, '👓', 'glasses', 'gafas'], ['clothes', 3, '🧢', 'cap', 'gorra'],
  ['body', 1, '👁️', 'eye', 'ojo'], ['body', 1, '👂', 'ear', 'oreja'], ['body', 1, '👃', 'nose', 'nariz'],
  ['body', 1, '👄', 'mouth', 'boca'], ['body', 1, '✋', 'hand', 'mano'], ['body', 2, '🦶', 'foot', 'pie'],
  ['body', 2, '🦷', 'tooth', 'diente'], ['body', 2, '🦵', 'leg', 'pierna'], ['body', 3, '🧠', 'brain', 'cerebro'],
  ['nature', 1, '☀️', 'sun', 'sol'], ['nature', 1, '🌙', 'moon', 'luna'], ['nature', 1, '⭐', 'star', 'estrella'],
  ['nature', 1, '🌳', 'tree', 'árbol'], ['nature', 1, '🌸', 'flower', 'flor'], ['nature', 2, '☁️', 'cloud', 'nube'],
  ['nature', 2, '🌈', 'rainbow', 'arcoíris'], ['nature', 2, '❄️', 'snow', 'nieve'], ['nature', 2, '🏔️', 'mountain', 'montaña'],
  ['nature', 2, '🏖️', 'beach', 'playa'], ['nature', 3, '🌋', 'volcano', 'volcán'], ['nature', 3, '🏝️', 'island', 'isla'],
  ['nature', 3, '⚡', 'lightning', 'rayo'],
  ['things', 1, '📚', 'books', 'libros'], ['things', 1, '✏️', 'pencil', 'lápiz'], ['things', 1, '⚽', 'ball', 'pelota'],
  ['things', 1, '🚲', 'bike', 'bici'], ['things', 1, '🚗', 'car', 'coche'], ['things', 1, '🚌', 'bus', 'autobús'],
  ['things', 2, '✂️', 'scissors', 'tijeras'], ['things', 2, '🎒', 'schoolbag', 'mochila'], ['things', 2, '🪑', 'chair', 'silla'],
  ['things', 2, '🛏️', 'bed', 'cama'], ['things', 2, '✈️', 'plane', 'avión'], ['things', 2, '🚂', 'train', 'tren'],
  ['things', 3, '⏰', 'alarm clock', 'despertador'], ['things', 3, '🧸', 'teddy bear', 'osito de peluche'], ['things', 3, '🚢', 'ship', 'barco'],
  ['colours', 1, '🔴', 'red', 'rojo'], ['colours', 1, '🔵', 'blue', 'azul'], ['colours', 1, '🟡', 'yellow', 'amarillo'],
  ['colours', 1, '🟢', 'green', 'verde'], ['colours', 1, '🟠', 'orange', 'naranja'], ['colours', 2, '🟣', 'purple', 'morado'],
  ['colours', 2, '🟤', 'brown', 'marrón'], ['colours', 2, '⚫', 'black', 'negro'], ['colours', 2, '⚪', 'white', 'blanco'],
];

function misspell(w) {
  const ops = [
    s => { const m = s.match(/([a-z])\1/); return m ? s.replace(m[0], m[1]) : null; },
    s => { const idx = [...s].map((c, i) => (/[bcdfglmnprst]/.test(c) && i > 0 && s[i - 1] !== c && s[i + 1] !== c) ? i : -1).filter(i => i > 0); if (!idx.length) return null; const i = pick(idx); return s.slice(0, i) + s[i] + s.slice(i); },
    s => { if (s.length < 4) return null; const i = R(1, s.length - 3); if (s[i] === s[i + 1]) return null; return s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2); },
    s => { const reps = [['ph', 'f'], ['f', 'ph'], ['c', 'k'], ['k', 'c'], ['ee', 'ea'], ['ea', 'ee'], ['y', 'i'], ['oo', 'u'], ['i', 'y'], ['wh', 'w'], ['gh', ''], ['ie', 'ei'], ['ou', 'ow'], ['a', 'e'], ['e', 'a'], ['o', 'u'], ['u', 'o'], ['ss', 's'], ['s', 'z']].filter(([a]) => s.includes(a));
      if (!reps.length) return null; const [a, b] = pick(reps); const i = s.indexOf(a); return s.slice(0, i) + b + s.slice(i + a.length); },
    s => { const idx = [...s].map((c, i) => (/[aeiou]/.test(c) && i > 0 && i < s.length - 1) ? i : -1).filter(i => i > 0); if (!idx.length) return null; const i = pick(idx); return s.slice(0, i) + s.slice(i + 1); },
  ];
  const out = new Set(); let guard = 0;
  while (out.size < 3 && guard++ < 60) { const v = pick(ops)(w); if (v && v !== w && v.length > 1) out.add(v); }
  return [...out];
}

const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function numWord(n) {
  if (n < 20) return NUMW[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUMW[n % 10] : '');
  const h = Math.floor(n / 100), r = n % 100;
  return NUMW[h] + ' hundred' + (r ? ' and ' + numWord(r) : '');
}

function genVocab(levels, nOpts) {
  const maxL = Math.max(...levels);
  const pool = VOCAB.filter(v => v[1] <= maxL);
  const item = pick(pool.filter(v => levels.includes(v[1])).length ? pool.filter(v => levels.includes(v[1])) : pool);
  const [cat, , emo] = item, en = enLocal(item[3]), es = esLocal(item[4]);
  const same = shuffle(pool.filter(v => v[0] === cat && v[3] !== item[3]));
  const others = same.length >= nOpts - 1 ? same : same.concat(shuffle(pool.filter(v => v[0] !== cat)));
  const wr = others.slice(0, 3).map(v => [v[0], v[1], v[2], enLocal(v[3]), esLocal(v[4])]);
  const base = { s: 'english', lang: 'en', sayAfter: en };
  const mode = pick(maxL >= 2 && !en.includes(' ') && !en.includes('-') ? [0, 1, 2, 3, 4, 2] : [0, 1, 2, 3, 2]);
  if (mode === 0) return { ...base, id: 'v0:' + en, t: 'vocab', q: "What's this?", big: emo, type: 'choice', correct: en, wrongs: wr.map(v => v[3]), x: `${emo} = ${en} (${es}).` };
  if (mode === 1) return { ...base, id: 'v1:' + en, t: 'vocab', q: `Find the «${en}».`, say: en, type: 'choice', emojiOpts: true, correct: emo, wrongs: wr.map(v => v[2]), x: `${en} = ${emo} (${es}).` };
  if (mode === 2) return { ...base, id: 'v2:' + en, t: 'listening', q: 'Listen and choose.', say: en, auto: true, type: 'choice', emojiOpts: true, correct: emo, wrongs: wr.map(v => v[2]), x: `You heard «${en}» = ${emo} (${es}).` };
  if (mode === 3) return { ...base, id: 'v3:' + en, t: 'vocab', lang: 'es', q: `¿Cómo se dice «${es}» en inglés?`, type: 'choice', correct: en, wrongs: wr.map(v => v[3]), x: `«${es}» = ${en}.` };
  return { ...base, id: 'v4:' + en, t: 'spelling', q: 'How do you spell it?', big: emo, type: 'choice', correct: en, wrongs: misspell(en), x: `It's spelt ${en.toUpperCase().split('').join('-')}.` };
}

function genNumber(levels) {
  const L = Math.max(...levels);
  const n = L === 1 ? pick([R(0, 20), R(2, 9) * 10]) : L === 2 ? R(21, 100) : R(101, 999);
  const w = numWord(n);
  if (Math.random() < .5) {
    const ws = new Set(); let g = 0; while (ws.size < 3 && g++ < 40) { const v = n + pick([1, -1, 10, -10, 2, 20]); if (v >= 0 && v !== n) ws.add(numWord(v)); }
    return { s: 'english', lang: 'en', id: 'n0:' + n, t: 'numbers', q: 'How do you write this number?', big: String(n), type: 'choice', correct: w, wrongs: [...ws], x: `${n} = ${w}.`, sayAfter: w };
  }
  return { s: 'english', lang: 'en', id: 'n1:' + n, t: 'numbers', q: `Write the number: «${w}»`, say: w, type: 'num', correct: String(n), x: `${w} = ${n}.` };
}

const ENGLISH = [
  ['grammar', 1, 'I ___ got a dog.', 'have', ['has', 'am'], 'Con I / you / we / they usamos «have got».'],
  ['grammar', 1, 'She ___ got a cat.', 'has', ['have', 'is'], 'Con he / she / it usamos «has got».'],
  ['grammar', 1, 'There ___ three monkeys.', 'are', ['is', 'am'], '«There are» para varias cosas (plural).'],
  ['grammar', 1, 'There ___ a piano in the room.', 'is', ['are', 'have'], '«There is» para una sola cosa (singular).'],
  ['grammar', 1, 'My sister ___ nine years old.', 'is', ['are', 'am'], 'He / she / it → is.'],
  ['grammar', 1, 'We ___ happy!', 'are', ['is', 'am'], 'We / you / they → are.'],
  ['grammar', 1, 'Can a fish swim?', 'Yes, it can.', ['Yes, it is.', 'No, it can\'t.'], 'Respondemos con el mismo verbo de la pregunta: Can…? → Yes, it can.'],
  ['grammar', 1, 'The ball is ___ the box. (dentro)', 'in', ['on', 'under'], 'in = dentro, on = encima, under = debajo.'],
  ['grammar', 1, 'The cat is ___ the table. (encima)', 'on', ['in', 'under'], 'on = encima.'],
  ['grammar', 1, 'The dog is ___ the bed. (debajo)', 'under', ['on', 'in'], 'under = debajo.'],
  ['vocab', 1, 'What colour is a banana?', 'Yellow', ['Blue', 'Red'], 'Bananas are yellow. 🍌'],
  ['vocab', 1, 'How many legs has a spider got?', 'Eight', ['Six', 'Four'], 'Spiders have got eight legs. 🕷️'],
  ['vocab', 1, 'What day comes after Monday?', 'Tuesday', ['Thursday', 'Sunday'], 'Monday → Tuesday → Wednesday → Thursday → Friday.'],
  ['vocab', 1, "What's the weather like? ☀️", "It's sunny.", ["It's rainy.", "It's snowy."], '☀️ sunny · 🌧️ rainy · ❄️ snowy · ☁️ cloudy.'],
  ['vocab', 1, "What's the weather like? 🌧️", "It's rainy.", ["It's sunny.", "It's windy."], '🌧️ = rainy.'],
  ['vocab', 1, 'Good ___! (por la mañana)', 'morning', ['night', 'evening'], 'Good morning = buenos días.'],
  ['vocab', 1, 'The opposite of «big» is…', 'small', ['tall', 'long'], 'big ↔ small.'],
  ['vocab', 1, 'The opposite of «hot» is…', 'cold', ['warm', 'sunny'], 'hot ↔ cold.'],
  ['vocab', 1, 'The opposite of «happy» is…', 'sad', ['funny', 'angry'], 'happy ↔ sad.'],
  ['vocab', 1, 'What time is it? 🕒', "It's three o'clock.", ["It's half past three.", "It's two o'clock."], 'En punto = o\'clock.'],
  ['ordenar', 1, 'Put the words in order.', 'I like playing the piano', 'order', 'I + like + playing the piano.'],
  ['ordenar', 1, 'Put the words in order.', 'The monkey is very funny', 'order', 'Subject + is + adjective.'],
  ['grammar', 2, 'He ___ football on Saturdays.', 'plays', ['play', 'playing'], 'En presente, con he / she / it añadimos -s: he plays.'],
  ['grammar', 2, 'Do you like music? — Yes, I ___.', 'do', ['am', 'like'], 'Do you…? → Yes, I do. / No, I don\'t.'],
  ['grammar', 2, '___ she like pizza?', 'Does', ['Do', 'Is'], 'Con he / she / it la pregunta empieza por «Does».'],
  ['grammar', 2, 'Look! The penguins ___ dancing.', 'are', ['is', 'do'], 'Present continuous: they are + -ing.'],
  ['grammar', 2, 'She is ___ a song.', 'singing', ['sings', 'singged'], 'Present continuous: is + verbo con -ing.'],
  ['grammar', 2, 'One mouse, two ___.', 'mice', ['mouses', 'mices'], 'Plural irregular: mouse → mice.'],
  ['grammar', 2, 'One child, two ___.', 'children', ['childs', 'childrens'], 'Plural irregular: child → children.'],
  ['grammar', 2, 'One tooth, two ___.', 'teeth', ['tooths', 'teeths'], 'Plural irregular: tooth → teeth.'],
  ['grammar', 2, '___ is your birthday? — In May.', 'When', ['Where', 'Who'], 'When = cuándo.'],
  ['grammar', 2, '___ do you live? — In Madrid.', 'Where', ['When', 'What'], 'Where = dónde.'],
  ['grammar', 2, '___ old are you?', 'How', ['What', 'Who'], 'How old…? = ¿Cuántos años…?'],
  ['grammar', 2, '___ is your favourite singer?', 'Who', ['Where', 'When'], 'Who = quién (personas).'],
  ['vocab', 2, 'What month comes after March?', 'April', ['May', 'February'], 'January, February, March, April, May…'],
  ['vocab', 2, 'What time is it? 🕧', "It's half past twelve.", ["It's twelve o'clock.", "It's quarter past twelve."], 'Y media = half past.'],
  ['ordenar', 2, 'Put the words in order.', 'My sister can dance very well', 'order', 'Subject + can + verb + very well.'],
  ['ordenar', 2, 'Put the words in order.', 'She is wearing a red dress', 'order', 'Present continuous: She is wearing…'],
  ['grammar', 3, 'I ___ go to school on Sundays. (nunca)', 'never', ['always', 'often'], 'never = nunca, always = siempre, often = a menudo.'],
  ['grammar', 3, 'Yesterday I ___ to the beach.', 'went', ['goed', 'go'], 'Go es irregular: el pasado es «went».'],
  ['grammar', 3, 'She ___ a beautiful song last night.', 'sang', ['singed', 'sing'], 'Sing es irregular: sing → sang.'],
  ['grammar', 3, 'We ___ at the party last Saturday.', 'danced', ['danceed', 'dancing'], 'Dance termina en e: solo añadimos -d → danced.'],
  ['grammar', 3, 'Did you see the show? — Yes, I ___.', 'did', ['saw', 'do'], 'Did you…? → Yes, I did. / No, I didn\'t.'],
  ['grammar', 3, "They ___ football yesterday. (no jugaron)", "didn't play", ["didn't played", "don't played"], 'Después de «didn\'t» el verbo va en infinitivo: didn\'t play.'],
  ['grammar', 3, 'An elephant is ___ than a mouse.', 'bigger', ['biger', 'more big'], 'Big → bigger (se dobla la g).'],
  ['grammar', 3, 'The giraffe is the ___ animal in the zoo.', 'tallest', ['taller', 'most tall'], 'Superlativo: the + -est.'],
  ['grammar', 3, 'Dancing is ___ than sleeping!', 'more interesting', ['interestinger', 'most interesting'], 'Adjetivos largos: more + adjetivo + than.'],
  ['grammar', 3, 'My song is ___ than yours.', 'better', ['gooder', 'best'], 'Good → better → the best.'],
  ['grammar', 3, 'You ___ wear a helmet on your bike. (obligación)', 'must', ["mustn't", "can't"], 'must = obligación; mustn\'t = prohibición.'],
  ['grammar', 3, 'Tomorrow we ___ visit grandma.', 'are going to', ['going to', 'is going to'], 'Planes futuros: am / is / are + going to.'],
  ['ordenar', 3, 'Put the words in order.', 'Did you go to the party yesterday', 'order', 'Pregunta en pasado: Did + you + verbo…'],
];

/* ============================================================
   SCIENCE (en inglés, como en el colegio bilingüe)
   ============================================================ */
const SCIENCE = [
  ['living things', 1, 'Which one is a living thing?', '🌳 a tree', ['🪨 a rock', '💧 water'], 'Living things are born, feed, grow, reproduce and die. Trees are alive!'],
  ['animals', 1, 'Which animal is a mammal?', '🐬 dolphin', ['🦈 shark', '🐢 turtle'], 'Dolphins are mammals: they breathe air and feed their babies with milk.'],
  ['animals', 1, 'Which animal is a bird?', '🐧 penguin', ['🦇 bat', '🦋 butterfly'], 'Birds have feathers and a beak. Penguins are birds that can\'t fly!'],
  ['animals', 1, 'Which animal is a reptile?', '🐍 snake', ['🐸 frog', '🐟 fish'], 'Reptiles have dry skin with scales.'],
  ['animals', 1, 'Which animal is an amphibian?', '🐸 frog', ['🦎 lizard', '🐍 snake'], 'Amphibians live in water and on land. Frogs start life as tadpoles.'],
  ['animals', 1, 'Fish breathe with their…', 'gills', ['lungs', 'nose'], 'Fish take oxygen from water with their gills.'],
  ['animals', 1, 'Which animal is an invertebrate?', '🐌 snail', ['🐱 cat', '🐦 bird'], 'Invertebrates have no backbone.'],
  ['animals', 1, 'A cow eats only plants. It is a…', 'herbivore', ['carnivore', 'omnivore'], 'Herbivores eat plants.'],
  ['animals', 1, 'A lion eats meat. It is a…', 'carnivore', ['herbivore', 'omnivore'], 'Carnivores eat meat.'],
  ['animals', 1, 'Bears eat plants and meat. They are…', 'omnivores', ['herbivores', 'carnivores'], 'Omnivores eat plants and animals.'],
  ['plants', 1, 'Which part of a plant takes in water from the soil?', 'the roots', ['the leaves', 'the flower'], 'Roots hold the plant and absorb water.'],
  ['plants', 1, 'What do plants need to live?', 'water, light and air', ['only soil', 'only darkness'], 'Plants need water, sunlight and air.'],
  ['body', 1, 'Which sense do you use to listen to music?', '👂 hearing', ['👁️ sight', '👅 taste'], 'We hear with our ears.'],
  ['body', 1, 'We taste food with our…', 'tongue', ['nose', 'skin'], 'The tongue is the organ of taste.'],
  ['body', 1, 'Skin is the organ of…', 'touch', ['smell', 'sight'], 'We feel hot, cold and soft things with our skin.'],
  ['body', 1, 'Which organ pumps blood around the body?', 'the heart', ['the lungs', 'the stomach'], 'The heart is a strong muscle that pumps blood. ❤️'],
  ['body', 1, 'Our skeleton is made of…', 'bones', ['muscles', 'skin'], 'The skeleton is made of bones. It protects and supports us.'],
  ['health', 1, 'Which is a healthy habit?', 'sleeping 9 or 10 hours', ['eating sweets all day', 'never brushing your teeth'], 'Children need lots of sleep to grow and learn.'],
  ['matter', 1, 'Ice is a…', 'solid', ['liquid', 'gas'], 'Ice is solid water. 🧊'],
  ['matter', 1, 'Water vapour (steam) is a…', 'gas', ['solid', 'liquid'], 'When water boils it turns into a gas: water vapour.'],
  ['matter', 1, 'Water turns into ice when it is…', 'very cold', ['very hot', 'windy'], 'Water freezes at 0 °C.'],
  ['materials', 1, 'Which material is transparent?', 'glass', ['wood', 'metal'], 'You can see through glass: it is transparent.'],
  ['space', 1, 'The Earth goes around the…', 'Sun', ['Moon', 'Mars'], 'The Earth orbits the Sun. ☀️'],
  ['space', 1, 'The Moon goes around the…', 'Earth', ['Sun', 'Jupiter'], 'The Moon is the Earth\'s satellite. 🌙'],
  ['animals', 2, 'Animals that are born from eggs are…', 'oviparous', ['viviparous', 'herbivores'], 'Oviparous animals lay eggs: birds, reptiles, most fish…'],
  ['animals', 2, 'Which animal is viviparous?', '🐶 dog', ['🐔 chicken', '🐢 turtle'], 'Viviparous animals are born from their mother\'s body.'],
  ['animals', 2, 'Insects have got…', 'six legs', ['eight legs', 'four legs'], 'All insects have six legs. Spiders (eight legs) are not insects!'],
  ['animals', 2, 'Vertebrates are animals with…', 'a backbone', ['a shell', 'no bones'], 'Vertebrates have got a backbone (columna vertebral).'],
  ['plants', 2, 'Plants make their food in the…', 'leaves', ['roots', 'seeds'], 'Leaves use sunlight to make food.'],
  ['body', 2, 'Which joint is in the middle of your arm?', 'the elbow', ['the knee', 'the ankle'], 'Elbow = codo, knee = rodilla, ankle = tobillo.'],
  ['body', 2, 'How many bones has an adult got?', '206', ['50', '1,000'], 'An adult skeleton has got 206 bones.'],
  ['body', 2, 'Muscles help us to…', 'move', ['see', 'breathe underwater'], 'Muscles pull on bones to make us move.'],
  ['materials', 2, 'Which material is attracted by a magnet?', 'iron', ['plastic', 'wood'], 'Magnets attract iron and steel. 🧲'],
  ['space', 2, 'How long does the Earth take to go around the Sun?', 'one year', ['one day', 'one month'], 'The Earth goes around the Sun in 365 days: one year.'],
  ['space', 2, 'Day and night happen because the Earth…', 'spins (rotates)', ['goes around the Moon', 'stops'], 'The Earth spins once every 24 hours.'],
  ['matter', 2, 'Water turning into vapour because of heat is called…', 'evaporation', ['condensation', 'freezing'], 'Heat makes water evaporate.'],
  ['sound', 2, 'Sound is produced by…', 'vibrations', ['light', 'magnets'], 'When a drum or a guitar string vibrates, it makes sound. 🎸'],
  ['body', 3, 'The basic unit of all living things is the…', 'cell', ['organ', 'bone'], 'All living things are made of cells.'],
  ['body', 3, 'Which system breaks down the food we eat?', 'the digestive system', ['the respiratory system', 'the circulatory system'], 'The digestive system turns food into nutrients.'],
  ['body', 3, 'Where does digestion start?', 'in the mouth', ['in the stomach', 'in the heart'], 'Digestion starts in the mouth when we chew.'],
  ['body', 3, 'The lungs belong to the…', 'respiratory system', ['digestive system', 'nervous system'], 'We breathe with the respiratory system.'],
  ['body', 3, 'Blood vessels that carry blood away from the heart are…', 'arteries', ['veins', 'nerves'], 'Arteries carry blood away from the heart; veins bring it back.'],
  ['body', 3, 'The brain, the spinal cord and the nerves form the…', 'nervous system', ['skeleton', 'excretory system'], 'The nervous system controls the body.'],
  ['body', 3, 'Which system removes waste from the blood as urine?', 'the excretory system', ['the digestive system', 'the respiratory system'], 'The kidneys clean the blood and make urine.'],
  ['body', 3, 'How many chambers has the human heart got?', 'four', ['two', 'six'], 'Two atria and two ventricles.'],
  ['ecosystems', 3, 'In a food chain, plants are…', 'producers', ['consumers', 'decomposers'], 'Plants produce their own food.'],
  ['ecosystems', 3, 'Fungi and bacteria that break down dead things are…', 'decomposers', ['producers', 'herbivores'], 'Decomposers return nutrients to the soil.'],
  ['ecosystems', 3, '🌿 → 🐛 → 🐦 → 🦅  In this food chain the caterpillar is a…', 'primary consumer', ['producer', 'decomposer'], 'The caterpillar eats the plant (producer), so it is a primary consumer.'],
  ['ecosystems', 3, 'An ecosystem is…', 'living things and their environment', ['only animals', 'only rocks and water'], 'An ecosystem includes living things and non-living things.'],
  ['plants', 3, 'Plants make food from sunlight. This is called…', 'photosynthesis', ['respiration', 'digestion'], 'Photosynthesis: light + water + carbon dioxide → food + oxygen.'],
  ['plants', 3, 'During photosynthesis plants release…', 'oxygen', ['carbon dioxide', 'smoke'], 'Plants give us the oxygen we breathe.'],
  ['plants', 3, 'Bees help plants by…', 'carrying pollen (pollination)', ['eating their roots', 'making them taller'], 'Pollination helps plants make seeds. 🐝'],
  ['living things', 3, 'Mushrooms belong to the…', 'fungi kingdom', ['plant kingdom', 'animal kingdom'], 'Mushrooms are fungi, not plants.'],
  ['energy', 3, 'Which energy source is renewable?', 'wind', ['coal', 'oil'], 'Renewable sources never run out: wind, sun, water.'],
  ['energy', 3, 'Solar panels use energy from the…', 'Sun', ['wind', 'sea'], 'Solar energy comes from the Sun.'],
  ['forces', 3, 'Which force pulls objects towards the Earth?', 'gravity', ['friction', 'magnetism'], 'Gravity makes things fall down.'],
  ['forces', 3, 'Friction makes moving objects…', 'slow down', ['go faster', 'float'], 'Friction acts against movement.'],
  ['light', 3, 'When light bounces off a mirror, it is called…', 'reflection', ['refraction', 'absorption'], 'Mirrors reflect light.'],
  ['light', 3, 'A pencil in a glass of water looks broken because of…', 'refraction', ['reflection', 'gravity'], 'Light bends when it passes from water to air: refraction.'],
  ['sound', 3, 'Which travels faster?', 'light', ['sound', 'they are the same'], 'That\'s why we see lightning before we hear thunder.'],
  ['matter', 3, 'Water vapour cooling down and forming clouds is called…', 'condensation', ['evaporation', 'precipitation'], 'Condensation: gas → liquid.'],
  ['matter', 3, 'To separate sand from water you can…', 'filter it', ['freeze it', 'shake it'], 'A filter lets water pass but keeps the sand.'],
  ['matter', 3, 'Salt dissolved in water is a…', 'solution', ['solid', 'magnet'], 'When salt dissolves in water we get a solution.'],
  ['space', 3, 'Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Mars'], 'Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.'],
  ['space', 3, 'Which is the biggest planet?', 'Jupiter', ['Saturn', 'Earth'], 'Jupiter is the biggest planet in the Solar System.'],
  ['space', 3, 'Which planet is called the Red Planet?', 'Mars', ['Venus', 'Neptune'], 'Mars looks red because of iron in its soil.'],
  ['space', 3, 'How many planets are there in the Solar System?', 'eight', ['nine', 'seven'], 'There are eight planets.'],
  ['earth', 3, 'The outer layer of the Earth where we live is the…', 'crust', ['mantle', 'core'], 'Crust (corteza), mantle (manto), core (núcleo).'],
];

/* Convierte los bancos a objetos de pregunta */
function buildBank(rows, s, lang) {
  return rows.map((r, i) => {
    const [t, l, q, c, w, x, big] = r;
    const o = { id: s + ':' + i, s, t, l, q, correct: c, x, big, lang };
    if (w === 'order') { o.type = 'order'; } else { o.type = 'choice'; o.wrongs = w; }
    if (lang === 'en' && o.type === 'choice') o.sayAfter = c.replace(/^[^\w]+/u, '');
    return o;
  });
}
const BANK = {
  lengua: buildBank(LENGUA, 'lengua', 'es'),
  english: buildBank(ENGLISH, 'english', 'en'),
  science: buildBank(SCIENCE, 'science', 'en'),
};

/* ============================================================
   PERSONAJE: animal base, vestuario, rangos y bailes
   ============================================================ */
const BASES = [
  ['🐱', 'Gato'], ['🐶', 'Perro'], ['🐰', 'Conejo'], ['🦊', 'Zorro'], ['🐼', 'Panda'], ['🐨', 'Koala'],
  ['🐯', 'Tigre'], ['🦁', 'León'], ['🐸', 'Rana'], ['🐵', 'Mono'], ['🦄', 'Unicornio'], ['🐻', 'Oso'],
];
/* [id, ranura, emoji, nombre, precio, rango mínimo] — precio 0 + rango = premio de rango */
const WARDROBE = [
  ['lupa', 'hand', '🔍', 'Lupa de detective', 0, 0],
  ['globo', 'hand', '🎈', 'Globo', 6, 0], ['rosa', 'hand', '🌹', 'Rosa', 8, 0], ['micro', 'hand', '🎤', 'Micrófono', 15, 0],
  ['guitarra', 'hand', '🎸', 'Guitarra', 18, 0], ['trofeo', 'hand', '🏆', 'Trofeo de leyenda', 0, 4],
  ['flor', 'head', '🌸', 'Flor', 6, 0], ['lazo', 'head', '🎀', 'Lazo', 8, 0], ['gorra', 'head', '🧢', 'Gorra', 10, 0],
  ['pamela', 'head', '👒', 'Pamela', 12, 0], ['chistera', 'head', '🎩', 'Chistera', 16, 0], ['birrete', 'head', '🎓', 'Birrete', 20, 0],
  ['corona', 'head', '👑', 'Corona', 0, 3],
  ['gafas', 'face', '👓', 'Gafas', 10, 0], ['gafasol', 'face', '🕶️', 'Gafas de sol', 14, 0], ['brillos', 'face', '✨', 'Brillos', 0, 1],
  ['a-coral', 'aura', 'coral', 'Aura coral', 10, 0], ['a-sol', 'aura', 'sol', 'Aura de sol', 10, 0], ['a-mar', 'aura', 'mar', 'Aura de mar', 10, 0],
  ['a-selva', 'aura', 'selva', 'Aura de selva', 10, 0], ['a-arcoiris', 'aura', 'arcoiris', 'Aura arcoíris', 35, 0], ['a-estrella', 'aura', 'estrella', 'Aura de estrellas', 0, 2],
  ['a-oro', 'aura', 'oro', 'Aura dorada', 0, 4],
].map(([id, slot, e, n, p, r]) => ({ id, slot, e, n, p, r }));
const WEAR = Object.fromEntries(WARDROBE.map(w => [w.id, w]));
const SLOTS = [['head', 'Cabeza'], ['face', 'Cara'], ['hand', 'Mano'], ['aura', 'Aura']];
/* Rangos: casos resueltos necesarios, nombre y paso de baile que desbloquea */
const RANKS = [
  { at: 0, n: 'Aprendiz', move: 'balanceo', mn: 'Balanceo' },
  { at: 10, n: 'Detective', move: 'salto', mn: 'Salto' },
  { at: 20, n: 'Detective estrella', move: 'meneo', mn: 'Meneo' },
  { at: 35, n: 'Gran detective', move: 'giro', mn: 'Giro' },
  { at: 50, n: 'Leyenda del Baile', move: 'estrella', mn: 'Estrella' },
];

/* ============================================================
   TEMPORADAS: un evento por mes, que vuelve cada año.
   Lo que se consigue se queda para siempre (sin presión).
   [mes] = { n, e, who, color, fx, deco, story, cases[5], shop[[id,slot,e,n,p]], gift[id,slot,e,n] }
   ============================================================ */
const SEASONS = [
  { n: 'Invierno mágico', e: '❄️', who: '🐧', color: '#5AA9E6', fx: 'snow', deco: ['⛄', '❄️', '🌲'],
    story: 'Ha nevado en la isla y el pingüino Pipo no encuentra su bufanda musical.',
    cases: ['La bufanda perdida', 'Huellas en la nieve', 'El iglú cerrado', 'El lago congelado', 'La gran guerra de bolas'],
    shop: [['s1-copo', 'face', '❄️', 'Copo de nieve', 14], ['s1-muneco', 'hand', '⛄', 'Muñeco de nieve', 16]], gift: ['s1-aura', 'aura', 'hielo', 'Aura de hielo'] },
  { n: 'Carnaval', e: '🎭', who: '🦜', color: '#E0457F', fx: 'confetti', deco: ['🎭', '🎉', '🪅'],
    story: '¡Es Carnaval! Alguien ha escondido los disfraces del desfile del loro Coco.',
    cases: ['Los disfraces escondidos', 'La máscara misteriosa', 'El desfile sin música', 'La carroza atascada', '¡Gran baile de disfraces!'],
    shop: [['s2-mascara', 'face', '🎭', 'Máscara', 14], ['s2-pinata', 'hand', '🪅', 'Piñata', 16]], gift: ['s2-aura', 'aura', 'carnaval', 'Aura de carnaval'] },
  { n: 'Primavera', e: '🌷', who: '🐝', color: '#E86FA8', fx: 'petals', deco: ['🌷', '🌸', '🌼'],
    story: 'Las flores no se abren porque las abejas han perdido su canción.',
    cases: ['Las flores dormidas', 'La colmena silenciosa', 'El jardín secreto', 'La cometa enredada', 'El despertar de las flores'],
    shop: [['s3-margarita', 'head', '🌼', 'Margarita', 12], ['s3-cometa', 'hand', '🪁', 'Cometa', 16]], gift: ['s3-aura', 'aura', 'petalos', 'Aura de pétalos'] },
  { n: 'Mes de los libros', e: '📚', who: '🦉', color: '#B5651D', fx: null, deco: ['📚', '📖', '✏️'],
    story: 'El 23 de abril es el Día del Libro, pero las páginas del gran cuento se han mezclado.',
    cases: ['Las páginas mezcladas', 'El cuento sin final', 'La biblioteca a oscuras', 'El dragón de papel', 'El último capítulo'],
    shop: [['s4-libro', 'hand', '📕', 'Libro mágico', 12], ['s4-pluma2', 'hand', '🖋️', 'Pluma estilográfica', 14]], gift: ['s4-pluma', 'head', '🪶', 'Pluma de escritor'] },
  { n: 'Fiesta de las flores', e: '💐', who: '🦋', color: '#D9468F', fx: 'petals', deco: ['💐', '🌺', '🦋'],
    story: 'Las mariposas preparan un ramo gigante para la fiesta, pero falta la flor más rara.',
    cases: ['La flor más rara', 'El ramo deshecho', 'Mariposas confundidas', 'El huerto escondido', 'La gran fiesta de mayo'],
    shop: [['s5-ramo', 'hand', '💐', 'Ramo de flores', 12], ['s5-hibisco', 'head', '🌺', 'Flor tropical', 10]], gift: ['s5-aura', 'aura', 'flores', 'Aura de flores'] },
  { n: 'Llega el verano', e: '🍉', who: '🐢', color: '#F28C28', fx: null, deco: ['🍉', '🏖️', '⛱️'],
    story: 'La tortuga Tula organiza la gran fiesta del verano, pero las luces de la playa no se encienden.',
    cases: ['La sombrilla voladora', 'La sandía misteriosa', 'Las luces de la playa', 'El helado derretido', 'La noche de verano'],
    shop: [['s6-helado', 'hand', '🍦', 'Helado', 10], ['s6-sandia', 'hand', '🍉', 'Sandía', 12]], gift: ['s6-sol', 'head', '🌞', 'Sol sonriente'] },
  { n: 'Aventura en la playa', e: '🐚', who: '🐬', color: '#13A0AF', fx: 'bubbles', deco: ['🐚', '🦀', '⛵'],
    story: 'El delfín Nilo ha encontrado un mapa del tesoro dentro de una botella.',
    cases: ['El mensaje en la botella', 'La cueva de las conchas', 'El cangrejo guardián', 'El barco hundido', 'El tesoro del arrecife'],
    shop: [['s7-buceo', 'face', '🤿', 'Gafas de buceo', 14], ['s7-concha', 'hand', '🐚', 'Concha', 10]], gift: ['s7-aura', 'aura', 'oceano', 'Aura del océano'] },
  { n: 'Festival de música', e: '🎶', who: '🐒', color: '#7B5CD6', fx: 'notes', deco: ['🎶', '🎸', '🥁'],
    story: 'El mono Bongo da el gran concierto del verano, pero los instrumentos han desaparecido.',
    cases: ['El escenario vacío', 'La guitarra sin cuerdas', 'El tambor escondido', 'Los cascos perdidos', '¡El gran concierto!'],
    shop: [['s8-cascos', 'head', '🎧', 'Cascos', 14], ['s8-trompeta', 'hand', '🎺', 'Trompeta', 16]], gift: ['s8-aura', 'aura', 'escenario', 'Aura de escenario'] },
  { n: 'Vuelta al cole', e: '🎒', who: '🦊', color: '#2E9E5E', fx: null, deco: ['🎒', '✏️', '📐'],
    story: 'El zorro Rufo empieza el curso, pero su mochila se ha quedado vacía.',
    cases: ['La mochila vacía', 'El estuche perdido', 'La pizarra borrada', 'El recreo misterioso', 'El primer día'],
    shop: [['s9-mochila', 'hand', '🎒', 'Mochila', 12], ['s9-lapiz', 'hand', '✏️', 'Lápiz gigante', 10]], gift: ['s9-regla', 'hand', '📐', 'Escuadra de oro'] },
  { n: 'Halloween', e: '🎃', who: '🦇', color: '#F07C1E', fx: 'bats', deco: ['🎃', '👻', '🕸️'],
    story: 'En la noche de Halloween, un fantasma travieso se ha llevado todos los caramelos.',
    cases: ['El fantasma travieso', 'La calabaza parlante', 'La casa de las telarañas', 'Los caramelos perdidos', 'La noche de las calabazas'],
    shop: [['s10-calabaza', 'head', '🎃', 'Calabaza', 14], ['s10-piruleta', 'hand', '🍭', 'Piruleta', 10]], gift: ['s10-aura', 'aura', 'noche', 'Aura de la noche'] },
  { n: 'Otoño y castañas', e: '🍂', who: '🐿️', color: '#C0622B', fx: 'leaves', deco: ['🍂', '🍁', '🌰'],
    story: 'Llega el otoño y la ardilla Nuri no recuerda dónde enterró sus castañas.',
    cases: ['Las castañas enterradas', 'El bosque de hojas', 'La seta gigante', 'El viento del norte', 'La gran fiesta del otoño'],
    shop: [['s11-hoja', 'head', '🍁', 'Hoja de arce', 10], ['s11-castana', 'hand', '🌰', 'Castaña', 10]], gift: ['s11-aura', 'aura', 'otono', 'Aura de otoño'] },
  { n: 'Navidad en la isla', e: '🎄', who: '🦌', color: '#C8323C', fx: 'snow', deco: ['🎄', '🎁', '⛄'],
    story: 'El reno Brillo ha perdido los regalos por la isla y la Navidad está en peligro.',
    cases: ['Los regalos perdidos', 'El árbol sin luces', 'La carta misteriosa', 'El trineo averiado', 'La noche mágica'],
    shop: [['s12-regalo', 'hand', '🎁', 'Regalo', 12], ['s12-estrella', 'head', '⭐', 'Estrella', 16]], gift: ['s12-aura', 'aura', 'nieve', 'Aura de nieve'] },
];
SEASONS.push({ n: 'Mes de los niños', e: '🧸', who: '🐼', color: '#E86F3C', fx: 'confetti', deco: ['🧸', '🎈', '🎲'],
  story: 'Es el Día del Niño y la panda Mei prepara juegos para toda la isla, pero alguien ha escondido los juguetes.',
  cases: ['Los juguetes escondidos', 'El dado gigante', 'La carrera de sacos', 'El osito perdido', '¡La gran fiesta de juegos!'],
  shop: [['s13-dado', 'hand', '🎲', 'Dado mágico', 10], ['s13-yoyo', 'hand', '🪀', 'Yoyó', 12]], gift: ['s13-osito', 'hand', '🧸', 'Osito de peluche'] });
/* En el hemisferio sur las estaciones van al revés: enero es verano y el curso empieza en marzo */
const SOUTH_SEASONS = [6, 1, 8, 3, 10, 0, 7, 12, 2, 9, 4, 11];
SEASONS.forEach((s, m) => {
  s.shop.forEach(([id, slot, e, n, p]) => WARDROBE.push({ id, slot, e, n, p, r: 99, season: m }));
  const [id, slot, e, n] = s.gift; WARDROBE.push({ id, slot, e, n, p: 0, r: 99, season: m, seasonGift: true });
});
WARDROBE.forEach(w => { WEAR[w.id] = w; });

/* ============================================================
   CIENCIAS NATURALES EN ESPAÑOL (para colegios no bilingües)
   ============================================================ */
const SCIENCE_ES = [
  ['seres vivos', 1, '¿Cuál es un ser vivo?', '🌳 un árbol', ['🪨 una roca', '💧 el agua'], 'Los seres vivos nacen, se alimentan, crecen, se reproducen y mueren. ¡Los árboles están vivos!'],
  ['animales', 1, '¿Qué animal es un mamífero?', '🐬 el delfín', ['🦈 el tiburón', '🐢 la tortuga'], 'Los delfines son mamíferos: respiran aire y alimentan a sus crías con leche.'],
  ['animales', 1, '¿Qué animal es un ave?', '🐧 el pingüino', ['🦇 el murciélago', '🦋 la mariposa'], 'Las aves tienen plumas y pico. ¡El pingüino es un ave que no vuela!'],
  ['animales', 1, '¿Qué animal es un reptil?', '🐍 la serpiente', ['🐸 la rana', '🐟 el pez'], 'Los reptiles tienen la piel seca y cubierta de escamas.'],
  ['animales', 1, '¿Qué animal es un anfibio?', '🐸 la rana', ['🦎 el lagarto', '🐍 la serpiente'], 'Los anfibios viven en el agua y en la tierra. Las ranas nacen como renacuajos.'],
  ['animales', 1, 'Los peces respiran con…', 'branquias', ['pulmones', 'la nariz'], 'Los peces toman el oxígeno del agua con sus branquias.'],
  ['animales', 1, '¿Qué animal es invertebrado?', '🐌 el caracol', ['🐱 el gato', '🐦 el pájaro'], 'Los invertebrados no tienen columna vertebral.'],
  ['animales', 1, 'La vaca solo come plantas. Es…', 'herbívora', ['carnívora', 'omnívora'], 'Los herbívoros se alimentan de plantas.'],
  ['animales', 1, 'El león come carne. Es…', 'carnívoro', ['herbívoro', 'omnívoro'], 'Los carnívoros se alimentan de otros animales.'],
  ['animales', 1, 'El oso come plantas y carne. Es…', 'omnívoro', ['herbívoro', 'carnívoro'], 'Los omnívoros comen plantas y animales.'],
  ['plantas', 1, '¿Qué parte de la planta absorbe el agua del suelo?', 'la raíz', ['las hojas', 'la flor'], 'La raíz sujeta la planta y absorbe el agua.'],
  ['plantas', 1, '¿Qué necesitan las plantas para vivir?', 'agua, luz y aire', ['solo tierra', 'solo oscuridad'], 'Las plantas necesitan agua, luz del sol y aire.'],
  ['cuerpo', 1, '¿Qué sentido usas para escuchar música?', '👂 el oído', ['👁️ la vista', '👅 el gusto'], 'Oímos con los oídos.'],
  ['cuerpo', 1, 'Sentimos los sabores con…', 'la lengua', ['la nariz', 'la piel'], 'La lengua es el órgano del gusto.'],
  ['cuerpo', 1, 'La piel es el órgano del…', 'tacto', ['olfato', 'la vista'], 'Con la piel sentimos el frío, el calor y si algo es suave.'],
  ['cuerpo', 1, '¿Qué órgano bombea la sangre por el cuerpo?', 'el corazón', ['los pulmones', 'el estómago'], 'El corazón es un músculo fuerte que bombea la sangre. ❤️'],
  ['cuerpo', 1, 'El esqueleto está formado por…', 'huesos', ['músculos', 'piel'], 'El esqueleto está hecho de huesos: nos protege y nos sostiene.'],
  ['salud', 1, '¿Cuál es un hábito saludable?', 'dormir 9 o 10 horas', ['comer dulces todo el día', 'no lavarse nunca los dientes'], 'Los niños necesitan dormir mucho para crecer y aprender.'],
  ['materia', 1, 'El hielo es…', 'sólido', ['líquido', 'gaseoso'], 'El hielo es agua en estado sólido. 🧊'],
  ['materia', 1, 'El vapor de agua es…', 'un gas', ['un sólido', 'un líquido'], 'Cuando el agua hierve se convierte en gas: vapor de agua.'],
  ['materia', 1, 'El agua se convierte en hielo cuando hace…', 'mucho frío', ['mucho calor', 'viento'], 'El agua se congela a 0 °C.'],
  ['materiales', 1, '¿Qué material es transparente?', 'el vidrio', ['la madera', 'el metal'], 'A través del vidrio se puede ver: es transparente.'],
  ['universo', 1, 'La Tierra gira alrededor del…', 'Sol', ['la Luna', 'Marte'], 'La Tierra da vueltas alrededor del Sol. ☀️'],
  ['universo', 1, 'La Luna gira alrededor de…', 'la Tierra', ['el Sol', 'Júpiter'], 'La Luna es el satélite de la Tierra. 🌙'],
  ['animales', 2, 'Los animales que nacen de huevos son…', 'ovíparos', ['vivíparos', 'herbívoros'], 'Los ovíparos ponen huevos: las aves, los reptiles, casi todos los peces…'],
  ['animales', 2, '¿Qué animal es vivíparo?', '🐶 el perro', ['🐔 la gallina', '🐢 la tortuga'], 'Los vivíparos nacen del vientre de su madre.'],
  ['animales', 2, 'Los insectos tienen…', 'seis patas', ['ocho patas', 'cuatro patas'], 'Todos los insectos tienen seis patas. ¡Las arañas (ocho patas) no son insectos!'],
  ['animales', 2, 'Los vertebrados son animales con…', 'columna vertebral', ['caparazón', 'ningún hueso'], 'Los vertebrados tienen columna vertebral.'],
  ['plantas', 2, 'Las plantas fabrican su alimento en…', 'las hojas', ['las raíces', 'las semillas'], 'Las hojas usan la luz del sol para fabricar alimento.'],
  ['cuerpo', 2, '¿Qué articulación está en medio del brazo?', 'el codo', ['la rodilla', 'el tobillo'], 'Codo en el brazo, rodilla en la pierna, tobillo en el pie.'],
  ['cuerpo', 2, '¿Cuántos huesos tiene una persona adulta?', '206', ['50', '1000'], 'El esqueleto adulto tiene 206 huesos.'],
  ['cuerpo', 2, 'Los músculos nos ayudan a…', 'movernos', ['ver', 'respirar bajo el agua'], 'Los músculos tiran de los huesos para que nos movamos.'],
  ['materiales', 2, '¿Qué material atrae un imán?', 'el hierro', ['el plástico', 'la madera'], 'Los imanes atraen el hierro y el acero. 🧲'],
  ['universo', 2, '¿Cuánto tarda la Tierra en dar una vuelta al Sol?', 'un año', ['un día', 'un mes'], 'La Tierra tarda 365 días en dar la vuelta al Sol: un año.'],
  ['universo', 2, 'El día y la noche ocurren porque la Tierra…', 'gira sobre sí misma', ['gira alrededor de la Luna', 'se detiene'], 'La Tierra da una vuelta sobre sí misma cada 24 horas: es la rotación.'],
  ['materia', 2, 'Cuando el agua se convierte en vapor por el calor se llama…', 'evaporación', ['condensación', 'congelación'], 'El calor hace que el agua se evapore.'],
  ['sonido', 2, 'El sonido se produce por…', 'vibraciones', ['la luz', 'los imanes'], 'Cuando un tambor o la cuerda de una guitarra vibran, suenan. 🎸'],
  ['cuerpo', 3, 'La unidad más pequeña de los seres vivos es…', 'la célula', ['el órgano', 'el hueso'], 'Todos los seres vivos están formados por células.'],
  ['cuerpo', 3, '¿Qué aparato transforma los alimentos que comemos?', 'el aparato digestivo', ['el aparato respiratorio', 'el aparato circulatorio'], 'El aparato digestivo convierte los alimentos en nutrientes.'],
  ['cuerpo', 3, '¿Dónde empieza la digestión?', 'en la boca', ['en el estómago', 'en el corazón'], 'La digestión empieza en la boca, al masticar.'],
  ['cuerpo', 3, 'Los pulmones forman parte del…', 'aparato respiratorio', ['aparato digestivo', 'sistema nervioso'], 'Respiramos con el aparato respiratorio.'],
  ['cuerpo', 3, 'Los vasos sanguíneos que llevan la sangre desde el corazón son…', 'las arterias', ['las venas', 'los nervios'], 'Las arterias sacan la sangre del corazón y las venas la devuelven.'],
  ['cuerpo', 3, 'El cerebro, la médula espinal y los nervios forman el…', 'sistema nervioso', ['esqueleto', 'aparato excretor'], 'El sistema nervioso controla todo el cuerpo.'],
  ['cuerpo', 3, '¿Qué aparato limpia la sangre y produce la orina?', 'el aparato excretor', ['el aparato digestivo', 'el aparato respiratorio'], 'Los riñones limpian la sangre y producen la orina.'],
  ['cuerpo', 3, '¿Cuántas cavidades tiene el corazón humano?', 'cuatro', ['dos', 'seis'], 'Dos aurículas y dos ventrículos.'],
  ['ecosistemas', 3, 'En una cadena alimentaria, las plantas son…', 'productoras', ['consumidoras', 'descomponedoras'], 'Las plantas producen su propio alimento.'],
  ['ecosistemas', 3, 'Los hongos y bacterias que descomponen los restos de seres vivos son…', 'descomponedores', ['productores', 'herbívoros'], 'Los descomponedores devuelven los nutrientes al suelo.'],
  ['ecosistemas', 3, '🌿 → 🐛 → 🐦 → 🦅  En esta cadena, la oruga es…', 'consumidor primario', ['productor', 'descomponedor'], 'La oruga come la planta (productora), así que es consumidor primario.'],
  ['ecosistemas', 3, 'Un ecosistema está formado por…', 'los seres vivos y el lugar donde viven', ['solo los animales', 'solo las rocas y el agua'], 'Un ecosistema incluye seres vivos y elementos sin vida.'],
  ['plantas', 3, 'Las plantas fabrican alimento con la luz del sol. Esto se llama…', 'fotosíntesis', ['respiración', 'digestión'], 'Fotosíntesis: luz + agua + dióxido de carbono → alimento + oxígeno.'],
  ['plantas', 3, 'Durante la fotosíntesis, las plantas liberan…', 'oxígeno', ['dióxido de carbono', 'humo'], 'Las plantas nos dan el oxígeno que respiramos.'],
  ['plantas', 3, 'Las abejas ayudan a las plantas…', 'llevando el polen (polinización)', ['comiéndose sus raíces', 'haciéndolas más altas'], 'La polinización ayuda a que las plantas den semillas. 🐝'],
  ['seres vivos', 3, 'Las setas pertenecen al reino…', 'de los hongos', ['de las plantas', 'de los animales'], 'Las setas son hongos, no plantas.'],
  ['energía', 3, '¿Qué fuente de energía es renovable?', 'el viento', ['el carbón', 'el petróleo'], 'Las energías renovables no se agotan: el viento, el sol, el agua.'],
  ['energía', 3, 'Los paneles solares usan la energía del…', 'Sol', ['viento', 'mar'], 'La energía solar viene del Sol.'],
  ['fuerzas', 3, '¿Qué fuerza atrae los objetos hacia la Tierra?', 'la gravedad', ['el rozamiento', 'el magnetismo'], 'La gravedad hace que las cosas caigan.'],
  ['fuerzas', 3, 'El rozamiento hace que los objetos en movimiento…', 'vayan más despacio', ['vayan más rápido', 'floten'], 'El rozamiento se opone al movimiento.'],
  ['luz', 3, 'Cuando la luz rebota en un espejo se llama…', 'reflexión', ['refracción', 'absorción'], 'Los espejos reflejan la luz.'],
  ['luz', 3, 'Un lápiz dentro de un vaso de agua parece roto por la…', 'refracción', ['reflexión', 'gravedad'], 'La luz se desvía al pasar del agua al aire: es la refracción.'],
  ['sonido', 3, '¿Qué viaja más rápido?', 'la luz', ['el sonido', 'los dos igual'], 'Por eso vemos el relámpago antes de oír el trueno.'],
  ['materia', 3, 'Cuando el vapor de agua se enfría y forma nubes se llama…', 'condensación', ['evaporación', 'precipitación'], 'Condensación: de gas a líquido.'],
  ['materia', 3, 'Para separar arena y agua puedes…', 'filtrarla', ['congelarla', 'agitarla'], 'Un filtro deja pasar el agua y retiene la arena.'],
  ['materia', 3, 'La sal disuelta en agua forma…', 'una disolución', ['un sólido', 'un imán'], 'Cuando la sal se disuelve en agua obtenemos una disolución.'],
  ['universo', 3, '¿Qué planeta está más cerca del Sol?', 'Mercurio', ['Venus', 'Marte'], 'Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno.'],
  ['universo', 3, '¿Cuál es el planeta más grande?', 'Júpiter', ['Saturno', 'la Tierra'], 'Júpiter es el planeta más grande del sistema solar.'],
  ['universo', 3, '¿Qué planeta es el «planeta rojo»?', 'Marte', ['Venus', 'Neptuno'], 'Marte se ve rojo por el hierro de su suelo.'],
  ['universo', 3, '¿Cuántos planetas hay en el sistema solar?', 'ocho', ['nueve', 'siete'], 'Hay ocho planetas.'],
  ['Tierra', 3, 'La capa exterior de la Tierra, donde vivimos, es la…', 'corteza', ['el manto', 'el núcleo'], 'Corteza, manto y núcleo son las capas de la Tierra.'],
];
BANK.science_es = buildBank(SCIENCE_ES, 'science', 'es');
CASES.science_es = [
  ['La selva silenciosa', '🐸'], ['Huellas en el barro', '🐒'], ['El jardín secreto', '🦋'], ['El volcán dormido', '🦎'], ['El misterio del río', '🐸'],
  ['El cielo de noche', '🦉'], ['El mensaje de la abeja', '🐝'], ['La cueva de los imanes', '🦇'], ['La cascada arcoíris', '🦋'], ['El corazón de la selva', '🐸'],
];
CASES.science_en = CASES.science;

/* Localiza una pregunta ya creada (palabras de España/América e inglés británico/americano) */
function localizeQ(q) {
  const f = s => enLocal(esLocal(s));
  q.q = f(q.q); q.correct = f(q.correct); q.x = f(q.x);
  if (q.wrongs) q.wrongs = q.wrongs.map(f);
  if (q.say) q.say = f(q.say); if (q.sayAfter) q.sayAfter = f(q.sayAfter);
  return q;
}
