// Shared by every page: navigation state and the details from config.js.
{
  const C = window.SCPT || {}, $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  // over the photo the bar is warm glass; scrolling deepens it and turns it the page's brown by the time the photo ends
  const head = document.querySelector('.top'), hero = document.querySelector('.hero'), ease = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  const again = document.querySelector('.again');
  const onScroll = () => { if (!hero) return head.style.setProperty('--show', ease(scrollY / 90).toFixed(3)); const h = hero.offsetHeight, left = Math.max(0, 1 - scrollY / 70); again.style.opacity = left; again.style.visibility = left ? '' : 'hidden'; head.style.setProperty('--solid', ease(scrollY / (h * 0.4)).toFixed(3)); head.style.setProperty('--brown', ease(scrollY / (h - 100)).toFixed(3)); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  $$('[data-fill]').forEach(e => { const v = C[e.dataset.fill]; if (v) { e.replaceChildren(...v.split(/(\S+-\S+)/).map(w => /\S-\S/.test(w) ? el('span', 'keep', w) : w)); e.classList.remove('tba'); } });   // no line breaks inside “No-Limit”
  $$('[data-register]').forEach(a => { if (C.registerUrl) { a.href = C.registerUrl; a.removeAttribute('aria-disabled'); a.textContent = a.dataset.register; } });
  $$('[data-register-note]').forEach(e => { e.hidden = !!C.registerUrl; });
  $$('[data-mail]').forEach(e => { if (C.contactEmail) { const a = el('a', '', C.contactEmail); a.href = 'mailto:' + C.contactEmail; e.querySelector('span').replaceWith(a); e.hidden = false; } });

  const days = document.querySelector('#days');
  if (days && C.deadline) {
    const n = Math.ceil((new Date(C.deadline) - Date.now()) / 864e5);
    if (n > 0) { days.textContent = n === 1 ? 'Last day to apply' : `${n} days left to apply`; days.hidden = false; }
  }

  const wall = document.querySelector('#sponsor-wall');
  if (wall) for (const tier of ['gold', 'silver', 'bronze']) {
    const list = (C.sponsors || []).filter(s => s.tier === tier); if (!list.length) continue;
    const row = el('div', 'tier ' + tier), ul = el('ul'); row.append(el('h3', '', tier[0].toUpperCase() + tier.slice(1)), ul); wall.append(row);
    list.forEach(s => {
      const li = el('li', s.dark ? 'dark' : s.blend ? 'blend' : ''), box = el(s.url ? 'a' : 'span'); if (s.url) { box.href = s.url; box.target = '_blank'; box.rel = 'noopener'; box.setAttribute('aria-label', s.name + ' website, opens in a new tab'); }
      if (s.logo) { const i = new Image(); i.src = s.logo; i.alt = s.name; if (s.size) i.style.setProperty('--s', s.size); (s.nudge || []).forEach((v, n) => i.style.setProperty('--' + 'xy'[n], v + '%')); box.append(i); } else box.append(el('b', '', s.name));
      li.append(box); ul.append(li);
    });
  }

  // the royal flush spreads out from the ace each time it scrolls into view, and restacks once it is fully out of sight
  const fan = document.querySelector('#fan');
  if (fan && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    fan.classList.add('wait');
    new IntersectionObserver(es => { const e = es[es.length - 1]; if (e.intersectionRatio > .58) fan.classList.remove('wait'); else if (!e.isIntersecting) fan.classList.add('wait'); }, { threshold: [0, .6] }).observe(fan);
  }

  const team = document.querySelector('#team');
  if (team && C.team?.length) { team.hidden = false; const ul = team.querySelector('ul'); C.team.forEach(p => { const li = el('li'); li.append(el('b', '', p.name), el('span', '', p.role || '')); ul.append(li); }); }
}
