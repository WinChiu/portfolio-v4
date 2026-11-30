// Slide fill: one block of color per column slides from row to row (the Kitchen menu, the experience list on About
// and the project pages' section index).
// Each row carries an inverted copy of itself and shows only the part the block covers (clip-path, set frame by frame),
// so the text changes color exactly at its edge. A new target turns the block from where it is; nothing closes and
// starts again. A row with any of its copy showing gets `is-covered`.
//   const moveTo = slideFill(rows, { rowClass, layerClass });   moveTo(row)  /  moveTo(null)
// `columnOf` says which rows share a block (default: the same parent); `boxOf` which element gives a row's place in
// that column (default: the row; a row inside a positioned or transformed wrapper names the wrapper); `signal` ends the
// resize listener.
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  window.slideFill = function slideFill(rows, { rowClass, layerClass, columnOf = (row) => row.parentElement, boxOf = (row) => row, signal }) {
    rows.forEach((row) => {
      const layer = document.createElement('span');
      layer.className = layerClass;
      layer.setAttribute('aria-hidden', 'true');
      layer.append(...[...row.children].map((child) => child.cloneNode(true)));
      row.append(layer);
      if (rowClass) row.classList.add(rowClass);
    });

    const fills = new Map(); // column -> { top, bottom, goalTop, goalBottom }
    let frame = 0;
    let before = 0;
    let release = 0;
    let target = null;

    function paint(time) {
      const step = before ? Math.min(time - before, 50) : 16;
      before = time;
      const k = reduce.matches ? 1 : 1 - Math.exp(-step / 70);
      let moving = false;
      fills.forEach((fill, column) => {
        fill.top += (fill.goalTop - fill.top) * k;
        fill.bottom += (fill.goalBottom - fill.bottom) * k;
        const done = Math.abs(fill.goalTop - fill.top) + Math.abs(fill.goalBottom - fill.bottom) < 0.5;
        if (done) { fill.top = fill.goalTop; fill.bottom = fill.goalBottom; } else moving = true;
        rows.forEach((row) => {
          if (columnOf(row) !== column) return;
          const { offsetTop, offsetHeight: height } = boxOf(row);
          const above = Math.max(0, fill.top - offsetTop);
          const below = Math.max(0, offsetTop + height - fill.bottom);
          const hidden = above + below >= height - 0.5;
          // A copy may reach a pixel past its row (see the styles). Where the block carries on into the neighbor it is
          // shown whole, so the two copies overlap: meeting edge to edge, they let a hairline of paper through on screens
          // where the boundary falls inside a device pixel.
          const layer = row.lastElementChild;
          let clip = '';
          if (!hidden) {
            const box = row.getBoundingClientRect();
            const copy = layer.getBoundingClientRect();
            const start = fill.top < offsetTop - 0.5 ? 0 : above + Math.max(0, box.top - copy.top);
            const end = fill.bottom > offsetTop + height + 0.5 ? 0 : below + Math.max(0, copy.bottom - box.bottom);
            clip = `inset(${start}px 0 ${end}px 0)`;
          }
          layer.style.clipPath = clip;
          row.classList.toggle('is-covered', !hidden);
        });
        if (done && fill.bottom - fill.top < 0.5) fills.delete(column);
      });
      frame = moving ? requestAnimationFrame(paint) : 0;
      if (!moving) before = 0;
    }
    const run = () => { if (!frame) frame = requestAnimationFrame(paint); };

    // every block but the one in `keep` shrinks to its own middle line
    const collapse = (keep) => {
      fills.forEach((fill, column) => {
        if (column !== keep) fill.goalTop = fill.goalBottom = (fill.goalTop + fill.goalBottom) / 2;
      });
      run();
    };

    function moveTo(row) {
      clearTimeout(release);
      target = row;
      // pointing at no row for a moment is not leaving
      if (!row) { release = setTimeout(() => collapse(), 120); return; }
      const column = columnOf(row);
      const top = boxOf(row).offsetTop;
      const bottom = top + boxOf(row).offsetHeight;
      let fill = fills.get(column);
      if (!fill) {
        fill = { top: (top + bottom) / 2, bottom: (top + bottom) / 2 };
        fills.set(column, fill);
      }
      fill.goalTop = top;
      fill.goalBottom = bottom;
      collapse(column);
    }

    window.addEventListener('resize', () => { if (target) moveTo(target); }, { signal });
    return moveTo;
  };

  // Experience list: the block follows the cursor or keyboard focus; on touch screens and phones the row at the reading
  // line (`is-focus`, utility/scrollFocus.js).
  const list = document.querySelector('.jobs');
  if (!list) return;
  const jobs = [...list.querySelectorAll('.block__jobDescription')];
  const moveTo = window.slideFill(jobs, { layerClass: 'job__layer' });
  const mouse = window.matchMedia('(hover: hover)');
  let hovered = null;
  let focused = null;
  let current = null;
  const update = () => {
    const next = hovered || focused || jobs.find((job) => job.classList.contains('is-focus')) || null;
    if (next === current) return;
    current = next;
    moveTo(next);
  };
  list.addEventListener('mouseover', (event) => {
    if (!mouse.matches) return;
    hovered = event.target.closest('.block__jobDescription') || hovered;
    update();
  });
  list.addEventListener('mouseleave', () => { hovered = null; update(); });
  list.addEventListener('focusin', (event) => { focused = event.target.matches(':focus-visible') ? event.target : null; update(); });
  list.addEventListener('focusout', () => { focused = null; update(); });
  new MutationObserver(update).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
  update();
})();
