const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'specs', 'components');

const components = [
  {
    file: 'life-strip.md', name: 'Life Film Strip', category: 'Content display', status: 'Stable',
    use: 'Use for the homepage Life photos in their original content order.',
    avoid: 'Do not intercept wheel input or overlap cards.',
    anatomy: ['Centered title and description', 'Focusable native horizontal viewport', 'Row of subtly alternating polaroid cards', 'Nearest-card counter, hairline progress track and location'],
    tokens: ['--sys-color-background', '--sys-color-border', '--sys-color-text', '--sys-color-text-muted', '--sys-space-*', '--sys-font-size-*', '--sys-font-family-mono'],
    api: 'Section `.section--life#life`, `.life__viewport` and `.life__strip`; rendered by renderLifeSection and initialized by utility/lifeStrip.js. Content comes from the localized life object. Dates render only when non-empty. The first four photos load eagerly; others load lazily.',
    states: ['Desktop fine pointer at 50rem: ScrollTrigger pins the section and translates the row by its measured overflow; pin releases at the end', 'Touch or narrow: native horizontal snap scrolling with horizontal-only Lenis prevention', 'Keyboard: Left/Right move one card in either mode', 'Progress: nearest card to viewport center determines counter, filled track and location', 'Orientation: natural image dimensions select 4:5 portrait or 5:4 landscape at a shared photo height', 'Reduced motion: same layout, immediate scrub tracking and permanent tilts without transitions', 'Images and resize: recalculate endpoint spacing and debounce ScrollTrigger refresh'],
    example: '<section class="section section--life" id="life"><div class="life__viewport" tabindex="0" role="region" aria-label="Life photos" data-lenis-prevent-horizontal><div class="life__strip"></div></div></section>',
    related: ['Hero'],
  },

  {
    file: 'project-card.md', name: 'Project Card', category: 'Content', status: 'Stable',
    use: 'Use on the home Work list to summarize and link to one portfolio project.',
    avoid: 'Do not use for long case-study content or generic navigation.',
    anatomy: ['Number', 'Tag', 'Title', 'Description', 'Project button', 'Optional site button', 'Cover (image or interactive Hairline figure)'],
    tokens: ['--sys-color-text', '--sys-color-text-muted', '--sys-font-size-*', '--sys-space-*', '--comp-project-cover-width', '--comp-project-cover-bleed'],
    api: '`UI.ProjectCard({ number, tag, title, description, imageUrl, projectUrl, type, coverType, lang })` from `components/ProjectCard/projectCard.js`. `type` is `design` or `code`; a code project starts hidden (`workHide`); a live site is linked from its project page, not from the card. `coverType="component-tray"` or `"delivery"` draws the cover with `<hairline-cover>`; the image is its fallback. `tag`, `title` and `description` may carry markup. It composes Button and takes its accent from the Work chapter (`--accent-ink`). Styles: `components/ProjectCard/_projectCard.scss`.',
    states: ['Default: project summary and buttons', 'Hover and focus: the Button states', 'Hidden: `workHide` while its category tab is off', 'Disabled, error: not applicable; omit cards with invalid required data'],
    example: '<article class="project-card" data-type="design" aria-hidden="false">…</article>',
    related: ['Button', 'Photo Card'],
  },
  {
    file: 'photo-card.md', name: 'Photo Card', category: 'Content', status: 'Stable',
    use: 'Use for a photo in a paper frame: the tilted portrait on the home hero, or a card in the Life film strip.',
    avoid: 'Do not use for project covers or documentation images; use the project cover and zoomable media instead.',
    anatomy: ['Frame', 'Photo', 'Caption (portrait) or note and meta line (strip)'],
    tokens: ['--sys-color-background', '--sys-color-text', '--sys-color-text-muted', '--sys-border-hairline', '--sys-space-*', '--comp-hero-portrait-width', '--comp-life-card-width', '--comp-life-photo-height'],
    api: '`UI.PhotoCard({ variant, ... })` from `components/PhotoCard/photoCard.js`. `variant: "portrait"` takes `src`, `alt` and `caption`; dragging is added by `utility/heroPortrait.js`. `variant: "strip"` takes `src`, `alt`, `note` (may carry markup), `location`, `date`, `index` and `loading`; `utility/lifeStrip.js` adds `photo-card--landscape` for wide photos. Styles: `components/PhotoCard/_photoCard.scss`.',
    states: ['Default: photo in its frame', 'Portrait: tilted; with a mouse or pen it can be dragged and thrown (shadow on hover, grab cursor, solid shadow lit from the top left while off the page, free rotation, bounce, a handwritten "Drag & Throw!" beside it, a dashed outline left where it came from, which it snaps back into when close, none of the motion with reduced motion)', 'Hover, focus, disabled, error: not applicable'],
    example: '<figure class="photo-card photo-card--portrait">…</figure>',
    related: ['Project Card'],
  },
  {
    file: 'main-navigation.md', name: 'Main Navigation', category: 'Navigation', status: 'Stable',
    use: 'Use as the chapter navigation on the home page.', avoid: 'Do not use inside project-page content.',
    anatomy: ['Chapter bar', 'Number', 'Label'],
    tokens: ['--sys-color-background', '--sys-color-text', '--sys-color-text-muted', '--sys-border-hairline', '--sys-space-*', '--sys-font-size-small', '--sys-z-sticky', '--comp-nav-width-home', '--comp-nav-height-home', '--comp-nav-height-home-phone'],
    api: 'A `.chapter-bar` link placed in front of each chapter, with `--bar` set to its position (`utility/renderHomePage.js`). Styles: `style/home/_nav.scss`; `utility/homeNavigation.js` shows one chapter at a time and moves the bars from one side to the other; it also sets `aria-current`.',
    states: ['Wide (over 1024px): vertical bars on the left (reached) and right (ahead), sliding across when the page turns', 'Narrow: horizontal bars at the top (reached) and bottom (ahead), sliding up when the page turns', 'Hover: darker text', 'Current: `aria-current` only, shown by the stack position', 'Focus: inset outline', 'Very short narrow screens: one long page, bars scroll with it', 'Disabled, error: not applicable'],
    example: '<a class="chapter-bar" style="--bar:0" href="#work"><span aria-hidden="true">01</span><span>Work</span></a>', related: ['Hero', 'Link', 'Project Navigation'],
  },
  {
    file: 'hero.md', name: 'Hero', category: 'Page section', status: 'Stable',
    use: 'Use once at the top of the portfolio landing page.', avoid: 'Do not repeat inside case studies.',
    anatomy: ['Portrait photo card', 'Two-line headline', 'Introduction'],
    tokens: ['--sys-color-text', '--comp-hero-accent', '--sys-font-size-chapter', '--sys-font-size-title-xs', '--sys-space-*', '--comp-hero-portrait-width', '--comp-hero-copy-width', '--comp-hero-line2-indent'],
    api: 'CSS section `.section--main` with `.hero__big` and `.hero__text`; the entrance is `setupHeroAnimation` in `utility/landingPageAnimation.js`.',
    states: ['Default: content visible after loading', 'Hover: inline links change color', 'Active: link activation only', 'Focus: links use focus-visible behavior', 'Disabled: not applicable', 'Error: illustration may be absent without hiding text'],
    example: '<section class="hero section--main"><figure class="photo-card photo-card--portrait">…</figure><div class="hero__text">…</div></section>', related: ['Main Navigation'],
  },
  {
    file: 'kitchen-gallery.md', name: 'Kitchen Menu', category: 'Content display', status: 'Stable',
    use: 'Use for the bilingual kitchen restaurant menu in normal page flow.',
    avoid: 'Do not use as a looping carousel or hijack page scrolling.',
    anatomy: ['Title and description', 'Two menu columns grouped by course; one column at tablet', 'Numbered dish buttons with bilingual names, dotted leaders and three effort flames', 'One modal recipe sheet: navigation, framed photo, names, handwritten note and metadata', 'Optional ingredients and numbered interactive method rail; coming-soon line when absent'],
    tokens: ['--sys-color-text', '--sys-color-text-muted', '--sys-color-background', '--sys-color-border', '--sys-color-scrim', '--sys-space-*', '--sys-font-size-*', '--sys-font-family-mono', '--sys-motion-duration-*', '--sys-motion-ease-*', '--sys-z-modal'],
    api: 'CSS block `.kitchenMenu` in `.section--kitchenMenu#kitchen`; rendered by `renderKitchenMenuSection`, initialized by `utility/kitchenMenu.js`. Each of 49 items has one course; optional time, ingredients [{ name, qty }] and steps [string] are never synthesized. Localized courses and labels live in each kitchen content object.',
    states: ['Default: six ordered courses with no counts, filters or footer', 'Hover/focus: interactive Chinese dish name and border-colored dotted leader', 'Open: right sheet slides, scrim fades and photo wipes left to right', 'Modal: focus trapped, page inert and scroll locked, Lenis stopped; native sheet scroll', 'Navigation: Prev/Next and arrow keys wrap through original item order and replay photo wipe', 'Close: Escape, scrim or close button restores focus, scroll styles and prior Lenis state', 'Method: keyboard-accessible numbered buttons fill the rail through the selected node', 'Reduced motion: sheet and photo show without slide or wipe'],
    example: '<section class="section section--kitchenMenu" id="kitchen"><button class="kitchenMenu__dish" aria-haspopup="dialog" aria-controls="kitchen-recipe">Dish</button></section>', related: [],
  },
  {
    file: 'project-header.md', name: 'Project Header', category: 'Case study', status: 'Stable',
    use: 'Use at the start of each project case study.', avoid: 'Do not use on the landing page.',
    anatomy: ['Title', 'Facts line', 'Scope tags'],
    tokens: ['--sys-color-text', '--sys-font-size-project-title', '--sys-font-size-body', '--sys-radius-pill', '--sys-space-*', '--comp-measure-lead'],
    api: 'CSS block `.project-header`, rendered by `templates/projectPage.js`.',
    states: ['Default: responsive header layout', 'Hover: no component-level hover', 'Active: not applicable', 'Focus: interactive descendants retain focus', 'Disabled: not applicable', 'Error: omit a missing fact or scope list'],
    example: '<header class="project-header p-head"><h1 class="project-header__title p-title">Project</h1><p class="p-facts__line project-header__meta-item"><span>Role</span></p></header>', related: ['Project Navigation', 'Project Module'],
  },
  {
    file: 'project-navigation.md', name: 'Project Navigation', category: 'Navigation', status: 'Stable',
    use: 'Use as the fixed project-page navigation and mobile navigation bar.', avoid: 'Do not combine with Main Navigation on the same page.',
    anatomy: ['Home link', 'Section links', 'Language action'],
    tokens: ['--sys-color-background', '--sys-color-border', '--sys-color-text', '--sys-space-*', '--sys-font-size-*', '--sys-font-weight-*', '--sys-motion-duration-standard', '--sys-z-sticky'],
    api: 'CSS block `.project-nav.index`; `utility/createToc.js` generates one `.project-toc` link per section.',
    states: ['Default: fixed rail', 'Hover: link feedback', 'Active: current section may be marked in markup', 'Focus: keyboard focus-visible', 'Disabled: not applicable', 'Error: broken targets must be removed or corrected'],
    example: '<nav class="project-nav index" aria-label="Project sections"><a class="index__back mono" href="/#work">Back</a></nav>', related: ['Project Header', 'Main Navigation'],
  },
  {
    file: 'project-module.md', name: 'Project Module', category: 'Case study', status: 'Stable',
    use: 'Use as the primary compositional container for case-study text, media, lists, and callouts.', avoid: 'Do not use for site chrome.',
    anatomy: ['Section title', 'Body content', 'Media', 'Caption', 'Optional callout'],
    tokens: ['--sys-color-*', '--sys-space-*', '--sys-font-size-*', '--sys-font-weight-*', '--sys-radius-*', '--sys-shadow-floating'],
    api: 'CSS block `.project-module` with modifier classes for existing content arrangements.',
    states: ['Default: stacked editorial content', 'Hover: zoomable media may elevate', 'Active: not applicable', 'Focus: links and zoomable media remain focusable', 'Disabled: not applicable', 'Error: missing media must not remove its caption context'],
    example: '<div class="project-module project-module--section-title"><h3 class="project-module__heading">Research</h3></div>', related: ['Quote', 'Media Aside', 'Icon List'],
  },
  {
    file: 'quote.md', name: 'Quote', category: 'Case study content', status: 'Stable',
    use: 'Use for confidentiality notices and for large statements that break up a case study.', avoid: 'Do not use as a generic decorative card.',
    anatomy: ['Container', 'Notice paragraph, or optional icon and statement heading'], tokens: ['--sys-color-confidential', '--sys-color-text-muted', '--sys-border-width-accent', '--sys-font-size-title-md', '--sys-space-*', '--comp-measure-quote'],
    api: 'Content module types `quote` (the `.nda` notice) and `bigQuote` (`.big-quote`), rendered by `templates/projectBlocks.js`. `.ui-quote` is the animation hook and carries no style of its own.', states: ['Default: tinted notice with a left rule (red when confidential, otherwise the project ink), or an unboxed large statement', 'Hover: none', 'Active: none', 'Focus: links retain focus', 'Disabled: not applicable', 'Error: omit an empty notice'],
    example: '<div class="ui-quote project-module project-module--quote nda nda--confidential"><p class="project-module__text body">Confidential work</p></div>', related: ['Callout', 'Project Module'],
  },
  {
    file: 'media-aside.md', name: 'Media Aside', category: 'Case study content', status: 'Stable',
    use: 'Use when media and explanatory copy must sit side by side.', avoid: 'Do not use when content order would become ambiguous on mobile.',
    anatomy: ['Media region', 'Text region', 'Title', 'Caption'], tokens: ['--sys-color-text', '--sys-space-*', '--sys-font-size-*', '--sys-radius-*'],
    api: 'Content module type `mediaAside`, styled by `.media-aside`.', states: ['Default: split layout', 'Hover: zoomable media may elevate', 'Active: not applicable', 'Focus: media and links retain focus', 'Disabled: not applicable', 'Error: copy expands to full width if media is absent'],
    example: '<div class="project-module project-module--media-aside media-aside"><div class="project-module__media">…</div><div class="project-module__aside"><h3 class="project-module__heading">Title</h3></div></div>', related: ['Project Module', 'Image Zoom'],
  },
  {
    file: 'icon-list.md', name: 'Icon List', category: 'Case study content', status: 'Stable',
    use: 'Use for short parallel facts represented by an icon and label.', avoid: 'Do not use for long prose or ordered procedures.',
    anatomy: ['List', 'Icon item', 'Icon', 'Label'], tokens: ['--sys-color-text', '--sys-space-*', '--sys-font-size-*', '--sys-radius-*'],
    api: 'Content module types `horizontalIconList` and `verticalIconList`, styled by `.goals`.', states: ['Default: aligned icon items', 'Hover: none', 'Active: none', 'Focus: linked items retain focus', 'Disabled: not applicable', 'Error: missing icons require meaningful text labels'],
    example: '<div class="project-module project-module--icon-list-horizontal goals"><article class="project-module__item"><div class="goal-icon"><img alt=""></div><div class="project-module__item-content"><h6 class="project-module__item-title">Fast</h6></div></article></div>', related: ['Project Module'],
  },
  {
    file: 'image-zoom.md', name: 'Image Zoom', category: 'Media utility', status: 'Stable',
    use: 'Use on case-study images that benefit from full-screen inspection.', avoid: 'Do not use on decorative images or tiny icons.',
    anatomy: ['Source image', 'Backdrop', 'Zoom clone'], tokens: ['--sys-color-scrim', '--sys-motion-duration-standard', '--sys-motion-ease-smooth', '--sys-z-zoom-backdrop', '--sys-z-modal'],
    api: 'Use `.ui-zoomable-media` with `data-zoom-image`; backdrop and clone continue to use data attributes.', states: ['Default: source image in document flow', 'Hover: zoom cursor', 'Active: image or clone moves above backdrop', 'Focus: provide keyboard activation in JavaScript', 'Disabled: omit `data-zoom-image`', 'Error: failed clones must restore source image and scrolling'],
    example: '<img data-zoom-image src="img/detail.webp" alt="Interface detail">', related: ['Media Aside', 'Project Module'],
  },
  {
    file: 'page-loader.md', name: 'Page Loader', category: 'Feedback', status: 'Stable',
    use: 'Use during initial project-page asset loading.', avoid: 'Do not use for short in-page actions.',
    anatomy: ['Full-page sheet', 'Percentage counter', 'Labels'], tokens: ['--sys-color-background', '--sys-motion-duration-loading', '--sys-space-*', '--sys-z-loader'],
    api: 'Use `.ui-loader` with the legacy page-specific class; add `.is-hidden` after readiness.', states: ['Default: blocks page with visible indicator', 'Hover: none', 'Active: loading', 'Focus: no interactive target', 'Disabled: `.is-hidden` fades the mask', 'Error: loading timeout must remove the mask and expose content'],
    example: '<div class="ui-loader page-loader"></div>', related: ['Hero'],
  },
];
components.unshift(
  { file: 'button.md', name: 'Button', category: 'Action', status: 'Stable', use: 'Use for actions that change state or start a task.', avoid: 'Do not use a button for navigation when a link is semantically correct.', anatomy: ['Link container', 'Label', 'Optional icon'], tokens: ['--sys-color-background', '--sys-color-border', '--sys-color-focus', '--sys-space-*', '--sys-font-weight-medium', '--sys-motion-duration-fast'], api: '`UI.Button({ label, href, variant, icon, external, className })` from `components/Button/button.js` (browser and Node). `variant` is `outline` (accent ink, inside a chapter) or `bordered` (ink border, inside a project page). `icon` is a decorative glyph. `external` opens a new tab with `rel="noopener noreferrer"`. Styles live in `components/Button/_button.scss`.', states: ['Default: variant surface and label', 'Hover: outline darkens; bordered has no change', 'Active: same as hover', 'Focus: visible focus outline', 'Disabled: not applicable', 'Error: not applicable'], example: '<a class="button button--outline" href="pages/en/rfid.html"><span class="button__label">View project</span> <span class="button__icon" aria-hidden="true">→</span></a>', related: ['Link'] },
  { file: 'menu-item.md', name: 'Menu Item', category: 'Data display', status: 'Stable', use: 'Use for one dish on the Kitchen menu: a button that opens the recipe sheet.', avoid: 'Do not use for navigation to another page; it opens a dialog.', anatomy: ['Button', 'Chinese name', 'English name', 'Leader', 'Effort meter'], tokens: ['--sys-color-text', '--sys-color-text-muted', '--sys-font-size-body', '--sys-font-size-small', '--sys-space-xs', '--comp-menu-item-padding-block', '--sys-motion-duration-fast'], api: '`UI.MenuItem({ index, nameZh, nameEn, effort })` from `components/MenuItem/menuItem.js`. It composes Leader and EffortMeter. The accent color comes from the surrounding chapter (`--accent-ink`). `index` is read back from `data-index` to open the matching recipe.', states: ['Default: name, leader and flames', 'Hover and focus: name and leader take the accent ink', 'Focus: outline in the accent ink', 'Disabled: not applicable', 'Error: not applicable'], example: '<button type="button" class="menu-item" data-index="0" aria-haspopup="dialog" aria-controls="kitchen-recipe">…</button>', related: ['Effort Meter', 'Leader'] },
  { file: 'effort-meter.md', name: 'Effort Meter', category: 'Data display', status: 'Stable', use: 'Use to show how much work a dish takes, from one to three flames.', avoid: 'Do not use as a generic rating; it has no interaction.', anatomy: ['Container with an accessible name', 'Flames (on or off)'], tokens: ['--sys-space-hairline', '--sys-space-sm', '--sys-space-sm'], api: '`UI.EffortMeter({ level, max = 3 })` from `components/EffortMeter/effortMeter.js`. Flames are drawn in the surrounding accent ink; a flame above `level` is an outline only. The container has `role="img"` and an `aria-label` such as "Effort 2 of 3".', states: ['Default: filled flames up to the level', 'Hover, focus, disabled, error: not applicable'], example: '<span class="effort-meter" role="img" aria-label="Effort 2 of 3">…</span>', related: ['Menu Item'] },
  { file: 'leader.md', name: 'Leader', category: 'Data display', status: 'Stable', use: 'Use to join a label to its value with a dotted line (a menu item to its effort, an ingredient to its quantity).', avoid: 'Do not use as a divider between unrelated blocks.', anatomy: ['Dotted line'], tokens: ['--sys-color-text', '--sys-space-hairline', '--sys-font-size-body', '--sys-motion-duration-fast'], api: '`UI.Leader()` from `components/Leader/leader.js`. It is decorative (`aria-hidden`) and stretches to fill the row it sits in. A parent may turn it to the accent ink on hover.', states: ['Default: dotted line in the text color at reduced strength', 'Hover, focus, disabled, error: not applicable'], example: '<span class="leader" aria-hidden="true"></span>', related: ['Menu Item'] },
  { file: 'link.md', name: 'Link', category: 'Navigation', status: 'Stable', use: 'Use for a linked paragraph inside a case study.', avoid: 'Do not use a link for an action that does not navigate.', anatomy: ['Anchor', 'Paragraph'], tokens: ['--sys-font-size-body', '--sys-line-height-body'], api: 'Content item type `linkParagraph`. `.ui-link` takes the project ink (`style/work/_theme.scss`).', states: ['Default: project ink', 'Hover: no custom change', 'Active: browser default', 'Focus: browser default outline', 'Disabled: omit the href', 'Error: empty destinations are invalid'], example: '<a class="ui-link" href="https://example.com"><p class="project-module__text body">Read the reflection</p></a>', related: ['Button', 'Project Module'] },
  { file: 'callout.md', name: 'Callout', category: 'Content', status: 'Stable', use: 'Use for parallel findings, problems and key supporting points.', avoid: 'Do not use as a quotation or generic decoration.', anatomy: ['Container', 'Title', 'Text'], tokens: ['--sys-color-border', '--sys-color-background', '--sys-font-size-title-xs', '--sys-space-*'], api: 'Content item type `callOut`, styled by `.callout`. Inside a dark problem band (`.problems`) only the top rule remains. `.ui-callout` carries no style of its own.', states: ['Default: hairline box, or a top rule inside a dark band', 'Hover: none', 'Active: none', 'Focus: links retain focus', 'Disabled: not applicable', 'Error: omit empty callouts'], example: '<div class="ui-callout project-module__callout callout"><p class="project-module__callout-title">Finding</p><p class="project-module__text body">Supporting information</p></div>', related: ['Quote', 'Project Module'] },
);

function list(items) { return items.map((item) => `- ${item}`).join('\n'); }

const fileByName = new Map(components.map((component) => [component.name, component.file]));

fs.mkdirSync(outputDirectory, { recursive: true });
for (const component of components) {
  const markdown = `# ${component.name}\n\n## 1. Metadata\n\n- Name: ${component.name}\n- Category: ${component.category}\n- Status: ${component.status}\n\n## 2. Overview\n\n${component.use}\n\n${component.avoid}\n\n## 3. Anatomy\n\n${list(component.anatomy)}\n\n## 4. Tokens used\n\n${list(component.tokens.map((token) => `\`${token}\``))}\n\n## 5. Props/API\n\n${component.api}\n\n## 6. States\n\n${list(component.states)}\n\n## 7. Code example\n\n\`\`\`html\n${component.example}\n\`\`\`\n\n## 8. Cross-references\n\n${list(component.related.map((name) => `[${name}](./${fileByName.get(name)})`))}\n`;
  fs.writeFileSync(path.join(outputDirectory, component.file), markdown);
}
console.log(`Wrote ${components.length} component specs.`);
