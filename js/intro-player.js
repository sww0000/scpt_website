// Opens the opening film on a canvas for the home page.
const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
let assets;
export async function openFilm(canvas, id) {
  assets ||= Promise.all([import('./intro-kit.js'), import('./intro-films.js'), ...['art/backdrop.webp', 'logo/scpt-mark.svg', 'logo/scpt-wordmark.svg'].map(f => image('assets/' + f)), document.fonts.load('40px "Gilda Display"').catch(() => {})]);
  const [kit, films, backdrop, mark, word] = await assets;
  const stage = kit.createStage(canvas, { backdrop }), film = (films[id] || films.cards)(stage, { mark, word });
  return { duration: film.duration, start: film.start ?? -0.35, pace: film.pace || (() => 1), still: film.still, resize: stage.resize, dispose: stage.dispose, clear() { film.clear(); stage.render(); }, render(t) { film.frame(t); stage.render(); } };
}
