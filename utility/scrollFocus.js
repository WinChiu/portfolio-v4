// Touch screens and phones have no hover: the project card or experience row at the reading line gets `is-focus`, which
// fills it the way hover does elsewhere (_projectCard.scss, home/_about.scss). Not project cards on phones: they stay
// as they are while scrolling.
(() => {
  const touch = window.matchMedia('(hover: none), (max-width: 48rem)');
  const phone = window.matchMedia('(max-width: 48rem)');
  const GROUPS = ['.project-card', '.jobs .block__jobDescription'];
  let frame = 0;

  function update() {
    frame = 0;
    const main = document.querySelector('main');
    if (!main) return;
    const style = getComputedStyle(main);
    const top = parseFloat(style.paddingTop) || 0; // the chapter bars cover this much of each edge
    const bottom = window.innerHeight - (parseFloat(style.paddingBottom) || 0);
    const half = (bottom - top) / 2;
    // the line is mid-screen, and slides to the bottom as the page runs out, so the last items can be reached too
    const left = Math.max(0, document.documentElement.scrollHeight - window.innerHeight - window.scrollY);
    const line = bottom - Math.min(half, left);

    GROUPS.forEach((selector) => {
      let best = null;
      let nearest = half * 0.25;
      document.querySelectorAll(selector).forEach((item) => {
        const box = item.getBoundingClientRect();
        if (!box.height || getComputedStyle(item).visibility === 'hidden') return;
        const distance = Math.max(0, box.top - line, line - box.bottom);
        if (distance < nearest || (distance === 0 && !best)) { best = item; nearest = distance; }
      });
      const on = touch.matches && !(phone.matches && selector === '.project-card');
      document.querySelectorAll(selector).forEach((item) => item.classList.toggle('is-focus', on && item === best));
    });
  }

  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  document.addEventListener('home:page', schedule);
  document.addEventListener('click', () => setTimeout(schedule, 50)); // the Work tabs swap the cards
  touch.addEventListener('change', schedule);
  schedule();
})();
