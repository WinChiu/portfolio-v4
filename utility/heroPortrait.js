// Photo cards lying on a table that can be picked up, swung round and tossed: the hero portrait and the Life cards.
// Each is a flat rigid body with a height above the table: held off-centre it swings round the held point as that point
// speeds up or slows down; let go, it flies (the harder the throw, the higher and longer), keeping its speed and spin,
// falls under gravity, and once it lands friction stops it quickly. Hitting an edge of its area bounces it and changes
// both (the hero: the screen area it fills; Life: the section on screen). Close to where it came from (the dashed
// outline) it snaps back into place. While off the table its soft shadow falls as far away as it is high, lit from the
// top left at 45 degrees however it is turned. Mouse and pen only: on touch screens a swipe has to scroll the page.
// With reduced motion it can only be moved: no turning and no throw. Positions are screen coordinates measured from the
// outline, so they hold while the page or the Life strip scrolls.
(() => {
  // the card picked up last lies on top: each pick-up takes the next layer, starting above any merely hovered card
  let layer = 10; // --sys-z-sticky

  // area() gives the walls as a screen rectangle; rest is the angle the card lies at, in degrees
  function throwable(card, { area, rest, changed }) {

  const SPOT_INSET = 6; // px the outline sits inside the card's edge
  // A dashed outline lies where the card came from, a little smaller than it, so the card covers it while it is home.
  const spot = document.createElement('div');
  spot.className = 'photo-card__spot';
  spot.setAttribute('aria-hidden', 'true');
  // drawn as SVG: a CSS dashed border cannot set the length of its dashes
  spot.innerHTML = '<svg><rect width="100%" height="100%"/></svg>';
  // a Life card leaves its note written where it lay
  const note = card.querySelector('.photo-card__note');
  if (note) {
    const left = document.createElement('p');
    left.className = 'photo-card__spot-note';
    left.textContent = note.textContent.trim();
    spot.append(left);
  }
  card.before(spot);
  spot.style.transform = `rotate(${rest}deg)`;
  card.classList.add('photo-card--throwable');
  card.style.setProperty('--rest', `${rest}deg`);
  const place = () => Object.assign(spot.style, {
    left: `${card.offsetLeft + SPOT_INSET}px`,
    top: `${card.offsetTop + SPOT_INSET}px`,
    width: `${card.offsetWidth - SPOT_INSET * 2}px`,
    height: `${card.offsetHeight - SPOT_INSET * 2}px`,
  });
  const resized = new ResizeObserver(place);
  resized.observe(card);
  if (card.offsetParent) resized.observe(card.offsetParent); // neighbours changing size move the card too

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const REST_ANGLE = (rest * Math.PI) / 180;
  const FOLLOW = 900; // how tightly the held point tracks the pointer
  const HELD_SPIN_DRAG = 3.5; // per second: how fast swinging dies down in the hand
  const AIR_DRAG = 0.5; // per second, in the air: speed and spin carry almost unchanged
  const TABLE_FRICTION = 9; // per second, once it is down: a short scrape and it stops
  const LANDING = 0.5; // share of speed and spin kept on touching down
  // height is measured in "hands": 1 is how high a held card is
  const GRAVITY = 14; // hands per second squared
  const TOSS = 0.0025; // upward speed per px/s of throw
  const MAX_TOSS = 6;
  const BOUNCE = 0.65; // speed kept after hitting an edge
  const GRIP = 0.2; // how much an edge drags along itself, turning the card
  const MAX_SPEED = 4000; // px per second
  const MAX_SPIN = 18; // radians per second
  const SNAP_RANGE = 90; // px between the card and its outline within which it snaps back
  const SNAP_SPEED = 900; // px per second: faster than this it flies past
  const SNAP = 220; // stiffness of the pull
  const HOVER_LIFT = 0.75; // how high the shadow suggests the card is while hovered
  const HOVER_SHIFT = 10; // px the hovered card moves up and to the left, away from its shadow
  const SHADOW = 1; // shadow offset as a share of --sys-space-md
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // centre (offset from where the layout puts it) and velocity, angle and spin, height above the table and its speed
  const state = { x: 0, y: 0, vx: 0, vy: 0, angle: REST_ANGLE, spin: 0, z: 0, vz: 0 };
  // while held: the held point in the card's own directions, and that point's smoothed position and velocity
  let held = null;
  let snapping = false;
  let returning = false; // called back from anywhere: the walls do not stop it on the way
  const raised = { by: 0 }; // 0 to 1: how far the mouse or pen over the card has picked it up
  let frame = 0;
  let last = 0;

  const turn = (x, y, angle) => ({
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: x * Math.sin(angle) + y * Math.cos(angle),
  });
  // the middle of the outline, on screen: where the card's middle is when it is home
  const home = () => {
    const box = spot.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };
  const inertia = () => (card.offsetWidth ** 2 + card.offsetHeight ** 2) / 12; // per unit of mass

  // Keeps the four corners inside the area. A moving card gets an impulse at the corner that hit, so a glancing or
  // off-centre hit changes its spin as well as its direction.
  function walls() {
    const origin = home();
    const bounds = area();
    const halfW = card.offsetWidth / 2;
    const halfH = card.offsetHeight / 2;
    const corners = () => [[-halfW, -halfH], [halfW, -halfH], [halfW, halfH], [-halfW, halfH]]
      .map(([x, y]) => turn(x, y, state.angle));
    // inward normal of each edge and how far a point at (x, y) is past it
    [
      { nx: 1, ny: 0, past: (x) => bounds.left - x },
      { nx: -1, ny: 0, past: (x) => x - bounds.right },
      { nx: 0, ny: 1, past: (x, y) => bounds.top - y },
      { nx: 0, ny: -1, past: (x, y) => y - bounds.bottom },
    ].forEach(({ nx, ny, past }) => {
      let deepest = 0;
      let contact = null;
      corners().forEach((corner) => {
        const depth = past(origin.x + state.x + corner.x, origin.y + state.y + corner.y);
        if (depth > deepest) { deepest = depth; contact = corner; }
      });
      if (!contact) return;
      state.x += nx * deepest;
      state.y += ny * deepest;
      if (held) return;
      // velocity of the corner = velocity of the centre + spin
      const cx = state.vx - state.spin * contact.y;
      const cy = state.vy + state.spin * contact.x;
      const into = cx * nx + cy * ny;
      if (into >= 0) return;
      const push = (axisX, axisY, size) => {
        state.vx += axisX * size;
        state.vy += axisY * size;
        state.spin += ((contact.x * axisY - contact.y * axisX) * size) / inertia();
      };
      const mass = (axisX, axisY) => 1 / (1 + (contact.x * axisY - contact.y * axisX) ** 2 / inertia());
      const hit = -(1 + BOUNCE) * into * mass(nx, ny);
      push(nx, ny, hit);
      const along = cx * -ny + cy * nx;
      push(-ny, nx, clamp(-along * mass(-ny, nx), -GRIP * hit, GRIP * hit));
      state.spin = clamp(state.spin, -MAX_SPIN, MAX_SPIN);
    });
  }

  function paint() {
    const space = parseFloat(getComputedStyle(card).paddingTop) * 0.8 || 16;
    const height = Math.max(state.z, raised.by * HOVER_LIFT);
    // the hover shift fades out as a pick-up takes over
    const shift = HOVER_SHIFT * raised.by * Math.max(0, 1 - state.z);
    const offset = space * SHADOW * height;
    // the light is fixed (top left), the shadow is drawn in the card's own directions: turn the offset back
    const shadow = turn(offset, offset, -state.angle);
    card.style.setProperty('--dx', `${state.x - shift}px`);
    card.style.setProperty('--dy', `${state.y - shift}px`);
    card.style.setProperty('--angle', `${state.angle}rad`);
    card.style.setProperty('--lift', height.toFixed(3));
    card.style.setProperty('--shadow-x', `${shadow.x.toFixed(2)}px`);
    card.style.setProperty('--shadow-y', `${shadow.y.toFixed(2)}px`);
    card.classList.toggle('is-up', height > 0);
    changed?.();
  }

  // One small time step of the card in the hand: the held point chases the pointer, and the card, which has its weight
  // at its centre, swings round that point as it accelerates.
  function carry(dt) {
    const damping = 2 * Math.sqrt(FOLLOW);
    const ax = (held.targetX - held.px) * FOLLOW - held.pvx * damping;
    const ay = (held.targetY - held.py) * FOLLOW - held.pvy * damping;
    held.pvx += ax * dt;
    held.pvy += ay * dt;
    held.px += held.pvx * dt;
    held.py += held.pvy * dt;
    if (!reduced.matches) {
      const arm = turn(-held.x, -held.y, state.angle); // from the held point to the centre
      const swing = -(arm.x * ay - arm.y * ax) / (inertia() + arm.x ** 2 + arm.y ** 2);
      state.spin = clamp((state.spin + swing * dt) * Math.exp(-HELD_SPIN_DRAG * dt), -MAX_SPIN, MAX_SPIN);
      state.angle += state.spin * dt;
    }
    const arm = turn(-held.x, -held.y, state.angle);
    const origin = home();
    state.x = held.px + arm.x - origin.x;
    state.y = held.py + arm.y - origin.y;
    // the centre moves with the held point plus the swing round it
    state.vx = held.pvx - state.spin * arm.y;
    state.vy = held.pvy + state.spin * arm.x;
  }

  // let go: in the air until gravity brings it down, then scraping on the table
  function fly(dt) {
    state.x += state.vx * dt;
    state.y += state.vy * dt;
    state.angle += state.spin * dt;
    const airborne = state.z > 0;
    const slow = Math.exp(-(airborne ? AIR_DRAG : TABLE_FRICTION) * dt);
    state.vx *= slow;
    state.vy *= slow;
    state.spin *= slow;
    if (!airborne) return;
    state.vz -= GRAVITY * dt;
    state.z += state.vz * dt;
    if (state.z <= 0) { // touch down: paper does not bounce back up
      state.z = 0;
      state.vz = 0;
      state.vx *= LANDING;
      state.vy *= LANDING;
      state.spin *= LANDING;
    }
  }

  const nearHome = () => Math.hypot(state.x, state.y) < SNAP_RANGE;
  // the resting angle, the whole turn closest to how the card lies now
  const restAngle = () => REST_ANGLE + Math.round((state.angle - REST_ANGLE) / (2 * Math.PI)) * 2 * Math.PI;

  // pulled into its outline: position, angle and height ease home together
  function snap(dt) {
    const damping = 2 * Math.sqrt(SNAP);
    state.vx += (-state.x * SNAP - state.vx * damping) * dt;
    state.vy += (-state.y * SNAP - state.vy * damping) * dt;
    state.spin += ((restAngle() - state.angle) * SNAP - state.spin * damping) * dt;
    state.x += state.vx * dt;
    state.y += state.vy * dt;
    state.angle += state.spin * dt;
    state.z *= Math.exp(-14 * dt);
  }
  function snapped() {
    Object.assign(state, { x: 0, y: 0, vx: 0, vy: 0, angle: REST_ANGLE, spin: 0, z: 0, vz: 0 });
    snapping = false;
    returning = false;
  }

  function step(now) {
    const elapsed = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    const parts = 4;
    for (let i = 0; i < parts; i += 1) {
      if (held) carry(elapsed / parts);
      else if (snapping) snap(elapsed / parts);
      else {
        fly(elapsed / parts);
        snapping = !reduced.matches && nearHome() && Math.hypot(state.vx, state.vy) < SNAP_SPEED;
      }
      // the outline may reach past an edge: a card that is snapping to it (or held or sliding close enough to) goes there
      const docking = snapping || (nearHome() && (held || Math.hypot(state.vx, state.vy) < SNAP_SPEED));
      if (!returning && !docking) walls();
    }
    if (snapping && Math.hypot(state.x, state.y) < 0.5 && Math.abs(restAngle() - state.angle) < 0.005
      && Math.hypot(state.vx, state.vy) < 5) snapped();
    spot.classList.toggle('is-near', Boolean(held) && nearHome());
    // picked up quickly, into the hand
    if (held) state.z += (1 - state.z) * (1 - Math.exp(-18 * elapsed));
    const moving = snapping || state.z > 0 || Math.hypot(state.vx, state.vy) > 10 || Math.abs(state.spin) > 0.08;
    if (!held && !moving) Object.assign(state, { vx: 0, vy: 0, spin: 0 });
    paint();
    frame = held || moving ? requestAnimationFrame(step) : 0;
  }
  const run = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  // Under the pointer it is picked up a little: the card eases up and to the left, away from the light, and its shadow
  // opens up to the lower right.
  const hover = (over) => (event) => {
    if (event.pointerType === 'touch' || !card.classList.contains('photo-card--throwable')) return;
    const to = over ? 1 : 0;
    if (!window.gsap || reduced.matches) {
      raised.by = to;
      paint();
    } else window.gsap.to(raised, { by: to, duration: over ? 0.22 : 0.3, ease: over ? 'back.out(2)' : 'power2.out', onUpdate: paint, overwrite: true });
  };
  card.addEventListener('pointerenter', hover(true));
  card.addEventListener('pointerleave', hover(false));

  card.addEventListener('pointerdown', (event) => {
    if (event.button > 0 || event.pointerType === 'touch' || !card.classList.contains('photo-card--throwable')) return;
    event.preventDefault();
    card.setPointerCapture(event.pointerId);
    layer += 1;
    card.style.zIndex = layer;
    place();
    snapping = false;
    returning = false;
    const point = { x: event.clientX, y: event.clientY };
    const origin = home();
    const grip = turn(point.x - origin.x - state.x, point.y - origin.y - state.y, -state.angle);
    held = {
      id: event.pointerId,
      x: grip.x,
      y: grip.y,
      targetX: point.x,
      targetY: point.y,
      px: point.x,
      py: point.y,
      pvx: 0,
      pvy: 0,
    };
    state.vx = 0;
    state.vy = 0;
    state.spin = 0;
    card.classList.add('is-held');
    run();
  });
  card.addEventListener('pointermove', (event) => {
    if (!held || event.pointerId !== held.id) return;
    const point = { x: event.clientX, y: event.clientY };
    held.targetX = point.x;
    held.targetY = point.y;
  });
  // let go: the card keeps the speed and spin it has at that moment
  const release = (event) => {
    if (!held || event.pointerId !== held.id) return;
    held = null;
    const speed = Math.hypot(state.vx, state.vy);
    const thrown = event.type !== 'pointercancel' && !reduced.matches;
    if (!thrown) Object.assign(state, { vx: 0, vy: 0, spin: 0 });
    else if (speed > MAX_SPEED) {
      state.vx *= MAX_SPEED / speed;
      state.vy *= MAX_SPEED / speed;
    }
    state.vz = thrown ? Math.min(MAX_TOSS, speed * TOSS) : 0;
    if (reduced.matches) {
      state.z = 0;
      if (nearHome()) snapped();
    } else snapping = nearHome() && speed < SNAP_SPEED;
    card.classList.remove('is-held');
    run();
  };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);
  card.addEventListener('lostpointercapture', release);

  // The Life strip slides sideways under the table: a card that has been moved off its outline stays where it is on screen.
  if (note) {
    let lastX = null;
    const stay = () => {
      const hidden = document.body.classList.contains('is-paged') && !card.closest('section').classList.contains('is-current');
      if (held || snapping || hidden || Math.abs(state.x) + Math.abs(state.y) < 0.5) {
        lastX = null;
        return;
      }
      const x = home().x;
      if (lastX !== null && x !== lastX) {
        state.x -= x - lastX;
        paint();
      }
      lastX = x;
    };
    if (window.gsap) window.gsap.ticker.add(stay); // after the strip has been moved for this frame
    else card.closest('.life__viewport').addEventListener('scroll', stay, { passive: true });
  }

  const away = () => Math.abs(state.x) + Math.abs(state.y) > 0.5;
  // back to its outline: pulled there as when dropped close to it, or at once
  function recall(atOnce) {
    if (held || !away()) return;
    if (atOnce || reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      snapped();
      state.z = 0;
      card.style.zIndex = '';
      paint();
      return;
    }
    returning = true;
    snapping = true;
    run();
  }

  // a smaller window must not leave the card outside it
  window.addEventListener('resize', () => {
    if (!card.style.getPropertyValue('--dx') || !away()) return; // a card at home stays there, on screen or not
    walls();
    paint();
  });

  return { away, recall };
  }

  // not on phones or narrow windows: nothing there can be dragged (the hero card and the Life strip alike)
  const roomy = window.matchMedia('(min-width: 48.0625rem)');

  const hero = document.querySelector('.hero');
  const portrait = hero?.querySelector('.photo-card--portrait');
  if (portrait) {
    const lying = throwable(portrait, { area: () => hero.getBoundingClientRect(), rest: 5 });
    const allow = () => {
      if (!roomy.matches) lying.recall(true);
      portrait.classList.toggle('photo-card--throwable', roomy.matches);
    };
    allow();
    roomy.addEventListener('change', allow);
    // a handwritten nudge next to it (shown only where it can be dragged, see _photoCard.scss)
    const hint = document.createElement('p');
    hint.className = 'photo-card__hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Drag & Throw!';
    portrait.before(hint);
    // above the card's right half; beside it when there is no room above
    const placeHint = () => {
      const gap = 12;
      const above = portrait.offsetTop - hint.offsetHeight - gap;
      const beside = portrait.offsetLeft + portrait.offsetWidth + gap;
      const fitsBeside = above < 0 && beside + hint.offsetWidth <= hero.clientWidth;
      const left = fitsBeside ? beside : portrait.offsetLeft + portrait.offsetWidth - hint.offsetWidth * 0.8;
      hint.style.left = `${Math.max(0, Math.min(hero.clientWidth - hint.offsetWidth, left))}px`;
      hint.style.top = `${fitsBeside ? portrait.offsetTop + gap : Math.max(0, above)}px`;
    };
    const watch = new ResizeObserver(placeHint);
    document.fonts?.ready.then(placeHint);
    watch.observe(portrait);
    watch.observe(hero);
  }

  const life = document.querySelector('.section--life');
  const viewport = life?.querySelector('.life__viewport');
  // on phones the strip is only swiped (no dragging, no outlines)
  function setupLife() {
    // the part of the section on screen; while the strip scrolls by itself it clips, so the strip's box is the limit
    const lifeArea = () => {
      const section = life.getBoundingClientRect();
      const box = getComputedStyle(viewport).overflowX === 'visible' ? section : viewport.getBoundingClientRect();
      return {
        left: Math.max(box.left, section.left),
        right: Math.min(box.right, section.right),
        top: Math.max(box.top, 0),
        bottom: Math.min(box.bottom, window.innerHeight),
      };
    };
    // "Tidy up", handwritten beside the title like the hero's nudge: only there while some card is off its outline
    const head = life.querySelector('.life__head');
    const title = life.querySelector('.life__title');
    const tidy = document.createElement('button');
    tidy.type = 'button';
    tidy.className = 'life__tidy';
    tidy.textContent = document.documentElement.lang === 'zh' ? '收一收 ↺' : 'Tidy up ↺';
    tidy.hidden = true;
    head.append(tidy);

    const cards = [];
    const show = () => {
      const messy = cards.some((card) => card.away());
      if (tidy.hidden !== !messy) tidy.hidden = !messy;
      if (!messy) return;
      const words = document.createRange(); // the title's box spans the page; its letters do not
      words.selectNodeContents(title);
      tidy.style.left = `${words.getBoundingClientRect().right - head.getBoundingClientRect().left}px`;
      tidy.style.top = `${title.offsetTop + title.offsetHeight / 2}px`;
    };
    life.querySelectorAll('.photo-card--strip').forEach((card, index) => {
      // the tilts set in _photoCard.scss
      cards.push(throwable(card, { area: lifeArea, rest: index % 2 ? -1.5 : 1.5, changed: () => cards.length && show() }));
    });
    // one after another, as if gathering them off the table
    tidy.addEventListener('click', () => {
      cards.filter((card) => card.away()).forEach((card, index) => setTimeout(() => card.recall(), index * 90));
    });
    // leaving Life tidies up quietly
    document.addEventListener('home:page', () => {
      if (!life.classList.contains('is-current')) cards.forEach((card) => card.recall(true));
    });
    // a window narrowed to phone width puts everything back and turns the dragging off
    roomy.addEventListener('change', () => {
      if (!roomy.matches) cards.forEach((card) => card.recall(true));
      life.querySelectorAll('.photo-card--strip').forEach((card) => card.classList.toggle('photo-card--throwable', roomy.matches));
    });
  }

  if (viewport) {
    if (roomy.matches) setupLife();
    else roomy.addEventListener('change', setupLife, { once: true });
  }
})();
