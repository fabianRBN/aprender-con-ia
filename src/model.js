import { topics } from './topics.js';

export const VERSION = 4;
export const REWARDS = ['Elegir el cuento del curso', 'Diploma de exploración'];
const VIEWS = ['preguntar', 'respuesta', 'no-conectado', 'repasar', 'trivia', 'premios'];
export function today(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guayaquil', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
export function createState(day = today()) {
  return { version: VERSION, day, role: 'alumno', view: 'preguntar', history: [], current: null, plan: [], index: 0, solved: [], selection: null, feedback: null, notice: false, age: 10, grade: 5, institution: 'Escuela de demostración', notices: true, awards: {}, claims: [], pickingReward: false, requested: false, redeemed: false, reward: REWARDS[0] };
}
export const totalPoints = s => Object.values(s.awards).reduce((sum, n) => sum + n, 0);
export const reviewPoints = s => s.solved.length * 10;
export const availablePoints = s => totalPoints(s) - s.claims.reduce((sum, claim) => sum + claim.cost, 0);
export const currentClaim = s => s.claims.at(-1) || null;
function syncClaim(s) {
  const c = currentClaim(s);
  s.requested = !!c && !s.pickingReward;
  s.redeemed = s.requested && c.status === 'validated';
  s.reward = c?.label || REWARDS[0];
}
export function rollDay(s, day = today()) {
  if (s.day === day) return false;
  Object.assign(s, { day, view: 'preguntar', history: [], current: null, plan: [], index: 0, solved: [], selection: null, feedback: null, notice: false });
  return true;
}
export function snapshot(s) {
  // Preserve only topic identifiers, never free-text questions.
  return { version: VERSION, day: s.day, role: s.role, view: s.view === 'no-conectado' ? 'preguntar' : s.view, history: s.history.map(h => h.key), current: s.current ? { key: s.current.key } : null, plan: s.plan, index: s.index, solved: s.solved, age: s.age, grade: s.grade, institution: s.institution, notices: s.notices, awards: s.awards, claims: s.claims, pickingReward: s.pickingReward };
}
export function hydrate(data, day = today()) {
  const s = createState(day);
  if (!data || data.version !== VERSION) return s;
  s.day = /^\d{4}-\d{2}-\d{2}$/.test(data.day) ? data.day : day;
  if (['alumno', 'docente', 'familia'].includes(data.role)) s.role = data.role;
  if (VIEWS.includes(data.view)) s.view = data.view;
  s.history = (Array.isArray(data.history) ? data.history : []).filter(k => Object.hasOwn(topics, k)).slice(-200).map(key => ({ key, q: topics[key].prompt }));
  if (data.current && Object.hasOwn(topics, data.current.key)) s.current = { key: data.current.key, q: topics[data.current.key].prompt };
  if (Array.isArray(data.plan) && data.plan.length === 3 && data.plan.every(p => p && Object.hasOwn(topics, p.key) && Number.isInteger(p.q) && p.q >= 0 && p.q < topics[p.key].questions.length)) s.plan = data.plan.map(p => ({ key: p.key, q: p.q }));
  s.index = Number.isInteger(data.index) && data.index >= 0 && data.index <= 2 ? data.index : 0;
  s.solved = s.plan.length ? [...new Set(Array.isArray(data.solved) ? data.solved : [])].filter(n => [0, 1, 2].includes(n)) : [];
  for (const field of ['age', 'grade']) {
    const min = field === 'age' ? 5 : 1, max = field === 'age' ? 12 : 7;
    if (Number.isInteger(data[field]) && data[field] >= min && data[field] <= max) s[field] = data[field];
  }
  if (typeof data.institution === 'string') s.institution = data.institution.trim().slice(0, 100) || s.institution;
  s.notices = data.notices !== false;
  if (data.awards && typeof data.awards === 'object' && !Array.isArray(data.awards)) {
    for (const [id, value] of Object.entries(data.awards).slice(-1098)) if (/^\d{4}-\d{2}-\d{2}:[012]$/.test(id) && value === 10) s.awards[id] = 10;
  }
  if (Array.isArray(data.claims)) {
    const seen = new Set();
    for (const c of data.claims.slice(-366)) {
      if (!c || typeof c.id !== 'string' || !/^DEMO-\d{3,6}$/.test(c.id) || seen.has(c.id) || !REWARDS.includes(c.label) || !['pending', 'validated'].includes(c.status) || c.cost !== 30) continue;
      if ((s.claims.length + 1) * 30 > totalPoints(s)) break;
      s.claims.push({ id: c.id, label: c.label, cost: 30, status: c.status }); seen.add(c.id);
    }
  }
  s.pickingReward = data.pickingReward === true;
  if (s.view === 'trivia' && !s.plan.length) s.view = 'repasar';
  // Do not treat a corrupted local record as a solved question without its award.
  s.solved = s.solved.filter(n => s.awards[`${s.day}:${n}`] === 10);
  if (s.plan.length && s.solved.includes(s.index)) { s.selection = topics[s.plan[s.index].key].questions[s.plan[s.index].q].a; s.feedback = true; }
  syncClaim(s); rollDay(s, day); return s;
}
export function addQuestion(s, key, q) {
  if (!Object.hasOwn(topics, key)) return false;
  s.history.push({ key, q: String(q).slice(0, 280) }); s.history = s.history.slice(-200);
  s.current = { key, q: String(q).slice(0, 280) }; s.view = 'respuesta'; s.notice = false; return true;
}
export function startReview(s) {
  if (s.plan.length) return true;
  const keys = [...new Set(s.history.map(h => h.key))];
  if (!keys.length) return false;
  for (let round = 0; s.plan.length < 3; round++) for (const key of keys) { if (s.plan.length === 3) break; s.plan.push({ key, q: round % topics[key].questions.length }); }
  s.index = 0; s.selection = null; s.feedback = null; return true;
}
export function checkAnswer(s) {
  if (!s.plan.length || !Number.isInteger(s.selection)) return false;
  const item = s.plan[s.index], q = topics[item.key].questions[item.q];
  if (s.selection < 0 || s.selection >= q.o.length) return false;
  s.feedback = s.selection === q.a;
  if (s.feedback) {
    if (!s.solved.includes(s.index)) s.solved.push(s.index);
    s.awards[`${s.day}:${s.index}`] = 10;
  }
  return s.feedback;
}
export function nextQuestion(s) {
  if (!s.solved.includes(s.index)) return false;
  if (s.index < 2) { s.index++; s.view = 'trivia'; } else s.view = 'repasar';
  s.selection = null; s.feedback = null; return true;
}
export function requestReward(s, label) {
  if (!REWARDS.includes(label) || availablePoints(s) < 30 || s.claims.some(c => c.status === 'pending')) return false;
  const id = `DEMO-${String(s.claims.length + 1).padStart(3, '0')}`;
  s.claims.push({ id, label, cost: 30, status: 'pending' }); s.pickingReward = false; syncClaim(s); return true;
}
export function validateReward(s) {
  const c = currentClaim(s); if (!c || c.status !== 'pending') return false;
  c.status = 'validated'; syncClaim(s); return true;
}
export function showRewardChoices(s) { s.pickingReward = true; syncClaim(s); }
