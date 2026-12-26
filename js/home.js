import { openFilm } from './intro-player.js';
// Runs the opening film over the home page, then hands its final frame to the real crest in the hero.
const root = document.documentElement, stage = document.querySelector('.film');
const mark = stage.querySelector('.film-mark'), skip = stage.querySelector('button'), crest = document.querySelector('.crest');
const pick = () => (location.hash.match(/^#intro-(\w+)/) || [])[1] || window.SCPT?.intro || 'cards';
const wait = ms => new Promise(r => setTimeout(r, ms));
let run = 0, from = null;      // from: the replay button that was pressed, so the keyboard returns to it

function leave() {
  run++; clearTimeout(window.__filmGuard);
  try { sessionStorage.setItem('scpt-intro', '1'); } catch {}
  root.classList.remove('film-on', 'film-out', 'film-land'); stage.classList.remove('ready'); mark.getAnimations().forEach(a => a.cancel()); mark.style.cssText = '';
  from?.focus({ preventScroll: true }); from = null;
}
async function play(e) {
  const me = ++run, live = () => me === run;
  root.classList.add('film-on'); root.classList.remove('arrived'); scrollTo({ top: 0, behavior: 'instant' }); if (e) { from = e.currentTarget; skip.focus({ preventScroll: true }); }
  let scene;
  try {
    const old = stage.querySelector('canvas'), cv = old.cloneNode(); old.replaceWith(cv);       // a fresh canvas each time, so a replay gets a fresh context
    scene = await openFilm(cv, pick());
    if (!live()) return;
    clearTimeout(window.__filmGuard);
    const DURATION = scene.duration;
    let r = 0;
    const fit = () => { const w = innerWidth, h = innerHeight; r = crest.getBoundingClientRect().width / 3.84 * 1.18; scene.resize(w, h, Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (w * h))), r); mark.style.width = 3.84 * r + 'px'; };
    fit(); addEventListener('resize', fit); scene.render(Math.max(0, scene.start)); await wait(60); if (!live()) return; stage.classList.add('ready');

    let t = scene.start, last = performance.now(), slow = 0, frames = 0;
    await new Promise(done => { const tick = now => {
      if (!live()) return done();
      const dt = (now - last) / 1000; last = now; t += Math.min(dt, 0.05) * scene.pace(t); frames++;
      if (dt > 0.045 && ++slow === 12 && frames < 40) scene.resize(innerWidth, innerHeight, 0.8, r);   // slow GPU: fewer pixels
      scene.render(Math.max(0, Math.min(t, DURATION))); if (t >= DURATION - 0.55) root.classList.add('film-out');    // chips dissolve into the vector logo
      t < DURATION ? requestAnimationFrame(tick) : done();
    }; requestAnimationFrame(tick); });
    removeEventListener('resize', fit);
    if (!live()) return;
    scene.clear();
    // the logo travels to its place in the hero while the table fades to the page
    const a = mark.getBoundingClientRect(), b = crest.getBoundingClientRect();
    root.classList.add('film-land', 'arrived');
    await mark.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(-50%,-50%) translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / a.width})` }], { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished.catch(() => {});
    if (live()) leave();
  } catch (e) { console.warn('Intro skipped:', e); if (live()) leave(); }
  finally { scene?.dispose(); }
}
skip.addEventListener('click', () => { root.classList.add('arrived'); leave(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('film-on')) { root.classList.add('arrived'); leave(); } });
document.querySelectorAll('[data-replay]').forEach(b => b.addEventListener('click', play));
if (root.classList.contains('film-on')) play();
