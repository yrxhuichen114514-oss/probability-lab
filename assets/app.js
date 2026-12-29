/* 概率论刷题室 · app */
'use strict';

/* ================= 基础工具 ================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η',
  theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ',
  pi: 'π', varpi: 'ϖ', rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ',
  phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ',
  Psi: 'Ψ', Omega: 'Ω'
};
const OPS = {
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', pm: '±', mp: '∓',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftrightarrow: '⇔',
  infty: '∞', sum: '∑', prod: '∏', int: '∫', iint: '∬', oint: '∮',
  cdot: '·', times: '×', div: '÷', ast: '∗', star: '⋆',
  sim: '∼', approx: '≈', equiv: '≡', cong: '≅', propto: '∝',
  ldots: '…', cdots: '⋯', dots: '…',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇',
  cup: '∪', cap: '∩', setminus: '\\', emptyset: '∅', varnothing: '∅',
  forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨',
  because: '∵', therefore: '∴', perp: '⊥', parallel: '∥', angle: '∠',
  partial: '∂', nabla: '∇', prime: '′', degree: '°',
  max: 'max', min: 'min', lim: 'lim', ln: 'ln', log: 'log', exp: 'exp',
  sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan',
  det: 'det', dim: 'dim', mod: 'mod', gcd: 'gcd',
  quad: ' ', qquad: '　'
};

function mathHTML(input) {
  let s = esc(input ?? '');
  s = s.replace(/\\text\{([^{}]*)\}/g, '$1');
  s = s.replace(/\\mathrm\{([^{}]*)\}/g, '$1');
  s = s.replace(/\\mathbf\{([^{}]*)\}/g, '<strong>$1</strong>');
  s = s.replace(/\\operatorname\{([^{}]*)\}/g, '$1');
  s = s.replace(/\\overline\{([^{}]*)\}/g, '<span class="overline">$1</span>');
  s = s.replace(/\\boxed\{([^{}]*)\}/g, '<span class="boxed">$1</span>');
  // 分式（支持最多 3 层简单嵌套）
  for (let i = 0; i < 3; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  }
  s = s.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, '<span class="sqrt">√<span class="rad">$1</span></span>');
  s = s.replace(/\\sqrt\[([^\]]*)\]\{([^{}]*)\}/g, '<span class="sqrt"><sup>$1</sup>√<span class="rad">$2</span></span>');
  // cases 环境
  s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (m, body) => {
    const rows = body.split(/\\\\/).map((r) => r.trim()).filter(Boolean)
      .map((r) => `<span class="case-row">${r.replace(/&/g, '').trim()}</span>`).join('');
    return `<span class="cases">${rows}</span>`;
  });
  s = s.replace(/\\begin\{array\}\{[^}]*\}([\s\S]*?)\\end\{array\}/g, (m, body) => body.split(/\\\\/).join('<br>'));
  // 上下标
  for (let i = 0; i < 2; i++) {
    s = s.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>');
    s = s.replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>');
  }
  s = s.replace(/\^([A-Za-z0-9+\-*/=])/g, '<sup>$1</sup>');
  s = s.replace(/_([A-Za-z0-9+\-*/=])/g, '<sub>$1</sub>');
  // 命令
  s = s.replace(/\\([A-Za-z]+)/g, (m, name) => {
    if (GREEK[name]) return GREEK[name];
    if (OPS[name] !== undefined) return OPS[name];
    return m.slice(1);
  });
  s = s.replace(/\\([{}%$&#_])/g, '$1');
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/\\[,;:!]/g, ' ');
  s = s.replace(/\\\\/g, '<br>');
  s = s.replace(/\n/g, '<br>');
  return `<span class="math">${s}</span>`;
}

function fmt(input) {
  let s = mathHTML(input);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return s;
}

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.2"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6h.09A1.7 1.7 0 0 0 10 3.04V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09A1.7 1.7 0 0 0 20.96 10H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14 5l2-2"/><path d="M20 20v-4h-4"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M4 3h16"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/>',
  sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9Z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="m7 15 4-4 3 3 5-6"/>',
  play: '<path d="m7 4 13 8-13 8z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
};

function icon(name, size = 18, cls = '') {
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

function toast(msg, ms = 2200) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), ms);
}

function modal({ title, body, ok = '确定', cancel = '取消', onOk, wide = false }) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-mask" id="modal-mask"><div class="modal" style="${wide ? 'width:min(760px,100%)' : ''}">
    <div class="between"><h3>${esc(title)}</h3><button class="icon-btn" data-close>${icon('x', 16)}</button></div>
    <div class="mt12">${body}</div>
    <div class="modal-actions">${cancel ? `<button class="btn" data-close>${esc(cancel)}</button>` : ''}<button class="btn accent" id="modal-ok">${esc(ok)}</button></div>
  </div></div>`;
  const close = () => { root.innerHTML = ''; };
  $$('[data-close]', root).forEach((b) => b.onclick = close);
  $('#modal-mask', root).onclick = (e) => { if (e.target.id === 'modal-mask') close(); };
  $('#modal-ok', root).onclick = async () => {
    if (onOk) { const keep = await onOk(); if (keep === false) return; }
    close();
  };
  return close;
}

function copyText(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const ta = document.createElement('textarea');
  ta.value = text; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  ta.remove();
  return Promise.resolve();
}

function download(filename, text, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ================= 状态 ================= */
const S = {
  data: null,
  progress: null,
  settings: null,
  practice: null,
  exam: null,
  photo: null,
  timer: null,
  qIndex: null,
  filter: { chapter: 'all', type: 'all', status: 'all' }
};

const LS_PROGRESS = 'prob.progress.v1';
const LS_SETTINGS = 'prob.settings.v1';
const SS_PRACTICE = 'prob.practice.v1';

function defaultProgress() {
  return { answers: {}, wrong: {}, fav: {}, chapters: {}, exams: {}, stats: { days: {}, totalCorrect: 0, totalDone: 0 } };
}
function defaultSettings() {
  return {
    api: { endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini', key: '' },
    rememberPass: true,
    lastExam: null
  };
}
function loadLocal() {
  try { S.progress = Object.assign(defaultProgress(), JSON.parse(localStorage.getItem(LS_PROGRESS) || '{}')); }
  catch (e) { S.progress = defaultProgress(); }
  S.progress.answers ||= {}; S.progress.wrong ||= {}; S.progress.fav ||= {};
  S.progress.chapters ||= {}; S.progress.exams ||= {}; S.progress.stats ||= { days: {}, totalCorrect: 0, totalDone: 0 };
  S.progress.stats.days ||= {};
  try { S.settings = Object.assign(defaultSettings(), JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}')); }
  catch (e) { S.settings = defaultSettings(); }
  S.settings.api ||= defaultSettings().api;
  try { S.practice = JSON.parse(sessionStorage.getItem(SS_PRACTICE) || 'null'); } catch (e) { S.practice = null; }
}
function saveProgress() {
  try { localStorage.setItem(LS_PROGRESS, JSON.stringify(S.progress)); } catch (e) {}
}
function saveSettings() {
  try { localStorage.setItem(LS_SETTINGS, JSON.stringify(S.settings)); } catch (e) {}
}
function savePractice() {
  try { sessionStorage.setItem(SS_PRACTICE, JSON.stringify(S.practice)); } catch (e) {}
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function markDay() {
  const k = todayKey();
  if (!S.progress.stats.days[k]) {
    S.progress.stats.days[k] = 1;
    saveProgress();
  }
}
function streak() {
  let n = 0;
  const d = new Date();
  for (;;) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (S.progress.stats.days[k]) { n++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return n;
}

/* ================= 加密与加载 ================= */
const b64ToBytes = (b64) => {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

async function deriveKey(pass, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: iter || 210000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
  );
}

async function fetchPayload() {
  const res = await fetch('data/content.enc.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('内容文件加载失败（' + res.status + '）');
  return res.json();
}

async function decryptWithKey(key, payload) {
  const ct = b64ToBytes(payload.ct);
  const tag = b64ToBytes(payload.tag);
  const iv = b64ToBytes(payload.iv);
  const all = new Uint8Array(ct.length + tag.length);
  all.set(ct, 0); all.set(tag, ct.length);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, all);
  return JSON.parse(new TextDecoder().decode(plain));
}

async function unlockWithPass(pass) {
  const payload = await fetchPayload();
  const key = await deriveKey(pass, b64ToBytes(payload.salt), payload.iter);
  const data = await decryptWithKey(key, payload);
  return { data, key };
}

/* IndexedDB 存 CryptoKey，避免每次输入口令 */
function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('prob-theory', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('keys'); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbGet(k) {
  try {
    const db = await Promise.race([idbOpen(), new Promise((_, rej) => setTimeout(() => rej(new Error('idb timeout')), 1500))]);
    return await Promise.race([
      new Promise((resolve, reject) => {
        const tx = db.transaction('keys', 'readonly');
        const req = tx.objectStore('keys').get(k);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('idb get timeout')), 1500))
    ]);
  } catch (e) { return null; }
}
async function idbPut(k, v) {
  try {
    const db = await idbOpen();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('keys', 'readwrite');
      tx.objectStore('keys').put(v, k);
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
  } catch (e) {}
}
async function idbDel(k) {
  try {
    const db = await idbOpen();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('keys', 'readwrite');
      tx.objectStore('keys').delete(k);
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
  } catch (e) {}
}

/* ================= 索引 ================= */
function buildIndex() {
  if (S.qIndex) return S.qIndex;
  const map = new Map();
  for (const ex of S.data.exams) {
    for (const sec of ex.sections) {
      for (const q of sec.questions) {
        map.set(q.id, { ...q, examId: ex.id, examNo: ex.no, examTitle: ex.title, sectionId: sec.id, sectionTitle: sec.title, sectionType: sec.type });
      }
    }
  }
  S.qIndex = map;
  return map;
}
function allQuestions() { return Array.from(buildIndex().values()); }
function objectiveQuestions(exam) {
  return exam.sections.filter((s) => s.type === 'fill' || s.type === 'choice').flatMap((s) => s.questions);
}
function qById(id) { return buildIndex().get(id); }
function chapterById(id) { return S.data.chapters.find((c) => c.id === id); }
function examById(id) { return S.data.exams.find((e) => e.id === id); }

function sectionScore(exam) {
  return exam.sections.reduce((n, s) => n + (s.questions ? s.questions.length * (s.perScore || 0) : 0), 0);
}
function examObjectiveCount(exam) { return objectiveQuestions(exam).length; }

/* ================= 判题 ================= */
function normalize(s) {
  return String(s ?? '')
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248))
    .replace(/[，。；：、]/g, (c) => ({ '，': ',', '。': '.', '；': ';', '：': ':', '、': ',' }[c]))
    .replace(/[－−–—]/g, '-')
    .replace(/[×✕]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[（]/g, '(').replace(/[）]/g, ')')
    .replace(/\s+/g, '')
    .replace(/\$/g, '')
    .replace(/\\left|\\right/g, '')
    .replace(/[{}]/g, '')
    .toLowerCase();
}

function numericValue(s) {
  const t = normalize(s).replace(/^=|=/g, '');
  if (/^-?\d+(\.\d+)?$/.test(t)) return parseFloat(t);
  const m = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (m) { const a = parseFloat(m[1]), b = parseFloat(m[2]); if (b !== 0) return a / b; }
  if (/^-?\d+(\.\d+)?e-?\d+$/.test(t)) return parseFloat(t);
  return null;
}

function checkFill(q, value) {
  const v = normalize(value);
  if (!v) return false;
  const cans = [q.answer, ...(q.accepted || [])].filter((x) => x != null).map(normalize);
  if (cans.includes(v)) return true;
  const nv = numericValue(v);
  if (nv !== null) {
    for (const c of cans) {
      const nc = numericValue(c);
      if (nc !== null && Math.abs(nc - nv) < 1e-6) return true;
    }
  }
  // 允许把答案写成 a=..., x=... 形式
  const stripped = v.replace(/^[a-z]=/, '');
  if (cans.some((c) => c.replace(/^[a-z]=/, '') === stripped)) return true;
  return false;
}

function checkAnswer(q, value) {
  if (q.type === 'choice') return String(value || '').trim().toUpperCase() === String(q.answer || '').trim().toUpperCase();
  if (q.type === 'fill') return checkFill(q, value);
  return false;
}

function recordAnswer(q, value, correct, selfScore) {
  const now = Date.now();
  S.progress.answers[q.id] = { value, correct: !!correct, ts: now, selfScore: selfScore ?? null };
  if (q.type === 'fill' || q.type === 'choice') {
    S.progress.stats.totalDone = (S.progress.stats.totalDone || 0) + 1;
    if (correct) S.progress.stats.totalCorrect = (S.progress.stats.totalCorrect || 0) + 1;
  }
  if (correct === false) {
    const w = S.progress.wrong[q.id] || { count: 0, first: now, resolved: false };
    w.count++; w.last = now; w.resolved = false;
    S.progress.wrong[q.id] = w;
  } else if (S.progress.wrong[q.id]) {
    S.progress.wrong[q.id].resolved = true;
  }
  markDay();
  saveProgress();
}
function toggleFav(id) {
  if (S.progress.fav[id]) delete S.progress.fav[id]; else S.progress.fav[id] = Date.now();
  saveProgress();
}

/* ================= 页面骨架 ================= */
const NAV = [
  { id: 'home', href: '#/home', label: '首页', icon: 'home' },
  { id: 'chapters', href: '#/chapters', label: '分章学习', icon: 'book' },
  { id: 'bank', href: '#/bank', label: '题库', icon: 'grid' },
  { id: 'photo', href: '#/photo', label: '拍照批改', icon: 'camera' },
  { id: 'wrong', href: '#/wrong', label: '错题本', icon: 'bookmark' }
];

function sidebar(active) {
  return `<aside class="sidebar">
    <a class="brand" href="#/home">
      <span class="brand-mark">${icon('chart', 22)}</span>
      <span><div class="brand-name">概率论刷题室</div><div class="brand-sub">PROBABILITY LAB</div></span>
    </a>
    <div class="nav-label">学习</div>
    ${NAV.slice(0, 3).map((n) => `<a class="nav-item ${active === n.id ? 'active' : ''}" href="${n.href}">${icon(n.icon)}<span>${n.label}</span></a>`).join('')}
    <div class="nav-label">工具</div>
    ${NAV.slice(3).map((n) => `<a class="nav-item ${active === n.id ? 'active' : ''}" href="${n.href}">${icon(n.icon)}<span>${n.label}</span>${n.id === 'wrong' && Object.keys(S.progress.wrong).length ? `<span class="badge">${Object.keys(S.progress.wrong).filter((id) => !S.progress.wrong[id].resolved).length}</span>` : ''}</a>`).join('')}
    <a class="nav-item ${active === 'settings' ? 'active' : ''}" href="#/settings">${icon('settings')}<span>设置与数据</span></a>
    <div class="sidebar-foot"><span class="lock-dot"></span><span>内容已加密 · 仅本机可读</span></div>
  </aside>`;
}

function bottomNav(active) {
  const items = [
    { id: 'home', href: '#/home', label: '首页', icon: 'home' },
    { id: 'chapters', href: '#/chapters', label: '章节', icon: 'book' },
    { id: 'bank', href: '#/bank', label: '题库', icon: 'grid' },
    { id: 'photo', href: '#/photo', label: '批改', icon: 'camera' },
    { id: 'settings', href: '#/settings', label: '我的', icon: 'user' }
  ];
  return `<nav class="bottom-nav">${items.map((n) => `<a class="${active === n.id ? 'active' : ''}" href="${n.href}">${icon(n.icon, 19)}<span>${n.label}</span></a>`).join('')}</nav>`;
}

function shell(active, inner, opts = {}) {
  return `<div class="shell">${sidebar(active)}<main class="main"><div class="main-inner">
    <div class="topbar">
      <div class="crumb">${opts.crumb || '概率论 · 2026'}</div>
      <div class="top-actions">
        ${opts.actions || ''}
        <a class="icon-btn" href="#/wrong" title="错题本">${icon('bookmark', 17)}</a>
        <a class="icon-btn" href="#/settings" title="设置">${icon('settings', 17)}</a>
      </div>
    </div>
    ${inner}
  </div></main></div>${bottomNav(active)}`;
}

function emptyState(title, sub, action) {
  return `<div class="card pad center" style="padding:46px 20px">
    <div style="width:52px;height:52px;border-radius:16px;background:rgba(38,54,95,.07);display:grid;place-items:center;margin:0 auto 12px;color:var(--indigo)">${icon('folder', 24)}</div>
    <h3 class="serif" style="font-size:19px">${esc(title)}</h3><p class="muted small mt8">${esc(sub)}</p>
    ${action || ''}
  </div>`;
}

/* ================= 首页 ================= */
function renderHome() {
  const qs = allQuestions();
  const obj = qs.filter((q) => q.type === 'fill' || q.type === 'choice');
  const done = obj.filter((q) => S.progress.answers[q.id]).length;
  const correct = obj.filter((q) => S.progress.answers[q.id]?.correct).length;
  const attempted = obj.filter((q) => S.progress.answers[q.id]).length;
  const acc = attempted ? Math.round(correct / attempted * 100) : 0;
  const pct = Math.round(done / Math.max(1, obj.length) * 100);
  const wrongOpen = Object.keys(S.progress.wrong).filter((id) => !S.progress.wrong[id].resolved).length;
  const recent = S.settings.lastExam ? examById(S.settings.lastExam) : null;

  const examCards = S.data.exams.map((ex) => {
    const st = S.progress.exams[ex.id];
    const finished = st?.submitted;
    const p = finished ? Math.min(100, Math.round((st.objectiveScore || 0) / Math.max(1, examObjectiveCount(ex) * 3) * 100)) : 0;
    return `<a class="exam-card ${finished ? 'done' : ''}" href="#/exam/${ex.id}">
      <div class="no">PAPER ${String(ex.no).padStart(2, '0')}</div>
      <h3>模拟试题 ${ex.no}</h3>
      <div class="meta"><span>${examObjectiveCount(ex)} 道客观</span><span>·</span><span>${ex.duration} 分钟</span>${finished ? `<span class="chip green" style="margin-left:auto">${st.objectiveScore ?? 0}/${examObjectiveCount(ex) * 3}</span>` : ''}</div>
      <span class="go">${icon('arrowRight', 13)}</span>
      ${finished ? `<span class="tick">${icon('check', 16)}</span>` : ''}
    </a>`;
  }).join('');

  const chapterCards = S.data.chapters.map((ch) => {
    const qids = obj.filter((q) => q.chapter === ch.id);
    const d = qids.filter((q) => S.progress.answers[q.id]).length;
    const p = qids.length ? Math.round(d / qids.length * 100) : 0;
    return `<a class="chapter-card" href="#/chapter/${ch.id}">
      <div class="ch-no">${esc(ch.kicker)} · ${qids.length} 题</div>
      <h3>${esc(ch.title)}</h3>
      <p>${esc(ch.summary)}</p>
      <div class="bar"><i style="width:${p}%"></i></div>
      <div class="ch-foot"><span>${p}% 已练</span><span>${ch.minutes} 分钟</span></div>
    </a>`;
  }).join('');

  const today = S.progress.stats.days[todayKey()];
  const inner = `
  <section class="hero anim">
    <div class="stamp">内部资料<br><b>7</b>套真卷</div>
    <div class="hero-grid">
      <div>
        <div class="kicker">Probability Theory · 期末冲刺</div>
        <h1 class="mt8">把每一次<em>不确定</em><br>练成确定性。</h1>
        <p class="lead">7 套概率论专业课模拟卷，按章节拆解、逐题精练。填空与单选即时判分，主观题对照标准答案自评；写纸上拍照，也能交给 AI 批改。</p>
        <div class="hero-actions">
          <a class="btn accent lg" href="#/bank">${icon('play', 16)} 开始刷题</a>
          <a class="btn lg" href="${recent ? `#/exam/${recent.id}` : '#/chapters'}">${recent ? '继续上次模拟' : '按章节学习'} ${icon('arrowRight', 15)}</a>
        </div>
      </div>
      <div class="ring-wrap">
        <div class="ring" style="--p:${pct}"><div class="ring-inner"><div class="ring-num">${pct}<span style="font-size:14px">%</span></div><div class="ring-label">总进度</div></div></div>
        <div class="ring-note">已练 ${done} / ${obj.length} 道客观题</div>
      </div>
    </div>
  </section>

  <div class="stat-grid anim">
    <div class="stat"><b>${S.data.exams.length}</b><span>套模拟卷</span></div>
    <div class="stat"><b>${obj.length}</b><span>道客观题</span></div>
    <div class="stat"><b>${acc}%</b><span>当前正确率</span></div>
    <div class="stat"><b>${streak()}</b><span>连续学习天数</span></div>
  </div>

  <div class="section-head"><div><div class="kicker">Mock Papers</div><h2 class="section-title mt8">七套模拟卷</h2></div><a class="btn ghost sm" href="#/bank">全部题目 ${icon('arrowRight', 14)}</a></div>
  <div class="exam-grid anim">${examCards}</div>

  <div class="section-head"><div><div class="kicker">By Chapter</div><h2 class="section-title mt8">按章节攻克</h2></div><a class="btn ghost sm" href="#/chapters">章节目录 ${icon('arrowRight', 14)}</a></div>
  <div class="chapter-grid anim">${chapterCards}</div>

  <div class="feature anim">
    <div class="feature-card">
      <div class="kicker" style="color:#f0a07a">Photo Grading</div>
      <h3 class="mt8">纸上写完，拍一张就批</h3>
      <p>大题写在纸上，拍照上传。配置视觉模型后，会识别你的关键步骤、对照标准解答逐步给分，指出错在哪、漏了哪步；填空的复杂答案也能拍。选择题直接在题库点，不用拍。</p>
      <a class="btn" href="#/photo">${icon('camera', 16)} 去拍照批改</a>
    </div>
    <div class="feature-side">
      <div class="big">${wrongOpen}</div><div class="lbl">待消灭错题</div>
      <div class="divider"></div>
      <div class="today-list">
        <div class="today-item ${today ? 'done' : ''}"><span class="today-dot"></span><span class="small">今日 ${today ? '已学习' : '还没开始'} · ${today ? '保持节奏' : '先做 10 题'}</span></div>
        <div class="today-item"><span class="today-dot" style="background:var(--indigo)"></span><span class="small">建议：先章节，再整卷</span></div>
        <div class="today-item"><span class="today-dot" style="background:var(--amber)"></span><span class="small">错题隔天回看一次</span></div>
      </div>
    </div>
  </div>`;
  return shell('home', inner, { crumb: 'Dashboard / 学习总览' });
}

/* ================= 章节 ================= */
function renderChapters() {
  const obj = allQuestions().filter((q) => q.type === 'fill' || q.type === 'choice');
  const cards = S.data.chapters.map((ch) => {
    const qs = obj.filter((q) => q.chapter === ch.id);
    const done = qs.filter((q) => S.progress.answers[q.id]).length;
    const p = qs.length ? Math.round(done / qs.length * 100) : 0;
    const learned = !!S.progress.chapters[ch.id];
    return `<a class="chapter-card" href="#/chapter/${ch.id}" style="min-height:190px">
      <div class="between"><div class="ch-no">${esc(ch.kicker)}</div>${learned ? `<span class="chip green">${icon('check', 11)} 已学</span>` : `<span class="chip gray">未学</span>`}</div>
      <h3 style="font-size:20px">${esc(ch.title)}</h3>
      <p>${esc(ch.summary)}</p>
      <div class="bar"><i style="width:${p}%"></i></div>
      <div class="ch-foot"><span>${ch.sections.length} 节 · ${qs.length} 道题</span><span>${p}%</span></div>
    </a>`;
  }).join('');
  return shell('chapters', `
    <div class="anim"><div class="kicker">Knowledge Map</div><h1 class="page-title mt8">分章学习</h1><p class="page-sub">先建立框架，再用题目检验。每章末尾都能直接进入对应题库。</p></div>
    <div class="chapter-grid mt24 anim">${cards}</div>
    <div class="card pad mt24 anim"><div class="between wrap"><div><div class="kicker">建议路线</div><h3 class="serif mt8" style="font-size:20px">先 1–2 章打底，再 3–4 章串联，最后 5 章收口</h3><p class="muted small mt8">概率论的失分往往不是公式不会，而是“不知道用哪一个”。每章先看 3 个关键公式，再做 10 道对应题。</p></div><a class="btn primary" href="#/bank">直接刷题 ${icon('arrowRight', 15)}</a></div></div>
  `, { crumb: 'Chapters / 分章学习' });
}

function renderChapter(id) {
  const ch = chapterById(id);
  if (!ch) return shell('chapters', emptyState('没有找到这一章', '请返回章节目录。'), { crumb: 'Chapters' });
  const qs = allQuestions().filter((q) => q.chapter === id);
  const obj = qs.filter((q) => q.type === 'fill' || q.type === 'choice');
  const done = obj.filter((q) => S.progress.answers[q.id]).length;
  const learned = !!S.progress.chapters[id];
  const sections = ch.sections.map((sec) => `
    <section class="note-section">
      <h3>${esc(sec.h)}</h3>
      <div class="note-body">${(sec.body || []).map((p) => `<p>${fmt(p)}</p>`).join('')}</div>
      ${(sec.formulas || []).map((f) => `<div class="formula-box"><div class="fl">${esc(f.label || '公式')}</div><div class="fx">${fmt(f.expr)}</div></div>`).join('')}
      ${(sec.tips || []).length ? `<ul class="tip-list">${sec.tips.map((t) => `<li>${fmt(t)}</li>`).join('')}</ul>` : ''}
      ${sec.example ? `<div class="example"><div class="q"><strong>例.</strong> ${fmt(sec.example.q)}</div><div class="a"><strong>解：</strong>${fmt(sec.example.solution)}</div></div>` : ''}
    </section>`).join('');
  const inner = `
    <div class="chapter-hero anim" data-ch="${esc(ch.kicker)}">
      <div class="kicker" style="color:#f0a07a">${esc(ch.kicker)}</div>
      <h1 class="mt8">${esc(ch.title)}</h1>
      <p>${esc(ch.summary)}</p>
      <div class="chips"><span class="chip">${ch.sections.length} 节</span><span class="chip">${qs.length} 道相关题</span><span class="chip">建议 ${ch.minutes} 分钟</span><span class="chip">已练 ${done}/${obj.length} 道客观</span></div>
    </div>
    <div class="between mt24 wrap">
      <div class="row"><a class="btn sm" href="#/chapters">${icon('arrowLeft', 14)} 返回目录</a>${learned ? `<span class="chip green">${icon('check', 11)} 已标记学习</span>` : ''}</div>
      <div class="row"><button class="btn sm" id="mark-learned">${learned ? '取消“已学”' : '标记为已学'}</button>${obj.length ? `<a class="btn sm primary" href="#/bank?chapter=${id}">练本章题 ${icon('arrowRight', 14)}</a>` : `<span class="chip gray">本章暂无对应模拟题，先看例题</span>`}</div>
    </div>
    <div class="card pad mt16 anim">${sections}
      <div class="keybox">
        <div class="kb"><h4>必须记住</h4><ul>${(ch.keyPoints || []).map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>
        <div class="kb"><h4>高频坑</h4><ul>${(ch.pitfalls || []).map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>
      </div>
    </div>
    <div class="quiz-foot"><a class="btn" href="#/chapters">${icon('arrowLeft', 15)} 章节目录</a>${obj.length ? `<a class="btn accent" href="#/bank?chapter=${id}">做本章练习 ${icon('arrowRight', 15)}</a>` : `<a class="btn" href="#/bank">去题库刷题 ${icon('arrowRight', 15)}</a>`}</div>`;
  return shell('chapters', inner, { crumb: `Chapters / ${esc(ch.title)}`, actions: `<span class="chip gray desktop-only">${esc(ch.kicker)}</span>` });
}

/* ================= 题库 ================= */
function filteredQuestions() {
  let qs = allQuestions();
  const f = S.filter;
  if (f.chapter !== 'all') qs = qs.filter((q) => q.chapter === f.chapter);
  if (f.type !== 'all') qs = qs.filter((q) => q.type === f.type);
  if (f.status === 'undone') qs = qs.filter((q) => !S.progress.answers[q.id]);
  if (f.status === 'wrong') qs = qs.filter((q) => S.progress.wrong[q.id] && !S.progress.wrong[q.id].resolved);
  if (f.status === 'fav') qs = qs.filter((q) => S.progress.fav[q.id]);
  if (f.status === 'done') qs = qs.filter((q) => S.progress.answers[q.id]);
  return qs;
}

function renderBank() {
  const qs = filteredQuestions();
  const total = allQuestions().length;
  const chapterChips = `<span class="chip clickable ${S.filter.chapter === 'all' ? 'active' : ''}" data-f="chapter" data-v="all">全部章节</span>` +
    S.data.chapters.map((c) => `<span class="chip clickable ${S.filter.chapter === c.id ? 'active' : ''}" data-f="chapter" data-v="${c.id}">${esc(c.title)}</span>`).join('');
  const typeChips = [['all', '全部题型'], ['fill', '填空'], ['choice', '单选'], ['calc', '计算'], ['proof', '证明']]
    .map(([v, l]) => `<span class="chip clickable ${S.filter.type === v ? 'active' : ''}" data-f="type" data-v="${v}">${l}</span>`).join('');
  const statusChips = [['all', '全部'], ['undone', '未做'], ['wrong', '错题'], ['fav', '收藏']]
    .map(([v, l]) => `<span class="chip clickable ${S.filter.status === v ? 'active' : ''}" data-f="status" data-v="${v}">${l}</span>`).join('');
  const list = qs.slice(0, 80).map((q) => {
    const a = S.progress.answers[q.id];
    const cls = a ? (a.correct ? 'ok' : 'bad') : '';
    const typeName = { fill: '填空', choice: '单选', calc: '计算', proof: '证明' }[q.type];
    return `<a class="q-row" href="#/q/${q.id}">
      <span class="q-no">${q.examNo}-${q.no ?? ''}</span>
      <span class="grow"><span class="stem">${fmt(q.stem)}</span><span class="tags"><span class="chip gray">${typeName}</span><span class="chip gray">${esc(chapterById(q.chapter)?.title || q.chapter)}</span>${q.optional ? '<span class="chip orange">选做</span>' : ''}</span></span>
      <span class="q-status ${cls}"></span>${icon('chevronRight', 15)}
    </a>`;
  }).join('');
  const inner = `
    <div class="between wrap anim"><div><div class="kicker">Question Bank</div><h1 class="page-title mt8">题库</h1><p class="page-sub">${total} 道题 · 当前筛选 ${qs.length} 道。填空题与单选题可即时判分。</p></div><button class="btn accent" id="practice-filtered">做筛选结果 ${icon('play', 14)}</button></div>
    <div class="card pad mt20 anim">
      <div class="filter-bar" style="border:0;background:transparent;padding:0"><span class="small muted" style="min-width:56px">章节</span><div class="row wrap">${chapterChips}</div></div>
      <div class="divider"></div>
      <div class="filter-bar" style="border:0;background:transparent;padding:0"><span class="small muted" style="min-width:56px">题型</span><div class="row wrap">${typeChips}</div></div>
      <div class="divider"></div>
      <div class="filter-bar" style="border:0;background:transparent;padding:0"><span class="small muted" style="min-width:56px">状态</span><div class="row wrap">${statusChips}</div></div>
    </div>
    <div class="q-list anim">${list || emptyState('没有符合条件的题', '换个筛选条件试试。')}</div>
    ${qs.length > 80 ? `<p class="muted small center mt16">仅显示前 80 道，共 ${qs.length} 道。用筛选缩小范围。</p>` : ''}`;
  return shell('bank', inner, { crumb: 'Question Bank / 题库' });
}

/* ================= 单题 / 练习 ================= */
function startPractice(ids, title = '章节练习') {
  if (!ids.length) return toast('没有可练的题');
  S.practice = { ids, idx: 0, title, submitted: {}, answers: {}, revealed: {}, aiComment: {}, aiGrade: {} };
  savePractice();
  location.hash = '#/practice';
}
function openQuestion(id) {
  S.practice = { ids: [id], idx: 0, title: '单题练习', submitted: {}, answers: {}, revealed: {}, aiComment: {}, aiGrade: {} };
  savePractice();
  location.hash = '#/practice';
}

function practiceCurrent() {
  if (!S.practice) return null;
  return qById(S.practice.ids[S.practice.idx]);
}

function renderPractice() {
  const q = practiceCurrent();
  if (!q) {
    const first = allQuestions()[0];
    if (first) startPractice([first.id], '单题练习');
    return shell('bank', emptyState('还没有开始练习', '去题库选一组题。', `<a class="btn accent mt16" href="#/bank">打开题库</a>`), { crumb: 'Practice' });
  }
  const p = S.practice;
  const total = p.ids.length;
  const qa = S.progress.answers[q.id] || {};
  const submitted = !!p.submitted[q.id] || (qa.value != null && p.ids.length === 1);
  const revealed = !!p.revealed?.[q.id];
  const aiComment = p.aiComment?.[q.id] || '';
  const aiGrade = p.aiGrade?.[q.id];
  const value = p.answers[q.id] ?? qa.value ?? '';
  const correct = qa.correct;
  const typeName = { fill: '填空题', choice: '单选题', calc: '计算题', proof: '证明题' }[q.type];
  let answerBlock = '';
  if (q.type === 'choice') {
    answerBlock = `<div class="options">${(q.options || []).map((o, i) => {
      const L = 'ABCD'[i];
      let cls = '';
      if (submitted) {
        if (L === q.answer) cls = 'correct';
        else if (L === value) cls = 'wrong';
      } else if (L === value) cls = 'selected';
      return `<button class="option ${cls}" data-opt="${L}" ${submitted ? 'disabled' : ''}><span class="letter">${L}</span><span>${fmt(o)}</span></button>`;
    }).join('')}</div>`;
  } else if (q.type === 'fill') {
    if (submitted) answerBlock = '';
    else if (revealed) answerBlock = `<div class="answer-locked">已显示标准答案：<strong class="mono">${esc(q.answer)}</strong></div>`;
    else answerBlock = `<div class="answer-area"><input class="input" id="fill-input" placeholder="可直接输入；复杂公式建议拍照" value="${esc(value)}" autocomplete="off"><button class="btn primary" id="submit-fill">提交</button></div>
      <div class="math-keys"><span>符号</span>${['√','π','∫','≤','≥','≠','±','∞','∑','^','/','(',')'].map((k) => `<button type="button" data-ins="${k}">${k}</button>`).join('')}</div>
      <div class="answer-tools"><button class="btn sm" id="fill-photo-btn">${icon('camera', 14)} 写纸上，拍照批改</button><button class="btn sm" id="fill-reveal-btn">不会，直接看答案</button><span class="tiny muted">复杂公式不用敲，拍照即可</span></div>
      <input type="file" id="fill-photo" accept="image/*" capture="environment" class="hide">
      <div id="fill-photo-result"></div>`;
  } else {
    answerBlock = `<div class="mt16"><div class="small muted mb8">大题先写在纸上，拍下来让 AI 按标准答案逐步对照；也可以直接看参考答案自评。</div><textarea class="textarea" id="calc-note" placeholder="可在这里记下关键步骤（选填，不参与判分）">${esc(p.answers[q.id] || '')}</textarea>
      <div class="answer-tools"><button class="btn sm" id="calc-photo-btn">${icon('camera', 14)} 拍照批改这道题</button><button class="btn sm" id="reveal-solution">查看参考答案</button><span class="tiny muted">写清题号和步骤</span></div>
      <input type="file" id="calc-photo" accept="image/*" capture="environment" class="hide">
      <div id="calc-photo-result"></div>
      ${aiGrade ? `<div class="mt12">${renderGradeCard(q, aiGrade)}</div>` : ''}
    </div>`;
  }
  const showSolution = q.type === 'calc' || q.type === 'proof';
  const feedback = submitted && (q.type === 'fill' || q.type === 'choice') ? `<div class="feedback ${correct ? 'ok' : 'bad'}">
      <h4>${correct ? `${icon('check', 15)} 答对了` : `${icon('x', 15)} 答错了`}<span class="muted tiny" style="font-weight:400">标准答案：<span class="mono">${esc(q.answer)}</span></span></h4>
      ${aiComment ? `<div class="ai-note">${icon('sparkles', 13)} AI 批改：${esc(aiComment)}</div>` : ''}
      <div class="exp">${fmt(q.explanation || (q.solution ? q.solution.split('\n')[0] : '暂无解析'))}</div>
      ${q.type === 'fill' ? `<div class="row mt8 wrap"><button class="btn sm" id="fill-retry">再试一次</button></div>` : ''}
    </div>` : (revealed && q.type === 'fill' ? `<div class="feedback">
      <h4>${icon('book', 15)} 标准答案：<span class="mono">${esc(q.answer)}</span></h4>
      <div class="exp">${fmt(q.explanation || '')}</div>
      <div class="row mt8 wrap"><button class="btn sm primary" data-fill-self="1">我写对了</button><button class="btn sm danger" data-fill-self="0">我写错了</button></div>
    </div>` : '');
  const solutionPanel = showSolution ? `<div class="feedback" id="solution-panel" style="display:${p.reveal ? 'block' : 'none'}">
      <h4>${icon('book', 15)} 参考答案</h4>
      <div class="exp" style="white-space:normal">${fmt(q.solution || q.explanation || '见教材。')}</div>
      <div class="divider"></div>
      <div class="small muted">自评得分（满分 ${q.score || 10} 分）</div>
      <div class="self-score">${[0, 0.4, 0.6, 0.8, 1].map((r) => `<button class="btn sm" data-self="${Math.round((q.score || 10) * r)}">${Math.round((q.score || 10) * r)} 分</button>`).join('')}</div>
      ${qa.selfScore != null ? `<div class="small mt8" style="color:var(--green)">已记录自评：${qa.selfScore} 分</div>` : ''}
    </div>` : '';
  const last = p.idx >= total - 1;
  const inner = `<div class="quiz-wrap">
    <div class="quiz-top">
      <a class="icon-btn" href="#/bank" title="退出">${icon('x', 17)}</a>
      <div class="quiz-progress"><i style="width:${Math.round((p.idx + 1) / total * 100)}%"></i></div>
      <span class="small muted mono">${p.idx + 1}/${total}</span>
    </div>
    <div class="card question-card anim">
      <div class="q-head"><span class="q-type">${typeName}</span><span class="chip gray">模拟试题 ${q.examNo} · 第 ${q.no} 题</span><span class="chip gray">${esc(chapterById(q.chapter)?.title || '')}</span><span class="chip orange">${q.score || 3} 分</span>
        <button class="icon-btn" style="margin-left:auto;width:30px;height:30px" id="fav-btn" title="收藏">${S.progress.fav[q.id] ? icon('bookmark', 14) : icon('bookmark', 14)}</button>
      </div>
      <div class="q-stem">${fmt(q.stem)}</div>
      ${answerBlock}
      ${feedback}
      ${solutionPanel}
    </div>
    <div class="quiz-foot">
      <button class="btn" id="prev-q" ${p.idx === 0 ? 'disabled' : ''}>${icon('arrowLeft', 15)} 上一题</button>
      <div class="quiz-nav">
        <button class="btn" id="fav-btn-2">${S.progress.fav[q.id] ? '取消收藏' : '收藏本题'}</button>
        <button class="btn primary" id="next-q">${last ? '完成练习' : '下一题'} ${icon('arrowRight', 15)}</button>
      </div>
    </div>
    <p class="muted tiny center mt12">${p.title} · ${q.examTitle}</p>
  </div>`;
  return shell('bank', inner, { crumb: 'Practice / 练习' });
}

/* ================= 模拟考试 ================= */
function examState(examId) {
  return S.progress.exams[examId];
}
function ensureExam(exam) {
  let st = S.progress.exams[exam.id];
  if (!st || st.submitted) {
    st = { answers: {}, selfScores: {}, startedAt: Date.now(), deadline: Date.now() + exam.duration * 60000, submitted: false, idx: 0 };
    S.progress.exams[exam.id] = st;
    saveProgress();
  }
  if (!st.deadline) st.deadline = Date.now() + exam.duration * 60000;
  S.settings.lastExam = exam.id; saveSettings();
  return st;
}
function allExamQuestions(exam) { return exam.sections.flatMap((s) => s.questions); }

function renderExam(examId) {
  const exam = examById(examId);
  if (!exam) return shell('home', emptyState('没有找到这套卷', '请返回首页。'), {});
  let st = S.progress.exams[examId];
  if (!st) {
    // 介绍页
    const sections = exam.sections.map((s) => `<div class="between" style="padding:9px 0;border-bottom:1px dashed var(--line)"><span class="small">${esc(s.title)}</span><span class="small muted">${s.questions.length} 题 × ${s.perScore} 分</span></div>`).join('');
    const inner = `<div class="card pad anim" style="padding:32px">
      <div class="kicker">Mock Paper ${String(exam.no).padStart(2, '0')}</div>
      <h1 class="page-title mt8">${esc(exam.title)}</h1>
      <p class="page-sub">${esc(exam.note || '')}</p>
      <div class="row wrap mt16"><span class="chip">${exam.duration} 分钟</span><span class="chip">${allExamQuestions(exam).length} 题</span><span class="chip">满分 ${sectionScore(exam)} 分</span><span class="chip orange">客观题 ${examObjectiveCount(exam)} 道</span></div>
      <div class="divider"></div>${sections}
      <div class="row mt20 wrap"><button class="btn accent lg" id="start-exam">开始计时作答 ${icon('play', 15)}</button><a class="btn" href="#/home">稍后再做</a></div>
      <p class="muted tiny mt12">${icon('info', 12)} 中途退出会自动保存；再次进入可继续。计时结束自动交卷。</p>
    </div>`;
    return shell('home', inner, { crumb: `Mock / 模拟试题 ${exam.no}` });
  }
  if (st.submitted) return renderResult(exam, st);

  const qs = allExamQuestions(exam);
  const idx = Math.min(st.idx || 0, qs.length - 1);
  const q = qs[idx];
  const sec = exam.sections.find((s) => s.questions.some((x) => x.id === q.id));
  const val = st.answers[q.id] ?? '';
  const typeName = { fill: '填空题', choice: '单选题', calc: '计算题', proof: '证明题' }[q.type];
  let answerBlock = '';
  if (q.type === 'choice') {
    answerBlock = `<div class="options">${(q.options || []).map((o, i) => {
      const L = 'ABCD'[i];
      return `<button class="option ${val === L ? 'selected' : ''}" data-opt="${L}"><span class="letter">${L}</span><span>${fmt(o)}</span></button>`;
    }).join('')}</div>`;
  } else if (q.type === 'fill') {
    answerBlock = `<div class="answer-area"><input class="input" id="fill-input" placeholder="输入答案（考试中不显示对错）" value="${esc(val)}" autocomplete="off"></div><div class="tiny muted mt8">复杂公式可先写在纸上；交卷后到题库本题用“拍照批改”识别。</div>`;
  } else {
    answerBlock = `<div class="mt16"><div class="small muted mb8">主观题请写在纸上，交卷后对照标准答案自评。</div><textarea class="textarea" id="calc-note" placeholder="可记录关键步骤（选填）">${esc(val)}</textarea></div>`;
  }
  const grid = qs.map((x, i) => {
    let cls = st.answers[x.id] ? 'answered' : '';
    if (i === idx) cls += ' current';
    return `<button class="q-cell ${cls}" data-jump="${i}">${i + 1}</button>`;
  }).join('');
  const remaining = Math.max(0, st.deadline - Date.now());
  const inner = `<div class="exam-layout">
    <div>
      <div class="between mb12 wrap">
        <div class="row"><a class="icon-btn" href="#/home" title="退出">${icon('arrowLeft', 17)}</a><div><div class="small muted">${esc(exam.title)}</div><div class="small">第 ${idx + 1} / ${qs.length} 题 · ${esc(sec.title)}</div></div></div>
        <div class="row"><span class="timer" id="exam-timer">--:--</span><button class="btn sm" id="submit-exam">交卷</button></div>
      </div>
      <div class="card question-card anim">
        <div class="q-head"><span class="q-type">${typeName}</span><span class="chip gray">第 ${q.no} 题</span><span class="chip orange">${q.score || sec.perScore || 0} 分</span></div>
        <div class="q-stem">${fmt(q.stem)}</div>
        ${answerBlock}
      </div>
      <div class="quiz-foot"><button class="btn" id="prev-q" ${idx === 0 ? 'disabled' : ''}>${icon('arrowLeft', 15)} 上一题</button><button class="btn primary" id="next-q">${idx === qs.length - 1 ? '最后一题' : '下一题'} ${icon('arrowRight', 15)}</button></div>
    </div>
    <aside class="card exam-side">
      <div class="between"><span class="small" style="font-weight:700">答题卡</span><span class="tiny muted">${Object.keys(st.answers).length}/${qs.length}</span></div>
      <div class="q-grid">${grid}</div>
      <div class="divider"></div>
      <div class="exam-note">${icon('clock', 12)} 剩余时间到 0 自动交卷。<br>${icon('info', 12)} 填空/单选自动判分；计算/证明交卷后可到题库本题拍照批改。</div>
      <button class="btn accent block mt12" id="submit-exam-2">交卷并看结果</button>
    </aside>
  </div>`;
  return shell('home', inner, { crumb: `Mock / ${esc(exam.title)}` });
}

function startExamTimer(exam, st) {
  if (S.timer) clearInterval(S.timer);
  const tick = () => {
    const el = $('#exam-timer');
    if (!el) { clearInterval(S.timer); S.timer = null; return; }
    const left = Math.max(0, st.deadline - Date.now());
    const m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000);
    el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    el.classList.toggle('warn', left < 10 * 60000);
    if (left <= 0) { clearInterval(S.timer); S.timer = null; submitExam(exam, true); }
  };
  tick();
  S.timer = setInterval(tick, 1000);
}

function saveExamAnswer(exam, qid, val) {
  const st = S.progress.exams[exam.id];
  if (!st) return;
  st.answers[qid] = val;
  saveProgress();
}

function submitExam(exam, auto = false) {
  const st = S.progress.exams[exam.id];
  if (!st || st.submitted) return;
  st.submitted = true; st.submittedAt = Date.now();
  let objectiveScore = 0, objectiveTotal = 0;
  for (const sec of exam.sections) {
    for (const q of sec.questions) {
      if (q.type === 'fill' || q.type === 'choice') {
        objectiveTotal += q.score || sec.perScore || 3;
        const correct = checkAnswer(q, st.answers[q.id]);
        st.results ||= {};
        st.results[q.id] = correct;
        if (correct) objectiveScore += q.score || sec.perScore || 3;
        recordAnswer(q, st.answers[q.id] || '', correct);
      }
    }
  }
  st.objectiveScore = objectiveScore;
  st.objectiveTotal = objectiveTotal;
  st.selfScores ||= {};
  saveProgress();
  if (auto) toast('时间到，已自动交卷');
  location.hash = `#/exam/${exam.id}/result`;
}

function renderExamAiPanel(q, g) {
  return `<div class="exam-ai-panel">
    <div class="between wrap"><span class="chip ${g.score >= g.maxScore ? 'green' : (g.score > 0 ? 'orange' : 'red')}">AI 批改 ${g.score}/${g.maxScore} 分</span><span class="verdict ${g.verdict}">${verdictLabel(g.verdict)}</span></div>
    ${g.studentText ? `<div class="student-work"><span class="tiny muted">你的解答（识别）</span><br>${esc(g.studentText).replace(/\n/g, '<br>')}</div>` : ''}
    ${g.errors.length ? `<div class="grade-errors"><b>错误点</b><ul>${g.errors.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>` : ''}
    ${g.missing.length ? `<div class="grade-missing"><b>缺少的步骤</b><ul>${g.missing.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>` : ''}
    ${g.comment ? `<div class="grade-comment"><b>总评：</b>${fmt(g.comment)}</div>` : ''}
    ${g.correctApproach ? `<div class="grade-approach"><b>正确思路：</b>${fmt(g.correctApproach)}</div>` : ''}
    <div class="small mt8"><a href="#/q/${q.id}" style="color:var(--accent)">看原题与标准答案</a></div>
  </div>`;
}

function renderExamSubjectivePanel(exam, st, subjective) {
  return `<div class="card pad mt16"><div class="between wrap"><h3 class="serif" style="font-size:19px">主观题评分</h3><span class="small muted">可以拍照让 AI 按标准答案批改，也可以手动点分数</span></div>
    <div class="mt12" style="display:grid;gap:10px">${subjective.map((q) => {
      const g = st.aiGrades?.[q.id];
      const self = st.selfScores?.[q.id];
      return `<div class="exam-sub-row">
        <div class="grow"><div class="small">第 ${q.no} 题 · ${esc(q.sectionTitle || '')}</div><div class="tiny muted" style="margin:3px 0 4px">${esc(String(q.stem || '').slice(0, 70))}${String(q.stem || '').length > 70 ? '…' : ''}</div><div class="tiny muted">满分 ${q.score || 10} · <a href="#/q/${q.id}" style="color:var(--accent)">打开题目与答案</a>${g ? ` · <span style="color:var(--green)">AI 已批 ${g.score}/${g.maxScore}</span>` : ''}</div></div>
        <div class="row wrap exam-sub-controls"><div class="self-score" style="margin:0">${[0, .4, .6, .8, 1].map((r) => `<button class="btn sm ${self === Math.round((q.score || 10) * r) ? 'primary' : ''}" data-self-exam="${q.id}" data-score="${Math.round((q.score || 10) * r)}">${Math.round((q.score || 10) * r)}</button>`).join('')}</div><button type="button" class="btn accent sm" data-exam-photo="${q.id}">${icon('camera', 14)} 拍照批改</button></div>
        <input type="file" id="exam-photo-${q.id}" accept="image/*" capture="environment" class="hide">
        <div id="exam-grade-${q.id}"></div>
        ${g ? renderExamAiPanel(q, g) : ''}
      </div>`;
    }).join('')}</div></div>`;
}

function renderResult(exam, st) {
  const qs = allExamQuestions(exam);
  const subjective = qs.filter((q) => q.type === 'calc' || q.type === 'proof');
  const selfTotal = subjective.reduce((n, q) => n + (st.selfScores?.[q.id] || 0), 0);
  const subMax = subjective.reduce((n, q) => n + (q.score || 10), 0);
  const total = (st.objectiveScore || 0) + selfTotal;
  const objectiveTotal = st.objectiveTotal || examObjectiveCount(exam) * 3;
  const rows = qs.map((q, i) => {
    const isObj = q.type === 'fill' || q.type === 'choice';
    const ok = st.results?.[q.id];
    const self = st.selfScores?.[q.id];
    return `<a class="q-row" href="#/q/${q.id}">
      <span class="q-no">${i + 1}</span><span class="grow"><span class="stem">${fmt(q.stem)}</span><span class="tags"><span class="chip gray">${esc(q.sectionTitle || '')}</span>${isObj ? `<span class="chip ${ok ? 'green' : 'red'}">${ok ? '对' : '错'} · ${q.answer}</span>` : `<span class="chip ${self != null ? 'green' : 'gray'}">${st.aiGrades?.[q.id] ? 'AI' : '自评'} ${self ?? '—'}/${q.score || 10}</span>`}</span></span>${icon('chevronRight', 15)}</a>`;
  }).join('');
  const inner = `
    <div class="result-hero anim">
      <div><div class="kicker" style="color:#f0a07a">Result · ${esc(exam.title)}</div><div class="row mt12" style="align-items:flex-end;gap:10px"><div class="result-score">${total}</div><div style="padding-bottom:8px;opacity:.7">/ ${sectionScore(exam)} 分</div></div><p style="color:rgba(247,242,231,.65);font-size:12.5px;margin-top:8px">客观题 ${st.objectiveScore || 0}/${objectiveTotal} · 主观题（AI/自评） ${selfTotal}/${subMax}</p></div>
      <div style="display:grid;gap:8px;min-width:170px"><a class="btn" href="#/exam/${exam.id}/review" style="background:#f7f2e7;color:var(--indigo);border-color:#f7f2e7">${icon('list', 15)} 逐题复盘</a><button class="btn" id="retake-exam" style="background:transparent;color:#f7f2e7;border-color:rgba(255,255,255,.3)">${icon('refresh', 15)} 重做这套</button></div>
    </div>
    <div class="grid result-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px">
      <div class="card pad"><div class="kicker">客观题</div><div class="serif" style="font-size:30px;margin-top:4px">${st.objectiveScore || 0}<span class="muted" style="font-size:14px"> / ${objectiveTotal}</span></div><div class="small muted mt8">填空与单选已自动判分</div></div>
      <div class="card pad"><div class="kicker">主观题</div><div class="serif" style="font-size:30px;margin-top:4px">${selfTotal}<span class="muted" style="font-size:14px"> / ${subMax}</span></div><div class="small muted mt8">按参考答案自评，或逐题拍照让 AI 批改</div></div>
    </div>
    ${subjective.length ? renderExamSubjectivePanel(exam, st, subjective) : ''}
    <div class="section-head"><h2 class="section-title">逐题复盘</h2><span class="small muted">${qs.length} 题</span></div>
    <div class="q-list">${rows}</div>
    <div class="quiz-foot"><a class="btn" href="#/home">${icon('home', 15)} 回首页</a><a class="btn accent" href="#/bank">继续刷题 ${icon('arrowRight', 15)}</a></div>`;
  return shell('home', inner, { crumb: `Result / ${esc(exam.title)}` });
}

function renderExamReview(examId) {
  const exam = examById(examId);
  const st = examState(examId);
  if (!exam) return shell('home', emptyState('没有找到这套卷', ''), {});
  const qs = allExamQuestions(exam);
  const inner = `<div class="between wrap"><div><div class="kicker">Review</div><h1 class="page-title mt8">${esc(exam.title)} · 逐题复盘</h1></div><a class="btn" href="#/exam/${exam.id}/result">${icon('arrowLeft', 14)} 回成绩</a></div>
    <div class="q-list mt20">${qs.map((q, i) => {
      const val = st?.answers?.[q.id];
      const isObj = q.type === 'fill' || q.type === 'choice';
      const ok = isObj ? checkAnswer(q, val) : null;
      return `<div class="card pad anim" style="padding:18px">
        <div class="q-head"><span class="q-type">第 ${i + 1} 题 · ${ { fill: '填空', choice: '单选', calc: '计算', proof: '证明' }[q.type] }</span>${isObj ? `<span class="chip ${ok ? 'green' : 'red'}">${ok ? '答对' : '答错'}</span>` : ''}<a class="btn ghost sm" style="margin-left:auto" href="#/q/${q.id}">单题重做</a></div>
        <div class="q-stem">${fmt(q.stem)}</div>
        ${isObj ? `<div class="feedback ${ok ? 'ok' : 'bad'}"><div class="ans">你的答案：<strong>${esc(val || '（空）')}</strong> · 标准答案：<strong>${esc(q.answer)}</strong></div><div class="exp">${fmt(q.explanation || '')}</div></div>` : `<div class="feedback"><div class="exp">${fmt(q.solution || '')}</div></div>`}
      </div>`;
    }).join('')}</div>`;
  return shell('home', inner, { crumb: 'Review / 逐题复盘' });
}

/* ================= 错题本 ================= */
function renderWrong() {
  const wrongIds = Object.keys(S.progress.wrong).filter((id) => !S.progress.wrong[id].resolved);
  const favIds = Object.keys(S.progress.fav);
  const tab = S.wrongTab || 'wrong';
  const ids = tab === 'wrong' ? wrongIds : favIds;
  const list = ids.map((id) => qById(id)).filter(Boolean).map((q) => `<a class="q-row" href="#/q/${q.id}"><span class="q-no">${q.examNo}-${q.no}</span><span class="grow"><span class="stem">${fmt(q.stem)}</span><span class="tags"><span class="chip gray">${esc(chapterById(q.chapter)?.title || '')}</span><span class="chip red">错 ${S.progress.wrong[q.id]?.count || 0} 次</span></span></span>${icon('chevronRight', 15)}</a>`).join('');
  const inner = `<div class="between wrap"><div><div class="kicker">Mistake Book</div><h1 class="page-title mt8">错题本</h1><p class="page-sub">错题会自动收录；重做答对后标记为已解决。收藏夹长期保存。</p></div>${tab === 'wrong' && wrongIds.length ? `<button class="btn accent" id="practice-wrong">重做错题 ${icon('play', 14)}</button>` : ''}</div>
    <div class="filter-bar mt20" style="border:0;background:transparent;padding:0"><span class="chip clickable ${tab === 'wrong' ? 'active' : ''}" data-tab="wrong">待解决 ${wrongIds.length}</span><span class="chip clickable ${tab === 'fav' ? 'active' : ''}" data-tab="fav">收藏 ${favIds.length}</span></div>
    <div class="q-list mt12">${list || emptyState(tab === 'wrong' ? '错题本是空的' : '还没有收藏', tab === 'wrong' ? '做几道题，错的会自动进来。' : '在题目卡片右上角点收藏。')}</div>`;
  return shell('wrong', inner, { crumb: 'Mistakes / 错题本' });
}

/* ================= 拍照批改 ================= */
function renderPhoto() {
  const cfg = S.settings.api;
  const hasKey = !!cfg.key;
  if (!S.photo) S.photo = { images: [], examId: 'exam1', range: 'mixed', selected: null };
  S.photo.examId ||= 'exam1';
  S.photo.range ||= 'mixed';
  const examOptions = S.data.exams.map((e) => `<option value="${e.id}" ${e.id === S.photo.examId ? 'selected' : ''}>模拟试题 ${e.no}</option>`).join('');
  const ranges = [
    ['mixed', '大题 + 填空（推荐）'],
    ['subjective', '只批大题（计算 / 证明）'],
    ['fill', '只批填空题'],
    ['choice', '只批单选题（一般不用）']
  ];
  const rangeOptions = ranges.map(([v, l]) => `<option value="${v}" ${v === S.photo.range ? 'selected' : ''}>${l}</option>`).join('');
  const inner = `<div class="kicker">Photo Grading</div><h1 class="page-title mt8">拍照批改</h1><p class="page-sub">大题写在纸上，拍下来，AI 会按标准答案分步对照、指出错误并给分；填空的复杂答案也可以拍。选择题直接在题库点选，不用拍。如果这套卷已交卷，批改分数会同步回模拟考试成绩。</p>
    <div class="card pad mt20 anim" style="border-left:4px solid ${hasKey ? 'var(--green)' : 'var(--amber)'}">
      <div class="between wrap"><div class="row"><span style="color:${hasKey ? 'var(--green)' : 'var(--amber)'}">${icon(hasKey ? 'check' : 'info', 20)}</span><div><div style="font-weight:700;font-size:13.5px">${hasKey ? '视觉模型已配置' : '还没有配置视觉模型 API'}</div><div class="small muted mt4">${hasKey ? esc(cfg.model) + ' · ' + esc(cfg.endpoint.replace(/^https?:\/\//, '').split('/')[0]) : '不配置也能用：上传照片后对照标准答案手动自评。'}</div></div></div><a class="btn sm" href="#/settings">${hasKey ? '修改配置' : '去配置'}</a></div>
    </div>
    <div class="grid photo-grid mt16" style="display:grid;grid-template-columns:1.1fr .9fr;gap:14px">
      <div class="card pad anim">
        <div class="photo-controls mb12">
          <label><span>套卷</span><select class="select" id="photo-exam">${examOptions}</select></label>
          <label><span>批改范围</span><select class="select" id="photo-range">${rangeOptions}</select></label>
        </div>
        <div id="photo-q-picker" class="q-picker"></div>
        <input type="file" id="photo-file" accept="image/*" capture="environment" multiple class="hide">
        <div class="dropzone" id="dropzone"><div class="dz-icon">${icon('camera', 24)}</div><div style="font-weight:700;font-size:13.5px">拍照或选择图片</div><div class="small muted mt4">大题写清题号和步骤；多题可拍一张整页</div></div>
        <div class="thumbs" id="thumbs"></div>
        <div class="row mt16 wrap"><button class="btn accent" id="grade-btn" ${hasKey ? '' : 'disabled'}>${icon('sparkles', 15)} 开始 AI 批改</button><button class="btn" id="manual-btn">手动对照自评</button><button class="btn ghost" id="clear-photo">清空</button></div>
        <p class="muted tiny mt12">${icon('lock', 12)} 图片仅存在当前页面内存中，刷新即清除；不会上传到本站服务器。</p>
      </div>
      <div class="card pad anim"><div class="kicker">How it works</div><h3 class="serif mt8" style="font-size:18px">大题批改</h3><div class="today-list mt12"><div class="today-item"><span class="today-dot"></span><span class="small"><strong>1.</strong> 选套卷，勾选要批的题号</span></div><div class="today-item"><span class="today-dot" style="background:var(--indigo)"></span><span class="small"><strong>2.</strong> 拍下手写步骤（可多张）</span></div><div class="today-item"><span class="today-dot" style="background:var(--amber)"></span><span class="small"><strong>3.</strong> AI 逐步对照标准答案，指出错在哪、漏了哪步、给多少分</span></div></div><div class="divider"></div><div class="small muted">选择题不用拍：题库里点选项就即时判分。填空简单答案直接输入；复杂公式用单题「写纸上，拍照批改」。</div></div>
    </div>
    <div id="photo-results" class="mt20"></div>`;
  return shell('photo', inner, { crumb: 'Camera / 拍照批改' });
}

function photoRangeQuestions(ex, range) {
  if (!ex) return [];
  const types = range === 'subjective' ? ['calc', 'proof'] : (range === 'mixed' ? ['fill', 'calc', 'proof'] : [range]);
  return ex.sections.filter((s) => types.includes(s.type)).flatMap((s) => s.questions);
}

function photoQuestions() {
  const ex = examById($('#photo-exam')?.value || S.photo?.examId || 'exam1');
  const range = $('#photo-range')?.value || S.photo?.range || 'mixed';
  let qs = photoRangeQuestions(ex, range);
  if (Array.isArray(S.photo?.selected)) qs = qs.filter((q) => S.photo.selected.includes(q.id));
  return qs;
}

function photoTypeName(t) { return { fill: '填空', choice: '单选', calc: '计算', proof: '证明' }[t] || t; }

function renderPhotoPicker() {
  const wrap = $('#photo-q-picker');
  if (!wrap) return;
  const ex = examById($('#photo-exam')?.value || S.photo?.examId || 'exam1');
  const range = $('#photo-range')?.value || S.photo?.range || 'mixed';
  const all = photoRangeQuestions(ex, range);
  if (!Array.isArray(S.photo.selected)) S.photo.selected = all.map((q) => q.id);
  const selected = new Set(S.photo.selected);
  wrap.innerHTML = `<div class="between wrap mb8"><span class="small muted">批改题目（只选你实际拍到的题）</span><div class="row"><button type="button" class="btn ghost sm" id="pick-all">全选</button><button type="button" class="btn ghost sm" id="pick-none">清空</button></div></div>
    <div class="q-picker-row">${all.map((q) => `<button type="button" class="q-pick ${selected.has(q.id) ? 'active' : ''}" data-pick="${q.id}"><b>${q.no}</b><span>${photoTypeName(q.type)}</span></button>`).join('')}</div>`;
  $$('[data-pick]', wrap).forEach((b) => b.onclick = () => {
    const id = b.dataset.pick;
    const set = new Set(S.photo.selected);
    if (set.has(id)) set.delete(id); else set.add(id);
    S.photo.selected = Array.from(set);
    renderPhotoPicker();
  });
  $('#pick-all', wrap).onclick = () => { S.photo.selected = all.map((q) => q.id); renderPhotoPicker(); };
  $('#pick-none', wrap).onclick = () => { S.photo.selected = []; renderPhotoPicker(); };
}

function renderThumbs() {
  const wrap = $('#thumbs');
  if (!wrap) return;
  const imgs = S.photo?.images || [];
  wrap.innerHTML = imgs.map((im, i) => `<div class="thumb"><img src="${im}" alt="答案照片 ${i + 1}"><button data-del="${i}" title="删除">×</button></div>`).join('');
  $$('[data-del]', wrap).forEach((b) => b.onclick = () => { S.photo.images.splice(+b.dataset.del, 1); renderThumbs(); });
}

async function compressImage(file, max = 1800, quality = 0.86) {
  const dataUrl = await new Promise((resolve, reject) => {
    const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(file);
  });
  const img = await new Promise((resolve, reject) => {
    const im = new Image(); im.onload = () => resolve(im); im.onerror = reject; im.src = dataUrl;
  });
  let { width, height } = img;
  const scale = Math.min(1, max / Math.max(width, height));
  width = Math.round(width * scale); height = Math.round(height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

function promptForPhoto(questions) {
  const list = questions.map((q) => ({
    id: q.id, no: q.no, type: q.type, stem: q.stem, options: q.options || null,
    maxScore: q.score || (q.type === 'fill' || q.type === 'choice' ? 3 : 10),
    answer: q.answer, accepted: q.accepted || [],
    solution: q.solution || q.explanation || ''
  }));
  const hasSubjective = questions.some((q) => q.type === 'calc' || q.type === 'proof');
  return `你是严格的大学《概率论》阅卷老师。学生把下面题目的手写解答写在纸上并拍照。请逐题批改。

批改规则：
1. 先识别学生的手写作答。填空题填 studentAnswer；计算/证明题把关键步骤转写到 studentWork（不必逐字，保留公式、积分限、关键推理）。
2. 计算/证明题必须对照参考解答按步骤给分，score 为 0 到 maxScore 的整数或半分。指出具体错误：概念错误、公式用错、积分限错、代数/计算错、逻辑跳步；并列出缺失的关键步骤。
3. 学生方法如果与参考答案不同但数学上正确，照常给满分；只有最终答案对但关键步骤缺失，不能给满分。
4. 填空题数学等价即算正确（如 0.5 与 1/2、2/3 与 0.6667）；score 给 maxScore 或 0。
5. 照片模糊、题号缺失、作答无法辨认：判 unreadable 或 blank，不要猜。
6. 选择题只认 A/B/C/D，但本页一般不会出现。

题目与参考答案（JSON）：
${JSON.stringify(list)}

只输出一个 JSON 对象，不要 Markdown 代码围栏，不要解释。格式：
{"results":[{"id":"e1q11","studentAnswer":"填空题答案","studentWork":"大题的关键步骤转写","score":7,"maxScore":10,"verdict":"correct|partial|wrong|blank|unreadable","errors":["具体错误1","具体错误2"],"missing":["缺失的关键步骤"],"comment":"总评，指出最致命的错误","correctApproach":"正确思路/关键修正，可省略"}]}

必须覆盖上面列表中的每一道题，顺序一致。${hasSubjective ? '这是大题批改，务必逐步骤对照，不要只对最终答案。' : ''}`;
}

function syncExamGrade(q, g) {
  if (q.type !== 'calc' && q.type !== 'proof') return;
  const st = S.progress.exams[q.examId];
  if (!st || !st.submitted) return;
  st.aiGrades ||= {};
  st.selfScores ||= {};
  st.aiGrades[q.id] = g;
  st.selfScores[q.id] = g.score;
  saveProgress();
}

function normalizeGrade(r, q) {
  const maxScore = Number(q.score) || (q.type === 'fill' || q.type === 'choice' ? 3 : 10);
  let verdict = ['correct', 'partial', 'wrong', 'blank', 'unreadable'].includes(r?.verdict) ? r.verdict : 'wrong';
  let score = Number(r?.score);
  if (!Number.isFinite(score)) {
    score = verdict === 'correct' ? maxScore : (verdict === 'partial' ? Math.round(maxScore * 0.6) : 0);
  }
  score = Math.max(0, Math.min(maxScore, score));
  const asArr = (v) => Array.isArray(v) ? v.filter(Boolean).map(String) : (v ? [String(v)] : []);
  return {
    id: q.id,
    verdict,
    score,
    maxScore,
    studentText: String(r?.studentWork || r?.studentAnswer || ''),
    studentAnswer: String(r?.studentAnswer || ''),
    errors: asArr(r?.errors),
    missing: asArr(r?.missing),
    comment: String(r?.comment || ''),
    correctApproach: String(r?.correctApproach || '')
  };
}

function verdictLabel(v) {
  return ({ correct: '正确', partial: '部分正确', wrong: '错误', blank: '未作答', unreadable: '无法识别' })[v] || v;
}

function renderGradeCard(q, g) {
  const isObj = q.type === 'fill' || q.type === 'choice';
  const typeName = photoTypeName(q.type);
  return `<div class="grade-card">
    <div class="g-head"><div class="row"><span class="q-no">${q.no}</span><strong class="small">第 ${q.no} 题</strong><span class="chip gray">${typeName}</span><span class="chip ${g.score >= g.maxScore ? 'green' : (g.score > 0 ? 'orange' : 'red')}">${g.score}/${g.maxScore} 分</span></div><span class="verdict ${g.verdict}">${verdictLabel(g.verdict)}</span></div>
    <div class="g-body">
      ${isObj ? `你的答案：<strong>${esc(g.studentAnswer || '—')}</strong> · 标准答案：<strong>${esc(q.answer)}</strong>` : `<div class="student-work"><span class="tiny muted">你的解答（识别）</span><br>${esc(g.studentText || '—').replace(/\n/g, '<br>')}</div>`}
      ${g.errors.length ? `<div class="grade-errors"><b>错误点</b><ul>${g.errors.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>` : ''}
      ${g.missing.length ? `<div class="grade-missing"><b>缺少的步骤</b><ul>${g.missing.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>` : ''}
      ${g.comment ? `<div class="grade-comment"><b>总评：</b>${fmt(g.comment)}</div>` : ''}
      ${g.correctApproach ? `<div class="grade-approach"><b>正确思路：</b>${fmt(g.correctApproach)}</div>` : ''}
      ${!isObj ? `<details class="std-solution"><summary>展开标准解答</summary><div>${fmt(q.solution || q.answer || '')}</div></details>` : ''}
      <div class="mt8"><a class="btn ghost sm" href="#/q/${q.id}">看原题与标准答案 ${icon('arrowRight', 12)}</a></div>
    </div>
  </div>`;
}

async function callVision(images, prompt, maxTokens = 3000) {
  const cfg = S.settings.api;
  if (!cfg.key) throw new Error('还没有配置 API Key');
  const content = [{ type: 'text', text: prompt }, ...images.map((url) => ({ type: 'image_url', image_url: { url } }))];
  const res = await fetch(cfg.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.key}` },
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0,
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: '你是严谨的概率论阅卷老师。只输出合法 JSON，不输出 Markdown。' },
        { role: 'user', content }
      ]
    })
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`API ${res.status}：${txt.slice(0, 300) || res.statusText}`);
  }
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || data.output?.text || '';
  if (!text) throw new Error('API 没有返回文本');
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('返回内容不是 JSON：' + text.slice(0, 120));
  return JSON.parse(m[0]);
}

async function runPhotoGrade() {
  const qs = photoQuestions();
  const imgs = S.photo?.images || [];
  if (!imgs.length) return toast('先拍照或选择图片');
  if (!qs.length) return toast('先勾选要批改的题号');
  if (!S.settings.api.key) return toast('请先在设置里配置 API Key');
  const box = $('#photo-results');
  box.innerHTML = `<div class="card pad center"><div class="serif" style="font-size:18px">正在识别与分步批改…</div><p class="small muted mt8">已选 ${qs.length} 题。大题会逐步骤对照，通常需要 15–60 秒。</p></div>`;
  try {
    const data = await callVision(imgs, promptForPhoto(qs), 6000);
    const results = Array.isArray(data.results) ? data.results : [];
    if (!results.length) throw new Error('没有识别到结果，请换一张更清晰的照片');
    const map = new Map(results.map((r) => [r.id, r]));
    const graded = qs.map((q) => {
      const g = normalizeGrade(map.get(q.id) || { verdict: 'unreadable', comment: '模型未返回此题' }, q);
      if (g.verdict !== 'blank' && g.verdict !== 'unreadable') {
        const ok = g.verdict === 'correct' || g.score >= g.maxScore * 0.6;
        recordAnswer(q, g.studentText || g.studentAnswer || '', ok, g.score);
        syncExamGrade(q, g);
      }
      return { q, g };
    });
    const totalScore = graded.reduce((n, x) => n + x.g.score, 0);
    const totalMax = graded.reduce((n, x) => n + x.g.maxScore, 0);
    const rows = graded.map((x) => renderGradeCard(x.q, x.g)).join('');
    box.innerHTML = `<div class="between wrap mb12"><div><div class="kicker">Grading Result</div><h2 class="section-title mt8">批改结果</h2><p class="small muted mt4">批改 ${graded.length} 题 · 得分 <strong>${totalScore}/${totalMax}</strong> · 低于 60% 的题已自动进错题本</p></div><button class="btn" id="copy-grade">${icon('download', 14)} 复制结果</button></div><div class="grade-grid">${rows}</div>`;
    $('#copy-grade').onclick = () => copyText(graded.map(({ q, g }) => `第${q.no}题 ${g.score}/${g.maxScore} ${verdictLabel(g.verdict)}${g.errors.length ? ' 错误：' + g.errors.join('；') : ''}${g.comment ? ' 总评：' + g.comment : ''}`).join('\n')).then(() => toast('已复制'));
    setTimeout(() => box.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  } catch (e) {
    box.innerHTML = `<div class="card pad" style="border-left:4px solid var(--red)"><div class="row" style="color:var(--red)">${icon('x', 18)}<strong>批改失败</strong></div><p class="small mt8">${esc(e.message || e)}</p><p class="small muted mt8">常见原因：Key 无效、接口地址不对、模型不支持图片、输出被截断、网络/CORS 限制。可以只选 1 题重试，或点“手动对照自评”。</p></div>`;
  }
}

function manualGrade() {
  const qs = photoQuestions();
  if (!qs.length) return toast('先勾选要批改的题号');
  const box = $('#photo-results');
  box.innerHTML = `<div class="card pad"><div class="between wrap"><div><div class="kicker">Manual Check</div><h2 class="section-title mt8">对照标准答案自评</h2></div><button class="btn sm" id="manual-all-right">全部按满分</button></div><div class="mt12 grade-grid">${qs.map((q) => {
    const isObj = q.type === 'fill' || q.type === 'choice';
    const max = q.score || (isObj ? 3 : 10);
    const buttons = isObj ? `<button class="btn sm" data-manual="${q.id}" data-ok="1">对</button><button class="btn sm danger" data-manual="${q.id}" data-ok="0">错</button>` : [0, .4, .6, .8, 1].map((r) => `<button class="btn sm" data-manual-score="${q.id}" data-score="${Math.round(max * r)}">${Math.round(max * r)}</button>`).join('');
    return `<div class="grade-card"><div class="g-head"><div class="row"><span class="q-no">${q.no}</span><strong class="small">第 ${q.no} 题</strong><span class="chip gray">${photoTypeName(q.type)}</span></div><div class="row">${buttons}</div></div><div class="g-body">${fmt(q.stem)}<br><span class="small muted">标准答案：</span><strong>${esc(q.answer)}</strong><br><a class="small" style="color:var(--accent)" href="#/q/${q.id}">看完整解答</a></div></div>`;
  }).join('')}</div></div>`;
  $$('[data-manual]', box).forEach((b) => b.onclick = () => {
    const q = qById(b.dataset.manual); const ok = b.dataset.ok === '1';
    recordAnswer(q, ok ? q.answer : '', ok, ok ? (q.score || 3) : 0);
    b.closest('.grade-card').style.opacity = '.55';
    toast(ok ? '已记为答对' : '已加入错题本');
  });
  $$('[data-manual-score]', box).forEach((b) => b.onclick = () => {
    const q = qById(b.dataset.manualScore); const score = +b.dataset.score; const max = q.score || 10;
    recordAnswer(q, '（手动自评）', score >= max * 0.6, score);
    b.closest('.grade-card').style.opacity = '.55';
    toast(`已记录 ${score}/${max} 分`);
  });
  $('#manual-all-right').onclick = () => { qs.forEach((q) => recordAnswer(q, q.answer, true, q.score || 3)); toast('已全部按满分记录'); };
}

/* ================= 设置 ================= */
function renderSettings() {
  const p = S.progress;
  const totalDone = Object.keys(p.answers).length;
  const inner = `<div class="kicker">Settings</div><h1 class="page-title mt8">设置与数据</h1><p class="page-sub">所有学习记录只保存在当前浏览器；换设备请用“导出/导入”迁移。</p>
    <div class="grid settings-grid mt20" style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      <div class="card settings-block"><h3>视觉模型 API（拍照批改）</h3><p class="small muted mt4">Key 仅保存在本机 localStorage，不会上传到本站。</p>
        <div class="field mt12"><label>接口地址（完整 .../chat/completions）</label><input class="input" id="api-endpoint" value="${esc(S.settings.api.endpoint)}" placeholder="https://api.openai.com/v1/chat/completions"></div>
        <div class="field"><label>模型名</label><input class="input" id="api-model" value="${esc(S.settings.api.model)}" placeholder="gpt-4o-mini"></div>
        <div class="field"><label>API Key</label><input class="input" id="api-key" type="password" value="${esc(S.settings.api.key)}" placeholder="sk-..."></div>
        <div class="row wrap"><button class="btn primary sm" id="save-api">保存</button><button class="btn sm" id="test-api">测试连接</button><span class="tiny muted">支持 OpenAI 兼容接口</span></div>
      </div>
      <div class="card settings-block"><h3>内容与安全</h3><div class="kv"><span>题库内容</span><span class="chip green">AES-GCM 加密</span></div><div class="kv"><span>访问方式</span><span class="small muted">口令解锁 · 本机记住</span></div><div class="kv"><span>练习记录</span><span class="small muted">${totalDone} 题 · 仅本机</span></div><div class="kv"><span>版本</span><span class="small muted">${esc(S.data.meta?.version || '1.0')}</span></div>
        <div class="row wrap mt12"><button class="btn sm danger" id="lock-site">${icon('lock', 14)} 立即锁定</button><a class="btn sm" href="#/photo">去拍照批改</a></div>
        <p class="muted tiny mt10">锁定后会清除本机保存的密钥，下次需重新输入访问口令。内容不会上传到任何服务器。</p>
      </div>
      <div class="card settings-block"><h3>学习数据</h3><p class="small muted mt4">导出 JSON 备份，可在手机/电脑间迁移。</p><div class="row wrap mt12"><button class="btn sm" id="export-data">${icon('download', 14)} 导出进度</button><button class="btn sm" id="import-btn">${icon('upload', 14)} 导入进度</button><input type="file" id="import-file" accept="application/json" class="hide"></div><div class="divider"></div><button class="btn sm danger" id="clear-data">${icon('trash', 14)} 清空全部学习记录</button></div>
      <div class="card settings-block"><h3>使用说明</h3><ul class="tip-list"><li>填空/单选：输入或点选后即时判分；选择题不用拍照。</li><li>大题：写在纸上拍照，AI 逐步对照标准解答、指出错误并给分；也可看答案自评。</li><li>模拟卷：120 分钟计时，交卷后客观题自动判分。</li><li>拍照批改：需配置支持图片的 OpenAI 兼容模型。</li><li>错题：答错自动收录，重做答对自动标记解决。</li></ul></div>
    </div>
    <div class="card pad mt16"><div class="row" style="color:var(--amber)">${icon('info', 18)}<div class="small"><strong>关于内容保密：</strong>本站题干与答案以密文形式随站点发布，未解锁时无法读取；但任何加密都无法阻止“已解锁的人主动转发”。请勿把访问口令发给他人。原始 PDF 未上传。</div></div></div>`;
  return shell('settings', inner, { crumb: 'Settings / 设置' });
}

/* ================= 锁屏 ================= */
function renderLock(msg = '') {
  $('#app').innerHTML = `<div class="lock-screen"><div class="lock-card card">
    <div class="lock-mark">${icon('lock', 30)}</div>
    <div class="kicker">Private Content</div>
    <h1 class="mt8">概率论刷题室</h1>
    <p>题库内容已加密。输入访问口令后解锁，本机可记住。</p>
    <form class="lock-form" id="lock-form">
      <input class="input" id="lock-pass" type="password" placeholder="访问口令" autocomplete="current-password" autofocus>
      <label class="row small muted" style="justify-content:flex-start;gap:7px"><input type="checkbox" id="lock-remember" checked> 记住此设备（保存密钥到本机）</label>
      <button class="btn accent block" type="submit" id="lock-btn">解锁</button>
      <div class="lock-msg" id="lock-msg">${esc(msg)}</div>
    </form>
    <p class="muted tiny mt16">内容仅用于个人备考，请勿外传。原始 PDF 未包含在网站内。</p>
  </div></div>`;
  $('#lock-form').onsubmit = async (e) => {
    e.preventDefault();
    const pass = $('#lock-pass').value.trim();
    const btn = $('#lock-btn'), msg = $('#lock-msg');
    if (!pass) return;
    btn.disabled = true; btn.textContent = '正在解锁…'; msg.textContent = '';
    try {
      const { data, key } = await unlockWithPass(pass);
      S.data = data;
      if ($('#lock-remember').checked) await idbPut('content-key', key);
      startApp();
    } catch (err) {
      msg.textContent = '口令不对，或内容文件损坏。';
      btn.disabled = false; btn.textContent = '解锁';
      $('#lock-pass').select();
    }
  };
}

/* ================= 启动 / 路由 ================= */
function parseHash() {
  const h = (location.hash || '#/home').replace(/^#\/?/, '');
  const [path, query] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query || '');
  return { parts, params, path };
}

function go(hash) { location.hash = hash; }

function renderRoute() {
  if (!S.data) return;
  const { parts, params } = parseHash();
  const r = parts[0] || 'home';
  let html = '';
  try {
    if (r === 'home') html = renderHome();
    else if (r === 'chapters') html = renderChapters();
    else if (r === 'chapter') html = renderChapter(parts[1]);
    else if (r === 'bank') {
      if (params.get('chapter')) S.filter.chapter = params.get('chapter');
      html = renderBank();
    } else if (r === 'q' && parts[1]) { openQuestion(parts[1]); return; }
    else if (r === 'practice') html = renderPractice();
    else if (r === 'exam') {
      if (parts[2] === 'result') html = renderResult(examById(parts[1]), examState(parts[1]) || {});
      else if (parts[2] === 'review') html = renderExamReview(parts[1]);
      else html = renderExam(parts[1]);
    } else if (r === 'photo') html = renderPhoto();
    else if (r === 'wrong') html = renderWrong();
    else if (r === 'settings') html = renderSettings();
    else html = renderHome();
  } catch (e) {
    console.error(e);
    html = shell('home', emptyState('页面出错了', String(e.message || e)), {});
  }
  const app = $('#app');
  app.innerHTML = html;
  window.scrollTo({ top: 0, behavior: 'instant' });
  afterRender(parts);
}

function afterRender(parts = []) {
  const r = parts[0] || 'home';
  if (S.timer) { clearInterval(S.timer); S.timer = null; }

  // 题库筛选
  $$('[data-f]').forEach((el) => el.onclick = () => {
    S.filter[el.dataset.f] = el.dataset.v;
    renderRoute();
  });
  const pf = $('#practice-filtered');
  if (pf) pf.onclick = () => {
    const qs = filteredQuestions();
    if (!qs.length) return toast('当前筛选没有题');
    startPractice(qs.map((q) => q.id), '题库练习');
  };

  // 章节标记
  const ml = $('#mark-learned');
  if (ml) ml.onclick = () => {
    const id = parseHash().parts[1];
    if (S.progress.chapters[id]) delete S.progress.chapters[id]; else S.progress.chapters[id] = Date.now();
    saveProgress(); renderRoute();
  };

  // 练习
  if (r === 'practice') bindPractice();
  if (r === 'exam') {
    const ex = examById(parseHash().parts[1]);
    const st = S.progress.exams[ex?.id];
    if (ex && st && !st.submitted && parseHash().parts[2] !== 'result' && parseHash().parts[2] !== 'review') startExamTimer(ex, st);
    if (ex && !st && $('#start-exam')) $('#start-exam').onclick = () => { ensureExam(ex); renderRoute(); };
    bindExam(ex);
  }
  if (r === 'exam' && parts[2] === 'result') bindResult();
  if (r === 'photo') bindPhoto();
  if (r === 'wrong') {
    $$('[data-tab]').forEach((el) => el.onclick = () => { S.wrongTab = el.dataset.tab; renderRoute(); });
    const pw = $('#practice-wrong');
    if (pw) pw.onclick = () => startPractice(Object.keys(S.progress.wrong).filter((id) => !S.progress.wrong[id].resolved), '错题重做');
  }
  if (r === 'settings') bindSettings();
}

function bindPractice() {
  const q = practiceCurrent();
  if (!q || !S.practice) return;
  const p = S.practice;
  const submit = (val) => {
    p.answers[q.id] = val;
    p.submitted[q.id] = true;
    const ok = checkAnswer(q, val);
    recordAnswer(q, val, ok);
    savePractice();
    renderRoute();
  };
  $$('[data-opt]').forEach((b) => b.onclick = () => {
    if (p.submitted[q.id]) return;
    submit(b.dataset.opt);
  });
  const sf = $('#submit-fill');
  if (sf) {
    const doSubmit = () => {
      const v = $('#fill-input').value.trim();
      if (!v) return toast('先写个答案');
      submit(v);
    };
    sf.onclick = doSubmit;
    $('#fill-input').onkeydown = (e) => { if (e.key === 'Enter') doSubmit(); };
  }
  $$('[data-ins]').forEach((b) => b.onclick = () => {
    const el = $('#fill-input'); if (!el) return;
    const start = el.selectionStart ?? el.value.length, end = el.selectionEnd ?? start;
    el.value = el.value.slice(0, start) + b.dataset.ins + el.value.slice(end);
    el.setSelectionRange(start + b.dataset.ins.length, start + b.dataset.ins.length);
    el.focus();
  });
  if ($('#fill-reveal-btn')) $('#fill-reveal-btn').onclick = () => {
    p.revealed ||= {}; p.revealed[q.id] = true; savePractice(); renderRoute();
  };
  if ($('#fill-photo-btn')) $('#fill-photo-btn').onclick = () => {
    if (!S.settings.api?.key) {
      modal({ title: '先配置视觉模型', body: '<p class="small">单题拍照批改需要先填一个支持图片的 OpenAI 兼容 API。也可以直接点“不会，直接看答案”自评。</p>', ok: '去设置', cancel: '稍后', onOk: () => { location.hash = '#/settings'; } });
      return;
    }
    $('#fill-photo').click();
  };
  if ($('#fill-photo')) $('#fill-photo').onchange = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const img = await compressImage(f);
    e.target.value = '';
    await gradeFillPhoto(q, img);
  };
  if ($('#calc-photo-btn')) $('#calc-photo-btn').onclick = () => {
    if (!S.settings.api?.key) {
      modal({ title: '先配置视觉模型', body: '<p class="small">大题拍照批改需要先填一个支持图片的 OpenAI 兼容 API。也可以直接看参考答案自评。</p>', ok: '去设置', cancel: '稍后', onOk: () => { location.hash = '#/settings'; } });
      return;
    }
    $('#calc-photo').click();
  };
  if ($('#calc-photo')) $('#calc-photo').onchange = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const img = await compressImage(f);
    e.target.value = '';
    await gradeCalcPhoto(q, img);
  };
  if ($('#fill-retry')) $('#fill-retry').onclick = () => {
    delete S.progress.answers[q.id]; delete p.submitted[q.id]; delete p.revealed?.[q.id]; delete p.aiComment?.[q.id];
    saveProgress(); savePractice(); renderRoute();
  };
  $$('[data-fill-self]').forEach((b) => b.onclick = () => {
    const ok = b.dataset.fillSelf === '1';
    p.submitted[q.id] = true;
    recordAnswer(q, '（看答案自评）', ok);
    savePractice(); renderRoute();
  });
  const rs = $('#reveal-solution');
  if (rs) rs.onclick = () => { p.reveal = true; renderRoute(); };
  $$('[data-self]').forEach((b) => b.onclick = () => {
    const sc = +b.dataset.self;
    const prev = S.progress.answers[q.id] || {};
    S.progress.answers[q.id] = { ...prev, value: p.answers[q.id] || '', correct: sc >= (q.score || 10) * 0.6, selfScore: sc, ts: Date.now() };
    if (sc < (q.score || 10) * 0.6) {
      const w = S.progress.wrong[q.id] || { count: 0, first: Date.now(), resolved: false };
      w.count++; w.last = Date.now(); w.resolved = false; S.progress.wrong[q.id] = w;
    }
    markDay(); saveProgress(); renderRoute();
  });
  const fav = () => { toggleFav(q.id); renderRoute(); };
  if ($('#fav-btn')) $('#fav-btn').onclick = fav;
  if ($('#fav-btn-2')) $('#fav-btn-2').onclick = fav;
  if ($('#prev-q')) $('#prev-q').onclick = () => { if (p.idx > 0) { p.idx--; p.reveal = false; savePractice(); renderRoute(); } };
  if ($('#next-q')) $('#next-q').onclick = () => {
    if (p.idx < p.ids.length - 1) { p.idx++; p.reveal = false; savePractice(); renderRoute(); }
    else {
      const done = p.ids.filter((id) => S.progress.answers[id]).length;
      modal({ title: '练习完成', body: `<p class="small">这组共 ${p.ids.length} 题，已完成 ${done} 题。错题已自动收录。</p>`, ok: '看错题', cancel: '回题库', onOk: () => { location.hash = '#/wrong'; } });
    }
  };
}

async function gradeFillPhoto(q, dataUrl) {
  const box = $('#fill-photo-result');
  if (box) box.innerHTML = `<div class="feedback"><h4>${icon('sparkles', 15)} 正在识别手写作答…</h4><div class="exp">图片只发送给你配置的视觉模型服务，通常 5–20 秒。</div></div>`;
  const prompt = `你是严格的概率论阅卷老师。学生手写了下面这道填空题的答案，并拍成了照片。请识别学生的作答，并与标准答案比对。

题目：${q.stem}
标准答案：${q.answer}
${q.accepted && q.accepted.length ? '可接受写法：' + q.accepted.join('、') : ''}

要求：
- 数学等价即算正确（例如 0.5 与 1/2、2/3 与 0.6667、e^{-1} 与 1/e）。
- 不要猜：字迹无法辨认判 unreadable；没有作答判 blank。
- 只输出一个 JSON 对象，不要 Markdown：
{"studentAnswer":"识别出的学生答案","verdict":"correct|partial|wrong|blank|unreadable","comment":"一句话指出对错原因"}`;
  try {
    const data = await callVision([dataUrl], prompt);
    const r = Array.isArray(data.results) ? data.results[0] : data;
    const verdict = ['correct', 'partial', 'wrong', 'blank', 'unreadable'].includes(r.verdict) ? r.verdict : 'wrong';
    if (verdict === 'blank' || verdict === 'unreadable') {
      if (box) box.innerHTML = `<div class="feedback ${verdict === 'blank' ? 'bad' : ''}"><h4>${icon('camera', 15)} ${verdict === 'blank' ? '没有识别到作答' : '字迹无法辨认'}</h4><div class="exp">${esc(r.comment || '请把答案写大一点、光线亮一点，再拍一张。')}</div><div class="row mt8"><button class="btn sm" id="fill-photo-retry">重拍</button><button class="btn sm" id="fill-fallback">看标准答案自评</button></div></div>`;
      if ($('#fill-photo-retry')) $('#fill-photo-retry').onclick = () => $('#fill-photo').click();
      if ($('#fill-fallback')) $('#fill-fallback').onclick = () => { S.practice.revealed ||= {}; S.practice.revealed[q.id] = true; savePractice(); renderRoute(); };
      return;
    }
    const ok = verdict === 'correct';
    S.practice.answers[q.id] = r.studentAnswer || '（拍照作答）';
    S.practice.submitted[q.id] = true;
    S.practice.aiComment ||= {};
    S.practice.aiComment[q.id] = r.comment || (ok ? '与标准答案一致。' : '与标准答案不一致。');
    recordAnswer(q, S.practice.answers[q.id], ok);
    savePractice();
    renderRoute();
    toast(ok ? '拍照批改：答对了' : '拍照批改：答错了', 2800);
  } catch (e) {
    if (box) box.innerHTML = `<div class="feedback bad"><h4>${icon('x', 15)} 拍照批改失败</h4><div class="exp">${esc(e.message || e)}</div><p class="small muted mt8">可以检查设置里的接口/模型/Key；也可以直接看标准答案自评。</p><div class="row mt8"><button class="btn sm" id="fill-photo-retry">重拍</button><button class="btn sm" id="fill-fallback">看标准答案自评</button></div></div>`;
    if ($('#fill-photo-retry')) $('#fill-photo-retry').onclick = () => $('#fill-photo').click();
    if ($('#fill-fallback')) $('#fill-fallback').onclick = () => { S.practice.revealed ||= {}; S.practice.revealed[q.id] = true; savePractice(); renderRoute(); };
  }
}

async function gradeCalcPhoto(q, dataUrl) {
  const box = $('#calc-photo-result');
  if (box) box.innerHTML = `<div class="feedback"><h4>${icon('sparkles', 15)} 正在逐步批改这道大题…</h4><div class="exp">会识别你的关键步骤，对照标准解答指出错误和缺失步骤，通常 10–30 秒。</div></div>`;
  try {
    const data = await callVision([dataUrl], promptForPhoto([q]), 3200);
    const raw = Array.isArray(data.results) ? data.results[0] : data;
    const g = normalizeGrade(raw || { verdict: 'unreadable' }, q);
    if (g.verdict === 'blank' || g.verdict === 'unreadable') {
      if (box) box.innerHTML = `<div class="feedback bad"><h4>${icon('camera', 15)} ${g.verdict === 'blank' ? '没有识别到作答' : '步骤无法辨认'}</h4><div class="exp">${esc(g.comment || '把题号写大、光线亮一点，再拍一张。')}</div><div class="row mt8"><button class="btn sm" id="calc-photo-retry">重拍</button><button class="btn sm" id="calc-fallback">看参考答案</button></div></div>`;
      if ($('#calc-photo-retry')) $('#calc-photo-retry').onclick = () => $('#calc-photo').click();
      if ($('#calc-fallback')) $('#calc-fallback').onclick = () => { S.practice.reveal = true; renderRoute(); };
      return;
    }
    S.practice.aiGrade ||= {};
    S.practice.aiGrade[q.id] = g;
    S.practice.answers[q.id] = g.studentText;
    recordAnswer(q, g.studentText, g.score >= g.maxScore * 0.6, g.score);
    syncExamGrade(q, g);
    savePractice();
    renderRoute();
    setTimeout(() => { const el = document.querySelector('.grade-card'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 180);
    toast(`批改：${g.score}/${g.maxScore} 分`, 3000);
  } catch (e) {
    if (box) box.innerHTML = `<div class="feedback bad"><h4>${icon('x', 15)} 大题批改失败</h4><div class="exp">${esc(e.message || e)}</div><p class="small muted mt8">可以先只拍一道题重试；也可以直接看参考答案自评。</p><div class="row mt8"><button class="btn sm" id="calc-photo-retry">重拍</button><button class="btn sm" id="calc-fallback">看参考答案</button></div></div>`;
    if ($('#calc-photo-retry')) $('#calc-photo-retry').onclick = () => $('#calc-photo').click();
    if ($('#calc-fallback')) $('#calc-fallback').onclick = () => { S.practice.reveal = true; renderRoute(); };
  }
}

function bindExam(exam) {
  if (!exam) return;
  const st = S.progress.exams[exam.id];
  if (!st || st.submitted) return;
  const qs = allExamQuestions(exam);
  const q = qs[Math.min(st.idx || 0, qs.length - 1)];
  $$('[data-opt]').forEach((b) => b.onclick = () => {
    saveExamAnswer(exam, q.id, b.dataset.opt);
    $$('[data-opt]').forEach((x) => x.classList.toggle('selected', x.dataset.opt === b.dataset.opt));
    renderRoute();
  });
  const fi = $('#fill-input');
  if (fi) {
    fi.oninput = () => { saveExamAnswer(exam, q.id, fi.value); };
    fi.onblur = () => { saveExamAnswer(exam, q.id, fi.value); };
  }
  const cn = $('#calc-note');
  if (cn) cn.oninput = () => saveExamAnswer(exam, q.id, cn.value);
  $$('[data-jump]').forEach((b) => b.onclick = () => { st.idx = +b.dataset.jump; saveProgress(); renderRoute(); });
  if ($('#prev-q')) $('#prev-q').onclick = () => { if ((st.idx || 0) > 0) { st.idx--; saveProgress(); renderRoute(); } };
  if ($('#next-q')) $('#next-q').onclick = () => { if ((st.idx || 0) < qs.length - 1) { st.idx++; saveProgress(); renderRoute(); } else toast('已经是最后一题，可以交卷了'); };
  const askSubmit = () => {
    const unanswered = qs.filter((x) => st.answers[x.id] == null || st.answers[x.id] === '').length;
    modal({ title: '确认交卷？', body: `<p class="small">${unanswered ? `还有 <strong>${unanswered}</strong> 题未作答。` : '所有题都已作答。'}交卷后客观题自动判分，计算/证明题需自评。</p>`, ok: '交卷', cancel: '继续做', onOk: () => submitExam(exam) });
  };
  if ($('#submit-exam')) $('#submit-exam').onclick = askSubmit;
  if ($('#submit-exam-2')) $('#submit-exam-2').onclick = askSubmit;
}

async function gradeExamSubjective(exam, q, dataUrl) {
  const st = S.progress.exams[exam.id];
  if (!st) return;
  const box = $(`#exam-grade-${q.id}`);
  if (box) box.innerHTML = `<div class="feedback"><h4>${icon('sparkles', 15)} 正在逐步批改第 ${q.no} 题…</h4><div class="exp">识别手写步骤、对照标准解答，通常 10–30 秒。</div></div>`;
  try {
    const data = await callVision([dataUrl], promptForPhoto([q]), 3200);
    const raw = Array.isArray(data.results) ? data.results[0] : data;
    const g = normalizeGrade(raw || { verdict: 'unreadable' }, q);
    if (g.verdict === 'blank' || g.verdict === 'unreadable') {
      if (box) box.innerHTML = `<div class="feedback bad"><h4>${icon('camera', 15)} ${g.verdict === 'blank' ? '没有识别到作答' : '步骤无法辨认'}</h4><div class="exp">${esc(g.comment || '把题号写大、光线亮一点，再拍一张。')}</div></div>`;
      return;
    }
    st.aiGrades ||= {};
    st.selfScores ||= {};
    st.aiGrades[q.id] = g;
    st.selfScores[q.id] = g.score;
    recordAnswer(q, g.studentText, g.score >= g.maxScore * 0.6, g.score);
    syncExamGrade(q, g);
    saveProgress();
    renderRoute();
    setTimeout(() => { const el = $(`#exam-grade-${q.id}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 180);
    toast(`第 ${q.no} 题 AI 批改：${g.score}/${g.maxScore} 分`, 3200);
  } catch (e) {
    if (box) box.innerHTML = `<div class="feedback bad"><h4>${icon('x', 15)} 批改失败</h4><div class="exp">${esc(e.message || e)}</div><p class="small muted mt8">可以只拍这一题重试，或直接用手动分数按钮。</p></div>`;
  }
}

function bindResult() {
  const exam = examById(parseHash().parts[1]);
  const st = S.progress.exams[exam?.id];
  if (!exam || !st) return;
  $$('[data-self-exam]').forEach((b) => b.onclick = () => {
    st.selfScores ||= {};
    st.selfScores[b.dataset.selfExam] = +b.dataset.score;
    saveProgress(); renderRoute();
  });
  $$('[data-exam-photo]').forEach((b) => b.onclick = () => {
    if (!S.settings.api?.key) {
      modal({ title: '先配置视觉模型', body: '<p class="small">大题拍照批改需要先填一个支持图片的 OpenAI 兼容 API。也可以直接点分数按钮自评。</p>', ok: '去设置', cancel: '稍后', onOk: () => { location.hash = '#/settings'; } });
      return;
    }
    $(`#exam-photo-${b.dataset.examPhoto}`).click();
  });
  for (const q of allExamQuestions(exam).filter((x) => x.type === 'calc' || x.type === 'proof')) {
    const inp = $(`#exam-photo-${q.id}`);
    if (inp) inp.onchange = async () => {
      const f = inp.files?.[0]; if (!f) return;
      const img = await compressImage(f);
      inp.value = '';
      await gradeExamSubjective(exam, q, img);
    };
  }
  const rt = $('#retake-exam');
  if (rt) rt.onclick = () => modal({
    title: '重做这套卷？', body: '<p class="small">当前成绩会被覆盖，重新开始计时。</p>', ok: '重做', onOk: () => {
      delete S.progress.exams[exam.id]; saveProgress(); location.hash = `#/exam/${exam.id}`;
    }
  });
}

function bindPhoto() {
  if (!S.photo) S.photo = { images: [], examId: 'exam1', range: 'mixed', selected: null };
  S.photo.images ||= [];
  S.photo.examId ||= 'exam1';
  S.photo.range ||= 'mixed';
  const dz = $('#dropzone'), fi = $('#photo-file');
  if (!dz || !fi) return;
  dz.onclick = () => fi.click();
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('drag'); };
  dz.ondragleave = () => dz.classList.remove('drag');
  dz.ondrop = async (e) => {
    e.preventDefault(); dz.classList.remove('drag');
    await addPhotos(Array.from(e.dataTransfer.files || []));
  };
  fi.onchange = async () => { await addPhotos(Array.from(fi.files || [])); fi.value = ''; };
  renderThumbs();
  renderPhotoPicker();
  if ($('#grade-btn')) $('#grade-btn').onclick = runPhotoGrade;
  if ($('#manual-btn')) $('#manual-btn').onclick = manualGrade;
  if ($('#clear-photo')) $('#clear-photo').onclick = () => { S.photo.images = []; renderThumbs(); $('#photo-results').innerHTML = ''; };
  if ($('#photo-exam')) $('#photo-exam').onchange = () => {
    S.photo.examId = $('#photo-exam').value;
    S.photo.selected = null;
    $('#photo-results').innerHTML = '';
    renderPhotoPicker();
  };
  if ($('#photo-range')) $('#photo-range').onchange = () => {
    S.photo.range = $('#photo-range').value;
    S.photo.selected = null;
    $('#photo-results').innerHTML = '';
    renderPhotoPicker();
  };
}

async function addPhotos(files) {
  const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, 6);
  if (!imgs.length) return;
  toast('正在处理图片…');
  for (const f of imgs) {
    try { S.photo.images.push(await compressImage(f)); } catch (e) { console.error(e); }
  }
  renderThumbs();
  toast(`已添加 ${imgs.length} 张`);
}

function bindSettings() {
  const save = () => {
    S.settings.api = { endpoint: $('#api-endpoint').value.trim(), model: $('#api-model').value.trim(), key: $('#api-key').value.trim() };
    saveSettings(); toast('已保存');
  };
  if ($('#save-api')) $('#save-api').onclick = save;
  if ($('#test-api')) $('#test-api').onclick = async () => {
    save();
    const box = $('#api-test-result');
    toast('正在测试…');
    try {
      const r = await fetch(S.settings.api.endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${S.settings.api.key}` },
        body: JSON.stringify({ model: S.settings.api.model, max_tokens: 8, messages: [{ role: 'user', content: '回复 OK' }] })
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      toast('连接成功 ✓');
    } catch (e) { toast('连接失败：' + e.message, 4000); }
  };
  if ($('#lock-site')) $('#lock-site').onclick = async () => {
    await idbDel('content-key'); location.reload();
  };
  if ($('#export-data')) $('#export-data').onclick = () => download(`概率论进度-${todayKey()}.json`, JSON.stringify({ progress: S.progress, settings: { ...S.settings, api: { ...S.settings.api, key: '' } } }, null, 2));
  if ($('#import-btn')) $('#import-btn').onclick = () => $('#import-file').click();
  if ($('#import-file')) $('#import-file').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.progress) { S.progress = Object.assign(defaultProgress(), d.progress); saveProgress(); }
      if (d.settings) { S.settings = Object.assign(defaultSettings(), d.settings); saveSettings(); }
      toast('导入成功'); renderRoute();
    } catch (err) { toast('导入失败：文件格式不对', 3000); }
  };
  if ($('#clear-data')) $('#clear-data').onclick = () => modal({
    title: '清空全部学习记录？', body: '<p class="small">错题、收藏、成绩、自评都会被删除，且无法恢复。建议先导出备份。</p>', ok: '确认清空', onOk: () => {
      S.progress = defaultProgress(); saveProgress(); toast('已清空'); renderRoute();
    }
  });
}

function startApp() {
  buildIndex();
  if (!location.hash) location.hash = '#/home';
  const app = $('#app');
  app.innerHTML = `<div class="lock-screen"><div class="lock-card card"><div class="lock-mark">${icon('chart', 30)}</div><p class="small muted">正在载入题库…</p></div></div>`;
  renderRoute();
  window.addEventListener('hashchange', renderRoute);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

async function boot() {
  loadLocal();
  document.body.innerHTML = `<div id="app"></div><div id="modal-root"></div><div id="toast"></div>`;
  if (!window.crypto?.subtle) {
    document.body.innerHTML = `<div class="lock-screen"><div class="lock-card card"><h1>需要 HTTPS</h1><p>浏览器加密模块不可用。请通过 https 或 localhost 打开本站。</p></div></div>`;
    return;
  }
  // 先显示锁屏，再尝试本机保存的密钥（避免 IndexedDB 卡住时白屏）
  renderLock();
  const key = await idbGet('content-key');
  if (key) {
    try {
      const payload = await fetchPayload();
      S.data = await decryptWithKey(key, payload);
      startApp();
    } catch (e) { await idbDel('content-key'); }
  }
}

boot();
