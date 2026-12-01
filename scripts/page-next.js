// Page to page: reaching the bottom of a page and pulling on a bit further carries the reader
// to the next page, with a quick fade (no page flip). To change the order, edit PAGES.
// Play and Creator are not in this script: Play has its own Creator button, Creator is the last page.

const PAGES = ['index.html', 'teams.html', 'memoriam.html', 'theatres.html', 'play.html'];

const current = location.pathname.split('/').pop() || 'index.html';
const next = PAGES[PAGES.indexOf(current) + 1];

if (next) {
  const FADE_MS = 300;
  const ARM_MS = 400;      // after reaching the bottom, wait this long so a flick of momentum cannot carry straight through
  const WHEEL_PULL = 120;  // how far the mouse wheel / trackpad must push past the bottom
  const TOUCH_PULL = 70;   // how far a finger must swipe up past the bottom (px)

  const style = document.createElement('style');
  style.textContent = `
    @keyframes page-in { from { opacity: 0; } to { opacity: 1; } }
    body { animation: page-in ${FADE_MS}ms ease-out; }
    body.page-leaving { opacity: 0; transition: opacity ${FADE_MS}ms ease-in; }
    @media (prefers-reduced-motion: reduce) { body { animation: none; } body.page-leaving { transition: none; } }`;
  document.head.appendChild(style);

  const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const menuOpen = () => document.getElementById('site-menu')?.classList.contains('visible');

  let armedAt = null;      // when the reader reached the bottom
  let leaving = false;
  let pulled = 0;

  const go = () => {
    if (leaving) return;
    leaving = true;
    document.body.classList.add('page-leaving');
    setTimeout(() => { location.href = next; }, FADE_MS);
  };
  const armed = () => atBottom() && armedAt !== null && Date.now() - armedAt > ARM_MS && !menuOpen();

  window.addEventListener('scroll', () => {
    if (atBottom()) { if (armedAt === null) armedAt = Date.now(); }
    else { armedAt = null; pulled = 0; }
  }, { passive: true });
  if (atBottom()) armedAt = Date.now();

  window.addEventListener('wheel', (e) => {
    if (e.deltaY <= 0) { pulled = 0; return; }
    if (!armed()) return;
    pulled += e.deltaY;
    if (pulled >= WHEEL_PULL) go();
  }, { passive: true });

  let startY = null;
  window.addEventListener('touchstart', (e) => {
    startY = armed() ? e.touches[0].clientY : null;   // only a swipe that STARTS at the bottom counts
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (startY !== null && startY - e.touches[0].clientY >= TOUCH_PULL) go();
  }, { passive: true });

  // Coming back with the browser's Back button must not show a faded-out page.
  window.addEventListener('pageshow', () => { leaving = false; pulled = 0; document.body.classList.remove('page-leaving'); });
}