// Cursor: a warm grey dot in a thin ring, for mouse and trackpad only. Shape says what is underneath:
//   idle      dot, and a ring that trails it
//   link      the ring folds into a larger solid dot: anything clickable
//   card      a disc with an up-right arrow: a whole project card on the Work list, "Next project", or a bookmark to another site
//   nav       a smaller disc in the chapter's color with an arrow pointing to the side that chapter bar sits on
//   drag      a disc with four arcs: a photo card that can be thrown
//   linkedin  a rounded square with "in": an experience row on About
// Idle and link are two "lenses" that read what is behind them pixel by pixel: warm grey over light, paper over the part
// that lies on something dark. The other three grow out of the ring and dot, in two copies split exactly along the edge
// of what is hovered: paper with the accent glyph on it, accent with a paper glyph outside it. Pressing pulls the
// shape in. Styles: components/Cursor/_cursor.scss.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const root = document.documentElement;
  const wholeCard = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 48.001rem)');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MORPH_MS = 480;
  const PAPER = 'var(--sys-color-background)';
  const GREY = 'var(--sys-color-text-muted)';

  const layer = (name) => `<svg class="cursor__shape cursor__shape--${name}" viewBox="-50 -50 100 100">
    <rect /><circle /><path class="cursor__first" /><path class="cursor__second" pathLength="1" /></svg>`;
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.dataset.state = 'idle';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = `<div class="cursor__morph">${layer('out')}${layer('in')}</div>
    <div class="cursor__lens cursor__lens--ring"></div><div class="cursor__lens cursor__lens--dot"></div>`;
  const morph = cursor.querySelector('.cursor__morph');
  const [outer, inner] = morph.children;
  const [ringLens, dotLens] = cursor.querySelectorAll('.cursor__lens');

  // for one element the first match counts, so the targets that are links themselves are listed before "link"
  const TARGETS = [
    ['card', '.next, .ui-bookmark'],
    ['idle', ':is(.chapter-bar, .home-bar)[aria-current]'], // the chapter already on screen is nowhere to go
    ['nav', '.chapter-bar, .home-bar'],
    ['linkedin', '.jobs .block__jobDescription'],
    ['link', 'a[href], button:not(:disabled), summary, label, [role="button"], [role="tab"], img.ui-zoomable-media, .scrollbar__thumb, [data-zoom-clone], [data-zoom-backdrop]'],
    ['drag', '.photo-card--throwable'],
    ['card', '.project-card'],
  ];
  const pointer = { x: 0, y: 0 };
  const trail = { x: 0, y: 0 };
  let shape = { kind: '', node: null, accent: '' }; // the last morphing target; kept while its shape folds back
  let t = 0; // 0 = ring and dot, 1 = the target's shape
  let held = 0;
  let last = 0;
  let frame = 0;
  let painted = ''; // what the morphed shape was last drawn from: an unchanged shape is not repainted
  let scrollFrame = 0;
  let down = false;

  // the nearest match wins, so a button inside a card is still a link
  function match(element) {
    for (let node = element; node && node.matches; node = node.parentElement) {
      const hit = TARGETS.find(([, selector]) => (selector !== '.project-card' || wholeCard.matches) && node.matches(selector));
      if (hit) return { state: hit[0], node };
    }
    return { state: 'idle', node: null };
  }

  function read(element) {
    if (!element || down) return; // a held shape stays until the button is released
    const { state, node } = match(element);
    cursor.dataset.state = state;
    if (state === 'link') t = 0;
    if (state === 'idle' || state === 'link') return;
    if (state !== shape.kind) t = 0;
    const style = getComputedStyle(node);
    let accent;
    if (state === 'drag') accent = 'var(--comp-hero-accent)';
    else if (state === 'nav') {
      const chapter = node.hash === '#top' ? null : document.querySelector(node.hash);
      accent = chapter ? getComputedStyle(chapter).getPropertyValue('--accent-ink') : 'var(--comp-hero-accent)';
    } else accent = style.getPropertyValue('--project-ink') || style.getPropertyValue('--accent-ink');
    shape = { kind: state, node, accent };
  }

  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => value * value * (3 - 2 * value);
  const mix = (from, to, k) => from + (to - from) * k;
  const set = (element, attributes) => Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));

  // up-right on a project; on a chapter bar towards the side it sits on (vertical bars: left / right, else up / down)
  function heading() {
    if (shape.kind === 'card') return -45;
    const bounds = shape.node.getBoundingClientRect();
    if (bounds.height > bounds.width) return bounds.left + bounds.width / 2 < window.innerWidth / 2 ? 180 : 0;
    return bounds.top + bounds.height / 2 < window.innerHeight / 2 ? -90 : 90;
  }

  // a: the ring fills and takes its outline; b: the dot stretches into the glyph; c: the glyph is finished
  function paint(svg, fill, ink, a, b, c) {
    const [box, dot, first, second] = svg.children;
    const { kind } = shape;
    const early = a < 0.5;
    const x = mix(trail.x - pointer.x, 0, a);
    const y = mix(trail.y - pointer.y, 0, a);
    const size = mix(28, { card: 66, drag: 60, linkedin: 42, nav: 42 }[kind], a) * (1 - (kind === 'drag' ? 0.2 : 0.18) * held);
    set(box, { x: x - size / 2, y: y - size / 2, width: size, height: size, rx: kind === 'linkedin' ? mix(size / 2, 7, a) : size / 2 });
    Object.assign(box.style, { fill, fillOpacity: a, stroke: early ? GREY : (kind === 'drag' ? shape.accent : fill), strokeWidth: 1 });
    dot.style.fill = early ? GREY : ink;
    first.style.stroke = second.style.stroke = early ? GREY : ink;
    first.style.opacity = b ? 1 : 0;
    second.style.opacity = c ? 1 : 0;
    second.style.strokeDasharray = '1 1';
    second.style.strokeDashoffset = 1 - c;
    const arrow = kind === 'card' || kind === 'nav';
    const turn = arrow && shape.node.isConnected ? `rotate(${heading()}) scale(${kind === 'nav' ? 0.75 : 1})` : '';
    [dot, first, second].forEach((part) => part.setAttribute('transform', turn));

    if (arrow) {
      set(dot, { cx: mix(0, -11, b), cy: 0, r: mix(3, 1.8, a) });
      dot.style.opacity = 1 - b * b;
      set(first, { d: `M-11 0H${mix(-11, 11, b)}` });
      Object.assign(first.style, { strokeWidth: mix(6, 3.6, b), strokeDasharray: 'none', strokeLinecap: 'butt' });
      set(second, { d: 'M2-9L11 0L2 9' });
      second.style.strokeWidth = 3.6;
    } else if (kind === 'linkedin') {
      set(dot, { cx: mix(0, -9, a), cy: mix(0, -9.5, a), r: mix(3, 3.6, a) });
      dot.style.opacity = 1;
      set(first, { d: `M-9-3.5v${16 * b}` });
      Object.assign(first.style, { strokeWidth: 5.6, strokeDasharray: 'none', strokeLinecap: 'butt' });
      set(second, { d: 'M0 12.5V-3.5M0 2C1-5 12-6 12 3V12.5' });
      second.style.strokeWidth = 5.5;
    } else {
      // four arcs that grow from points at top, bottom, left and right, and close in while held
      const r = mix(14, 19, a) - 6 * held;
      const quarter = Math.PI * r / 2;
      const length = quarter * 0.46 * b * (1 + 0.35 * held);
      set(dot, { cx: 0, cy: 0, r: mix(3, 2.4, a) + held });
      dot.style.opacity = 1;
      set(first, { d: `M${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}` });
      Object.assign(first.style, { strokeWidth: 2.2 + 0.5 * held, strokeDasharray: `${length} ${quarter - length}`,
        strokeDashoffset: length / 2, strokeLinecap: 'round' });
      second.style.opacity = 0;
    }
  }

  // the corners, on screen, of the part of the target that is filled; the paper copy is clipped to it
  function edge() {
    const { kind, node } = shape;
    if (kind === 'nav') return null; // a bar has no fill to split along
    const bounds = node.getBoundingClientRect();
    if (kind === 'drag') {
      const style = getComputedStyle(node);
      const matrix = new DOMMatrix(style.transform === 'none' ? undefined : style.transform);
      const angle = Math.atan2(matrix.b, matrix.a) + (parseFloat(style.rotate) || 0) * Math.PI / 180;
      const scale = Math.hypot(matrix.a, matrix.b);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
        const x = i * node.offsetWidth * scale / 2;
        const y = j * node.offsetHeight * scale / 2;
        return [bounds.left + bounds.width / 2 + x * cos - y * sin, bounds.top + bounds.height / 2 + x * sin + y * cos];
      });
    }
    // experience rows: the part of the sliding fill that is showing (utility/slideFill.js)
    const slid = node.querySelector(':scope > .job__layer');
    if (slid) {
      const box = slid.getBoundingClientRect();
      const inset = slid.style.clipPath.slice(6, -1).split(' ').map(parseFloat);
      const top = slid.style.clipPath ? box.top + inset[0] : box.top;
      const end = slid.style.clipPath ? box.bottom - (inset[2] ?? inset[0]) : box.top;
      return [[box.left, top], [box.right, top], [box.right, end], [box.left, end]];
    }
    // cards and "Next project" fill with a ::before sheet swept in from the left
    const sheet = getComputedStyle(node, '::before');
    const progress = sheet.transform === 'none' ? 1 : new DOMMatrix(sheet.transform).a;
    const left = bounds.left + (parseFloat(sheet.left) || 0);
    const right = left + (bounds.right - (parseFloat(sheet.right) || 0) - left) * progress;
    return [[left, bounds.top], [right, bounds.top], [right, bounds.bottom], [left, bounds.bottom]];
  }

  const place = (element, { x, y }) => { element.style.transform = `translate(${x}px, ${y}px)`; };

  function draw(now) {
    const step = Math.max(0, Math.min(64, now - (last || now - 16)));
    last = now;
    const follow = still.matches ? 1 : 0.17;
    trail.x += (pointer.x - trail.x) * follow;
    trail.y += (pointer.y - trail.y) * follow;
    place(dotLens, pointer);
    place(ringLens, trail);

    const active = cursor.dataset.state === shape.kind && Boolean(shape.node?.isConnected);
    if (!shape.node?.isConnected) t = 0;
    else t = still.matches ? Number(active) : clamp(t + (active ? step : -step) / MORPH_MS);
    held += (Number(down) - held) * (still.matches ? 1 : 0.22);
    cursor.classList.toggle('is-morphing', t > 0);
    const corners = t > 0 ? edge() : null;
    const clip = corners
      ? `polygon(${corners.map(([x, y]) => `${(x - pointer.x + 50).toFixed(1)}px ${(y - pointer.y + 50).toFixed(1)}px`).join(', ')})`
      : 'inset(50%)';
    const look = t > 0 ? [shape.kind, shape.accent, t, held.toFixed(3), clip, pointer.x, pointer.y,
      (trail.x - pointer.x) * (t < 1), (trail.y - pointer.y) * (t < 1), shape.node.offsetTop].join('|') : '';
    if (t > 0 && look !== painted) {
      painted = look;
      const a = ease(clamp(t / 0.55));
      const b = ease(clamp((t - 0.3) / 0.4));
      const c = ease(clamp((t - 0.6) / 0.4));
      place(morph, pointer);
      paint(outer, shape.accent, PAPER, a, b, c);
      paint(inner, PAPER, shape.accent, a, b, c);
      inner.style.clipPath = clip;
    }
    // a morphed shape keeps being drawn: what it lies on moves (the sweep, the portrait)
    const moving = t > 0 || active || Math.hypot(pointer.x - trail.x, pointer.y - trail.y) > 0.1;
    frame = moving && cursor.classList.contains('is-visible') ? requestAnimationFrame(draw) : 0;
    if (!frame) last = 0;
  }

  const run = () => { if (!frame) frame = requestAnimationFrame(draw); };

  // The next page would show the system pointer until the mouse moves again, so the position travels with it
  // (the templates hide the system pointer before the first paint when it is there).
  const KEPT = 'portfolio:cursor';
  window.addEventListener('pagehide', () => {
    try {
      if (cursor.classList.contains('is-visible')) sessionStorage.setItem(KEPT, `${pointer.x},${pointer.y}`);
      else sessionStorage.removeItem(KEPT);
    } catch (error) { /* ignore */ }
  });

  function show(x, y) {
    if (!cursor.isConnected) document.body.appendChild(cursor);
    pointer.x = x;
    pointer.y = y;
    if (!cursor.classList.contains('is-visible')) Object.assign(trail, pointer);
    cursor.classList.add('is-visible');
    root.classList.add('has-cursor');
    run();
  }

  const release = () => { down = false; cursor.classList.remove('is-down'); run(); };
  const hide = () => { release(); cursor.classList.remove('is-visible'); };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') { hide(); root.classList.remove('has-cursor'); return; }
    show(event.clientX, event.clientY);
    read(event.target);
  }, { passive: true, capture: true });
  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'mouse') refreshHover();
  }, { passive: true, capture: true });
  document.addEventListener('pointerdown', () => { down = true; cursor.classList.add('is-down'); run(); }, true);
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', hide, true);
  document.addEventListener('pointerout', (event) => { if (!event.relatedTarget) hide(); });
  window.addEventListener('blur', hide);
  // A page turn moves hover targets under a still pointer.
  function refreshHover() {
    if (!cursor.classList.contains('is-visible')) return;
    read(document.elementFromPoint(pointer.x, pointer.y));
    run();
  }
  document.addEventListener('home:page', refreshHover);
  document.addEventListener('home:turn-end', refreshHover);
  // scrolling moves the page under a still pointer
  document.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      refreshHover();
    });
  }, { passive: true, capture: true });

  let kept = null;
  try { kept = sessionStorage.getItem(KEPT)?.split(',').map(Number); } catch (error) { /* ignore */ }
  if (kept) {
    show(...kept);
    read(document.elementFromPoint(...kept));
  } else root.classList.remove('has-cursor');
})();
