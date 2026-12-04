/* ============================================================
   Isla Melodía — motor del juego
   ============================================================ */
'use strict';

const KEY = 'islaMelodia.v1';
const app = document.getElementById('app');
const DAY = 864e5;
const AVATARS = BASES.map(b => b[0]);
const ZONES = ['math', 'lengua', 'english', 'science'];
const PLAY_VIEWS = ['map', 'zone', 'case', 'island', 'dance', 'me', 'run'];

let S = null;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || S.v !== 1) S = { v: 1, profiles: [], active: null, pin: null, limit: 0, sound: true };
S.profiles.forEach(fixProfile);

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento: el juego sigue en memoria */ } };
const P = () => S.profiles.find(p => p.id === S.active) || null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };

function newProfile(name, birth, adj, avatar) {
  const p = fixProfile({ id: 'p' + Math.random().toString(36).slice(2, 9), name, birth, adj, avatar, notes: 15 });
  syncGrade(p); p.lastCourse = p.course; p.bdayYear = isBirthday(p) ? new Date().getFullYear() : null; p.rankSeen = 0;
  return p;
}

/* ---------- Curso según la fecha de nacimiento y el país ----------
   Cada país empieza el curso en un mes distinto y tiene su fecha límite de edad para
   entrar a 1.º (ver COUNTRIES en content.js). «adj» guarda el ajuste manual
   (repetir, adelantar o una regla distinta en su región o colegio). */
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function courseFor(birth, cc) {
  const K = COUNTRIES[cc] || COUNTRIES.ES, now = new Date();
  const [by, bm, bd] = birth.split('-').map(Number);
  const sy = now >= new Date(now.getFullYear(), K.start, 1) ? now.getFullYear() : now.getFullYear() - 1; // año en que empezó el curso actual
  const cutoff = y => new Date(y - (K.prevYearCut ? 1 : 0), K.cut[0], K.cut[1]);
  let first = by + 6;                                     // año en que entra a 1.º: el primero en que ya tiene 6 años en la fecha límite
  while (first < by + 9 && new Date(by + 6, bm - 1, bd) > cutoff(first)) first++;
  return sy - first + 1;
}
const baseCourse = (birth, cc) => courseFor(birth, cc || 'ES');
const courseOf = p => (p.birth ? courseFor(p.birth, p.country || 'ES') + (p.adj || 0) : (p.grade || 3));
const ORD = n => `${n}.${n === 1 || n === 3 ? 'er' : 'º'}`;
function courseName(c, cc) {
  const st = (COUNTRIES[cc || CC] || COUNTRIES.ES).style;
  if (c <= 0) return 'Educación Infantil';
  if (st === 'es') return c <= 6 ? `${c}.º de Primaria` : c <= 10 ? `${c - 6}.º de la ESO` : 'Bachillerato';
  if (st === 'mx') return c <= 6 ? `${c}.º de primaria` : c <= 9 ? `${c - 6}.º de secundaria` : 'Preparatoria';
  if (st === 'cl') return c <= 8 ? `${c}.° básico` : c <= 12 ? `${c - 8}.° medio` : 'Educación superior';
  if (st === 'co') return c <= 11 ? `grado ${c}.°` : 'Educación superior';
  if (st === 'egb') return c <= 10 ? `${c + 1}.º de EGB` : `${c - 10}.º de bachillerato`;
  return c <= 6 ? `${ORD(c)} grado` : c <= 11 ? `${ORD(c - 6)} año de secundaria` : 'Educación superior';
}
/* País por defecto: idioma del móvil y, si no, su zona horaria */
function guessCountry() {
  try {
    for (const l of navigator.languages || [navigator.language]) { const m = /^es-([A-Z]{2})/i.exec(l || ''); if (m && COUNTRIES[m[1].toUpperCase()]) return m[1].toUpperCase(); }
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const TZ = { Madrid: 'ES', Canary: 'ES', Ceuta: 'ES', Mexico: 'MX', Monterrey: 'MX', Cancun: 'MX', Tijuana: 'MX', Bogota: 'CO', Caracas: 'VE', Lima: 'PE', Santiago: 'CL', Buenos_Aires: 'AR', Cordoba: 'AR', Montevideo: 'UY', Asuncion: 'PY', La_Paz: 'BO', Guayaquil: 'EC', Guatemala: 'GT', El_Salvador: 'SV', Tegucigalpa: 'HN', Managua: 'NI', Costa_Rica: 'CR', Panama: 'PA', Havana: 'CU', Santo_Domingo: 'DO', Puerto_Rico: 'PR', Malabo: 'GQ' };
    for (const k in TZ) if (tz.includes(k)) return TZ[k];
  } catch (e) { /* nada */ }
  return 'XX';
}
/* Aplica el país y la lengua de Ciencias del perfil activo */
function applyLocale(p) {
  setCountry(p ? p.country : 'ES');
  const en = !p || p.sciEn;
  Object.assign(SUBJECTS.science, en ? { name: 'Science', zone: 'Selva Science', lang: 'en' } : { name: 'Ciencias', zone: 'Selva de las Ciencias', lang: 'es' });
  CASES.science = en ? CASES.science_en : CASES.science_es;
}
function syncGrade(p) { const c = courseOf(p); p.course = c; p.grade = Math.max(3, Math.min(6, c)); return c; }
function ageOf(p) {
  if (!p.birth) return null;
  const [y, m, d] = p.birth.split('-').map(Number), now = new Date();
  return now.getFullYear() - y - ((now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) ? 1 : 0);
}
function isBirthday(p) {
  if (!p.birth) return false;
  const [, m, d] = p.birth.split('-').map(Number), now = new Date();
  return now.getMonth() + 1 === m && now.getDate() === d;
}
/* Lo que hay que celebrar al entrar: cumpleaños y paso de curso en septiembre */
function celebrationFor(p) {
  syncGrade(p);
  if (isBirthday(p) && p.bdayYear !== new Date().getFullYear()) return 'bday';
  if (p.lastCourse != null && p.course > p.lastCourse) return 'course';
  if (p.lastCourse == null || p.course < p.lastCourse) { p.lastCourse = p.course; save(); }
  return null;
}
function fixProfile(p) {
  p.cases ||= {}; p.inv ||= {}; p.stats ||= {}; p.review ||= []; p.seen ||= {};
  if (!Array.isArray(p.grid) || p.grid.length !== 30) p.grid = Array(30).fill(null);
  p.streak ||= { last: null, n: 0 }; p.time ||= { day: null, ms: 0 }; p.bonus ||= { day: null, n: 0 };
  p.best ||= 0; p.notes ??= 15;
  p.ward ||= { lupa: true };
  p.look ||= { head: null, face: null, hand: 'lupa', aura: null, move: 'balanceo' };
  p.avatar ||= '🐱';
  p.rankSeen ??= null;
  if (!p.country) { p.country = 'ES'; p.sciEn ??= true; }  // perfiles de versiones anteriores (España, colegio bilingüe)
  p.sciEn ??= false;
  return p;
}

let V = { name: 'setup' };
let C = null; // partida (caso) en curso
let SETUP = blankSetup();
function blankSetup(pid) {
  const p = pid && S.profiles.find(x => x.id === pid);
  const [y, m, d] = p && p.birth ? p.birth.split('-') : ['', '', ''];
  return { pid: pid || null, name: p ? p.name : '', y, m: m ? String(+m) : '', d: d ? String(+d) : '', adj: p ? (p.adj || 0) : 0, adjOpen: !!(p && p.adj), avatar: p && AVATARS.includes(p.avatar) ? p.avatar : pick(AVATARS),
    country: p && p.country ? p.country : guessCountry(), sciEn: p ? !!p.sciEn : false };
}
const setupBirth = () => (SETUP.y && SETUP.m && SETUP.d ? `${SETUP.y}-${String(SETUP.m).padStart(2, '0')}-${String(SETUP.d).padStart(2, '0')}` : null);

/* ============================================================
   Ilustraciones 3D (Fluent Emoji de Microsoft, licencia MIT)
   Cambia cada emoji de la pantalla por su ilustración. Si una imagen
   no carga, vuelve a mostrarse el emoji normal.
   ============================================================ */
const FE_SKIP = new Set(['◀', '▶', '⏸', '⏹', '↔', '▲', '▼', '⤒', '©', '®', '™', '↩']);
// Chrome anterior a la 75 no conoce \p{Extended_Pictographic}: en ese caso se usa un rango aproximado
const PIC = (() => { try { new RegExp('\\p{Extended_Pictographic}', 'u'); return '\\p{Extended_Pictographic}'; } catch (e) { return '[\\u203C-\\u3299\\u{1F000}-\\u{1FAFF}]'; } })();
const EMOJI_RE = new RegExp(`(?:${PIC}|[\\u{1F1E6}-\\u{1F1FF}])(?:\\uFE0F|\\u200D${PIC}\\uFE0F?|[\\u{1F3FB}-\\u{1F3FF}])*`, 'gu');
function feName(e) {
  if (typeof FE_FILES === 'undefined' || FE_SKIP.has(e.replace(/\uFE0F/g, ''))) return null;
  const cp = [...e].map(c => c.codePointAt(0).toString(16));
  const code = cp.join('-'), bare = cp.filter(c => c !== 'fe0f').join('-');
  return [code, bare, bare + '-fe0f'].find(c => FE_FILES.has(c)) || null;
}
const feSrc = e => { const n = feName(e); return n ? `fe/${n}.webp` : null; };
function fluentize(root) {
  if (!root || typeof FE_FILES === 'undefined') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (/^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT|INPUT)$/.test(n.parentNode.nodeName) || !/[\u2190-\u2BFF\uD83C-\uDBFF]/.test(n.nodeValue)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; let last = 0, frag = null;
    t.replace(EMOJI_RE, (m, off) => {
      const src = feSrc(m); if (!src) return m;
      frag ||= document.createDocumentFragment();
      if (off > last) frag.appendChild(document.createTextNode(t.slice(last, off)));
      const img = document.createElement('img');
      img.className = 'fe'; img.src = src; img.alt = m; img.draggable = false; img.decoding = 'async';
      frag.appendChild(img); last = off + m.length; return m;
    });
    if (frag) { if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(frag, n); }
  }
}
document.addEventListener('error', e => { const t = e.target; if (t && t.classList && t.classList.contains('fe')) t.replaceWith(document.createTextNode(t.alt)); }, true);

/* ============================================================
   Efectos: confeti y vibración
   ============================================================ */
let FX = null;
function burst(x, y, n = 50) {
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { /* nada */ }
  if (!FX) { const cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); FX = { cv, ctx: cv.getContext('2d'), ps: [], raf: 0 }; }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!FX.raf) { FX.cv.width = innerWidth * dpr; FX.cv.height = innerHeight * dpr; FX.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const cols = ['#FF6B57', '#FFC233', '#13A0AF', '#2E9E5E', '#E5508C', '#FFFFFF'];
  for (let i = 0; i < n; i++) FX.ps.push({ x, y, vx: (Math.random() - 0.5) * 640, vy: -220 - Math.random() * 520, life: 1.1 + Math.random() * 0.6, c: pick(cols), s: 6 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
  if (FX.raf) return;
  let last = performance.now();
  const step = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const c = FX.ctx; c.clearRect(0, 0, innerWidth, innerHeight);
    FX.ps = FX.ps.filter(q => (q.life -= dt) > 0);
    for (const q of FX.ps) {
      q.vy += 760 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
      c.save(); c.globalAlpha = Math.min(1, q.life * 2); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.c; c.fillRect(-q.s / 2, -q.s * 0.3, q.s, q.s * 0.6); c.restore();
    }
    FX.raf = FX.ps.length ? requestAnimationFrame(step) : 0;
  };
  FX.raf = requestAnimationFrame(step);
}
function buzz(pattern) { try { if (S.sound && navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* nada */ } }

/* ============================================================
   Personaje
   ============================================================ */
const solvedAll = p => ZONES.concat('stage').reduce((n, z) => n + CASES[z].reduce((k, _, i) => k + (p.cases[z + ':' + i] ? 1 : 0), 0), 0);
function rankOf(p) { const s = solvedAll(p); let r = 0; RANKS.forEach((x, i) => { if (s >= x.at) r = i; }); return r; }
function charHTML(p, size = 'm', opts = {}) {
  const L = p.look || {}, w = id => (id && WEAR[id] ? WEAR[id].e : '');
  const aura = L.aura && WEAR[L.aura] ? 'aura-' + WEAR[L.aura].e : '';
  const move = opts.dance ? 'dance-' + (L.move || 'balanceo') : '';
  return `<span class="char ch-${size} ${aura} ${move}" role="img" aria-label="${esc(p.name)}: ${esc((BASES.find(b => b[0] === p.avatar) || [, 'personaje'])[1])}">
    <span class="ch-base">${p.avatar}</span>
    ${L.head ? `<span class="ch-head">${w(L.head)}</span>` : ''}
    ${L.face ? `<span class="ch-face">${w(L.face)}</span>` : ''}
    ${L.hand ? `<span class="ch-hand">${w(L.hand)}</span>` : ''}
  </span>`;
}
/* Premios al subir de rango: se entregan una sola vez */
function checkRank(p) {
  const r = rankOf(p);
  if (p.rankSeen == null) p.rankSeen = 0;
  if (r <= p.rankSeen) return null;
  WARDROBE.filter(x => x.p === 0 && x.r > p.rankSeen && x.r <= r).forEach(x => { p.ward[x.id] = true; });
  p.rankSeen = r; save();
  return r;
}

/* ============================================================
   Sonido: efectos, voz y la música de la fiesta
   ============================================================ */
let AC = null, NOISE = null;
function ac() {
  try {
    if (!AC) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return null; AC = new K(); }
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { return null; }
  return AC;
}
const mtof = m => 440 * 2 ** ((m - 69) / 12);
function tone(f, t0, dur, type = 'sine', vol = 0.15, dest, lp) {
  const a = AC; if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let node = o;
  if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
  node.connect(g).connect(dest || a.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, vol, hp, dest) {
  const a = AC; if (!a) return;
  if (!NOISE) { NOISE = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = NOISE; f.type = 'highpass'; f.frequency.value = hp;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(dest || a.destination); s.start(t0); s.stop(t0 + dur + 0.02);
}
function kick(t, dest) {
  const a = AC, o = a.createOscillator(), g = a.createGain();
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g).connect(dest); o.start(t); o.stop(t + 0.25);
}
function voice(f, t, dur, dest) {
  const a = AC, o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), g = a.createGain();
  o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = 5.5; lg.gain.value = 5;
  lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
const sfx = {
  play(fn) { if (!S.sound) return; const a = ac(); if (a) fn(a.currentTime); },
  ok() { this.play(t => [72, 76, 79].forEach((n, i) => tone(mtof(n), t + i * 0.07, 0.28, 'triangle', 0.13))); },
  ko() { this.play(t => { tone(mtof(57), t, 0.2, 'sine', 0.12); tone(mtof(53), t + 0.16, 0.32, 'sine', 0.1); }); },
  tap() { this.play(t => tone(mtof(84), t, 0.06, 'sine', 0.05)); },
  coin() { this.play(t => { tone(mtof(88), t, 0.08, 'square', 0.04); tone(mtof(93), t + 0.07, 0.18, 'square', 0.04); }); },
  fanfare() { this.play(t => [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tone(mtof(n), t + i * 0.08, 0.45, 'triangle', 0.1))); },
  pad(n) { this.play(t => tone(mtof(n), t, 0.4, 'triangle', 0.2)); },
};

function speak(text, lang) {
  try {
    if (!('speechSynthesis' in window) || !text) return;
    speechSynthesis.cancel();
    const clean = String(text).replace(/___/g, ' … ').replace(new RegExp(`${PIC}|\\uFE0F|\\u200D`, 'gu'), ' ').replace(/[«»]/g, '');
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = lang === 'en' ? (CTRY().en === 'GB' ? 'en-GB' : 'en-US') : (CTRY().loc.length > 2 ? CTRY().loc : 'es-ES');
    u.rate = lang === 'en' ? 0.85 : 0.95;
    const vs = speechSynthesis.getVoices();
    const v = vs.find(v => v.lang.replace('_', '-') === u.lang) || (lang === 'es' && vs.find(v => /^es[-_](US|MX|419)/.test(v.lang) && CC !== 'ES')) || vs.find(v => v.lang.startsWith(lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) { /* sin voz disponible */ }
}

/* --- Fiesta: los instrumentos colocados en la isla suman capas a la canción --- */
const MUS = { on: false, timer: null, step: 0, next: 0, master: null, inst: new Set() };
const CHORDS = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; // Do · Sol · Lam · Fa
const BASSN = [36, 43, 45, 41];
const MELO = [[0, null, 1, null, 2, null, 1, null, 2, null, 1, 0, null, 1, null, null], [2, null, null, 1, null, 2, null, 0, 1, null, 0, null, 1, 2, null, null]];
function startFiesta() {
  const a = ac(); if (!a) { toast('Este móvil no puede reproducir música.'); return; }
  const p = P(); MUS.inst = new Set(p.grid.filter(Boolean)); MUS.bpm = 112;
  MUS.master = a.createGain(); MUS.master.gain.value = MUS.inst.has('🔊') ? 0.95 : 0.6; MUS.master.connect(a.destination);
  MUS.on = true; MUS.step = 0; MUS.next = a.currentTime + 0.08;
  MUS.timer = setInterval(scheduleMusic, 25);
}
function stopFiesta() {
  if (!MUS.on) return;
  clearInterval(MUS.timer); MUS.on = false;
  try { const m = MUS.master; m.gain.setTargetAtTime(0.0001, AC.currentTime, 0.08); setTimeout(() => m.disconnect(), 600); } catch (e) { /* nada */ }
}
function scheduleMusic() {
  const spb = 60 / (MUS.bpm || 112) / 4;
  while (MUS.next < AC.currentTime + 0.12) { playStep(MUS.step, MUS.next, spb); MUS.next += spb; MUS.step = (MUS.step + 1) % 64; }
}
function playStep(st, t, spb) {
  const bar = Math.floor(st / 16), s = st % 16, ch = CHORDS[bar], I = MUS.inst, out = MUS.master;
  const m = MELO[bar % 2][s];
  if (m !== null) {
    tone(mtof(ch[m] + 12), t, spb * 1.8, 'sine', 0.11, out);
    if (I.has('🎺')) tone(mtof(ch[m] + 12), t, spb * 1.6, 'square', 0.03, out, 2600);
    if (I.has('🎷')) tone(mtof(ch[m]), t, spb * 1.9, 'sawtooth', 0.035, out, 1600);
  }
  if (I.has('🎹') && (s === 0 || s === 8 || s === 11)) ch.forEach(n => tone(mtof(n), t, spb * 3, 'triangle', 0.045, out));
  if (I.has('🎸') && [0, 3, 6, 8, 11, 14].includes(s)) tone(mtof(BASSN[bar] + (s === 6 || s === 14 ? 12 : 0)), t, spb * 2, 'triangle', 0.17, out);
  if (I.has('🥁')) { if (s === 0 || s === 8 || s === 10) kick(t, out); if (s === 4 || s === 12) noise(t, 0.14, 0.22, 1200, out); }
  if (I.size >= 3 && s % 2 === 0) noise(t, 0.04, 0.05, 7000, out);
  if (I.has('🎻') && s === 0) tone(mtof(ch[2] + 12), t, spb * 15, 'sawtooth', 0.03, out, 1400);
  if (I.has('🎤') && (s === 0 || s === 8)) voice(mtof(ch[1] + 12), t, spb * 7, out);
}

/* ============================================================
   Preguntas: selección adaptativa y repaso espaciado
   ============================================================ */
const nOpts = p => (p.grade >= 5 ? 4 : 3);
function levelsFor(p, idx) {
  const g = p.grade, late = idx >= 5;
  if (g <= 3) return late ? [1, 2] : [1];
  if (g === 4) return late ? [2, 1, 3] : [1, 2];
  return late ? [3, 2] : [2, 3];
}
function bankPick(s, p, lv, excl) {
  let pool = BANK[s].filter(q => lv.includes(q.l) && !excl.has(q.id));
  if (Math.random() < 0.6) { const f = pool.filter(q => q.l === lv[0]); if (f.length) pool = f; }
  if (!pool.length) pool = BANK[s].filter(q => !excl.has(q.id));
  const min = Math.min(...pool.map(q => p.seen[q.id] || 0));
  return { ...pick(pool.filter(q => (p.seen[q.id] || 0) === min)) };
}
function makeQ(zone, p, idx, excl) {
  const s = zone === 'stage' || zone === 'season' ? pick(ZONES) : zone;
  const lv = levelsFor(p, idx), hard = idx >= 5;
  let q;
  for (let tries = 0; tries < 8; tries++) {
    if (s === 'math') q = genMath(p.grade, hard);
    else if (s === 'english') { const r = Math.random(); q = r < 0.45 ? genVocab(lv, nOpts(p)) : r < 0.57 ? genNumber(lv) : bankPick('english', p, lv, excl); }
    else q = bankPick(s === 'science' && !p.sciEn ? 'science_es' : s, p, lv, excl);
    if (!excl.has(q.id)) break;
  }
  q.s = s; q.lang = q.lang || SUBJECTS[s].lang;
  localizeQ(q);
  excl.add(q.id);
  return q;
}
function prepQ(q, p) {
  if (q.type === 'choice') q.opts = shuffle([q.correct, ...shuffle(q.wrongs).slice(0, nOpts(p) - 1)]);
  if (q.type === 'order') {
    const w = q.correct.split(' '); let sh, g = 0;
    do { sh = shuffle(w.map((t, i) => ({ t, i }))); } while (g++ < 12 && sh.every((x, i) => x.t === w[i]));
    q.tokens = sh.map(x => x.t);
  }
  delete q.spoken;
}
const dueReviews = p => p.review.filter(r => r.due <= Date.now());
function reviewAdd(p, q) {
  p.review = p.review.filter(r => r.k !== q.id);
  const { opts, tokens, review, retry, spoken, ...clean } = q;
  p.review.push({ k: q.id, q: clean, due: Date.now() + DAY * 0.5, box: 0 });
  if (p.review.length > 60) p.review.shift();
}
function reviewOk(p, q) {
  const r = p.review.find(x => x.k === q.id); if (!r) return;
  r.box++;
  if (r.box >= 3) p.review = p.review.filter(x => x !== r);
  else r.due = Date.now() + DAY * [1, 3, 7][r.box];
}

/* ============================================================
   Casos (misterios)
   ============================================================ */
/* ---------- Temporada del mes ---------- */
const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const seasonIdx = () => (CTRY().south ? SOUTH_SEASONS[new Date().getMonth()] : new Date().getMonth());
function seasonNow() {
  const se = SEASONS[seasonIdx()];
  return CTRY().south && se.fx === 'snow' && seasonIdx() === 11 ? { ...se, fx: 'confetti', deco: ['🎄', '🎁', '🏖️'] } : se;
}
function seasonDaysLeft() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; }
function syncSeason() {
  const se = seasonNow();
  SUBJECTS.season = { name: 'Evento del mes', zone: se.n, icon: se.e, lang: 'es', color: se.color };
  CASES.season = se.cases.map(t => [t, se.who]);
  GIFTS.season = {};
}
const caseKey = (z, i) => (z === 'season' ? `season:${monthKey()}:${i}` : z + ':' + i);
syncSeason();
const solvedIn = (p, z) => CASES[z].reduce((n, _, i) => n + (p.cases[caseKey(z, i)] ? 1 : 0), 0);
const totalSolved = p => ZONES.reduce((n, z) => n + solvedIn(p, z), 0);
const starsIn = (p, z) => CASES[z].reduce((n, _, i) => n + (p.cases[caseKey(z, i)] || 0), 0);
function unlocked(p, z, i) {
  if (i > 0 && !p.cases[caseKey(z, i - 1)]) return false;
  if (z === 'stage') return totalSolved(p) >= (i + 1) * 3;
  return true;
}
function startCase(zone, idx) {
  const p = P(), excl = new Set(), queue = [];
  let need = zone === 'stage' ? 6 : zone === 'season' ? 5 : 4;
  if (zone === 'review') {
    const due = dueReviews(p).slice(0, 5);
    due.forEach(r => queue.push({ ...r.q, review: true }));
    need = queue.length;
  } else {
    dueReviews(p).filter(r => zone === 'stage' || zone === 'season' || r.q.s === zone).slice(0, zone === 'stage' ? 2 : 1)
      .forEach(r => { queue.push({ ...r.q, review: true }); excl.add(r.q.id); });
    while (queue.length < need) queue.push(makeQ(zone, p, idx, excl));
  }
  C = { zone, idx, need, opened: 0, mistakes: 0, queue: zone === 'review' ? queue : shuffle(queue), excl, cur: null, phase: 'intro' };
  go('case');
}
function nextQ() {
  const p = P();
  let q = C.queue.shift();
  if (!q && C.zone !== 'review') q = makeQ(C.zone, p, C.idx, C.excl);
  if (!q) { finishCase(); return; }
  prepQ(q, p);
  C.cur = q; C.phase = 'q'; C.hidden = []; C.input = ''; C.sel = []; C.hint = false; C.given = null;
}
function answer(given) {
  if (!C || C.phase !== 'q') return;
  const q = C.cur, p = P();
  const ok = q.type === 'num' ? (given !== '' && Number(given) === Number(q.correct)) : given === q.correct;
  const st = p.stats[q.s] || (p.stats[q.s] = { ok: 0, ko: 0, t: {} });
  const tt = st.t[q.t] || (st.t[q.t] = [0, 0]);
  if (ok) { st.ok++; tt[0]++; } else { st.ko++; tt[1]++; }
  if (q.id && !/^(m|n\d):/.test(q.id)) p.seen[q.id] = (p.seen[q.id] || 0) + 1;
  C.given = given; C.ok = ok; C.phase = 'fb';
  C.praise = pick(['¡Muy bien!', '¡Genial!', '¡Eso es!', '¡Bravo!', '¡Perfecto!', '¡Lo has clavado!']);
  if (ok) {
    C.opened++; sfx.ok(); buzz(20);
    C.combo = (C.combo || 0) + 1;
    if (C.combo >= 3) p.notes += 1;
    if (q.review) reviewOk(p, q);
    if (q.sayAfter && q.lang === 'en') setTimeout(() => speak(q.sayAfter, 'en'), 350);
  } else {
    C.mistakes++; sfx.ko(); reviewAdd(p, q); buzz([40, 30, 40]); C.combo = 0;
    if (!q.retry) { const copy = { ...q, retry: true }; C.queue.splice(Math.min(2, C.queue.length), 0, copy); }
  }
  save(); render();
  if (ok) { const el = document.querySelector('.fb'); const rc = el && el.getBoundingClientRect(); burst(innerWidth / 2, rc ? rc.top + 20 : innerHeight / 2, C.combo >= 3 ? 70 : 40); }
}
function finishCase() {
  const p = P(), z = C.zone, i = C.idx;
  const stars = C.mistakes === 0 ? 3 : C.mistakes <= 2 ? 2 : 1;
  let gain, gift = null, first = false;
  if (z === 'review') gain = 3 + C.opened;
  else {
    const key = caseKey(z, i), prev = p.cases[key] || 0;
    first = !prev; p.cases[key] = Math.max(prev, stars);
    gain = first ? 6 + stars * 2 : 2 + stars;
    if (z === 'stage') gain = Math.round(gain * 1.5);
    if (first && GIFTS[z][i]) { gift = GIFTS[z][i]; p.inv[gift] = (p.inv[gift] || 0) + 1; }
    if (z === 'season' && i === 4 && !p.ward[seasonNow().gift[0]]) { const gid = seasonNow().gift[0]; p.ward[gid] = true; C.wearGift = gid; }
  }
  p.notes += gain;
  const d = dayStr();
  if (p.streak.last !== d) { p.streak.n = p.streak.last === yesterday() ? p.streak.n + 1 : 1; p.streak.last = d; }
  C.result = { stars, gain, gift, first, wearGift: C.wearGift || null };
  C.rankUp = checkRank(p);
  C.phase = 'done';
  save(); sfx.fanfare();
}

/* ============================================================
   Pantallas
   ============================================================ */
function go(name, extra) {
  if (name !== 'island') stopFiesta();
  V = { name, ...(extra || {}) };
  if (PLAY_VIEWS.includes(name) && overLimit()) V = { name: 'rest' };
  V.fresh = true;
  render(); window.scrollTo(0, 0);
}
function overLimit() {
  const p = P(); if (!p || !S.limit) return false;
  return p.time.day === dayStr() && p.time.ms >= S.limit * 60000;
}

function topbar(p) {
  return `<header class="top">
    <button class="who" data-a="go" data-v="me" aria-label="Mi personaje">${charHTML(p, 's')}<span class="nm">${esc(p.name)}</span></button>
    <div class="pills">${p.streak.n > 1 && p.streak.last === dayStr() ? `<span class="pill" title="Días seguidos jugando">☀️ ${p.streak.n} días</span>` : ''}
    <span class="pill notes" title="Notas musicales para gastar en tu isla">♪ <b>${p.notes}</b></span></div>
  </header>`;
}
function nav(cur) {
  const it = [['map', '🗺️', 'Misterios'], ['run', '🏃', 'Carrera'], ['island', '🏝️', 'Isla'], ['dance', '💃', 'Baile'], ['me', '⭐', 'Yo']];
  return `<nav class="nav" aria-label="Secciones">${it.map(([v, i, l]) => `<button data-a="go" data-v="${v}" class="${cur === v ? 'on' : ''}" ${cur === v ? 'aria-current="page"' : ''}><span class="ni">${i}</span>${l}</button>`).join('')}</nav>`;
}

function vSetup() {
  const st = SETUP, birth = setupBirth(), editing = !!st.pid, others = S.profiles.length > (editing ? 1 : 0);
  const years = []; for (let y = new Date().getFullYear() - 4; y >= new Date().getFullYear() - 14; y--) years.push(y);
  const dim = st.y && st.m ? new Date(+st.y, +st.m, 0).getDate() : 31;
  const course = birth ? courseFor(birth, st.country) + st.adj : null;
  return `<main class="screen setup">
    ${editing ? `<button class="back abs" data-a="go" data-v="me" aria-label="Volver">‹</button>` : ''}
    <div class="logo"><div class="isle-mark" aria-hidden="true">🏝️</div><h1>Isla Melodía</h1>
    <p class="sub">${editing ? 'Completa tus datos para que el juego sepa tu curso.' : 'El Gato Silencio se ha llevado la música de la isla. ¿Nos ayudas a recuperarla?'}</p></div>
    <section class="card setup-card">
      <label for="setup-name">¿Cómo te llamas?</label>
      <input id="setup-name" data-setup="name" value="${esc(st.name)}" placeholder="Escribe tu nombre" maxlength="14" autocomplete="off">
      <label for="setup-country">¿En qué país estudias?</label>
      <select id="setup-country" data-setup="country">${Object.entries(COUNTRIES).map(([k, v]) => `<option value="${k}" ${st.country === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
      <label class="check"><input type="checkbox" id="setup-sci" data-setup="sciEn" ${st.sciEn ? 'checked' : ''}> En mi colegio, Ciencias (Science) se da en inglés</label>
      <span class="lbl" id="birth-lbl">¿Cuándo naciste?</span>
      <div class="dob" role="group" aria-labelledby="birth-lbl">
        <select id="setup-d" data-setup="d" aria-label="Día"><option value="">Día</option>${Array.from({ length: dim }, (_, k) => k + 1).map(d => `<option value="${d}" ${+st.d === d ? 'selected' : ''}>${d}</option>`).join('')}</select>
        <select id="setup-m" data-setup="m" aria-label="Mes"><option value="">Mes</option>${MONTHS.map((m, k) => `<option value="${k + 1}" ${+st.m === k + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select>
        <select id="setup-y" data-setup="y" aria-label="Año"><option value="">Año</option>${years.map(y => `<option value="${y}" ${+st.y === y ? 'selected' : ''}>${y}</option>`).join('')}</select>
      </div>
      ${course != null ? `<div class="course-box">
        <p>Este curso estás en <b>${courseName(course, st.country)}</b>${st.adj ? '' : ' (según tu fecha de nacimiento)'}.</p>
        ${st.adjOpen ? `<div class="adj"><button class="btn small" data-a="setupAdj" data-v="-1" aria-label="Un curso menos">−</button><b>${courseName(course, st.country)}</b><button class="btn small" data-a="setupAdj" data-v="1" aria-label="Un curso más">+</button></div>
          <p class="fine">Cada año, cuando empiece el curso en ${esc(COUNTRIES[st.country].n)}, el juego te subirá de curso automáticamente.</p>`
        : `<button class="link" data-a="setupAdjOpen">¿No es tu curso? Cámbialo aquí</button>`}
      </div>` : ''}
      <span class="lbl">Elige tu personaje</span>
      <div class="setup-char">${charHTML({ name: st.name || 'Tu personaje', avatar: st.avatar, look: { hand: 'lupa' } }, 'l', { dance: true })}<p class="fine">Luego podrás vestirlo y enseñarle bailes nuevos.</p></div>
      <div class="avs">${BASES.map(([a, n]) => `<button class="avb ${st.avatar === a ? 'on' : ''}" data-a="setupAv" data-v="${a}" aria-label="${n}">${a}</button>`).join('')}</div>
    </section>
    <button class="btn big primary" data-a="setupDone">${editing ? 'Guardar' : '¡A la isla! 🏝️'}</button>
    <p class="fine center">Todo se guarda solo en este móvil. No hace falta crear cuentas ni dar correos.</p>
    ${S.pin ? '' : '<button class="link center" data-a="go" data-v="parent">👪 ¿Eres madre, padre o tutor? Crea primero el PIN de control parental</button>'}
  </main>`;
}

function vCelebrate(p) {
  if (V.kind === 'bday') return `<main class="screen center celebrate">
    <div class="cake" aria-hidden="true">🎂</div>
    <h2>¡Feliz cumpleaños, ${esc(p.name)}!</h2>
    <p class="sub">Hoy cumples ${ageOf(p)} años. Todos los animales de la isla te han preparado una fiesta.</p>
    <div class="gift"><span aria-hidden="true">🎂</span><div><b>Regalo: una tarta para tu isla y 20 notas ♪</b><br>Ya están en tu mochila.</div></div>
    <button class="btn big" data-a="bdaySong">🎵 Tocar «Cumpleaños feliz»</button>
    <button class="btn big primary" data-a="celebrateDone">¡Gracias!</button>
  </main>`;
  return `<main class="screen center celebrate">
    <div class="cake" aria-hidden="true">🎒</div>
    <h2>¡Nuevo curso, ${esc(p.name)}!</h2>
    <p class="sub">Ahora estás en <b>${courseName(p.course)}</b>. Los misterios tendrán preguntas un poco más difíciles. ¡Tú puedes!</p>
    <div class="gift"><span aria-hidden="true">✨</span><div><b>Regalo de vuelta al cole: 15 notas ♪</b></div></div>
    <button class="btn big primary" data-a="celebrateDone">¡Vamos!</button>
  </main>`;
}

function vProfiles() {
  return `<main class="screen">
    <div class="logo"><div class="isle-mark" aria-hidden="true">🏝️</div><h1>Isla Melodía</h1><p class="sub">¿Quién juega hoy?</p></div>
    <div class="plist">${S.profiles.map(p => `<button class="pcard" data-a="choose" data-v="${p.id}">
      <span class="pav">${p.avatar}</span><span class="pinfo"><span class="pname">${esc(p.name)}</span>
      <span class="pmeta">${courseName(courseOf(p), p.country)} · ♪ ${p.notes} · ${totalSolved(p) + solvedIn(p, 'stage')} casos</span></span><span class="go-arrow" aria-hidden="true">›</span></button>`).join('')}</div>
    <button class="btn ghost" data-a="go" data-v="parent">🔒 Zona de padres</button>
  </main>`;
}

function vMap(p) {
  const due = dueReviews(p).length, solved = totalSolved(p) + solvedIn(p, 'stage');
  const story = solved === 0
    ? `<div class="story card"><span class="story-cat" aria-hidden="true">🐈‍⬛</span><div><b>¡Alerta en la isla!</b> El Gato Silencio se ha llevado todas las canciones y los animales ya no pueden bailar. Resuelve los misterios, abre los cofres y gana notas ♪ para reconstruir tu isla.</div></div>`
    : `<div class="progress-line"><span>Canciones recuperadas</span><b>${solved} / 50</b></div><div class="bar"><i style="width:${solved * 2}%"></i></div>`;
  const zoneCard = z => {
    const n = solvedIn(p, z), stars = starsIn(p, z);
    return `<button class="zone" data-a="zone" data-v="${z}" style="--zc:${SUBJECTS[z].color}">
      <span class="zi" aria-hidden="true">${SUBJECTS[z].icon}</span>
      <span class="zt"><b>${SUBJECTS[z].zone}</b><span>${SUBJECTS[z].name}</span><span>${n}/10 casos · ★ ${stars}</span></span>
      <span class="zbar" aria-hidden="true"><i style="width:${n * 10}%"></i></span></button>`;
  };
  const stageOpen = unlocked(p, 'stage', 0);
  return `<main class="screen">
    <div class="hello-row">${charHTML(p, 'm', { dance: true })}<div><h2 class="hello">¡Hola, ${esc(p.name)}!</h2><span class="rank-chip">${RANKS[rankOf(p)].n}</span></div></div>
    <button class="run-hero" data-a="go" data-v="run"><span class="rh-emoji" aria-hidden="true">🏃</span><span class="zt"><b>Carrera de las Respuestas</b><span>Corre, esquiva y cruza la puerta correcta${p.runBest ? ` · récord ${p.runBest}` : ''}</span></span><span class="go-arrow" aria-hidden="true">›</span></button>
    ${(() => { const se = seasonNow(), n = solvedIn(p, 'season'); return `<button class="season-card" data-a="zone" data-v="season" style="--zc:${se.color}">
      <span class="se-emoji" aria-hidden="true">${se.e}</span><span class="zt"><b>Evento: ${esc(se.n)}</b><span>${n}/5 misterios · ${seasonDaysLeft() === 1 ? 'último día' : `quedan ${seasonDaysLeft()} días`}${n >= 5 ? ' · ¡completado!' : ''}</span></span><span class="go-arrow" aria-hidden="true">›</span></button>`; })()}
    ${story}
    ${due ? `<button class="review card" data-a="review"><span class="zi" aria-hidden="true">🦉</span><span class="zt"><b>Repaso del búho</b><span>${due} ${due === 1 ? 'pregunta te espera' : 'preguntas te esperan'} para que no se te olviden · ♪ extra</span></span><span class="go-arrow" aria-hidden="true">›</span></button>` : ''}
    <div class="zones">${ZONES.map(zoneCard).join('')}</div>
    <button class="zone stage ${stageOpen ? '' : 'locked'}" data-a="${stageOpen ? 'zone' : 'lockedStage'}" data-v="stage" style="--zc:var(--c-stage)">
      <span class="zi" aria-hidden="true">${stageOpen ? '🎤' : '🔒'}</span>
      <span class="zt"><b>Gran Escenario</b><span>${stageOpen ? `Misterios de todas las materias · ${solvedIn(p, 'stage')}/10` : 'Resuelve 3 casos en las otras zonas para abrirlo'}</span></span>
      <span class="zbar" aria-hidden="true"><i style="width:${solvedIn(p, 'stage') * 10}%"></i></span></button>
  </main>`;
}

function vZone(p) {
  const z = V.zone;
  return `<main class="screen">
    <div class="zhead" style="--zc:${SUBJECTS[z].color}"><button class="back" data-a="go" data-v="map" aria-label="Volver al mapa">‹</button>
    <span class="zi" aria-hidden="true">${SUBJECTS[z].icon}</span><div><h2>${SUBJECTS[z].zone}</h2><p>${SUBJECTS[z].name}${z === 'english' || (z === 'science' && p.sciEn) ? ' · in English' : ''}${z === 'season' ? ` · ${seasonDaysLeft() === 1 ? 'último día' : `quedan ${seasonDaysLeft()} días`} · vuelve cada año` : ''}</p></div></div>
    ${z === 'season' ? `<p class="season-story card" style="--zc:${SUBJECTS.season.color}">${esc(seasonNow().story)} Resuelve los 5 misterios para ganar <b>${esc(seasonNow().gift[3])}</b>, un regalo exclusivo de este evento.</p>` : ''}
    <ol class="cases">${CASES[z].map(([title, who], i) => {
      const st = p.cases[caseKey(z, i)] || 0, open = unlocked(p, z, i), gift = GIFTS[z][i] || (z === 'season' && i === 4 ? (WEAR[seasonNow().gift[0]].slot === 'aura' ? '✨' : WEAR[seasonNow().gift[0]].e) : null);
      return `<li><button class="case ${open ? '' : 'locked'} ${st ? 'done' : ''}" data-a="${open ? 'case' : 'lockedCase'}" data-v="${i}" style="--zc:${SUBJECTS[z].color}">
        <span class="cn">Caso ${i + 1}</span><span class="cw" aria-hidden="true">${open ? who : '🔒'}</span>
        <span class="ct">${esc(title)}</span>
        <span class="cs" aria-label="${st} estrellas">${st ? '★'.repeat(st) + '☆'.repeat(3 - st) : gift ? `<span class="giftchip">🎁 ${gift}</span>` : '☆☆☆'}</span></button></li>`;
    }).join('')}</ol>
  </main>`;
}

function locksHTML() {
  let h = '';
  for (let i = 0; i < C.need; i++) h += `<span class="lock ${i < C.opened ? 'open' : ''}" aria-hidden="true">${i < C.opened ? '🔓' : '🔒'}</span>`;
  return `<div class="chest" role="img" aria-label="${C.opened} de ${C.need} candados abiertos"><span class="chest-box" aria-hidden="true">🧰</span><div class="locks">${h}</div></div>`;
}
function caseTitle() {
  if (C.zone === 'review') return ['Repaso del búho', '🦉'];
  return CASES[C.zone][C.idx];
}
function storyText() {
  const z = C.zone, i = C.idx;
  if (z === 'review') return 'El búho guarda las preguntas que se te resistieron. ¡Demuéstrale que ya las dominas!';
  if (z === 'stage' && i === 8) return '¡Las huellas llevan al camerino! Alguien con bigotes y cola negra se esconde detrás del telón… Abre el cofre para descubrir quién es el Gato Silencio.';
  if (z === 'stage' && i === 9) return 'El Gato Silencio lo ha confesado: se llevó la música porque nadie le había enseñado a bailar. ¡Abre el último cofre y enséñale en el Gran Baile!';
  const lines = {
    math: 'En la Cueva de los Números, los candados solo se abren con cuentas bien hechas.',
    lengua: 'En el Faro de las Palabras, cada candado guarda un secreto de nuestro idioma.',
    english: 'En Puerto English los candados solo entienden inglés. Good luck!',
    science: P() && P().sciEn ? 'En Selva Science los candados se abren con el poder de la ciencia (¡en inglés!).' : 'En la Selva de las Ciencias los candados se abren con el poder de la ciencia.',
    stage: 'En el Gran Escenario hay candados de todas las materias.',
  };
  if (z === 'season') return `${seasonNow().story} Abre los ${C.need} candados para ayudar.`;
  return `¡Necesito tu ayuda! Junto al cofre hay huellas de gato 🐾. ${lines[z]} Abre los ${C.need} candados para recuperar la canción.`;
}

function vCase(p) {
  const [title, who] = caseTitle();
  const color = C.zone === 'review' ? 'var(--sea-deep)' : SUBJECTS[C.zone].color;
  const head = `<div class="chead" style="--zc:${color}"><button class="back" data-a="exitCase" aria-label="Salir del caso">‹</button><div><span class="cn">${C.zone === 'review' ? 'Repaso' : 'Caso ' + (C.idx + 1)}</span><h2>${esc(title)}</h2></div></div>`;
  if (C.phase === 'intro') {
    return `<main class="screen case-screen" style="--zc:${color}">${head}
      <div class="intro card"><div class="duo"><div class="who-big" aria-hidden="true">${who}</div>${charHTML(p, 'l')}</div><p>${storyText()}</p>${locksHTML()}
      <button class="btn big primary" data-a="startQ">Abrir el cofre</button></div></main>`;
  }
  if (C.phase === 'done') {
    const r = C.result, last = C.zone === 'stage' && C.idx === 9;
    const nextOpen = C.zone !== 'review' && C.idx < 9 && unlocked(p, C.zone, C.idx + 1);
    return `<main class="screen case-screen" style="--zc:${color}">${head}
      <div class="done card"><div class="duo">${charHTML(p, 'l', { dance: true })}<div class="burst" aria-hidden="true">🎁</div></div>
      ${C.rankUp != null ? `<div class="gift rankup"><span aria-hidden="true">🏅</span><div><b>¡Nuevo rango: ${RANKS[C.rankUp].n}!</b><br>Has aprendido el paso «${RANKS[C.rankUp].mn}»${WARDROBE.some(x => x.p === 0 && x.r === C.rankUp) ? ` y ganas: ${WARDROBE.filter(x => x.p === 0 && x.r === C.rankUp).map(x => x.n).join(', ')}` : ''}. Pruébalo en «Yo».</div></div>` : ''}
      <h2>${last ? '¡La música ha vuelto a la isla!' : '¡Caso resuelto!'}</h2>
      ${last ? '<p>El Gato Silencio ya sabe bailar y ahora toca el tambor con todos. ¡Gracias por salvar Isla Melodía!</p>' : ''}
      <div class="stars" aria-label="${r.stars} estrellas">${'★'.repeat(r.stars)}<span>${'☆'.repeat(3 - r.stars)}</span></div>
      <p class="gain">+${r.gain} notas ♪</p>
      ${r.wearGift ? `<div class="gift"><span aria-hidden="true">${WEAR[r.wearGift].slot === 'aura' ? `<span class="aura-dot aura-${WEAR[r.wearGift].e}"></span>` : WEAR[r.wearGift].e}</span><div><b>¡Regalo del evento: ${esc(WEAR[r.wearGift].n)}!</b><br>Es tuyo para siempre. Póntelo en «Yo».</div></div>` : ''}
      ${r.gift ? `<div class="gift"><span aria-hidden="true">${r.gift}</span><div><b>¡Has rescatado a un nuevo amigo: ${ITEM[r.gift].n}!</b><br>Está en tu mochila. Colócalo en tu isla.</div></div>` : ''}
      ${C.mistakes ? `<p class="fine">Las preguntas que fallaste volverán en el Repaso del búho.</p>` : '<p class="fine">¡Sin ningún fallo! Detective de primera.</p>'}
      <div class="row">${nextOpen ? `<button class="btn big primary" data-a="case" data-v="${C.idx + 1}" data-z="${C.zone}">Siguiente caso</button>` : ''}
      <button class="btn big ${nextOpen ? '' : 'primary'}" data-a="go" data-v="island">Ir a mi isla 🏝️</button>
      <button class="btn ghost" data-a="go" data-v="${C.zone === 'review' ? 'map' : 'zone'}" ${C.zone !== 'review' ? `data-z="${C.zone}"` : ''}>Volver</button></div></div></main>`;
  }
  return `<main class="screen case-screen" style="--zc:${color}">${head}${locksHTML()}${qHTML(p)}</main>`;
}

function fmtQ(s) { return esc(s).replace(/___/g, '<span class="blank" aria-label="hueco"></span>'); }
function qHTML(p) {
  const q = C.cur, subj = SUBJECTS[q.s], fb = C.phase === 'fb';
  let h = `<section class="qcard card" style="--qc:${subj.color}" aria-live="polite">
    <div class="qhead"><span class="chip">${subj.icon} ${subj.name}${q.review ? ' · repaso' : ''}</span>
    <button class="icon-btn" data-a="speak" aria-label="Escuchar la pregunta">🔊</button></div>`;
  if (q.big) h += `<div class="big ${[...q.big].length > 4 ? 'wide' : ''}" aria-hidden="${/^\d+$/.test(q.big) ? 'false' : 'true'}">${esc(q.big)}</div>`;
  h += `<p class="qtext" lang="${q.lang}">${fmtQ(q.q)}</p>`;

  if (q.type === 'choice') {
    h += `<div class="opts ${q.emojiOpts ? 'emo' : ''} ${q.opts.some(o => o.length > 22) ? 'long' : ''}">${q.opts.map((o, i) => {
      if (C.hidden.includes(i)) return `<button class="opt gone" disabled aria-hidden="true">${esc(o)}</button>`;
      let cls = '';
      if (fb) { if (o === q.correct) cls = 'right'; else if (o === C.given) cls = 'wrong'; }
      return `<button class="opt ${cls}" data-a="ans" data-v="${i}" ${fb ? 'disabled' : ''} lang="${q.lang}">${esc(o)}</button>`;
    }).join('')}</div>`;
    if (!fb && !C.hint && q.opts.length >= 3) h += `<button class="btn ghost small hint" data-a="hint">💡 Pista: quitar una opción</button>`;
  } else if (q.type === 'num') {
    h += `<div class="numbox ${fb ? (C.ok ? 'right' : 'wrong') : ''}" aria-label="Tu respuesta">${esc(C.input) || '<span class="ph">?</span>'}</div>`;
    if (!fb) h += `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="key" data-v="${n}">${n}</button>`).join('')}
      <button data-a="key" data-v="del" aria-label="Borrar">⌫</button><button data-a="key" data-v="0">0</button>
      <button class="ok" data-a="key" data-v="ok" aria-label="Comprobar" ${C.input ? '' : 'disabled'}>✓</button></div>`;
  } else if (q.type === 'order') {
    h += `<div class="orderline ${fb ? (C.ok ? 'right' : 'wrong') : ''}" aria-label="Tu frase">${C.sel.length ? C.sel.map((ti, k) => `<button class="tok on" data-a="untok" data-v="${k}" ${fb ? 'disabled' : ''}>${esc(q.tokens[ti])}</button>`).join('') : '<span class="ph">Toca las palabras en orden</span>'}</div>`;
    if (!fb) {
      h += `<div class="tokens">${q.tokens.map((t, i) => C.sel.includes(i) ? `<span class="tok ghost" aria-hidden="true">${esc(t)}</span>` : `<button class="tok" data-a="tok" data-v="${i}">${esc(t)}</button>`).join('')}</div>`;
      if (C.sel.length === q.tokens.length) h += `<button class="btn big primary" data-a="checkOrder">Comprobar</button>`;
    }
  }

  if (fb) {
    const corr = q.type === 'num' ? fmt(q.correct) : q.correct;
    h += C.ok
      ? `<div class="fb ok"><div class="fb-head">${charHTML(p, 'm', { dance: true })}<div><b>${C.praise} Candado abierto 🔓</b>${C.combo >= 2 ? `<span class="combo">🔥 Racha x${C.combo}${C.combo >= 3 ? ' · +1 ♪' : ''}</span>` : ''}</div></div>${q.x ? `<p>${esc(q.x)}</p>` : ''}<button class="btn big primary" data-a="next">Continuar</button></div>`
      : `<div class="fb ko"><div class="fb-head">${charHTML(p, 'm')}<b>¡Casi! La respuesta es: <span class="ans" lang="${q.lang}">${esc(corr)}</span></b></div>${q.x ? `<p>${esc(q.x)}</p>` : ''}
         <p class="fine">${q.retry ? 'La guardo en el Repaso del búho.' : 'Te la volveré a preguntar dentro de un momento.'}</p><button class="btn big primary" data-a="next">Continuar</button></div>`;
  }
  return h + '</section>';
}

function seasonFxHTML() {
  const se = seasonNow(), fx = { snow: '❄️', confetti: '🎉', petals: '🌸', leaves: '🍂', bats: '🦇', bubbles: '💧', notes: '🎵' }[se.fx];
  if (!fx) return '';
  let h = '';
  for (let i = 0; i < 10; i++) h += `<span style="left:${(i * 37) % 100}%;animation-delay:${-(i * 1.3) % 8}s;animation-duration:${7 + (i % 4)}s;font-size:${0.9 + (i % 3) * 0.35}rem">${fx}</span>`;
  return `<div class="sfx" aria-hidden="true">${h}</div>`;
}
function vIsland(p) {
  const sel = V.sel, party = MUS.on;
  const lights = party && p.grid.includes('✨');
  const tiles = p.grid.map((e, i) => {
    const it = e && ITEM[e];
    const cls = ['tile', it ? 'full' : 'empty', it && it.k === 'animal' ? 'animal d' + (i % 4) : '', it && it.k === 'music' ? 'music' : '', V.tile === i ? 'picked' : '', sel && !e ? 'target' : ''].join(' ');
    return `<button class="${cls}" data-a="tile" data-v="${i}" aria-label="${it ? it.n : 'Hueco libre'}">${e ? `<span>${e}</span>` : ''}</button>`;
  }).join('');
  const invItems = Object.entries(p.inv).filter(([, n]) => n > 0);
  const tab = V.tab || 'animal';
  const tabs = [['animal', 'Animales'], ['music', 'Música'], ['deco', 'Naturaleza'], ['build', 'Edificios']];
  const shop = ITEMS.filter(i => i.k === tab && !i.gift);
  const instCount = p.grid.filter(e => e && ITEM[e] && ITEM[e].k === 'music').length;
  return `<main class="screen">
    <div class="island-wrap ${party ? 'party' : ''} ${lights ? 'lights' : ''}">${seasonFxHTML()}
      <div class="island" role="group" aria-label="Tu isla">${tiles}</div>
      <div class="island-me">${charHTML(p, 'm', { dance: party })}</div>
    </div>
    <div class="isl-bar">
      <button class="btn ${party ? '' : 'primary'}" data-a="fiesta">${party ? '⏹ Parar la fiesta' : '🎉 ¡Fiesta!'}</button>
      <span class="fine">${instCount ? `${instCount} instrumento${instCount > 1 ? 's' : ''} sonando` : 'Coloca instrumentos para que la canción suene más'}</span>
    </div>
    ${V.tile != null && p.grid[V.tile] ? `<div class="pop card"><span class="pe">${p.grid[V.tile]}</span><span>${ITEM[p.grid[V.tile]].n}</span><button class="btn small" data-a="store">🎒 Guardar</button><button class="btn ghost small" data-a="untile">Cancelar</button></div>` : ''}
    ${sel ? `<p class="hintline">Toca un hueco libre de la isla para colocar ${sel}. <button class="link" data-a="desel">Cancelar</button></p>` : ''}
    <section class="card">
      <h3>🎒 Mi mochila</h3>
      ${invItems.length ? `<div class="inv">${invItems.map(([e, n]) => `<button class="invb ${sel === e ? 'on' : ''}" data-a="selInv" data-v="${e}" aria-label="${ITEM[e].n}, ${n}"><span>${e}</span>${n > 1 ? `<i>${n}</i>` : ''}</button>`).join('')}</div>` : '<p class="fine">Vacía. Compra algo en la tienda o rescata animales resolviendo casos.</p>'}
    </section>
    <section class="card">
      <h3>🛍️ Tienda <span class="fine">Tienes ♪ ${p.notes}</span></h3>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="shop">${shop.map(it => `<button class="sitem" data-a="buy" data-v="${it.e}" ${p.notes < it.p ? 'disabled' : ''}>
        <span class="se">${it.e}</span><span class="sn">${it.n}</span><span class="sp">♪ ${it.p}</span></button>`).join('')}</div>
    </section>
  </main>`;
}

const PADS = [['🦩', 'pad-a', 60], ['🐒', 'pad-b', 64], ['🐢', 'pad-c', 67], ['🐬', 'pad-d', 72]];
let SIM = { seq: [], pos: 0, state: 'idle', score: 0, reward: 0 };
function vDance(p) {
  const left = p.bonus.day === dayStr() ? Math.max(0, 3 - p.bonus.n) : 3;
  const msg = { idle: 'Mira y escucha el baile de los animales. Después, cópialo en el mismo orden.', show: 'Mira con atención…', input: '¡Tu turno! Copia el baile.', over: `¡Fin! Has copiado ${SIM.score} ${SIM.score === 1 ? 'paso' : 'pasos'}.${SIM.reward ? ` Ganas ♪ ${SIM.reward}.` : ''}` }[SIM.state];
  return `<main class="screen">
    <div class="hello-row">${charHTML(p, 'm', { dance: SIM.state === 'show' })}<h2 class="hello">Copia el baile</h2></div>
    <p class="sub">${msg}</p>
    <div class="simon ${SIM.state}">${PADS.map(([e, c], i) => `<button class="pad ${c}" data-a="pad" data-v="${i}" id="pad-${i}" ${SIM.state === 'input' ? '' : 'disabled'} aria-label="Paso ${i + 1}">${e}</button>`).join('')}</div>
    <div class="sim-info"><span>Pasos: <b>${SIM.score}</b></span><span>Récord: <b>${p.best}</b></span></div>
    ${SIM.state === 'idle' || SIM.state === 'over' ? `<button class="btn big primary" data-a="simStart">${SIM.state === 'over' ? 'Otra vez' : 'Empezar'}</button>` : ''}
    <p class="fine center">${left ? `Hoy puedes ganar notas en ${left} ${left === 1 ? 'partida' : 'partidas'} más (1 ♪ por cada 2 pasos).` : 'Hoy ya ganaste las notas del baile. ¡Puedes seguir jugando por diversión!'}</p>
    <section class="card tipcard"><b>🎉 ¿Sabías que…?</b> Cada instrumento que colocas en tu isla suena en la fiesta: el tambor pone el ritmo, la guitarra el bajo, el piano los acordes y el micrófono una voz. ¡Prueba combinaciones!</section>
  </main>`;
}
function simShow() {
  SIM.state = 'show'; render();
  let k = 0;
  const step = () => {
    if (V.name !== 'dance') return;
    if (k >= SIM.seq.length) { SIM.state = 'input'; SIM.pos = 0; render(); return; }
    const i = SIM.seq[k++], el = document.getElementById('pad-' + i);
    if (el) { el.classList.add('lit'); setTimeout(() => el.classList.remove('lit'), 380); }
    sfx.pad(PADS[i][2]);
    setTimeout(step, Math.max(380, 620 - SIM.seq.length * 15));
  };
  setTimeout(step, 600);
}
function simPad(i) {
  if (SIM.state !== 'input') return;
  const el = document.getElementById('pad-' + i);
  if (el) { el.classList.add('lit'); setTimeout(() => el.classList.remove('lit'), 220); }
  if (SIM.seq[SIM.pos] !== i) {
    sfx.ko(); SIM.state = 'over';
    const p = P(), d = dayStr();
    if (p.bonus.day !== d) { p.bonus.day = d; p.bonus.n = 0; }
    SIM.reward = p.bonus.n < 3 ? Math.min(6, Math.floor(SIM.score / 2)) : 0;
    if (SIM.reward) { p.notes += SIM.reward; p.bonus.n++; }
    p.best = Math.max(p.best, SIM.score); save(); setTimeout(render, 250);
    return;
  }
  sfx.pad(PADS[i][2]); SIM.pos++;
  if (SIM.pos === SIM.seq.length) { SIM.score = SIM.seq.length; SIM.seq.push(R(0, 3)); SIM.state = 'show'; setTimeout(simShow, 450); render(); }
}

function vMe(p) {
  const r = rankOf(p), next = RANKS[r + 1], solved = solvedAll(p), slot = V.slot || 'base';
  const pct = next ? Math.round((solved - RANKS[r].at) / (next.at - RANKS[r].at) * 100) : 100;
  let items = '';
  if (slot === 'base') {
    items = BASES.map(([a, n]) => `<button class="witem ${p.avatar === a ? 'on' : ''}" data-a="setBase" data-v="${a}"><span class="we">${a}</span><span class="wn">${n}</span></button>`).join('');
  } else if (slot === 'move') {
    items = RANKS.map((x, i) => `<button class="witem ${p.look.move === x.move ? 'on' : ''} ${i > r ? 'locked' : ''}" data-a="setMove" data-v="${i}" ${i > r ? 'aria-disabled="true"' : ''}>
      <span class="we">${i > r ? '🔒' : '💃'}</span><span class="wn">${x.mn}</span><span class="wp">${i > r ? `${x.at} casos` : (p.look.move === x.move ? 'Puesto' : 'Usar')}</span></button>`).join('');
  } else {
    items = `<button class="witem ${!p.look[slot] ? 'on' : ''}" data-a="wear" data-v="${slot}|"><span class="we">🚫</span><span class="wn">Nada</span></button>` +
      WARDROBE.filter(x => x.slot === slot && (x.season == null || p.ward[x.id] || x.season === seasonIdx())).map(x => {
        const own = p.ward[x.id], on = p.look[slot] === x.id, prize = x.p === 0;
        const label = own ? (on ? 'Puesto' : 'Ponerse') : x.seasonGift ? 'Premio del evento' : prize ? `Rango: ${RANKS[x.r].n}` : `${x.season != null ? `${SEASONS[x.season].e} ` : ''}♪ ${x.p}`;
        const em = slot === 'aura' ? `<span class="aura-dot aura-${x.e}"></span>` : x.e;
        return `<button class="witem ${on ? 'on' : ''} ${!own && (prize || p.notes < x.p) ? 'locked' : ''}" data-a="${own ? 'wear' : 'buyWear'}" data-v="${own ? slot + '|' + x.id : x.id}">
          <span class="we">${em}</span><span class="wn">${esc(esLocal(x.n))}</span><span class="wp">${label}</span></button>`;
      }).join('');
  }
  const tabs = [['base', 'Animal'], ...SLOTS, ['move', 'Bailes']];
  return `<main class="screen">
    <section class="me-hero card">
      ${charHTML(p, 'xl', { dance: V.dancing })}
      <div class="me-info">
        <h2>${esc(p.name)}</h2>
        <span class="rank-chip">🏅 ${RANKS[r].n}</span>
        <div class="bar small"><i style="width:${pct}%"></i></div>
        <p class="fine">${next ? `${solved} casos resueltos · faltan ${next.at - solved} para «${next.n}»` : '¡Has llegado al rango más alto!'}</p>
        <button class="btn small primary" data-a="danceMe">💃 ¡Baila!</button>
      </div>
    </section>
    <section class="card">
      <h3>Vestuario <span class="fine">Tienes ♪ ${p.notes}</span></h3>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${slot === k}" class="${slot === k ? 'on' : ''}" data-a="slot" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="ward">${items}</div>
    </section>
    <button class="btn ghost" data-a="go" data-v="parent">🔒 Zona de padres</button>
  </main>`;
}

function vRest(p) {
  const min = Math.round((p?.time.ms || 0) / 60000);
  return `<main class="screen center">
    <div class="rest-moon" aria-hidden="true">🌙</div>
    <h2>¡Hora de descansar, ${esc(p?.name || '')}!</h2>
    <p class="sub">Hoy has jugado ${min} minutos. Tus animales se van a dormir y te esperan mañana con más misterios.</p>
    ${S.profiles.length > 1 ? '<button class="btn big" data-a="go" data-v="profiles">Cambiar de perfil</button>' : ''}
    <button class="btn ghost" data-a="go" data-v="parent">🔒 Zona de padres</button>
  </main>`;
}

/* ---------- Puerta parental ----------
   Antes de crear (o recuperar) el PIN hay que resolver una operación escrita con palabras.
   Es un filtro para niños pequeños, no una cerradura perfecta: por eso conviene que
   el adulto cree el PIN el mismo día de la instalación. */
const NUM_ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS_ES = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
const numES = n => (n < 30 ? NUM_ES[n] : TENS_ES[Math.floor(n / 10)] + (n % 10 ? ' y ' + NUM_ES[n % 10] : ''));
function newGate() { const a = R(23, 89), b = R(4, 9), c = R(11, 29); return { a, b, c, ans: a * b + c, input: '' }; }
const gateWait = () => Math.max(0, Math.ceil(((S.gateLock || 0) - Date.now()) / 1000));

/* ---------- Zona de padres ---------- */
function vParent() {
  const st = V.stage || (S.pin ? 'enter' : 'gate');
  if (st === 'gate') {
    V.gate ||= newGate();
    const g = V.gate, wait = gateWait();
    return `<main class="screen center">
      <button class="back abs" data-a="go" data-v="home" aria-label="Volver">‹</button>
      <div class="isle-mark small" aria-hidden="true">👪</div><h2>Solo para personas adultas</h2>
      <p class="sub">${V.reset ? 'Para crear un PIN nuevo,' : 'Para crear el PIN de control parental,'} escribe en números el resultado de:</p>
      <p class="gate-q">«${numES(g.a)} por ${numES(g.b)}, más ${numES(g.c)}»</p>
      ${wait ? `<p class="gate-wait">Demasiados intentos. Espera ${wait} segundos.</p><button class="btn" data-a="gateRetry">Volver a intentarlo</button>` : `
      <div class="numbox ${V.bad ? 'wrong shake' : ''}" aria-label="Tu respuesta">${esc(g.input) || '<span class="ph">Resultado</span>'}</div>
      <div class="keypad pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="gkey" data-v="${n}">${n}</button>`).join('')}
        <button data-a="gkey" data-v="del" aria-label="Borrar">⌫</button><button data-a="gkey" data-v="0">0</button>
        <button class="ok" data-a="gkey" data-v="ok" aria-label="Comprobar" ${g.input ? '' : 'disabled'}>✓</button></div>`}
      <p class="fine">Con el PIN podrás ver su progreso por materia, poner un límite de tiempo diario y cambiar su curso. Las niñas y los niños no lo necesitan para jugar.</p>
    </main>`;
  }
  if (st !== 'panel') {
    const title = st === 'create' ? 'Crea un PIN de 4 cifras' : 'Escribe el PIN';
    return `<main class="screen center">
      <button class="back abs" data-a="go" data-v="home" aria-label="Volver">‹</button>
      <div class="isle-mark small" aria-hidden="true">🔒</div><h2>Zona de padres</h2><p class="sub">${title}</p>
      <div class="pindots ${V.bad ? 'shake' : ''}" aria-label="${(V.pin || '').length} de 4 cifras">${[0, 1, 2, 3].map(i => `<i class="${(V.pin || '').length > i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="keypad pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="pin" data-v="${n}">${n}</button>`).join('')}<span></span><button data-a="pin" data-v="0">0</button><button data-a="pin" data-v="del" aria-label="Borrar">⌫</button></div>
      ${st === 'create' ? '<p class="fine">Elige 4 cifras que el niño no sepa. Este PIN protege los ajustes y el progreso.</p>' : `<button class="link" data-a="forgotPin">¿Has olvidado el PIN?</button>`}
    </main>`;
  }
  const profCard = p => {
    const subj = ZONES.map(z => {
      const s = p.stats[z] || { ok: 0, ko: 0 }, n = s.ok + s.ko, pct = n ? Math.round(s.ok / n * 100) : 0;
      return `<div class="srow"><span>${SUBJECTS[z].icon} ${SUBJECTS[z].name}</span><span class="sbar" style="--zc:${SUBJECTS[z].color}"><i style="width:${pct}%"></i></span><span class="snum">${n ? pct + ' %' : '—'}<small>${n} resp.</small></span></div>`;
    }).join('');
    const weak = [];
    ZONES.forEach(z => Object.entries((p.stats[z] || {}).t || {}).forEach(([t, [ok, ko]]) => { if (ok + ko >= 3) weak.push({ z, t, pct: Math.round(ok / (ok + ko) * 100), n: ok + ko }); }));
    weak.sort((a, b) => a.pct - b.pct);
    const w = weak.filter(x => x.pct < 85).slice(0, 4);
    const mins = p.time.day === dayStr() ? Math.round(p.time.ms / 60000) : 0;
    const conf = V.confirm;
    return `<section class="card pcard-parent">
      <div class="pp-head"><span class="pav">${p.avatar}</span><div><h3>${esc(p.name)}</h3><span class="fine">${esc((COUNTRIES[p.country] || COUNTRIES.ES).n)} · ${courseName(courseOf(p), p.country)}${p.birth ? ` · ${ageOf(p)} años` : ''} · ${totalSolved(p) + solvedIn(p, 'stage')}/50 casos · ♪ ${p.notes} · hoy ${mins} min · ${dueReviews(p).length} en repaso · ${p.runs || 0} carreras</span></div></div>
      ${subj}
      <h4>Temas para reforzar</h4>
      ${w.length ? `<ul class="weak">${w.map(x => `<li><span>${SUBJECTS[x.z].icon} ${esc(TOPIC_NAMES[x.t] || cap(x.t))}</span><b>${x.pct} %</b><small>${x.n} resp.</small></li>`).join('')}</ul>` : '<p class="fine">Aún no hay suficientes respuestas (o todo va de maravilla).</p>'}
      <details data-id="${p.id}" ${V.openPf === p.id ? 'open' : ''}><summary>Ajustes de ${esc(p.name)}</summary>
        <label for="pf-name-${p.id}">Nombre</label><input id="pf-name-${p.id}" data-pf="name" data-id="${p.id}" value="${esc(p.name)}" maxlength="14">
        <label for="pf-country-${p.id}">País</label><select id="pf-country-${p.id}" data-pf="country" data-id="${p.id}">${Object.entries(COUNTRIES).map(([k, v]) => `<option value="${k}" ${p.country === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
        <label class="check"><input type="checkbox" id="pf-sci-${p.id}" data-pf="sciEn" data-id="${p.id}" ${p.sciEn ? 'checked' : ''}> Ciencias en inglés (colegio bilingüe)</label>
        <label for="pf-birth-${p.id}">Fecha de nacimiento</label><input type="date" id="pf-birth-${p.id}" data-pf="birth" data-id="${p.id}" value="${esc(p.birth || '')}">
        <span class="lbl">Curso</span><div class="adj"><button class="btn small" data-a="pfAdj" data-v="${p.id}|-1" aria-label="Un curso menos">−</button><b>${courseName(courseOf(p), p.country)}</b><button class="btn small" data-a="pfAdj" data-v="${p.id}|1" aria-label="Un curso más">+</button></div>
        <p class="fine">${p.birth ? (p.adj ? `Ajustado ${p.adj > 0 ? '+' : ''}${p.adj} respecto a su año de nacimiento.` : 'Calculado por su año de nacimiento.') : 'Sin fecha de nacimiento.'} Sube solo cada año al empezar el curso.</p>
        <div class="row wrap">
          <button class="btn small" data-a="gift10" data-v="${p.id}">🎁 Regalar 10 notas</button>
          <button class="btn small" data-a="more15" data-v="${p.id}">⏱ +15 min hoy</button>
          ${conf === 'reset:' + p.id ? `<button class="btn small danger" data-a="doReset" data-v="${p.id}">Sí, borrar su progreso</button><button class="btn ghost small" data-a="noConfirm">No</button>` : `<button class="btn ghost small" data-a="confirm" data-v="reset:${p.id}">Reiniciar progreso</button>`}
          ${conf === 'del:' + p.id ? `<button class="btn small danger" data-a="doDel" data-v="${p.id}">Sí, eliminar a ${esc(p.name)}</button><button class="btn ghost small" data-a="noConfirm">No</button>` : `<button class="btn ghost small" data-a="confirm" data-v="del:${p.id}">Eliminar perfil</button>`}
        </div>
      </details>
    </section>`;
  };
  return `<main class="screen">
    <div class="zhead"><button class="back" data-a="go" data-v="home" aria-label="Salir">‹</button><span class="zi" aria-hidden="true">🔒</span><div><h2>Zona de padres</h2><p>Progreso y ajustes</p></div></div>
    ${S.profiles.map(profCard).join('')}
    <section class="card">
      <h3>Ajustes generales</h3>
      <label for="set-limit">Tiempo máximo de juego al día (por perfil)</label>
      <select id="set-limit" data-set="limit">${[0, 20, 30, 45, 60, 90].map(m => `<option value="${m}" ${S.limit === m ? 'selected' : ''}>${m ? m + ' minutos' : 'Sin límite'}</option>`).join('')}</select>
      <label class="check"><input type="checkbox" id="set-sound" data-set="sound" ${S.sound ? 'checked' : ''}> Efectos de sonido</label>
      <div class="row wrap">
        <button class="btn ghost small" data-a="changePin">Cambiar PIN</button>
      </div>
    </section>
    <section class="card">
      <h3>Copia de seguridad</h3>
      <p class="fine">El progreso vive en este móvil. Si cambiáis de móvil, copia este texto y pégalo en el nuevo.</p>
      <div class="row wrap"><button class="btn small" data-a="backup">📋 Copiar copia de seguridad</button></div>
      <textarea id="backup-box" rows="3" readonly ${V.showBackup ? '' : 'hidden'}>${V.showBackup ? esc(JSON.stringify(S)) : ''}</textarea>
      <label for="restore-box">Restaurar desde una copia</label>
      <textarea id="restore-box" rows="3" placeholder="Pega aquí la copia de seguridad"></textarea>
      <button class="btn small" data-a="restore">Restaurar</button>
    </section>
    <p class="fine center credits">Ilustraciones 3D: Fluent Emoji © Microsoft Corporation, licencia MIT.</p>
  </main>`;
}

function render() {
  const p = P();
  let h;
  switch (V.name) {
    case 'setup': h = vSetup(); break;
    case 'profiles': h = vProfiles(); break;
    case 'parent': h = vParent(); break;
    case 'rest': h = vRest(p); break;
    case 'celebrate': h = vCelebrate(p); break;
    case 'case': h = topbar(p) + vCase(p); break;
    case 'map': h = topbar(p) + vMap(p) + nav('map'); break;
    case 'zone': h = topbar(p) + vZone(p) + nav('map'); break;
    case 'island': h = topbar(p) + vIsland(p) + nav('island'); break;
    case 'dance': h = topbar(p) + vDance(p) + nav('dance'); break;
    case 'me': h = topbar(p) + vMe(p) + nav('me'); break;
    case 'run': h = RUN.phase === 'play' ? vRun(p) : topbar(p) + vRun(p) + nav('run'); break;
    default: h = vProfiles();
  }
  app.innerHTML = h;
  fluentize(app);
  app.dataset.view = V.name === 'run' && RUN.phase === 'play' ? 'runplay' : V.name;
  if (V.fresh) { V.fresh = false; app.classList.remove('view-in'); void app.offsetWidth; app.classList.add('view-in'); }
  if (V.name === 'run' && RUN.phase === 'play') runCanvasInit();
  if (V.name === 'case' && C && C.phase === 'q' && C.cur.auto && !C.cur.spoken) {
    const q = C.cur; q.spoken = true;
    setTimeout(() => { if (V.name === 'case' && C && C.cur === q) speak(q.say, 'en'); }, 300);
  }
}

let toastT = null;
function toast(msg) {
  const t = document.getElementById('toast'); if (!t) return;
  t.textContent = msg; fluentize(t); t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ============================================================
   Acciones
   ============================================================ */
const ACT = {
  go(v, b) {
    if (v === 'zone' && b.dataset.z) { go('zone', { zone: b.dataset.z }); return; }
    if (v === 'home') { enter(); return; }
    if (v === 'run' && RUN.phase === 'end') RUN = { phase: 'menu' };
    if (v === 'profiles') { S.active = null; save(); }
    go(v);
  },
  slot(v) { V.slot = v; render(); },
  setBase(v) { const p = P(); p.avatar = v; save(); sfx.tap(); render(); },
  setMove(v) { const p = P(), i = +v; if (i > rankOf(p)) { toast(`Se desbloquea con ${RANKS[i].at} casos resueltos.`); return; } p.look.move = RANKS[i].move; save(); ACT.danceMe(); },
  wear(v) { const p = P(), [slot, id] = v.split('|'); p.look[slot] = id || null; save(); sfx.tap(); render(); },
  buyWear(v) {
    const p = P(), x = WEAR[v]; if (!x) return;
    if (x.seasonGift) { toast('Se gana resolviendo los 5 misterios del evento del mes.'); return; }
    if (x.season != null && x.season !== seasonIdx()) { toast('Esta pieza vuelve el año que viene en su evento.'); return; }
    if (x.p === 0) { toast(`Se gana al llegar al rango «${RANKS[x.r].n}».`); return; }
    if (p.notes < x.p) { toast(`Te faltan ${x.p - p.notes} notas. ¡Resuelve más casos!`); return; }
    p.notes -= x.p; p.ward[x.id] = true; p.look[x.slot] = x.id; save(); sfx.coin(); toast(`¡${x.n}! Ya lo llevas puesto.`); render(); burst(innerWidth / 2, innerHeight * 0.25, 40);
  },
  danceMe() {
    V.dancing = true; render();
    sfx.play(t => [72, 76, 79, 76, 72, 79, 84].forEach((n, i) => tone(mtof(n), t + i * 0.16, 0.2, 'triangle', 0.1)));
    clearTimeout(ACT._dt); ACT._dt = setTimeout(() => { if (V.name === 'me') { V.dancing = false; render(); } }, 2600);
  },
  setupAv(v) { SETUP.avatar = v; render(); },
  setupAdjOpen() { SETUP.adjOpen = true; render(); },
  setupAdj(v) { const b = setupBirth(); if (!b) return; const c = courseFor(b, SETUP.country) + SETUP.adj + (+v); if (c < 1 || c > 10) return; SETUP.adj += +v; render(); },
  setupDone() {
    const name = SETUP.name.trim(), birth = setupBirth();
    if (!name) { toast('Escribe tu nombre.'); document.getElementById('setup-name')?.focus(); return; }
    if (!birth) { toast('Elige el día, el mes y el año en que naciste.'); return; }
    if (SETUP.pid) {
      const p = S.profiles.find(x => x.id === SETUP.pid);
      Object.assign(p, { name, birth, adj: SETUP.adj, avatar: SETUP.avatar, country: SETUP.country, sciEn: SETUP.sciEn }); syncGrade(p); p.lastCourse = p.course;
      S.active = p.id;
    } else {
      const p = newProfile(name, birth, SETUP.adj, SETUP.avatar); Object.assign(p, { country: SETUP.country, sciEn: SETUP.sciEn }); syncGrade(p); p.lastCourse = p.course; S.profiles = [p]; S.active = p.id;
    }
    SETUP = blankSetup(); save(); enter();
  },
  choose(v) { S.active = v; save(); enter(); },
  celebrateDone() {
    const p = P();
    if (V.kind === 'bday') { p.bdayYear = new Date().getFullYear(); p.notes += 20; p.inv['🎂'] = (p.inv['🎂'] || 0) + 1; }
    else { p.lastCourse = p.course; p.notes += 15; }
    save(); enter();
  },
  bdaySong() { playBirthday(); },
  pfAdj(v) { const [id, d] = v.split('|'); const p = S.profiles.find(x => x.id === id); const c = courseOf(p) + (+d); if (!p || c < 1 || c > 10) return; if (p.birth) p.adj = (p.adj || 0) + (+d); else p.grade = Math.max(3, Math.min(6, c)); syncGrade(p); p.lastCourse = p.course; save(); render(); },
  zone(v) { go('zone', { zone: v }); },
  lockedStage() { toast('Resuelve 3 casos en las otras zonas para abrir el Gran Escenario.'); },
  lockedCase() { toast('Resuelve el caso anterior para abrir este.'); },
  case(v, b) { startCase(b.dataset.z || V.zone, +v); },
  review() { startCase('review', 0); },
  startQ() { sfx.tap(); nextQ(); render(); },
  exitCase() { const z = C.zone; C = null; z === 'review' ? go('map') : go('zone', { zone: z }); },
  ans(v) { answer(C.cur.opts[+v]); },
  hint() {
    const q = C.cur; const cands = q.opts.map((o, i) => i).filter(i => q.opts[i] !== q.correct && !C.hidden.includes(i));
    if (cands.length) { C.hidden.push(pick(cands)); C.hint = true; sfx.tap(); render(); }
  },
  key(v) {
    if (v === 'del') C.input = C.input.slice(0, -1);
    else if (v === 'ok') { if (C.input) answer(C.input); return; }
    else if (C.input.length < 7) C.input = (C.input === '0' ? '' : C.input) + v;
    sfx.tap(); render();
  },
  tok(v) { if (!C.sel.includes(+v)) C.sel.push(+v); sfx.tap(); render(); },
  untok(v) { C.sel.splice(+v, 1); render(); },
  checkOrder() { answer(C.sel.map(i => C.cur.tokens[i]).join(' ')); },
  next() {
    if (C.opened >= C.need) finishCase(); else nextQ();
    render(); window.scrollTo(0, 0);
    if (C.phase === 'done') setTimeout(() => burst(innerWidth / 2, innerHeight * 0.28, 130), 60);
  },
  speak() { const q = C.cur; speak(q.say || q.q, q.say ? 'en' : q.lang); },
  fiesta() { MUS.on ? stopFiesta() : startFiesta(); render(); },
  tab(v) { V.tab = v; render(); },
  buy(v) {
    const p = P(), it = ITEM[v]; if (!it || p.notes < it.p) return;
    p.notes -= it.p; p.inv[v] = (p.inv[v] || 0) + 1; V.sel = v; V.tile = null; save(); sfx.coin(); setTimeout(() => burst(innerWidth / 2, innerHeight * 0.3, 30), 30);
    toast(`¡${it.n} a la mochila! Toca un hueco de la isla para colocarlo.`); render();
  },
  selInv(v) { V.sel = V.sel === v ? null : v; V.tile = null; sfx.tap(); render(); },
  desel() { V.sel = null; render(); },
  tile(v) {
    const p = P(), i = +v;
    if (p.grid[i]) { V.tile = V.tile === i ? null : i; render(); return; }
    if (!V.sel) { toast('Elige algo de tu mochila o de la tienda para colocarlo.'); return; }
    p.grid[i] = V.sel; p.inv[V.sel]--; if (p.inv[V.sel] <= 0) { delete p.inv[V.sel]; V.sel = null; }
    save(); sfx.pad(pick([67, 72, 76]));
    if (MUS.on) MUS.inst = new Set(p.grid.filter(Boolean));
    render();
  },
  store() { const p = P(), e = p.grid[V.tile]; if (!e) return; p.inv[e] = (p.inv[e] || 0) + 1; p.grid[V.tile] = null; V.tile = null; save(); if (MUS.on) MUS.inst = new Set(p.grid.filter(Boolean)); render(); },
  untile() { V.tile = null; render(); },
  simStart() { ac(); SIM = { seq: [R(0, 3)], pos: 0, state: 'show', score: 0, reward: 0 }; simShow(); },
  pad(v) { simPad(+v); },
  pin(v) {
    V.pin = V.pin || ''; V.bad = false;
    if (v === 'del') V.pin = V.pin.slice(0, -1); else if (V.pin.length < 4) V.pin += v;
    if (V.pin.length === 4) {
      const st = V.stage || (S.pin ? 'enter' : 'gate');
      if (st === 'create') {
        S.pin = V.pin; save(); V.pin = '';
        toast(V.reset ? 'PIN nuevo guardado.' : 'PIN guardado. ¡No lo olvides!');
        if (!S.profiles.length) { go('setup'); return; }
        V.stage = 'panel'; V.reset = false;
      }
      else if (V.pin === S.pin) { V.stage = 'panel'; V.pin = ''; }
      else { V.pin = ''; V.bad = true; }
    }
    render();
  },
  gift10(v) { const p = S.profiles.find(x => x.id === v); p.notes += 10; save(); toast(`${p.name} recibe 10 notas ♪`); render(); },
  more15(v) { const p = S.profiles.find(x => x.id === v); if (p.time.day === dayStr()) p.time.ms = Math.max(0, p.time.ms - 15 * 60000); save(); toast(`${p.name} tiene 15 minutos más hoy.`); render(); },
  confirm(v) { V.confirm = v; render(); },
  noConfirm() { V.confirm = null; render(); },
  doReset(v) { const p = S.profiles.find(x => x.id === v); const fresh = newProfile(p.name, p.birth, p.adj, p.avatar); if (!p.birth) fresh.grade = p.grade; Object.assign(p, fresh, { id: p.id }); V.confirm = null; save(); toast('Progreso reiniciado.'); render(); },
  doDel(v) { S.profiles = S.profiles.filter(x => x.id !== v); if (S.active === v) S.active = null; V.confirm = null; save(); render(); },
  changePin() { V.stage = 'create'; V.pin = ''; render(); },
  forgotPin() { V = { name: 'parent', stage: 'gate', reset: true }; render(); },
  gateRetry() { if (gateWait()) { toast(`Espera ${gateWait()} segundos.`); return; } V.gate = newGate(); V.bad = false; render(); },
  gkey(v) {
    if (gateWait()) { render(); return; }
    const g = V.gate; V.bad = false;
    if (v === 'del') g.input = g.input.slice(0, -1);
    else if (v !== 'ok') { if (g.input.length < 5) g.input += v; }
    else if (+g.input === g.ans) { S.gateFails = 0; save(); V.stage = 'create'; V.pin = ''; V.gate = null; }
    else {
      S.gateFails = (S.gateFails || 0) + 1;
      if (S.gateFails >= 3) { S.gateFails = 0; S.gateLock = Date.now() + 60000; }
      save(); V.gate = newGate(); V.bad = true;
    }
    render();
  },
  backup() {
    V.showBackup = true; render();
    const box = document.getElementById('backup-box'), txt = JSON.stringify(S);
    const sel = () => { box.hidden = false; box.focus(); box.select(); };
    try { navigator.clipboard.writeText(txt).then(() => toast('Copia de seguridad copiada.'), () => { sel(); toast('Selecciona y copia el texto.'); }); } catch (e) { sel(); }
  },
  restore() {
    const box = document.getElementById('restore-box');
    try {
      const d = JSON.parse(box.value.trim());
      if (!d || d.v !== 1 || !Array.isArray(d.profiles)) throw new Error('formato');
      d.profiles.forEach(fixProfile); d.profiles.forEach(syncGrade); S = d; S.active = null; save(); toast('Copia restaurada.'); V = { name: 'parent', stage: 'panel' }; render();
    } catch (e) { toast('Ese texto no es una copia válida. Cópialo completo e inténtalo otra vez.'); }
  },
};

app.addEventListener('click', e => {
  const sum = e.target.closest('summary');
  if (sum && sum.parentElement.dataset.id) V.openPf = sum.parentElement.open ? null : sum.parentElement.dataset.id;
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = ACT[b.dataset.a]; if (f) f(b.dataset.v, b, e);
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.setup === 'name') SETUP.name = t.value;
  if (t.dataset.pf === 'name') { const p = S.profiles.find(x => x.id === t.dataset.id); if (p) { p.name = t.value.slice(0, 14); save(); } }
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.setup === 'country') { SETUP.country = t.value; render(); }
  if (t.dataset.setup === 'sciEn') SETUP.sciEn = t.checked;
  if (t.dataset.pf === 'country' || t.dataset.pf === 'sciEn') {
    const p = S.profiles.find(x => x.id === t.dataset.id);
    if (p) { if (t.dataset.pf === 'country') p.country = t.value; else p.sciEn = t.checked; syncGrade(p); p.lastCourse = p.course; if (p.id === S.active) { applyLocale(p); syncSeason(); } save(); render(); }
  }
  if (['d', 'm', 'y'].includes(t.dataset.setup)) {
    SETUP[t.dataset.setup] = t.value;
    if (SETUP.y && SETUP.m && +SETUP.d > new Date(+SETUP.y, +SETUP.m, 0).getDate()) SETUP.d = '';
    render();
  }
  if (t.dataset.pf === 'birth') { const p = S.profiles.find(x => x.id === t.dataset.id); if (p && /^\d{4}-\d{2}-\d{2}$/.test(t.value)) { p.birth = t.value; syncGrade(p); p.lastCourse = p.course; save(); render(); } }
  if (t.dataset.set === 'limit') { S.limit = +t.value; save(); toast(S.limit ? `Límite: ${S.limit} minutos al día.` : 'Sin límite de tiempo.'); }
  if (t.dataset.set === 'sound') { S.sound = t.checked; save(); }
});

/* Tiempo de juego del día */
setInterval(() => {
  const p = P(); if (!p || document.hidden || !PLAY_VIEWS.includes(V.name)) return;
  const d = dayStr(); if (p.time.day !== d) { p.time.day = d; p.time.ms = 0; }
  p.time.ms += 10000; save();
  if (overLimit() && V.name !== 'case') { stopFiesta(); V = { name: 'rest' }; render(); }
}, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopFiesta(); if (V.name === 'island') render(); } });

/* Entrar al juego con el perfil activo: datos que falten, celebraciones y mapa */
function enter() {
  const p = P();
  applyLocale(p);
  syncSeason();
  if (!p) { go(S.profiles.length ? 'profiles' : 'setup'); return; }
  if (!p.birth) { SETUP = blankSetup(p.id); go('setup'); return; }
  const c = celebrationFor(p);
  if (c) { stopFiesta(); V = { name: 'celebrate', kind: c }; render(); window.scrollTo(0, 0); if (c === 'bday') setTimeout(() => sfx.fanfare(), 200); return; }
  go('map');
}
function boot() {
  if (!S.active && S.profiles.length === 1) S.active = S.profiles[0].id;
  if (S.active && !P()) S.active = null;
  S.profiles.forEach(syncGrade);
  applyLocale(P());
  if (S.active) { enter(); return; }
  V = { name: S.profiles.length ? 'profiles' : 'setup' }; render();
}

/* «Cumpleaños feliz» (melodía tradicional, de dominio público) */
function playBirthday() {
  const a = ac(); if (!a) return;
  const N = [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
    [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 2]];
  let t = a.currentTime + 0.05; const beat = 0.42;
  N.forEach(([n, d]) => { tone(mtof(n), t, beat * d * 0.95, 'triangle', 0.16); tone(mtof(n - 12), t, beat * d * 0.9, 'sine', 0.06); t += beat * d; });
}

if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) { /* nada */ } }
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claude\.ai|anthropic|claudeusercontent/.test(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
