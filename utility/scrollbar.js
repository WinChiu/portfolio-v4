// Page scrollbar for mouse and trackpad: only a thin handle floating over the page, with nothing behind it (a native
// scrollbar always takes a strip of the window for itself). It shows while the page moves or the mouse is near the right
// edge, fades after a moment, and can be dragged. Touch screens keep their own, which already floats.
// Styles: style/_scrollbar.scss.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const root = document.documentElement;
  const bar = document.createElement('div');
  bar.className = 'scrollbar';
  bar.setAttribute('aria-hidden', 'true'); // the page itself stays scrollable by wheel and keys
  bar.innerHTML = '<div class="scrollbar__thumb"></div>';
  const thumb = bar.firstElementChild;
  root.classList.add('own-scrollbar');
  document.body.appendChild(bar);

  const MIN = 32; // px: the handle never gets too small to catch
  const NEAR = 24; // px from the right edge that brings it out
  const REST_MS = 900;
  let frame = 0;
  let timer = 0;
  let drag = null;
  let near = false;

  const room = () => root.scrollHeight - window.innerHeight;

  function place() {
    frame = 0;
    const view = window.innerHeight;
    const more = room();
    bar.hidden = more < 2;
    if (bar.hidden) return;
    const size = Math.max(MIN, view * view / root.scrollHeight);
    thumb.style.height = `${size}px`;
    thumb.style.transform = `translateY(${Math.max(0, Math.min(1, window.scrollY / more)) * (view - size)}px)`;
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(place); };

  function show() {
    bar.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(() => { if (!drag && !near) bar.classList.remove('is-on'); }, REST_MS);
  }

  window.addEventListener('scroll', () => { schedule(); show(); }, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('home:page', schedule);
  document.addEventListener('portfolio:page-enter', schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
  document.addEventListener('pointermove', (event) => {
    const close = event.clientX >= window.innerWidth - NEAR;
    if (close === near) return;
    near = close;
    schedule();
    show();
  }, { passive: true });

  const move = (y) => {
    window.lenis?.scrollTo(y, { immediate: true, force: true });
    window.scrollTo({ top: y, behavior: 'instant' });
  };
  thumb.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    event.preventDefault();
    thumb.setPointerCapture(event.pointerId);
    drag = { from: event.clientY, scroll: window.scrollY };
    bar.classList.add('is-held');
  });
  thumb.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const track = window.innerHeight - thumb.offsetHeight;
    if (track > 0) move(Math.max(0, Math.min(room(), drag.scroll + (event.clientY - drag.from) * room() / track)));
  });
  const release = () => {
    if (!drag) return;
    drag = null;
    bar.classList.remove('is-held');
    show();
  };
  thumb.addEventListener('pointerup', release);
  thumb.addEventListener('pointercancel', release);
  thumb.addEventListener('lostpointercapture', release);

  schedule();
})();
