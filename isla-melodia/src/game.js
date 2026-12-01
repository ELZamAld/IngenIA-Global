/* ============================================================
   Isla Melodía — motor del juego
   ============================================================ */
'use strict';

const KEY = 'islaMelodia.v1';
const app = document.getElementById('app');
const DAY = 864e5;
const AVATARS = ['🦩', '🐬', '🦄', '🐼', '🦊', '🐱', '🐰', '🦜'];
const ZONES = ['math', 'lengua', 'english', 'science'];
const PLAY_VIEWS = ['map', 'zone', 'case', 'island', 'dance'];

let S = null;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || S.v !== 1) S = { v: 1, profiles: [], active: null, pin: null, limit: 0, sound: true };
S.profiles.forEach(fixProfile);

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento: el juego sigue en memoria */ } };
const P = () => S.profiles.find(p => p.id === S.active) || null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };

function newProfile(name, grade, avatar) {
  return fixProfile({ id: 'p' + Math.random().toString(36).slice(2, 9), name, grade, avatar, notes: 15 });
}
function fixProfile(p) {
  p.cases ||= {}; p.inv ||= {}; p.stats ||= {}; p.review ||= []; p.seen ||= {};
  if (!Array.isArray(p.grid) || p.grid.length !== 30) p.grid = Array(30).fill(null);
  p.streak ||= { last: null, n: 0 }; p.time ||= { day: null, ms: 0 }; p.bonus ||= { day: null, n: 0 };
  p.best ||= 0; p.notes ??= 15;
  return p;
}

let V = { name: S.profiles.length ? 'profiles' : 'setup' };
let C = null; // partida (caso) en curso
let SETUP = [{ name: '', grade: 3, avatar: '🦩' }, { name: '', grade: 5, avatar: '🐬' }];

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
    const clean = String(text).replace(/___/g, ' … ').replace(/\p{Extended_Pictographic}|️|‍/gu, ' ').replace(/[«»]/g, '');
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = lang === 'en' ? 'en-GB' : 'es-ES';
    u.rate = lang === 'en' ? 0.85 : 0.95;
    const vs = speechSynthesis.getVoices();
    const v = vs.find(v => v.lang.replace('_', '-') === u.lang) || vs.find(v => v.lang.startsWith(lang));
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
  const p = P(); MUS.inst = new Set(p.grid.filter(Boolean));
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
  const spb = 60 / 112 / 4;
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
  const s = zone === 'stage' ? pick(ZONES) : zone;
  const lv = levelsFor(p, idx), hard = idx >= 5;
  let q;
  for (let tries = 0; tries < 8; tries++) {
    if (s === 'math') q = genMath(p.grade, hard);
    else if (s === 'english') { const r = Math.random(); q = r < 0.45 ? genVocab(lv, nOpts(p)) : r < 0.57 ? genNumber(lv) : bankPick('english', p, lv, excl); }
    else q = bankPick(s, p, lv, excl);
    if (!excl.has(q.id)) break;
  }
  q.s = s; q.lang = q.lang || SUBJECTS[s].lang;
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
const solvedIn = (p, z) => CASES[z].reduce((n, _, i) => n + (p.cases[z + ':' + i] ? 1 : 0), 0);
const totalSolved = p => ZONES.reduce((n, z) => n + solvedIn(p, z), 0);
const starsIn = (p, z) => CASES[z].reduce((n, _, i) => n + (p.cases[z + ':' + i] || 0), 0);
function unlocked(p, z, i) {
  if (i > 0 && !p.cases[z + ':' + (i - 1)]) return false;
  if (z === 'stage') return totalSolved(p) >= (i + 1) * 3;
  return true;
}
function startCase(zone, idx) {
  const p = P(), excl = new Set(), queue = [];
  let need = zone === 'stage' ? 6 : 4;
  if (zone === 'review') {
    const due = dueReviews(p).slice(0, 5);
    due.forEach(r => queue.push({ ...r.q, review: true }));
    need = queue.length;
  } else {
    dueReviews(p).filter(r => zone === 'stage' || r.q.s === zone).slice(0, zone === 'stage' ? 2 : 1)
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
    C.opened++; sfx.ok();
    if (q.review) reviewOk(p, q);
    if (q.sayAfter && q.lang === 'en') setTimeout(() => speak(q.sayAfter, 'en'), 350);
  } else {
    C.mistakes++; sfx.ko(); reviewAdd(p, q);
    if (!q.retry) { const copy = { ...q, retry: true }; C.queue.splice(Math.min(2, C.queue.length), 0, copy); }
  }
  save(); render();
}
function finishCase() {
  const p = P(), z = C.zone, i = C.idx;
  const stars = C.mistakes === 0 ? 3 : C.mistakes <= 2 ? 2 : 1;
  let gain, gift = null, first = false;
  if (z === 'review') gain = 3 + C.opened;
  else {
    const key = z + ':' + i, prev = p.cases[key] || 0;
    first = !prev; p.cases[key] = Math.max(prev, stars);
    gain = first ? 6 + stars * 2 : 2 + stars;
    if (z === 'stage') gain = Math.round(gain * 1.5);
    if (first && GIFTS[z][i]) { gift = GIFTS[z][i]; p.inv[gift] = (p.inv[gift] || 0) + 1; }
  }
  p.notes += gain;
  const d = dayStr();
  if (p.streak.last !== d) { p.streak.n = p.streak.last === yesterday() ? p.streak.n + 1 : 1; p.streak.last = d; }
  C.result = { stars, gain, gift, first };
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
  render(); window.scrollTo(0, 0);
}
function overLimit() {
  const p = P(); if (!p || !S.limit) return false;
  return p.time.day === dayStr() && p.time.ms >= S.limit * 60000;
}

function topbar(p) {
  return `<header class="top">
    <button class="who" data-a="go" data-v="profiles" aria-label="Cambiar de jugadora"><span class="av">${p.avatar}</span><span class="nm">${esc(p.name)}</span></button>
    <div class="pills">${p.streak.n > 1 && p.streak.last === dayStr() ? `<span class="pill" title="Días seguidos jugando">☀️ ${p.streak.n} días</span>` : ''}
    <span class="pill notes" title="Notas musicales para gastar en tu isla">♪ <b>${p.notes}</b></span></div>
  </header>`;
}
function nav(cur) {
  const it = [['map', '🗺️', 'Misterios'], ['island', '🏝️', 'Mi isla'], ['dance', '💃', 'Baile']];
  return `<nav class="nav" aria-label="Secciones">${it.map(([v, i, l]) => `<button data-a="go" data-v="${v}" class="${cur === v ? 'on' : ''}" ${cur === v ? 'aria-current="page"' : ''}><span class="ni">${i}</span>${l}</button>`).join('')}</nav>`;
}

function vSetup() {
  return `<main class="screen setup">
    <div class="logo"><div class="isle-mark" aria-hidden="true">🏝️</div><h1>Isla Melodía</h1>
    <p class="sub">El Gato Silencio se ha llevado la música de la isla. ¿Quién va a ayudar a recuperarla?</p></div>
    ${SETUP.map((s, i) => `<section class="card setup-card">
      <label for="setup-name-${i}">Nombre de la jugadora ${i + 1}</label>
      <input id="setup-name-${i}" data-setup="${i}" data-f="name" value="${esc(s.name)}" placeholder="Por ejemplo: Sofía" maxlength="14" autocomplete="off">
      <label for="setup-grade-${i}">Curso</label>
      <select id="setup-grade-${i}" data-setup="${i}" data-f="grade">${[3, 4, 5, 6].map(g => `<option value="${g}" ${s.grade === g ? 'selected' : ''}>${g}.º de Primaria</option>`).join('')}</select>
      <span class="lbl">Elige tu animal</span>
      <div class="avs">${AVATARS.map(a => `<button class="avb ${s.avatar === a ? 'on' : ''}" data-a="setupAv" data-v="${i}|${a}" aria-label="Elegir ${a}">${a}</button>`).join('')}</div>
    </section>`).join('')}
    <button class="btn big primary" data-a="setupDone">¡A la isla! 🏝️</button>
    <p class="fine">Todo se guarda en este móvil. No hace falta crear cuentas ni dar correos.</p>
  </main>`;
}

function vProfiles() {
  return `<main class="screen">
    <div class="logo"><div class="isle-mark" aria-hidden="true">🏝️</div><h1>Isla Melodía</h1><p class="sub">¿Quién juega hoy?</p></div>
    <div class="plist">${S.profiles.map(p => `<button class="pcard" data-a="choose" data-v="${p.id}">
      <span class="pav">${p.avatar}</span><span class="pinfo"><span class="pname">${esc(p.name)}</span>
      <span class="pmeta">${p.grade}.º de Primaria · ♪ ${p.notes} · ${totalSolved(p) + solvedIn(p, 'stage')} casos</span></span><span class="go-arrow" aria-hidden="true">›</span></button>`).join('')}</div>
    <button class="btn ghost" data-a="go" data-v="parent">🔒 Zona de papá</button>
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
    <h2 class="hello">¡Hola, ${esc(p.name)}! ${p.avatar}</h2>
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
    <span class="zi" aria-hidden="true">${SUBJECTS[z].icon}</span><div><h2>${SUBJECTS[z].zone}</h2><p>${SUBJECTS[z].name}${z === 'english' || z === 'science' ? ' · in English' : ''}</p></div></div>
    <ol class="cases">${CASES[z].map(([title, who], i) => {
      const st = p.cases[z + ':' + i] || 0, open = unlocked(p, z, i), gift = GIFTS[z][i];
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
    science: 'En Selva Science los candados se abren con el poder de la ciencia (¡en inglés!).',
    stage: 'En el Gran Escenario hay candados de todas las materias.',
  };
  return `¡Necesito tu ayuda! Junto al cofre hay huellas de gato 🐾. ${lines[z]} Abre los ${C.need} candados para recuperar la canción.`;
}

function vCase(p) {
  const [title, who] = caseTitle();
  const color = C.zone === 'review' ? 'var(--sea-deep)' : SUBJECTS[C.zone].color;
  const head = `<div class="chead" style="--zc:${color}"><button class="back" data-a="exitCase" aria-label="Salir del caso">‹</button><div><span class="cn">${C.zone === 'review' ? 'Repaso' : 'Caso ' + (C.idx + 1)}</span><h2>${esc(title)}</h2></div></div>`;
  if (C.phase === 'intro') {
    return `<main class="screen case-screen" style="--zc:${color}">${head}
      <div class="intro card"><div class="who-big" aria-hidden="true">${who}</div><p>${storyText()}</p>${locksHTML()}
      <button class="btn big primary" data-a="startQ">Abrir el cofre</button></div></main>`;
  }
  if (C.phase === 'done') {
    const r = C.result, last = C.zone === 'stage' && C.idx === 9;
    const nextOpen = C.zone !== 'review' && C.idx < 9 && unlocked(p, C.zone, C.idx + 1);
    return `<main class="screen case-screen" style="--zc:${color}">${head}
      <div class="done card"><div class="burst" aria-hidden="true">🎁</div>
      <h2>${last ? '¡La música ha vuelto a la isla!' : '¡Caso resuelto!'}</h2>
      ${last ? '<p>El Gato Silencio ya sabe bailar y ahora toca el tambor con todos. ¡Gracias por salvar Isla Melodía!</p>' : ''}
      <div class="stars" aria-label="${r.stars} estrellas">${'★'.repeat(r.stars)}<span>${'☆'.repeat(3 - r.stars)}</span></div>
      <p class="gain">+${r.gain} notas ♪</p>
      ${r.gift ? `<div class="gift"><span aria-hidden="true">${r.gift}</span><div><b>¡Has rescatado a un nuevo amigo: ${ITEM[r.gift].n}!</b><br>Está en tu mochila. Colócalo en tu isla.</div></div>` : ''}
      ${C.mistakes ? `<p class="fine">Las preguntas que fallaste volverán en el Repaso del búho.</p>` : '<p class="fine">¡Sin ningún fallo! Eres una detective de primera.</p>'}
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
      ? `<div class="fb ok"><b>${C.praise} Candado abierto 🔓</b>${q.x ? `<p>${esc(q.x)}</p>` : ''}<button class="btn big primary" data-a="next">Continuar</button></div>`
      : `<div class="fb ko"><b>¡Casi! La respuesta es: <span class="ans" lang="${q.lang}">${esc(corr)}</span></b>${q.x ? `<p>${esc(q.x)}</p>` : ''}
         <p class="fine">${q.retry ? 'La guardo en el Repaso del búho.' : 'Te la volveré a preguntar dentro de un momento.'}</p><button class="btn big primary" data-a="next">Continuar</button></div>`;
  }
  return h + '</section>';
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
    <div class="island-wrap ${party ? 'party' : ''} ${lights ? 'lights' : ''}">
      <div class="island" role="group" aria-label="Tu isla">${tiles}</div>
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
    <h2 class="hello">Copia el baile 💃</h2>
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

function vRest(p) {
  const min = Math.round((p?.time.ms || 0) / 60000);
  return `<main class="screen center">
    <div class="rest-moon" aria-hidden="true">🌙</div>
    <h2>¡Hora de descansar, ${esc(p?.name || '')}!</h2>
    <p class="sub">Hoy has jugado ${min} minutos. Tus animales se van a dormir y te esperan mañana con más misterios.</p>
    <button class="btn big" data-a="go" data-v="profiles">Cambiar de jugadora</button>
    <button class="btn ghost" data-a="go" data-v="parent">🔒 Zona de papá</button>
  </main>`;
}

/* ---------- Zona de papá ---------- */
function vParent() {
  const st = V.stage || (S.pin ? 'enter' : 'create');
  if (st !== 'panel') {
    const title = st === 'create' ? 'Crea un PIN de 4 cifras' : 'Escribe el PIN';
    return `<main class="screen center">
      <button class="back abs" data-a="go" data-v="${S.profiles.length ? 'profiles' : 'setup'}" aria-label="Volver">‹</button>
      <div class="isle-mark small" aria-hidden="true">🔒</div><h2>Zona de papá</h2><p class="sub">${title}</p>
      <div class="pindots ${V.bad ? 'shake' : ''}" aria-label="${(V.pin || '').length} de 4 cifras">${[0, 1, 2, 3].map(i => `<i class="${(V.pin || '').length > i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="keypad pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="pin" data-v="${n}">${n}</button>`).join('')}<span></span><button data-a="pin" data-v="0">0</button><button data-a="pin" data-v="del" aria-label="Borrar">⌫</button></div>
      ${st === 'create' ? '<p class="fine">Este PIN protege los ajustes y el progreso. Las niñas no lo necesitan para jugar.</p>' : ''}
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
      <div class="pp-head"><span class="pav">${p.avatar}</span><div><h3>${esc(p.name)}</h3><span class="fine">${p.grade}.º · ${totalSolved(p) + solvedIn(p, 'stage')}/50 casos · ♪ ${p.notes} · hoy ${mins} min · ${dueReviews(p).length} en repaso</span></div></div>
      ${subj}
      <h4>Temas para reforzar</h4>
      ${w.length ? `<ul class="weak">${w.map(x => `<li><span>${SUBJECTS[x.z].icon} ${esc(TOPIC_NAMES[x.t] || cap(x.t))}</span><b>${x.pct} %</b><small>${x.n} resp.</small></li>`).join('')}</ul>` : '<p class="fine">Aún no hay suficientes respuestas (o todo va de maravilla).</p>'}
      <details><summary>Ajustes de ${esc(p.name)}</summary>
        <label for="pf-name-${p.id}">Nombre</label><input id="pf-name-${p.id}" data-pf="name" data-id="${p.id}" value="${esc(p.name)}" maxlength="14">
        <label for="pf-grade-${p.id}">Curso</label><select id="pf-grade-${p.id}" data-pf="grade" data-id="${p.id}">${[3, 4, 5, 6].map(g => `<option value="${g}" ${p.grade === g ? 'selected' : ''}>${g}.º de Primaria</option>`).join('')}</select>
        <span class="lbl">Animal</span><div class="avs">${AVATARS.map(a => `<button class="avb ${p.avatar === a ? 'on' : ''}" data-a="pfAv" data-v="${p.id}|${a}">${a}</button>`).join('')}</div>
        <div class="row wrap">
          <button class="btn small" data-a="gift10" data-v="${p.id}">🎁 Regalar 10 notas</button>
          <button class="btn small" data-a="more15" data-v="${p.id}">⏱ +15 min hoy</button>
          ${conf === 'reset:' + p.id ? `<button class="btn small danger" data-a="doReset" data-v="${p.id}">Sí, borrar su progreso</button><button class="btn ghost small" data-a="noConfirm">No</button>` : `<button class="btn ghost small" data-a="confirm" data-v="reset:${p.id}">Reiniciar progreso</button>`}
          ${conf === 'del:' + p.id ? `<button class="btn small danger" data-a="doDel" data-v="${p.id}">Sí, eliminar a ${esc(p.name)}</button><button class="btn ghost small" data-a="noConfirm">No</button>` : `<button class="btn ghost small" data-a="confirm" data-v="del:${p.id}">Eliminar jugadora</button>`}
        </div>
      </details>
    </section>`;
  };
  return `<main class="screen">
    <div class="zhead"><button class="back" data-a="go" data-v="profiles" aria-label="Salir">‹</button><span class="zi" aria-hidden="true">🔒</span><div><h2>Zona de papá</h2><p>Progreso y ajustes</p></div></div>
    ${S.profiles.map(profCard).join('')}
    <section class="card">
      <h3>Ajustes generales</h3>
      <label for="set-limit">Tiempo máximo de juego al día (por jugadora)</label>
      <select id="set-limit" data-set="limit">${[0, 20, 30, 45, 60, 90].map(m => `<option value="${m}" ${S.limit === m ? 'selected' : ''}>${m ? m + ' minutos' : 'Sin límite'}</option>`).join('')}</select>
      <label class="check"><input type="checkbox" id="set-sound" data-set="sound" ${S.sound ? 'checked' : ''}> Efectos de sonido</label>
      <div class="row wrap">
        ${S.profiles.length < 4 ? '<button class="btn small" data-a="addProfile">➕ Añadir jugadora</button>' : ''}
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
    case 'case': h = topbar(p) + vCase(p); break;
    case 'map': h = topbar(p) + vMap(p) + nav('map'); break;
    case 'zone': h = topbar(p) + vZone(p) + nav('map'); break;
    case 'island': h = topbar(p) + vIsland(p) + nav('island'); break;
    case 'dance': h = topbar(p) + vDance(p) + nav('dance'); break;
    default: h = vProfiles();
  }
  app.innerHTML = h;
  app.dataset.view = V.name;
  if (V.name === 'case' && C && C.phase === 'q' && C.cur.auto && !C.cur.spoken) {
    C.cur.spoken = true; setTimeout(() => speak(C.cur.say, 'en'), 300);
  }
}

let toastT = null;
function toast(msg) {
  const t = document.getElementById('toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ============================================================
   Acciones
   ============================================================ */
const ACT = {
  go(v, b) { if (v === 'zone' && b.dataset.z) { go('zone', { zone: b.dataset.z }); return; } if (v === 'profiles') S.active = null, save(); go(v); },
  setupAv(v) { const [i, a] = v.split('|'); SETUP[+i].avatar = a; render(); },
  setupDone() {
    SETUP.forEach((s, i) => { const n = s.name.trim() || `Jugadora ${i + 1}`; S.profiles.push(newProfile(n, s.grade, s.avatar)); });
    save(); go('profiles'); toast('¡Listo! Elige quién juega primero.');
  },
  choose(v) { S.active = v; save(); go('map'); },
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
  next() { if (C.opened >= C.need) finishCase(); else nextQ(); render(); window.scrollTo(0, 0); },
  speak() { const q = C.cur; speak(q.say || q.q, q.say ? 'en' : q.lang); },
  fiesta() { MUS.on ? stopFiesta() : startFiesta(); render(); },
  tab(v) { V.tab = v; render(); },
  buy(v) {
    const p = P(), it = ITEM[v]; if (!it || p.notes < it.p) return;
    p.notes -= it.p; p.inv[v] = (p.inv[v] || 0) + 1; V.sel = v; V.tile = null; save(); sfx.coin();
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
      const st = V.stage || (S.pin ? 'enter' : 'create');
      if (st === 'create') { S.pin = V.pin; save(); V.stage = 'panel'; V.pin = ''; toast('PIN guardado. ¡No lo olvides!'); }
      else if (V.pin === S.pin) { V.stage = 'panel'; V.pin = ''; }
      else { V.pin = ''; V.bad = true; }
    }
    render();
  },
  pfAv(v) { const [id, a] = v.split('|'); const p = S.profiles.find(x => x.id === id); if (p) { p.avatar = a; save(); render(); } },
  gift10(v) { const p = S.profiles.find(x => x.id === v); p.notes += 10; save(); toast(`${p.name} recibe 10 notas ♪`); render(); },
  more15(v) { const p = S.profiles.find(x => x.id === v); if (p.time.day === dayStr()) p.time.ms = Math.max(0, p.time.ms - 15 * 60000); save(); toast(`${p.name} tiene 15 minutos más hoy.`); render(); },
  confirm(v) { V.confirm = v; render(); },
  noConfirm() { V.confirm = null; render(); },
  doReset(v) { const p = S.profiles.find(x => x.id === v); const fresh = newProfile(p.name, p.grade, p.avatar); Object.assign(p, fresh, { id: p.id }); V.confirm = null; save(); toast('Progreso reiniciado.'); render(); },
  doDel(v) { S.profiles = S.profiles.filter(x => x.id !== v); if (S.active === v) S.active = null; V.confirm = null; save(); render(); },
  addProfile() { S.profiles.push(newProfile(`Jugadora ${S.profiles.length + 1}`, 3, pick(AVATARS))); save(); render(); toast('Jugadora añadida. Cambia su nombre en sus ajustes.'); },
  changePin() { V.stage = 'create'; V.pin = ''; render(); },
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
      d.profiles.forEach(fixProfile); S = d; S.active = null; save(); toast('Copia restaurada.'); V = { name: 'parent', stage: 'panel' }; render();
    } catch (e) { toast('Ese texto no es una copia válida. Cópialo completo e inténtalo otra vez.'); }
  },
};

app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = ACT[b.dataset.a]; if (f) f(b.dataset.v, b, e);
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.setup != null) { const s = SETUP[+t.dataset.setup]; if (t.dataset.f === 'grade') s.grade = +t.value; else s.name = t.value; }
  if (t.dataset.pf) { const p = S.profiles.find(x => x.id === t.dataset.id); if (p) { p[t.dataset.pf] = t.dataset.pf === 'grade' ? +t.value : t.value.slice(0, 14); save(); } }
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.setup != null && t.dataset.f === 'grade') SETUP[+t.dataset.setup].grade = +t.value;
  if (t.dataset.pf === 'grade') { const p = S.profiles.find(x => x.id === t.dataset.id); if (p) { p.grade = +t.value; save(); } }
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

if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) { /* nada */ } }
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic|claudeusercontent/.test(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
render();
