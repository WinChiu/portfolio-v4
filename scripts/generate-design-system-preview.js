#!/usr/bin/env node
// Build a usage guide with the real render functions and their original Sass.
const fs = require('node:fs');
const path = require('node:path');
const sass = require('sass');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'specs/design-system');
const escape = require('../components/escape.js');
const Button = require('../components/Button/button.js');
const MenuItem = require('../components/MenuItem/menuItem.js');
const EffortMeter = require('../components/EffortMeter/effortMeter.js');
const Leader = require('../components/Leader/leader.js');
const PhotoCard = require('../components/PhotoCard/photoCard.js');
const ProjectCard = require('../components/ProjectCard/projectCard.js');

// Resolve aliases from the source, rather than storing copied palette values.
const tokens = new Map([...fs.readFileSync(path.join(root, 'style/tokens.css'), 'utf8')
  .matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map(m => [m[1], m[2].trim()]));
function resolve(name, seen = new Set()) {
  if (seen.has(name) || !tokens.has(name)) throw new Error(`Invalid token: ${name}`);
  seen.add(name);
  return tokens.get(name).replace(/var\((--[\w-]+)\)/g, (_, alias) => resolve(alias, new Set(seen)));
}
function luminance(name) {
  const hex = resolve(name);
  if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error(`Contrast requires an opaque sRGB color: ${name}`);
  const rgb = hex.slice(1).match(/../g).map(c => parseInt(c, 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
function colorPair(label, fg, bg) {
  const a = luminance(fg), b = luminance(bg);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return `<article class="ds-sample"><div class="ds-pair" style="color:var(${fg});background:var(${bg})">${label}<br>Design with purpose・以角色選色</div><code>${fg}<br>on ${bg}</code><p>${ratio.toFixed(2)}:1 · ${ratio >= 4.5 ? 'AA 一般文字通過' : ratio >= 3 ? '僅 AA 大字通過' : '未達 AA 文字標準'}</p></article>`;
}
const snippet = text => `<pre><code>${escape(text)}</code></pre>`;
const sections = [];
function section(id, title, body, spec, group = 'Foundations') {
  sections.push({ id, title, group, html: `<section id="${id}"><p class="ds-eyebrow">${group}</p><h2>${title}</h2>${spec ? `<p><a href="${spec}">閱讀 spec ↗</a></p>` : ''}${body}</section>` });
}
section('color', 'Color roles / 色彩角色', `<p>正文與次要資訊共用紙色；章節色用於識別，紅色只用於 NDA 提示與焦點框。以下依 tokens.css 解析別名，以 sRGB 相對亮度公式計算對比值（未四捨五入前判斷 AA）。</p><div class="ds-grid">${[
  ['正文', '--sys-color-text', '--sys-color-background'],
  ['次要資訊', '--sys-color-text-muted', '--sys-color-background-soft'],
  ['NDA 提示', '--sys-color-confidential', '--sys-color-background'],
  ['Work 章節操作', '--sys-color-background', '--sys-color-chapter-work'],
  ['品牌識別', '--sys-color-brand', '--sys-color-background'],
].map(args => colorPair(...args)).join('')}</div><p>對比不足的組合不應承載一般文字；這裡忠實呈現目前 token 的限制。完整角色與透明色請見 <a href="../tokens/index.html">token 清單</a>。</p>`, '../foundations/color.md');
section('type', 'Typography / 字型與層級', `<p>以內容角色選字級；中文依各字型的系統 CJK fallback 顯示。</p>${[
  ['章節標題', 'display', 'section-title', 'heading'], ['內容標題', 'body', 'title-sm', 'heading'],
  ['項目標題', 'body', 'title-xs', 'body'], ['正文', 'body', 'body', 'body'],
  ['標籤與中繼資料', 'mono', 'small', 'body'], ['手寫註記', 'hand', 'title-sm', 'heading'],
].map(([label, family, size, line]) => `<article class="ds-type"><code>${label} · --sys-font-family-${family} / --sys-font-size-${size}</code><p style="font-family:var(--sys-font-family-${family});font-size:var(--sys-font-size-${size});line-height:var(--sys-line-height-${line})">Thoughtful details, everyday clarity.<br>用細節，讓日常更清楚。</p></article>`).join('')}`, '../foundations/typography.md');
section('space', 'Spacing / 內容節奏', `<div class="ds-grid">${[['xs', '標籤與圖示'], ['md', '同組段落'], ['3xl', '內容區塊'], ['6xl', '章節起點']].map(([size, label]) => `<article class="ds-sample"><code>--sys-space-${size}</code><div class="ds-spacing" style="gap:var(--sys-space-${size})"><span>${label}</span><span>下一個內容</span></div></article>`).join('')}</div>`, '../foundations/spacing.md');
section('shape', 'Radius & elevation / 形狀與層次', `<div class="ds-grid">${[['sm', '細節與控制項'], ['pill', '膠囊標籤']].map(([radius, label]) => `<div class="ds-sample" style="border-radius:var(--sys-radius-${radius})">${label}<br><code>--sys-radius-${radius}</code></div>`).join('')}<div class="ds-sample" style="box-shadow:var(--sys-shadow-floating)">浮動媒體<br><code>--sys-shadow-floating</code></div></div><p>圓角保持同組一致；陰影用於浮動層，不作裝飾。<a href="../foundations/elevation.md">Elevation spec ↗</a></p>`, '../foundations/radius.md');
section('motion', 'Motion / 回饋與動態', `<p>直接回饋使用 fast；一般狀態使用 standard；加載等長過場使用 long。滑鼠移入或 Tab 聚焦下方範例。減少動態偏好會停用過場，Hairline 保留靜態圖片。</p><div class="ds-row">${['fast', 'standard', 'long'].map(speed => `<button class="ds-motion" style="transition-duration:var(--sys-motion-duration-${speed})">${speed} · ${escape(resolve(`--sys-motion-duration-${speed}`))}</button>`).join('')}</div>`, '../foundations/motion.md');

section('button', 'Button', `<p>將滑鼠移入、按住或用 Tab 聚焦，查看真實 hover / active / focus。bordered 沒有專屬 hover 變化；兩種都沒有 disabled 樣式。</p>${['outline', 'bordered'].map(variant => {
  const props = { label: variant, href: '#button', variant, icon: '→' };
  const normal = Button(props);
  return `<div class="ds-example"><div class="ds-row">${normal}</div>${snippet(`UI.Button(${JSON.stringify(props)})`)}</div>`;
}).join('')}`, '../components/button.md', 'Components');
const menuProps = { index: 0, nameZh: '東坡肉', nameEn: 'Dongpo pork', effort: 3, controls: 'ds-recipe' };
section('menu', 'MenuItem', `<p>列組合 Leader 與 EffortMeter；選取列使用元件的 is-focus class。點擊開啟示範食譜。</p><div class="ds-demo">${MenuItem(menuProps)}${MenuItem({ ...menuProps, index: 1, effort: 2 }).replace('class="menu-item"', 'class="menu-item is-focus"')}</div><dialog id="ds-recipe"><h3>東坡肉 / Dongpo pork</h3><p>這是預覽用食譜對話框，示範 aria-controls 與開關行為。</p><form method="dialog"><button>關閉 / Close</button></form></dialog>${snippet(`UI.MenuItem(${JSON.stringify(menuProps)})`)}`, '../components/menu-item.md', 'Components');
section('effort', 'EffortMeter', `<div class="ds-row">${[1, 2, 3].map(level => `<span>${level} ${EffortMeter({ level })}</span>`).join('')}</div><p>唯讀工作量，螢幕閱讀器由 aria-label 取得數值。</p>${snippet('UI.EffortMeter({ level: 2, max: 3 })')}`, '../components/effort-meter.md', 'Components');
section('leader', 'Leader', `<div class="ds-row"><span>食材 / Ingredient</span>${Leader()}<span>2 份</span></div><p>伸展填滿標籤與數值之間；裝飾線對輔助技術隱藏。</p>${snippet('UI.Leader() // place between label and value in a flex row')}`, '../components/leader.md', 'Components');
const image = '../../img/image-dish-dongpo-pork.webp';
const projectImage = '../../img/projects/rfid/image-rfid-projectHeader-main.png';
section('photo', 'PhotoCard', `<p>portrait 為紙框肖像；strip 為生活照片與地點。此頁呈現 render 本身；拖曳與底片捲動由首頁 utility 提供。</p>${['portrait', 'strip'].map(variant => {
  const props = { variant, src: image, alt: '一盤東坡肉', caption: 'Made with care', note: 'A little taste of home', location: 'Home kitchen', date: '2026' };
  return `<div class="ds-photo-stage">${PhotoCard(props)}</div>${snippet(`UI.PhotoCard(${JSON.stringify(props)})`)}`;
}).join('')}`, '../components/photo-card.md', 'Components');
const project = { number: '01', tag: 'PRODUCT DESIGN', title: '清楚的日常 / Everyday clarity', description: '以研究與細節，連結數位與實體體驗。', imageUrl: projectImage, projectUrl: '../../pages/en/rfid.html' };
section('project', 'ProjectCard', `<p>列表容器提供 container query 與章節 accent；code 類型的分類切換屬於首頁行為。</p><div id="project-list">${ProjectCard(project)}</div>${snippet(`UI.ProjectCard(${JSON.stringify(project)})`)}`, '../components/project-card.md', 'Components');
section('hairline', 'HairlineCover', `<p>實際 custom element，含圖片 fallback；支援滑鼠與鍵盤方向鍵、Enter / Space。需要透過 HTTP 開啟以載入 ES modules。減少動態時保留圖片。</p>${['component-tray', 'delivery'].map(figure => `<div class="ds-cover"><hairline-cover figure="${figure}" lang="en"><img src="${projectImage}" alt="${figure} 靜態封面" /></hairline-cover></div>${snippet(`<hairline-cover figure="${figure}" lang="en"><img src="${projectImage}" alt="Project cover" /></hairline-cover>\n// Load components/HairlineCover/hairlineCover.js as an ES module` )}`).join('')}<p><a href="../../components/HairlineCover/hairlineCover.js">Custom element API source ↗</a>（現有 spec 由 ProjectCard 記錄）</p>`, '../components/project-card.md', 'Components');

// Compile ONLY component partials: no home reset, layout, loader or transitions.
const componentStyles = sass.compileString([
  'Leader/leader', 'EffortMeter/effortMeter', 'MenuItem/menuItem', 'Button/button', 'PhotoCard/photoCard', 'ProjectCard/projectCard',
].map(file => `@use '${file}';`).join('\n'), { loadPaths: [path.join(root, 'components')], style: 'expanded' }).css;
const html = `<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design system / 設計系統預覽</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../style/tokens.css"><link rel="stylesheet" href="components.css">
<style>
/* Page chrome uses only system/component tokens; component styles are compiled separately. */
* { box-sizing: border-box; }
body { margin: var(--sys-space-0); background: var(--sys-color-background); color: var(--sys-color-text); font-family: var(--sys-font-family-body); font-size: var(--sys-font-size-small); line-height: var(--sys-line-height-body); }
.ds-shell { max-width: calc(var(--comp-measure-lead) + var(--comp-measure-copy)); margin: var(--sys-space-0) auto; padding: var(--sys-space-3xl); display: flex; flex-wrap: wrap; gap: var(--sys-space-5xl); }
.ds-nav { flex: 1 1 var(--sys-space-160); align-self: start; display: flex; flex-wrap: wrap; gap: var(--sys-space-xs) var(--sys-space-md); font-family: var(--sys-font-family-mono); font-size: var(--sys-font-size-caption); }
.ds-nav strong { flex-basis: 100%; margin-top: var(--sys-space-lg); }
.ds-main { flex: 5 1 var(--comp-measure-copy); min-width: var(--sys-space-0); }
.ds-main > header { margin-bottom: var(--sys-space-6xl); }
.ds-main section { min-width: var(--sys-space-0); padding-block: var(--sys-space-3xl) var(--sys-space-6xl); border-top: var(--sys-border-hairline); scroll-margin-top: var(--sys-space-xl); }
h1 { font-size: var(--sys-font-size-section-title); font-weight: var(--sys-font-weight-medium); line-height: var(--sys-line-height-heading); }
h2 { font-size: var(--sys-font-size-title-sm); font-weight: var(--sys-font-weight-medium); }
a { color: var(--sys-color-text); }
.ds-nav a { color: var(--sys-color-text-muted); }
.ds-eyebrow, code, .mono { font-family: var(--sys-font-family-mono); font-size: var(--sys-font-size-caption); }
.ds-eyebrow { color: var(--sys-color-text-muted); }
pre { white-space: pre-wrap; overflow-wrap: anywhere; background: var(--sys-color-background-soft); padding: var(--sys-space-md); border-radius: var(--sys-radius-sm); }
code { overflow-wrap: anywhere; }
.ds-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--sys-space-160)), 1fr)); gap: var(--sys-space-xl); }
.ds-sample { padding: var(--sys-space-md); border: var(--sys-border-hairline); }
.ds-pair { padding: var(--sys-space-md); margin-bottom: var(--sys-space-sm); font-size: var(--sys-font-size-body); }
.ds-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--sys-space-md); }
.ds-example, .ds-type { margin-block: var(--sys-space-3xl); }
.ds-type p { margin-block: var(--sys-space-md); }
.ds-spacing { display: flex; flex-direction: column; margin-top: var(--sys-space-md); }
.ds-spacing span { background: var(--sys-color-background-soft); padding: var(--sys-space-xs); }
.ds-demo { padding: var(--sys-space-md); }
.ds-photo-stage { max-width: var(--comp-life-card-width); padding: var(--sys-space-xl); }
.ds-cover { max-width: var(--comp-project-cover-width); }
.ds-cover img { max-width: 100%; }
.ds-main { --accent-ink: var(--sys-color-chapter-work); --gutter: var(--sys-space-0); --line-w: var(--sys-rule-width-thin); }
#menu, #effort { --accent-ink: var(--sys-color-chapter-kitchen); }
.ds-motion { font: inherit; color: var(--sys-color-text); background: var(--sys-color-background-soft); padding: var(--sys-space-md); border: var(--sys-border-hairline); transition: transform var(--sys-motion-duration-fast) var(--sys-motion-ease-smooth); }
.ds-motion:hover, .ds-motion:focus-visible { transform: translateY(var(--sys-space-pull-xs)); }
dialog { max-width: var(--comp-measure-copy); padding: var(--sys-space-xl); background: var(--sys-color-background); color: var(--sys-color-text); border: var(--sys-border-hairline); }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }
</style></head><body><div class="ds-shell"><nav class="ds-nav" aria-label="章節導覽"><a href="#overview">Overview</a>${sections.map((s, i) => `${i === 0 || s.group !== sections[i - 1].group ? `<strong>${s.group}</strong>` : ''}<a href="#${s.id}">${s.title}</a>`).join('')}<a href="../tokens/index.html">完整 token 清單 ↗</a></nav><main class="ds-main"><header id="overview"><p class="ds-eyebrow">Portfolio / Design system</p><h1>設計系統預覽<br>Patterns in practice.</h1><p>從角色到組合：以實際用法查看 foundations 與真實元件。此頁由產生器建立，請修改來源後重新產生。</p><a href="../tokens/index.html">查看完整 token 清單 →</a></header>${sections.map(s => s.html).join('\n')}</main></div>
<script type="module">
// The existing element runs automatic tours. Keep its fallback under reduced motion,
// including preference changes after the module has loaded, without altering the component.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const placeholders = [...document.querySelectorAll('hairline-cover')].map(el => ({ el, template: el.cloneNode(true) }));
async function syncMotion() {
  if (motion.matches) {
    for (const entry of placeholders) {
      if (!entry.el.isConnected) continue;
      const fallback = document.createElement('div');
      fallback.append(entry.template.querySelector('img').cloneNode(true));
      entry.el.replaceWith(fallback); entry.fallback = fallback;
    }
  } else {
    for (const entry of placeholders) {
      if (entry.fallback?.isConnected) { entry.el = entry.template.cloneNode(true); entry.fallback.replaceWith(entry.el); }
    }
    await import('../../components/HairlineCover/hairlineCover.js');
  }
}
motion.addEventListener('change', syncMotion);
syncMotion();
document.querySelectorAll('.menu-item').forEach(item => item.addEventListener('click', () => document.getElementById(item.getAttribute('aria-controls')).showModal()));
</script></body></html>`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'components.css'), `/* Generated from the original component Sass. Do not edit. */\n${componentStyles}\n`);
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('Generated specs/design-system/index.html and components.css');
