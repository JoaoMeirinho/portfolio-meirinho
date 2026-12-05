// Progresso do visitante (mecânica semi-gameficada): fases exploradas e skills desbloqueadas.
// Fica só no navegador de quem visita; se o storage falhar, tudo funciona sem memória.
import { chapters } from './content.js';

const KEY = 'jm.visited.v1';
let visited = new Set();
try { visited = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* sem storage */ }

const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...visited])); } catch { /* ignora */ } };

export const explorable = chapters.filter((c) => !c.skillTree);
export const isVisited = (id) => visited.has(id);
export const visitedCount = () => explorable.filter((c) => visited.has(c.id)).length;

/** Marca a fase como explorada. Devolve true na primeira visita. */
export function visit(id) {
  if (visited.has(id)) return false;
  visited.add(id);
  save();
  return true;
}

/** Todas as skills, na ordem das fases, com a fase que as desbloqueia. */
export function allSkills() {
  const seen = new Map();
  for (const c of explorable) for (const t of c.tags) if (!seen.has(t)) seen.set(t, c);
  return [...seen].map(([skill, c]) => ({ skill, chapter: c, unlocked: visited.has(c.id) }));
}

// ---------- toast de conquista ----------
let host = null;
export function toast(title, sub) {
  if (!host) {
    host = document.createElement('div');
    host.className = 'toasts';
    host.setAttribute('role', 'status');
    host.setAttribute('aria-live', 'polite');
    document.body.appendChild(host);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="t-star" aria-hidden="true">✦</span><span><strong></strong><small></small></span>`;
  el.querySelector('strong').textContent = title;
  el.querySelector('small').textContent = sub;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 600); }, 4200);
}
