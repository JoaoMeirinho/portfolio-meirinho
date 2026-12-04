import { chapters, profile } from './content.js';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n) => String(n).padStart(2, '0');

// estrela de 4 pontas (marcador do menu): lados côncavos, como um brilho de diamante
const STAR = '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 0.5 C12.9 7.6 16.4 11.1 23.5 12 C16.4 12.9 12.9 16.4 12 23.5 C11.1 16.4 7.6 12.9 0.5 12 C7.6 11.1 11.1 7.6 12 0.5 Z" fill="currentColor"/></svg>';

export function homeView() {
  const items = chapters.map((c, i) => `
      <li>
        <a class="menu-item" href="#/${c.id}" data-index="${i}">
          <span class="mi-cursor" aria-hidden="true" data-piece data-nosplit></span>
          <span class="mi-star" aria-hidden="true" data-piece data-nosplit>${STAR}</span>
          <span class="mi-label">${esc(c.menu)}</span>
          <span class="mi-meta">${esc(c.kicker.split('·')[1]?.trim() ?? '')}</span>
        </a>
      </li>`).join('');
  return `
    <section class="view home" aria-labelledby="home-title">
      <div class="home-id">
        <p class="eyebrow">${esc(profile.role)}</p>
        <h1 id="home-title" class="home-name" tabindex="-1">${esc(profile.name)}</h1>
        <p class="home-tag">${esc(profile.tagline)}</p>
      </div>
      <nav class="menu" aria-label="Fases">
        <p class="menu-head"><span>Selecione a fase</span></p>
        <ol>${items}</ol>
      </nav>
    </section>`;
}

export function chapterView(index) {
  const c = chapters[index];
  const prev = index > 0 ? chapters[index - 1] : null;
  const next = index < chapters.length - 1 ? chapters[index + 1] : null;
  const body = c.body.map((p) => `<p>${esc(p)}</p>`).join('');
  const tags = c.tags.length
    ? `<ul class="tags">${c.tags.map((t) => `<li data-piece data-nosplit>${esc(t)}</li>`).join('')}</ul>` : '';
  const links = c.links
    ? `<ul class="links">${c.links.map((l) => `
        <li><a href="${l.href}" target="_blank" rel="noopener"><span class="l-label">${esc(l.label)}</span><span class="l-value">${esc(l.value)}</span></a></li>`).join('')}</ul>`
    : '';
  return `
    <article class="view chapter" aria-labelledby="ch-title">
      <a class="back" href="#/"><span data-nosplit aria-hidden="true">◂</span> Menu</a>
      <div class="ch-inner">
        <p class="kicker">${esc(c.kicker)}</p>
        <h2 id="ch-title" class="ch-title" tabindex="-1">${esc(c.title)}</h2>
        <p class="lead">${esc(c.lead)}</p>
        <div class="ch-body">${body}</div>
        ${tags}${links}
      </div>
      <nav class="pager" aria-label="Navegação entre fases">
        ${prev ? `<a href="#/${prev.id}" class="pg-prev" aria-label="Anterior: ${esc(prev.menu)}">◂ <span class="pg-label">${esc(prev.menu)}</span></a>` : '<a href="#/" class="pg-prev">◂ <span class="pg-label">Menu</span></a>'}
        <span class="pg-count">${pad(index + 1)} / ${pad(chapters.length)}</span>
        ${next ? `<a href="#/${next.id}" class="pg-next" aria-label="Próxima: ${esc(next.menu)}"><span class="pg-label">${esc(next.menu)}</span> ▸</a>` : '<span></span>'}
      </nav>
    </article>`;
}
