// Chapter navigation.
//
// The hero and each chapter are separate pages, one shown at a time. Pushing on past the bottom of a page (past the top,
// to go back) turns it. With a mouse wheel the page and its bar follow the wheel, smoothed like the page's own scroll,
// and may rest part-way; keys, links and swipes slide them across by themselves. Over 1024px the bars are vertical (left
// and right), below that horizontal (top and bottom). Phones, and very short narrow screens, keep one long page
// instead (the sections follow one another and scroll straight through); there this only marks the current one.
(() => {
  const bars = [...document.querySelectorAll('.chapter-bar')];
  const pages = [document.querySelector('.hero'), ...bars.map((bar) => document.querySelector(bar.getAttribute('href')))];
  if (!bars.length || pages.some((page) => !page)) return;
  const home = document.querySelector('.home-bar'); // "00": back to the hero

  // Phones have one bar instead (style/home/_nav.scss), like the project pages': the section on screen on the right,
  // and a menu of all of them behind it.
  const menu = document.querySelector('.home-menu');
  const menuToggle = menu?.querySelector('.home-menu__toggle');
  const menuLinks = [home, ...bars].map((bar, i) => {
    const link = document.createElement('a');
    link.href = bar.getAttribute('href');
    const [number, name] = bar.querySelectorAll('span');
    link.innerHTML = `<span class="n mono">${number.textContent}</span><span class="t">${name.textContent}</span>`;
    const item = document.createElement('li');
    item.append(link);
    menu?.querySelector('.home-menu__list').append(item);
    return link;
  });
  // the section on screen is filled like a project page's index, and the fill slides on (utility/slideFill.js)
  const menuList = menu?.querySelector('.home-menu__list');
  const moveFill = menuList && window.slideFill?.(menuLinks, { layerClass: 'home-menu__layer', columnOf: () => menuList, boxOf: (link) => link.parentElement });
  let filled = -1;
  const openMenu = (open) => {
    menu?.classList.toggle('is-open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
  };
  function markMenu(index) {
    if (!menu) return;
    menuLinks.forEach((link, i) => {
      link.classList.toggle('is-active', i === index);
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const [number, name] = menuLinks[index].children; // the link's own two parts, not the fill's copy of them
    menuToggle.textContent = `${number.textContent} ${name.textContent}`;
    if (moveFill && index !== filled) {
      filled = index;
      moveFill(menuLinks[index]);
    }
    // the project color of the section on screen
    const accent = index ? getComputedStyle(pages[index]).getPropertyValue('--accent-ink') : 'var(--comp-hero-accent)';
    menu.style.setProperty('--menu-ink', accent);
  }
  menuToggle?.addEventListener('click', () => openMenu(!menu.classList.contains('is-open')));
  // the mask under the open menu is part of the bar itself, so a tap there lands on the nav
  menu?.addEventListener('click', (event) => { if (event.target === menu) openMenu(false); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') openMenu(false); });
  document.addEventListener('click', (event) => { if (event.target.closest('.home-menu a')) openMenu(false); }, true);

  if (window.lenis) window.lenis.options.lerp = 0.2; // the default 0.1 takes long to settle
  const body = document.body;
  const wide = matchMedia('(min-width: 64.0625rem)'); // vertical bars
  const paged = matchMedia('(min-width: 64.0625rem), (min-width: 48.0625rem) and (min-height: 30.0625rem)');
  const PULL_WHEEL = 200; // with reduced motion, wheel travel past an edge that swaps the page (about two notches)
  const PULL_TOUCH = 110; // finger travel for the same
  const PULL_STEP = 120; // most one wheel event can add, so a single hard flick is not enough
  const PULL_RELEASE_MS = 420; // after this long without a push the count starts over
  const NEAR = 24; // px from the edge at which the page counts as there (the glide's last few pixels)
  const SCRUB_RATE = 1; // px a mouse-wheel turn moves the page per px of wheel travel: the same as scrolling
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let turning = false;

  const markBar = (index) => bars.forEach((bar, i) => {
    if (i === index) bar.setAttribute('aria-current', 'location');
    else bar.removeAttribute('aria-current');
  });

  const jump = (top) => {
    if (window.lenis) {
      window.lenis.resize();
      window.lenis.scrollTo(top, { immediate: true, force: true });
    }
    window.scrollTo({ top, behavior: 'instant' });
  };

  // Narrow screens save height: one bar at the top (the page on screen) and one at the bottom (the next one). The rest
  // lie stacked under those two (style/home/_nav.scss reads --slot-z and is-ahead), so a turning page leaves the right
  // bar showing behind the one that moves; a covered bar is out of the tab order.
  const narrow = matchMedia('(max-width: 64rem)');
  const bottomRows = (index) => (index < bars.length ? 1 : 0);
  function group() {
    [home, ...bars].forEach((bar, i) => {
      if (!bar) return;
      const ahead = i > current;
      bar.style.setProperty('--slot-z', ahead ? bars.length - i : i);
      bar.classList.toggle('is-ahead', ahead);
      const covered = narrow.matches && paged.matches && i !== current && i !== current + 1;
      if (covered) bar.setAttribute('tabindex', '-1');
      else bar.removeAttribute('tabindex');
      bar.toggleAttribute('aria-hidden', covered);
    });
    body.style.setProperty('--bottom-rows', bottomRows(current));
  }

  // Marks the page being shown.
  function render() {
    group();
    pages.forEach((page, i) => page.classList.toggle('is-current', i === current));
    bars.forEach((bar, i) => bar.classList.toggle('is-passed', i < current));
    body.style.setProperty('--passed', current);
    markBar(current - 1);
    markMenu(current);
    openMenu(false);
    if (current) home?.removeAttribute('aria-current');
    else home?.setAttribute('aria-current', 'location');
  }
  // Tells the scripts that measure the layout.
  function relayout() {
    document.dispatchEvent(new CustomEvent('home:page'));
    window.ScrollTrigger?.refresh();
  }

  const setHash = (index) => history.replaceState(null, '', index ? bars[index - 1].getAttribute('href') : location.pathname + location.search);

  // With `scrubbed`, the turn is started but left paused at its beginning for the wheel to move (see startScrub).
  function show(index, { end = false, scrubbed = false } = {}) {
    if (turning || index === current || index < 0 || index >= pages.length) return null;
    const from = current;
    const swap = () => {
      jump(0);
      current = index;
      render();
      relayout();
      jump(end ? root.scrollHeight - window.innerHeight : 0);
      setHash(index);
    };
    // no slide for reduced motion, or where view transitions are not supported
    if (reduced.matches || !document.startViewTransition) { swap(); clearPull(); return null; }
    clearTimeout(release);
    const vertical = wide.matches;
    // on phones the chapter bars are hidden and only the single menu bar stays put
    const size = vertical ? bars[0].offsetWidth : bars[0].offsetHeight || menu?.offsetHeight || 0;
    root.dataset.turn = index > from ? 'forward' : 'back';
    root.style.setProperty('--turn-gutter', `${Math.max(0, window.innerWidth - body.getBoundingClientRect().right)}px`);
    root.dataset.axis = vertical ? 'x' : 'y';
    // a horizontal bar crosses the whole screen from one slot to the other; vertical ones stop beside the stack
    const barsTaken = vertical ? bars.length + 1 : 1;
    const clipped = vertical ? Math.max(from, index) + 1 : 1;
    root.style.setProperty('--turn-distance', `${(vertical ? body.getBoundingClientRect().right : window.innerHeight) - barsTaken * size}px`);
    root.style.setProperty('--turn-clip', `${clipped * size}px`);
    turning = true;
    if (scrubbed) root.dataset.scrub = '';
    const done = () => { turning = false; delete root.dataset.turn; delete root.dataset.scrub; clearPull(); };
    const transition = document.startViewTransition(swap);
    transition.finished.then(done, done);
    return transition;
  }

  // A mouse-wheel turn follows the wheel: the page and its bar move as far as the wheel is turned, either way, and stay
  // wherever the wheel leaves them. They glide after the wheel the way the page itself scrolls (Lenis's lerp). Reaching
  // the far side completes the turn; reaching the side it began on puts that page back.
  let scrub = null;
  const canScrub = () => !reduced.matches && Boolean(document.startViewTransition);
  function startScrub(direction) {
    const from = current;
    const fromTop = window.scrollY;
    const transition = show(current + direction, { end: direction < 0, scrubbed: true });
    if (!transition) return false;
    const distance = Math.max(1, parseFloat(root.style.getPropertyValue('--turn-distance')) || window.innerWidth);
    scrub = { direction, from, fromTop, transition, distance, target: 0, shown: 0, animations: null, frame: 0, last: 0 };
    const own = scrub;
    transition.ready.then(() => {
      if (scrub !== own) return;
      own.animations = document.getAnimations().filter((animation) => animation.effect?.pseudoElement?.startsWith('::view-transition'));
      own.animations.forEach((animation) => animation.pause());
      scrubFrame();
    }, () => {});
    transition.finished.finally(() => {
      if (scrub !== own) return;
      cancelAnimationFrame(own.frame);
      scrub = null;
    });
    return true;
  }
  // `travel`: wheel px, positive toward the page ahead
  function moveScrub(travel) {
    scrub.target = Math.min(1, Math.max(0, scrub.target + (travel * SCRUB_RATE) / scrub.distance));
    scrubFrame();
  }
  // sends a paused turn the rest of the way, forward (1) or back (0)
  function settleScrub(side) {
    scrub.target = side;
    scrubFrame();
  }
  function scrubFrame() {
    if (scrub && !scrub.frame) scrub.frame = requestAnimationFrame(scrubStep);
  }
  function scrubStep(now) {
    const s = scrub;
    if (!s) return;
    s.frame = 0;
    // the same easing Lenis gives the page, kept even when frames come unevenly
    const lerp = window.lenis?.options.lerp || 0.2;
    const frames = s.last ? Math.min(4, (now - s.last) / (1000 / 60)) : 1;
    s.last = now;
    s.shown += (s.target - s.shown) * (1 - (1 - lerp) ** frames);
    const settled = Math.abs(s.target - s.shown) < 0.002;
    if (settled) s.shown = s.target;
    if (!s.animations) { scrubFrame(); return; } // the turn has not started drawing yet
    s.animations.forEach((animation) => { animation.currentTime = s.shown * animation.effect.getComputedTiming().duration; });
    if (!settled) scrubFrame();
    else {
      s.last = 0;
      if (s.shown === 1 || s.shown === 0) endScrub();
    }
  }
  function endScrub() {
    const s = scrub;
    scrub = null;
    if (s.shown < 1) {
      // slid all the way back: the page it began on returns in the same frame the transition is dropped
      current = s.from;
      render();
      relayout();
      jump(s.fromTop);
      setHash(s.from);
    }
    s.transition.skipTransition();
  }
  // While a turn rests part-way the page under it cannot be used: a click sends it to the nearer side.
  document.addEventListener('click', (event) => {
    if (!scrub) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    settleScrub(scrub.target >= 0.5 ? 1 : 0);
  }, true);

  const atTop = () => window.scrollY <= NEAR;
  const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - NEAR;
  const canTurn = (direction) => (direction > 0
    ? current < pages.length - 1 && atBottom()
    : direction < 0 && current > 0 && atTop());

  // How far the page has been pushed past an edge, 0 to 1. Nothing is drawn for it: it only decides when the push has
  // been enough to turn the page.
  const pull = { amount: 0, direction: 0 };
  let release = 0;
  function clearPull() {
    clearTimeout(release);
    pull.amount = 0;
    pull.direction = 0;
  }
  // returns true once the push is enough
  function addPull(direction, share) {
    if (pull.direction !== direction) pull.amount = 0;
    pull.direction = direction;
    pull.amount = Math.min(1, pull.amount + share);
    clearTimeout(release);
    if (pull.amount < 1) release = setTimeout(clearPull, PULL_RELEASE_MS);
    return pull.amount >= 1;
  }
  const turn = (direction) => show(current + direction, { end: direction < 0 });
  // Dialogs and zoomed images scroll by themselves.
  const inOverlay = (target) => Boolean(target.closest?.('.kitchenMenu__overlay, [data-zoom-clone], .home-menu'));

  // The wheel turns the page as soon as the page is at its edge, with no pause and nothing soaked up: wheel travel past the
  // edge Lenis is still gliding to is kept and carried into the turn once the page arrives, so scrolling runs straight on
  // into the next page. (Registered after utility/lifeStrip.js, which takes the wheel first while the Life strip still
  // has somewhere to go.)
  const carry = { direction: 0, travel: 0, frame: 0 };
  const dropCarry = () => { cancelAnimationFrame(carry.frame); carry.frame = 0; carry.direction = 0; carry.travel = 0; };
  function carryOn() {
    carry.frame = 0;
    if (!carry.direction || scrub || turning) { dropCarry(); return; }
    if (!canTurn(carry.direction)) { carry.frame = requestAnimationFrame(carryOn); return; }
    const { direction, travel } = carry;
    dropCarry();
    if (startScrub(direction)) moveScrub(travel);
  }
  // the page is at its edge, or Lenis is on its way there
  const headingTo = (direction) => {
    const lenis = window.lenis;
    if (!lenis || canTurn(direction)) return canTurn(direction);
    return direction > 0
      ? current < pages.length - 1 && lenis.targetScroll >= lenis.limit - 1
      : current > 0 && lenis.targetScroll <= 1;
  };
  window.addEventListener('wheel', (event) => {
    if (!paged.matches || event.ctrlKey || inOverlay(event.target)) return;
    const size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 33 : 1);
    const direction = Math.sign(event.deltaY);
    const vertical = direction !== 0 && Math.abs(event.deltaY) >= Math.abs(event.deltaX);
    if (scrub) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (vertical) moveScrub(size * direction * scrub.direction);
      return;
    }
    if (turning) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (!vertical) return;
    if (!canScrub()) {
      // reduced motion: a short push at the edge swaps the page at once
      if (!canTurn(direction)) { if (pull.amount) clearPull(); return; }
      event.preventDefault();
      event.stopImmediatePropagation();
      if (addPull(direction, Math.min(size, PULL_STEP) / PULL_WHEEL)) turn(direction);
      return;
    }
    if (!headingTo(direction)) { if (carry.direction) dropCarry(); return; }
    event.preventDefault();
    event.stopImmediatePropagation();
    if (carry.direction !== direction) { dropCarry(); carry.direction = direction; }
    carry.travel += size;
    if (!carry.frame) carryOn();
  }, { passive: false, capture: true });

  let touchStart = null;
  window.addEventListener('touchstart', (event) => {
    touchStart = paged.matches && !turning && event.touches.length === 1 && !inOverlay(event.target)
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY, top: canTurn(-1), bottom: canTurn(1) }
      : null;
  }, { passive: true });
  const swipe = (touch) => {
    const dx = touch.clientX - touchStart.x;
    const dy = touchStart.y - touch.clientY;
    const direction = Math.sign(dy);
    const fromEdge = direction > 0 ? touchStart.bottom : touchStart.top;
    return fromEdge && Math.abs(dy) > Math.abs(dx) ? { direction, share: Math.min(1, Math.abs(dy) / PULL_TOUCH) } : null;
  };
  window.addEventListener('touchmove', (event) => {
    if (!touchStart) return;
    const move = swipe(event.touches[0]);
    if (!move) { if (pull.amount) clearPull(); return; }
    pull.amount = 0;
    addPull(move.direction, move.share);
    clearTimeout(release); // the finger is still down
  }, { passive: true });
  window.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const move = swipe(event.changedTouches[0]);
    if (move && move.share >= 1) {
      addPull(move.direction, 1);
      turn(move.direction);
    } else clearPull();
    touchStart = null;
  }, { passive: true });
  window.addEventListener('touchcancel', () => { touchStart = null; clearPull(); }, { passive: true });

  window.addEventListener('keydown', (event) => {
    if (!paged.matches || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (inOverlay(event.target) || event.target.closest?.('button, a, input, textarea, select')) return;
    const down = event.key === 'PageDown' || event.key === 'ArrowDown' || (event.key === ' ' && !event.shiftKey);
    const up = event.key === 'PageUp' || event.key === 'ArrowUp' || (event.key === ' ' && event.shiftKey);
    const direction = down ? 1 : up ? -1 : 0;
    if (scrub && direction) {
      event.preventDefault();
      settleScrub(direction === scrub.direction ? 1 : 0);
      return;
    }
    if (!canTurn(direction)) return;
    event.preventDefault();
    turn(direction);
  });

  // The bars, and any other link to a chapter, switch pages instead of scrolling (capture: ahead of Lenis anchors).
  const indexOfHash = (hash) => (hash === '#top' ? 0 : pages.findIndex((page) => page.id && `#${page.id}` === hash));
  document.addEventListener('click', (event) => {
    if (!paged.matches || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    const index = link ? indexOfHash(link.getAttribute('href')) : -1;
    if (index < 0) return;
    event.preventDefault();
    event.stopPropagation();
    show(index);
  }, true);
  window.addEventListener('hashchange', () => {
    const index = indexOfHash(location.hash);
    if (paged.matches && index >= 0 && index !== current) show(index);
  });

  // The long page: the current chapter is the one in the middle of the screen.
  let navFrame = 0;
  const update = () => {
    navFrame = 0;
    if (paged.matches) return;
    const mid = innerHeight * 0.5;
    const inView = pages.slice(1).findIndex((page) => {
      const r = page.getBoundingClientRect();
      return r.top <= mid && r.bottom > mid;
    });
    markBar(inView);
    markMenu(inView + 1);
  };
  const schedule = () => { if (!navFrame) navFrame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);

  function setMode() {
    body.classList.toggle('is-paged', paged.matches);
    bars.forEach((bar, i) => { bar.style.viewTransitionName = paged.matches ? `chapter-bar-${i}` : ''; });
    if (home) home.style.viewTransitionName = paged.matches ? 'chapter-bar-home' : '';
    if (menu) menu.style.viewTransitionName = paged.matches ? 'home-menu' : '';
    if (paged.matches) render();
    relayout();
    schedule();
  }
  paged.addEventListener('change', setMode);
  wide.addEventListener('change', relayout);
  narrow.addEventListener('change', group);
  // arriving on a chapter link (the project pages' "Back" goes to /#work)
  current = Math.max(0, indexOfHash(location.hash));
  setMode();
  // the browser's own jump to the #hash would leave the page part-way down
  if (paged.matches && current) window.addEventListener('load', () => jump(0), { once: true });
})();
