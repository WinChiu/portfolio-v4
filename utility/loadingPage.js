(function () {
  'use strict';

  const DESIGN_VIEWPORT_WIDTH = 1440;
  const initialDevicePixelRatio = window.devicePixelRatio || 1;
  let layoutScaleAnimationFrame = null;

  function getZoomNeutralViewportWidth() {
    const viewportWidth =
      document.documentElement.clientWidth || window.innerWidth || 0;
    const currentDevicePixelRatio = window.devicePixelRatio || 1;
    const devicePixelRatioScale =
      currentDevicePixelRatio / initialDevicePixelRatio;
    const dprAdjustedViewportWidth = viewportWidth * devicePixelRatioScale;

    if (window.outerWidth && window.outerWidth > viewportWidth) {
      return window.outerWidth;
    }

    return dprAdjustedViewportWidth || viewportWidth;
  }

  function applyLayoutResolutionScale() {
    const zoomNeutralViewportWidth = getZoomNeutralViewportWidth();
    const scale = Math.max(1, zoomNeutralViewportWidth / DESIGN_VIEWPORT_WIDTH);
    const rootFontSize = 16 * scale;

    document.documentElement.style.setProperty(
      '--layout-resolution-scale',
      scale.toFixed(4),
    );
    document.documentElement.style.setProperty(
      '--layout-root-font-size',
      `${rootFontSize.toFixed(2)}px`,
    );
  }

  function scheduleLayoutResolutionScale() {
    if (layoutScaleAnimationFrame) {
      window.cancelAnimationFrame(layoutScaleAnimationFrame);
    }

    layoutScaleAnimationFrame = window.requestAnimationFrame(() => {
      layoutScaleAnimationFrame = null;
      applyLayoutResolutionScale();
    });
  }

  applyLayoutResolutionScale();
  window.addEventListener('resize', scheduleLayoutResolutionScale);
  window.visualViewport?.addEventListener(
    'resize',
    scheduleLayoutResolutionScale,
  );

  function applyHighlightMarkers(root = document.body) {
    if (!root) return;

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.includes('==')) {
            return NodeFilter.FILTER_REJECT;
          }

          const parent = node.parentElement;
          if (
            !parent ||
            parent.closest('script, style, noscript, textarea, .highlight')
          ) {
            return NodeFilter.FILTER_REJECT;
          }

          return NodeFilter.FILTER_ACCEPT;
        },
      },
    );

    const textNodes = [];
    let currentNode = walker.nextNode();

    while (currentNode) {
      textNodes.push(currentNode);
      currentNode = walker.nextNode();
    }

    textNodes.forEach((node) => {
      const parts = node.nodeValue.split(/(==[\s\S]+?==)/g);

      if (parts.length === 1) return;

      const fragment = document.createDocumentFragment();
      let hasReplacement = false;

      parts.forEach((part) => {
        const match = part.match(/^==([\s\S]+)==$/);

        if (match) {
          const highlightText = match[1].trim();

          if (!highlightText) {
            fragment.appendChild(document.createTextNode(part));
            return;
          }

          const span = document.createElement('span');
          span.className = 'highlight';
          span.textContent = highlightText;
          fragment.appendChild(span);
          hasReplacement = true;
          return;
        }

        if (part) {
          fragment.appendChild(document.createTextNode(part));
        }
      });

      if (hasReplacement && node.parentNode) {
        node.parentNode.replaceChild(fragment, node);
      }
    });
  }

  window.__applyHighlightMarkers__ = applyHighlightMarkers;

  // ---------------------------------------------------------------------
  // Loader: a hairline fills as real assets load, then lifts like a curtain.
  // Moving between pages: a line draws, the curtain drops, and the next page
  // lifts it again (a shorter loader, flagged through sessionStorage).
  // ---------------------------------------------------------------------
  const COVER_FLAG = 'portfolio:cover';
  const rootStyle = getComputedStyle(document.documentElement);
  const EASE = rootStyle.getPropertyValue('--sys-motion-ease-curtain').trim() || 'ease-in-out';
  // Durations are tokens in tokens.css ("800ms"); read them as milliseconds.
  const ms = (name, fallback) => parseFloat(rootStyle.getPropertyValue(name)) || fallback;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader =
    document.querySelector('.page-loader') ||
    document.querySelector('.loading-mask');

  let arrivedByCover = false;
  try {
    arrivedByCover = sessionStorage.getItem(COVER_FLAG) === '1';
    sessionStorage.removeItem(COVER_FLAG);
  } catch (error) { /* storage can be blocked */ }

  // Styles live in style/_page-transition.scss; timings come from the tokens read above.

  const ui = { digits: [], panels: [], stage: null };
  const startedAt = performance.now();
  const minimumMs = reduceMotion ? 0
    : arrivedByCover ? ms('--sys-motion-duration-standard', 350) : ms('--sys-motion-duration-loading', 600);
  let realProgress = 0;
  let shown = 0;

  if (loader) {
    loader.querySelectorAll('dotlottie-wc').forEach((node) => node.remove());
    loader.classList.add('pl');
    if (arrivedByCover) loader.classList.add('pl--short');
    loader.setAttribute('role', 'status');
    loader.setAttribute('aria-label', 'Loading');
    loader.insertAdjacentHTML('beforeend', `
      <div class="pl__panels" aria-hidden="true"><i class="pl__panel"></i></div>
      <div class="pl__stage">
        <div class="pl__top">
          <div class="pl__big"><span class="pl__count" aria-hidden="true"><span>0</span><span>0</span><span>0</span></span></div>
          <span>Win Chiu</span><span>Product Designer</span><span>Portfolio</span><span>Loading</span>
        </div>
      </div>`);
    ui.stage = loader.querySelector('.pl__stage');
    ui.panels = Array.from(loader.querySelectorAll('.pl__panel'));
    ui.digits = Array.from(loader.querySelectorAll('.pl__count span'));
  }

  function render() {
    if (!ui.digits.length) return;
    const text = String(Math.round(shown * 100)).padStart(3, '0');
    ui.digits.forEach((digit, i) => { if (digit.textContent !== text[i]) digit.textContent = text[i]; });
  }

  // Resolves once the displayed number has really reached 100, so a fast cache hit
  // still reads as a deliberate beat instead of a flash.
  const displayDone = new Promise((resolve) => {
    if (!loader) return resolve();
    const timer = setInterval(() => {
      const elapsed = minimumMs ? Math.min(1, (performance.now() - startedAt) / minimumMs) : 1;
      const target = Math.min(realProgress, elapsed);
      shown += (target - shown) * 0.2;
      if (target >= 1 && shown > 0.995) shown = 1;
      render();
      if (shown >= 1) { clearInterval(timer); resolve(); }
    }, 16);
  });

  function waitForImageElement(image) {
    if (!image || !image.currentSrc && !image.src) {
      return Promise.resolve();
    }

    if (image.complete) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const finalize = () => {
        image.removeEventListener('load', finalize);
        image.removeEventListener('error', finalize);
        resolve();
      };

      image.addEventListener('load', finalize, { once: true });
      image.addEventListener('error', finalize, { once: true });
    });
  }

  async function waitForPageAssets() {
    // Gate only on what the first screen shows: its images and the fonts. Everything further down (or on another page
    // of the home page) keeps loading behind the lifted curtain. Lazy images are never waited for: the browser may not
    // start them until the visitor scrolls.
    const domImages = Array.from(document.images).filter((image) => {
      if (image.loading === 'lazy') return false;
      const box = image.getBoundingClientRect();
      return box.top < window.innerHeight && box.bottom >= 0 && box.left < window.innerWidth && box.right >= 0
        && getComputedStyle(image).visibility !== 'hidden';
    });
    const fonts = document.fonts
      ? Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 3000))])
      : Promise.resolve();

    let loaded = 0;
    const waiting = [fonts, ...domImages.map((image) => waitForImageElement(image))];
    await Promise.all(waiting.map((item) => item.then(() => {
      loaded += 1;
      realProgress = loaded / waiting.length;
    })));
    realProgress = 1;
  }

  function animate(element, keyframes, options) {
    if (reduceMotion || !element.animate) return Promise.resolve();
    return element.animate(keyframes, { fill: 'forwards', easing: EASE, ...options }).finished.catch(() => {});
  }

  async function removeLoader() {
    await displayDone;
    if (!loader) {
      window.dispatchEvent(new CustomEvent('portfolio:assets-ready'));
      return;
    }
    await animate(ui.stage, [{ opacity: 1 }, { opacity: 0 }], { duration: ms('--sys-motion-duration-fast', 220), easing: 'ease-out' });
    // The page's own entrance waits for this event, so it starts as the curtain lifts.
    window.dispatchEvent(new CustomEvent('portfolio:assets-ready'));
    // the sheet of paper lifts away
    const lift = arrivedByCover ? ms('--sys-motion-duration-long', 600) : ms('--sys-motion-duration-curtain', 800);
    await Promise.all(ui.panels.map((panel, i) => animate(panel,
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }],
      { duration: lift, delay: reduceMotion ? 0 : i * 90 })));

    loader.classList.add('is-hidden');
    loader.classList.add(loader.classList.contains('page-loader') ? 'page-loader--hidden' : 'hidden');
    setTimeout(() => loader.remove(), 50);
  }

  // Leaving for another page: line, then curtain, then navigate.
  function coverAndGo(url) {
    const curtain = document.createElement('div');
    curtain.className = 'pl-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = '<i></i>';
    document.body.appendChild(curtain);
    try { sessionStorage.setItem(COVER_FLAG, '1'); } catch (error) { /* ignore */ }
    const go = () => { window.location.href = url; };
    if (reduceMotion || !curtain.animate) return go();
    Promise.all(Array.from(curtain.children).map((column, i) => column.animate(
      [{ transform: 'translateY(-101%)' }, { transform: 'translateY(0)' }],
      { duration: ms('--sys-motion-duration-standard', 300), delay: i * 70, easing: EASE, fill: 'forwards' },
    ).finished)).then(go, go);
  }

  // "Next project": the page is pushed up until the next title sits where a project title sits, then the next page's
  // content is swapped into this document. Nothing reloads, so there is no frame in which the screen could blink.
  // The page's own scripts stop on 'portfolio:page-leave' and start again on 'portfolio:page-enter'.
  let pushing = false;
  const INPUTS = ['wheel', 'touchmove', 'keydown'];
  const HOLD = { capture: true, passive: false };
  const SCROLL_KEYS = [' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
  function hold(event) {
    if (event.type === 'keydown' && !SCROLL_KEYS.includes(event.key)) return;
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
  }
  function swapIn(next, url) {
    const root = document.documentElement;
    document.dispatchEvent(new CustomEvent('portfolio:page-leave'));
    root.classList.remove('arrived-ready');
    root.classList.add('arrived-next'); // only the title shows until the entrance animations are in place
    history.pushState({ swapped: true }, '', url);
    document.title = next.title;
    document.body.className = next.body.className;
    document.querySelector('#navbar').replaceWith(document.adoptNode(next.querySelector('#navbar')));
    document.querySelector('main').replaceWith(document.adoptNode(next.querySelector('main')));
    if (window.lenis) {
      window.lenis.resize();
      window.lenis.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    applyHighlightMarkers();
    document.dispatchEvent(new CustomEvent('portfolio:page-enter'));
    document.querySelector('.project-header').focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('arrived-ready')));
  }
  async function pushAndGo(link, url) {
    if (pushing) return;
    const title = link.querySelector('.p-title');
    const ownTitle = document.querySelector('.project-header__title');
    const page = link.closest('main');
    if (reduceMotion || !title || !ownTitle || !page || !page.animate) return coverAndGo(url);
    pushing = true;
    const distance = title.getBoundingClientRect().top - (ownTitle.getBoundingClientRect().top + window.scrollY);
    window.lenis?.scrollTo(window.scrollY, { immediate: true, force: true }); // end any glide still under way
    INPUTS.forEach((type) => window.addEventListener(type, hold, HOLD));
    link.classList.add('is-leaving');
    const content = fetch(url)
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.status))))
      .then((html) => new DOMParser().parseFromString(html, 'text/html'));
    const push = page.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${-distance}px)` }],
      { duration: ms('--sys-motion-duration-curtain', 800), easing: EASE, fill: 'forwards' },
    );
    try {
      const [next] = await Promise.all([content, push.finished]);
      swapIn(next, url);
    } catch (error) {
      window.location.href = url; // anything unexpected: load the page the ordinary way
    } finally {
      pushing = false;
      INPUTS.forEach((type) => window.removeEventListener(type, hold, HOLD));
    }
  }
  // Back / forward between swapped pages loads the address for real.
  window.addEventListener('popstate', () => {
    if (window.location.pathname !== shownPath) window.location.reload();
  });
  let shownPath = window.location.pathname;
  document.addEventListener('portfolio:page-enter', () => { shownPath = window.location.pathname; });

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === window.location.pathname) return; // in-page anchors and same-page links
    event.preventDefault();
    if (link.classList.contains('next')) pushAndGo(link, url.href);
    else coverAndGo(url.href);
  });

  // Back/forward can restore a page frozen mid-cover from the bfcache.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) document.querySelectorAll('.pl-curtain').forEach((node) => node.remove());
  });

  // DOM 載入完成後執行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', async () => {
      applyHighlightMarkers();
      await waitForPageAssets();
      removeLoader();
    });
  } else {
    applyHighlightMarkers();
    waitForPageAssets().then(removeLoader);
  }
})();
