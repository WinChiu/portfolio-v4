// Chapter navigation.
//
// The hero and each chapter are separate pages, one shown at a time. Pushing on past the bottom of a page (past the top,
// to go back) turns it. With a mouse wheel the page and its bar follow the wheel, smoothed like the page's own scroll,
// and can rest part-way; keys, links and swipes slide them across by themselves. Over 1024px the bars are vertical (left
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
  let activeTurn = null;
  let scrub = null;
  const viewports = pages.map((page) => page.parentElement);
  const main = pages[0].closest('main');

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

  function arrive(index, top) {
    jump(0);
    current = index;
    render();
    relayout();
    jump(top ?? root.scrollHeight - window.innerHeight);
    setHash(index);
    clearPull();
    document.dispatchEvent(new Event('home:turn-end'));
  }

  const translate = (vertical, distance) => vertical ? `${distance}px` : `0 ${distance}px`;
  const canScrub = () => !reduced.matches;

  // Both chapters stay live inside their own scrollports. Move the later one over the earlier one.
  function show(index, { end = false, scrubbed = false } = {}) {
    if (activeTurn || index === current || index < 0 || index >= pages.length) return null;
    if (reduced.matches) { arrive(index, end ? null : 0); return null; }
    const from = current;
    const fromTop = window.scrollY;
    const earlier = Math.min(from, index);
    const later = Math.max(from, index);
    const forward = index > from;
    const vertical = wide.matches;
    const { width, height } = bars[0].getBoundingClientRect();
    const size = vertical ? width : height;
    const bodyWidth = body.getBoundingClientRect().width;
    const pageWidth = vertical ? bodyWidth - (bars.length + 1) * size : bodyWidth;
    const distance = Math.max(1, vertical ? pageWidth : window.innerHeight - size);
    const movingBars = vertical ? bars.slice(earlier, later) : [bars[later - 1]];
    const turnEdge = vertical ? movingBars[forward ? movingBars.length - 1 : 0] : null;
    const tracks = movingBars.map((element) => ({ element, start: 0, end: forward ? -distance : distance }));
    tracks.push({ element: viewports[later], start: forward ? distance : 0, end: forward ? 0 : distance });

    const state = { from, index, vertical, distance, tracks, movingBars, turnEdge, shown: 0, target: 0, frame: 0, last: 0 };
    activeTurn = state;
    clearPull();
    main.style.setProperty('--turn-height', `${main.getBoundingClientRect().height}px`);
    root.dataset.turn = forward ? 'forward' : 'back';
    [from, index].forEach((pageIndex) => {
      const pane = viewports[pageIndex];
      pane.style.setProperty('--turn-left', `${vertical ? (pageIndex + 1) * size : 0}px`);
      pane.style.setProperty('--turn-width', `${pageWidth}px`);
      pane.style.setProperty('--turn-top', `${vertical ? 0 : size}px`);
      pane.style.setProperty('--turn-bottom', `${vertical ? 0 : bottomRows(pageIndex) * size}px`);
      pane.classList.add('is-turn-page');
    });
    viewports[later].classList.add('is-turn-front');
    movingBars.forEach((bar) => bar.classList.add('is-turning-bar'));
    turnEdge?.classList.add('is-turn-edge');
    viewports[from].scrollTop = fromTop;
    const destination = viewports[index];
    destination.scrollTop = end ? destination.scrollHeight : 0;
    paintTurn(state);

    if (!scrubbed) {
      const styles = getComputedStyle(root);
      const time = styles.getPropertyValue('--sys-motion-duration-curtain').trim();
      const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000);
      const easing = styles.getPropertyValue('--sys-motion-ease-smooth').trim();
      state.animations = tracks.map(({ element, start, end: stop }) => element.animate(
        [{ translate: translate(vertical, start) }, { translate: translate(vertical, stop) }],
        { duration, easing, fill: 'forwards' },
      ));
      Promise.all(state.animations.map((animation) => animation.finished)).then(() => finishTurn(state, true), () => {});
    }
    return state;
  }

  function paintTurn(state) {
    state.tracks.forEach(({ element, start, end }) => {
      element.style.translate = translate(state.vertical, start + (end - start) * state.shown);
    });
  }

  function finishTurn(state, commit) {
    if (state !== activeTurn) return;
    const index = commit ? state.index : state.from;
    const top = viewports[index].scrollTop;
    activeTurn = null;
    scrub = null;
    cancelAnimationFrame(state.frame);
    state.animations?.forEach((animation) => animation.cancel());
    state.tracks.forEach(({ element }) => element.style.removeProperty('translate'));
    state.movingBars.forEach((bar) => bar.classList.remove('is-turning-bar'));
    state.turnEdge?.classList.remove('is-turn-edge');
    [state.from, state.index].forEach((pageIndex) => {
      const pane = viewports[pageIndex];
      pane.classList.remove('is-turn-page', 'is-turn-front');
      ['left', 'width', 'top', 'bottom'].forEach((edge) => pane.style.removeProperty(`--turn-${edge}`));
    });
    delete root.dataset.turn;
    main.style.removeProperty('--turn-height');
    arrive(index, top);
  }

  // Wheel travel can stop anywhere and can be reversed.
  function startScrub(direction) {
    scrub = show(current + direction, { end: direction < 0, scrubbed: true });
    if (scrub) scrub.direction = direction;
    return Boolean(scrub);
  }
  // `travel`: wheel px, positive toward the page ahead
  function moveScrub(travel) {
    scrub.target = Math.min(1, Math.max(0, scrub.target + (travel * SCRUB_RATE) / scrub.distance));
    scrubFrame();
  }
  // Sends the turn the rest of the way, forward (1) or back (0).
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
    paintTurn(s);
    if (!settled) scrubFrame();
    else {
      s.last = 0;
      if (s.shown === 1 || s.shown === 0) finishTurn(s, s.shown === 1);
    }
  }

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
    if (!carry.direction || activeTurn || !paged.matches || !headingTo(carry.direction)) { dropCarry(); return; }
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
    if (activeTurn) {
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
    touchStart = paged.matches && !activeTurn && event.touches.length === 1 && !inOverlay(event.target)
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
    if (scrub && (index === scrub.from || index === scrub.index)) {
      settleScrub(Number(index === scrub.index));
      return;
    }
    if (activeTurn) finishTurn(activeTurn, false);
    show(index);
  }, true);
  window.addEventListener('hashchange', () => {
    const index = indexOfHash(location.hash);
    if (!paged.matches || index < 0) return;
    if (activeTurn) finishTurn(activeTurn, false);
    if (index !== current) show(index);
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
    if (activeTurn) finishTurn(activeTurn, !scrub || scrub.target >= 0.5);
    body.classList.toggle('is-paged', paged.matches);
    if (paged.matches) render();
    relayout();
    schedule();
  }
  window.addEventListener('resize', () => {
    if (activeTurn) finishTurn(activeTurn, !scrub || scrub.target >= 0.5);
  });
  reduced.addEventListener('change', () => {
    if (activeTurn && reduced.matches) finishTurn(activeTurn, !scrub || scrub.target >= 0.5);
  });
  paged.addEventListener('change', setMode);
  wide.addEventListener('change', relayout);
  narrow.addEventListener('change', group);
  // arriving on a chapter link (the project pages' "Back" goes to /#work)
  current = Math.max(0, indexOfHash(location.hash));
  setMode();
  // the browser's own jump to the #hash would leave the page part-way down
  if (paged.matches && current) window.addEventListener('load', () => jump(0), { once: true });
})();
