// Phones: the top bar (the home page's menu bar, a project page's index) steps out of the way while reading on and comes
// back as soon as the page is scrolled back. `nav-hidden` on <html> does the moving (style/home/_nav.scss, style/work/_nav-rail.scss).
(() => {
  if (window.__navHide) return;
  window.__navHide = true;
  const phone = matchMedia('(max-width: 48rem)');
  const root = document.documentElement;
  const STEP = 8; // px of travel in one direction before the bar reacts, so a resting finger does not flicker it
  const NEAR_TOP = 56; // within a bar's height of the top the bar always shows
  let last = window.scrollY;
  let travel = 0;
  let held = false; // a jump from a link keeps the bar up until the page has arrived
  let release = 0;
  let frame = 0;

  const set = (hidden) => root.classList.toggle('nav-hidden', hidden);
  const open = () => Boolean(document.querySelector('.home-menu.is-open, #navbar.is-open'));

  function update() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const delta = y - last;
    last = y;
    if (!phone.matches || y <= NEAR_TOP || open()) { travel = 0; set(false); return; }
    if (held || !delta) return;
    travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
    if (Math.abs(travel) >= STEP) set(travel > 0);
  }

  const settle = () => {
    clearTimeout(release);
    release = setTimeout(() => { held = false; travel = 0; }, 200);
  };
  window.addEventListener('scroll', () => {
    if (held) settle();
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true });
  document.addEventListener('click', (event) => {
    if (!event.target.closest?.('a[href^="#"]')) return;
    held = true;
    set(false);
    settle();
  }, true);
  // keyboard users must see what they have focused
  document.addEventListener('focusin', (event) => { if (event.target.closest?.('.home-menu, #navbar')) set(false); });
  document.addEventListener('portfolio:page-enter', () => { last = window.scrollY; travel = 0; set(false); });
  phone.addEventListener('change', () => set(false));
})();
