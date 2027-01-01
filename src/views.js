import { chapters, profile } from './content.js';
import { isVisited, visitedCount, explorable, allSkills } from './progress.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n) => String(n).padStart(2, '0');

// estrela de 4 pontas (marcador do menu): lados côncavos, como um brilho de diamante
// selos oficiais das conquistas (arte intacta) em src/assets/badges/<id>.<ext>; sem arquivo => estrela
const badgeFiles = import.meta.glob('./assets/badges/*.{png,webp,svg,jpg}', { eager: true, query: '?url', import: 'default' });
const badgeUrl = (id) => id && Object.entries(badgeFiles).find(([k]) => k.split('/').pop().replace(/\.\w+$/, '') === id)?.[1];

const STAR = '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 0.5 C12.9 7.6 16.4 11.1 23.5 12 C16.4 12.9 12.9 16.4 12 23.5 C11.1 16.4 7.6 12.9 0.5 12 C7.6 11.1 11.1 7.6 12 0.5 Z" fill="currentColor"/></svg>';

export function homeView() {
  const items = chapters.map((c, i) => `
      <li>
        <a class="menu-item${isVisited(c.id) ? ' is-visited' : ''}" href="#/${c.id}" data-index="${i}">
          <span class="mi-cursor" aria-hidden="true" data-piece data-nosplit></span>
          <span class="mi-star" aria-hidden="true" data-piece data-nosplit>${STAR}</span>
          <span class="mi-label">${esc(c.menu)}</span>
          <span class="mi-meta">${esc(c.kicker.split('·')[1]?.trim() ?? '')}</span>
        </a>
      </li>`).join('');
  const n = visitedCount();
  return `
    <section class="view home" aria-labelledby="home-title">
      <div class="home-id">
        <p class="eyebrow">${esc(profile.role)}</p>
        <h1 id="home-title" class="home-name" tabindex="-1">${esc(profile.name)}</h1>
        <p class="home-tag">${esc(profile.tagline)}${profile.taglineBy ? `<cite class="home-cite">${esc(profile.taglineBy)}</cite>` : ''}</p>
      </div>
      <nav class="menu" aria-label="Etapas">
        <p class="menu-head"><span>Selecione a etapa</span><span class="menu-progress">${n ? `${n}/${explorable.length} exploradas` : ''}</span></p>
        <ol>${items}</ol>
      </nav>
    </section>`;
}

// ---------- camadas da fase ----------
function orbitLayer(c) {
  const metric = c.metric ? `
      <div class="metric">
        <span class="m-value">${esc(c.metric.value)}</span>
        <span class="m-label">${esc(c.metric.label)}</span>
      </div>` : '';
  const a = c.achievement;
  const src = a && badgeUrl(a.badge);
  const icon = src
    ? `<span class="a-medal" aria-hidden="true"><img src="${src}" alt="" width="160" height="160" decoding="async"></span>`
    : `<span class="a-badge" aria-hidden="true">${STAR}</span>`;
  const achInner = `
        ${icon}
        <span><small>Conquista desbloqueada</small><strong>${esc(a?.title ?? '')}</strong>${a?.verify ? '<em>Verificar credencial ↗</em>' : ''}</span>`;
  const ach = !a ? '' : a.verify
    ? `
      <a class="achievement${src ? ' has-medal' : ''}" href="${esc(a.verify)}" target="_blank" rel="noopener" data-piece data-nosplit>${achInner}
      </a>`
    : `
      <div class="achievement${src ? ' has-medal' : ''}" data-piece data-nosplit>${achInner}
      </div>`;
  const tags = c.tags.length ? `
      <p class="unlock-head">Skills desbloqueadas</p>
      <ul class="tags">${c.tags.map((t) => `<li data-piece data-nosplit><span aria-hidden="true">✦</span> ${esc(t)}</li>`).join('')}</ul>` : '';
  return metric + ach + tags;
}

function diskLayer(c) {
  if (!c.star?.length) return '';
  const cards = c.star.map((k) => `
        <div class="star-card">
          ${k.title ? `<p class="sc-title">${esc(k.title)}</p>` : ''}
          <dl>
            <div><dt>Situação</dt><dd>${esc(k.s)}</dd></div>
            <div><dt>Ação</dt><dd>${esc(k.a)}</dd></div>
            <div><dt>Resultado</dt><dd>${esc(k.r)}</dd></div>
          </dl>
        </div>`).join('');
  const deeper = c.dossier ? `
        <a class="horizon" href="#/${c.id}/dossie">
          <span class="h-arc" aria-hidden="true" data-piece data-nosplit></span><span class="h-ring" aria-hidden="true" data-piece data-nosplit></span>
          <span><small>Além do horizonte</small>Descrição completa</span>
          <span class="h-go" aria-hidden="true" data-piece data-nosplit>→</span>
        </a>` : '';
  return `
      <button class="zoom" type="button" aria-expanded="false" aria-controls="disk-${c.id}">
        <span class="z-icon" aria-hidden="true" data-nosplit>◎</span>
        <span class="z-open">Ver mais</span><span class="z-close">Retornar à órbita</span>
        <span class="z-key" aria-hidden="true" data-nosplit>↓</span>
      </button>
      <div class="disk" id="disk-${c.id}" hidden>
        <div class="disk-inner">${cards}${deeper}</div>
      </div>`;
}

// v1.5: player do pitch (src/player.js troca a capa pelo iframe no clique)
function pitchBlock(v) {
  if (!v) return '';
  return `
      <figure class="pitch" data-piece data-nosplit data-video="${esc(v.id)}" data-title="${esc(v.title)}">
        <div class="pt-frame">
          <span class="pt-ring" aria-hidden="true"></span>
          <div class="pt-screen">
            <button class="pt-play" type="button" aria-label="Assistir: ${esc(v.title)}">
              <img class="pt-poster" src="https://i.ytimg.com/vi/${esc(v.id)}/maxresdefault.jpg" alt="" decoding="async" />
              <span class="pt-hole" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 5.8 18 12l-9.5 6.2Z" fill="currentColor"/></svg></span>
            </button>
          </div>
        </div>
        <figcaption><span>${esc(v.label)}</span><a href="${v.href}" target="_blank" rel="noopener">Abrir no YouTube ↗</a></figcaption>
      </figure>`;
}

function linksBlock(links) {
  if (!links) return '';
  return `<ul class="links">${links.map((l) => `
        <li><a href="${l.href}" target="_blank" rel="noopener"><span class="l-label">${esc(l.label)}</span><span class="l-value">${esc(l.value)}</span></a></li>`).join('')}</ul>`;
}

function skillTree() {
  const skills = allSkills();
  const got = skills.filter((s) => s.unlocked).length;
  const rows = explorable.map((c) => {
    const chips = isVisited(c.id)
      ? c.tags.map((t) => `<li class="sk on"><span aria-hidden="true">✦</span> ${esc(t)}</li>`).join('')
      : `<li class="sk off"><a href="#/${c.id}">${c.tags.length} bloqueadas · explorar</a></li>`;
    return `
        <li class="tree-row" data-piece data-nosplit>
          <span class="tr-name">${esc(c.menu)}</span>
          <ul class="tree-list">${chips}</ul>
        </li>`;
  }).join('');
  return `
      <div class="tree">
        <p class="unlock-head">Árvore de skills <span class="tree-count">${got}/${skills.length}</span></p>
        <ol class="tree-rows">${rows}</ol>
        ${got < skills.length ? '<p class="tree-hint">Explore as etapas para desbloquear o resto.</p>' : '<p class="tree-hint">Tudo desbloqueado. Obrigado pela visita.</p>'}
      </div>`;
}

export function chapterView(index) {
  const c = chapters[index];
  const prev = index > 0 ? chapters[index - 1] : null;
  const next = index < chapters.length - 1 ? chapters[index + 1] : null;
  return `
    <article class="view chapter" aria-labelledby="ch-title">
      <a class="back" href="#/"><span data-nosplit aria-hidden="true">◂</span> Menu</a>
      <div class="ch-inner">
        <p class="kicker">${esc(c.kicker)}</p>
        <h2 id="ch-title" class="ch-title" tabindex="-1">${esc(c.title)}</h2>
        <p class="lead">${esc(c.lead)}</p>
        ${pitchBlock(c.video)}
        ${orbitLayer(c)}
        ${diskLayer(c)}
        ${linksBlock(c.links?.filter((l) => l.href !== c.video?.href))}
        ${c.skillTree ? skillTree() : ''}
      </div>
      <nav class="pager" aria-label="Navegação entre etapas">
        ${prev ? `<a href="#/${prev.id}" class="pg-prev" aria-label="Anterior: ${esc(prev.menu)}">◂ <span class="pg-label">${esc(prev.menu)}</span></a>` : '<a href="#/" class="pg-prev">◂ <span class="pg-label">Menu</span></a>'}
        <span class="pg-count">${pad(index + 1)} / ${pad(chapters.length)}</span>
        ${next ? `<a href="#/${next.id}" class="pg-next" aria-label="Próxima: ${esc(next.menu)}"><span class="pg-label">${esc(next.menu)}</span> ▸</a>` : '<span></span>'}
      </nav>
    </article>`;
}

// ---------- além do horizonte (dossiê) ----------
function section(s) {
  let inner = '';
  if (s.p) inner += s.p.map((t) => `<p data-piece data-nosplit>${esc(t)}</p>`).join('');
  if (s.list) inner += `<ul class="d-list">${s.list.map((t) => `<li data-piece data-nosplit>${esc(t)}</li>`).join('')}</ul>`;
  if (s.flow) {
    const row = (label, steps, cls) => `
        <div class="flow ${cls}" data-piece data-nosplit>
          <span class="f-label">${label}</span>
          <ol>${steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
        </div>`;
    inner += row('Antes', s.flow.before, 'f-before') + row('Depois', s.flow.after, 'f-after');
  }
  if (s.loop) {
    inner += `<ol class="loop" data-piece data-nosplit>${s.loop.map((t, i) => `<li style="--i:${i};--n:${s.loop.length}"><span>${esc(t)}</span></li>`).join('')}</ol>`;
  }
  return `<section class="d-sec"><h3>${esc(s.h)}</h3>${inner}</section>`;
}

export function dossierView(index) {
  const c = chapters[index];
  const d = c.dossier;
  return `
    <article class="view dossier" aria-labelledby="d-title">
      <a class="back" href="#/${c.id}"><span data-nosplit aria-hidden="true">◂</span> Voltar à órbita</a>
      <div class="ch-inner d-inner">
        <p class="kicker">Além do horizonte · ${esc(c.title)}</p>
        <h2 id="d-title" class="ch-title" tabindex="-1">${esc(c.title)}</h2>
        <p class="lead" data-piece data-nosplit>${esc(d.intro)}</p>
        ${c.metric ? `<div class="metric"><span class="m-value">${esc(c.metric.value)}</span><span class="m-label">${esc(c.metric.label)}</span></div>` : ''}
        ${d.sections.map(section).join('')}
        ${linksBlock(c.links)}
        <a class="horizon out" href="#/${c.id}"><span class="h-arc" aria-hidden="true" data-piece data-nosplit></span><span class="h-ring" aria-hidden="true" data-piece data-nosplit></span><span><small>Fim do mergulho</small>Voltar à órbita</span></a>
      </div>
    </article>`;
}
