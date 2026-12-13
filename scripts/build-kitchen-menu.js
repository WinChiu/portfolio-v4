// Builds content/kitchenMenuData.js from content/kitchen-menu.csv.
// Edit dishes and instructions in the CSV. Match step titles, foods and tools
// in content/kitchen-icons.json, then run `npm run build:kitchen`
// (also part of `npm run build:all`).
//
// Columns: no, course, nameZh, nameEn, noteZh, noteEn, effort, time,
// imageSrc, imageAltEn, imageClass, ingredients, steps
//   ingredients: "雞腿肉=1 片; 洋蔥=半顆"   (name=qty, separated by ;)
//   steps:       "煎到金黃 | 加泡菜炒香"     (separated by |)
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const csvPath = path.join(root, 'content', 'kitchen-menu.csv');
const outPath = path.join(root, 'content', 'kitchenMenuData.js');
const { foods, tools, recipes } = require('../content/kitchen-icons.json');
const sprite = fs.readFileSync(path.join(root, 'img', 'kitchen-icons.svg'), 'utf8');
const symbols = new Set(Array.from(sprite.matchAll(/<symbol id="([^"]+)"/g), (match) => match[1]));

function addRecipeIcons(item, ingredients, steps) {
  const details = recipes[item.nameZh] || [];
  if (details.length !== steps.length) errors.push(`${item.nameZh}: expected ${steps.length} step descriptions in kitchen-icons.json`);
  function food(name) {
    const icon = foods[name];
    if (!symbols.has(icon)) errors.push(`${item.nameZh}: missing food icon for ${name}`);
    return { name, icon };
  }
  if (ingredients.length) item.ingredients = ingredients.map(({ name, qty }) => ({ ...food(name), qty }));
  if (!steps.length) return;
  item.steps = steps.map((text, index) => {
    const step = details[index];
    if (!step?.title || !step.food?.length || !step.tools?.length) {
      errors.push(`${item.nameZh}: incomplete metadata for step ${index + 1}`);
      return;
    }
    return {
      title: step.title, text,
      food: step.food.map((name) => {
        // A shared ingredient's total belongs in the list, not in every step.
        if (step.divided?.includes(name)) return food(name);
        return item.ingredients?.find((entry) => entry.name === name) || food(name);
      }),
      tools: step.tools.map((icon) => {
        if (!symbols.has(icon) || !tools[icon]) errors.push(`${item.nameZh}: missing tool ${icon}`);
        return { name: tools[icon], icon };
      }),
    };
  });
}
const COURSES = ['rice', 'noodle', 'main', 'stew', 'snack', 'sweet'];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(field); field = ''; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += char;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

const [header, ...records] = parseCsv(fs.readFileSync(csvPath, 'utf8').replace(/^﻿/, ''));
const col = Object.fromEntries(header.map((name, index) => [name.trim(), index]));
const errors = [];

const items = records
  .map((record, index) => {
    const get = (name) => (record[col[name]] ?? '').trim().replace(/^'/, '');
    const line = index + 2;
    const item = {
      no: Number(get('no')) || index + 1,
      course: get('course'),
      nameZh: get('nameZh'),
      nameEn: get('nameEn'),
      noteZh: get('noteZh'),
      noteEn: get('noteEn'),
      effort: Number(get('effort')),
      imageSrc: get('imageSrc'),
      imageAltEn: get('imageAltEn') || get('nameEn'),
      imageClass: get('imageClass'),
    };
    if (get('time')) item.time = get('time');
    const ingredients = get('ingredients').split(';').map((s) => s.trim()).filter(Boolean)
      .map((entry) => {
        const [name, ...qty] = entry.split('=');
        return { name: name.trim(), qty: qty.join('=').trim() };
      });
    const steps = get('steps').split('|').map((s) => s.trim()).filter(Boolean);
    addRecipeIcons(item, ingredients, steps);

    if (!item.nameZh || !item.nameEn) errors.push(`row ${line}: nameZh and nameEn are required`);
    if (!COURSES.includes(item.course)) errors.push(`row ${line}: course must be one of ${COURSES.join(', ')}`);
    if (![1, 2, 3].includes(item.effort)) errors.push(`row ${line}: effort must be 1, 2 or 3`);
    if (!item.imageSrc) errors.push(`row ${line}: imageSrc is required`);
    else if (!fs.existsSync(path.join(root, item.imageSrc.replace(/^\//, '')))) {
      errors.push(`row ${line}: image not found: ${item.imageSrc}`);
    }
    return item;
  })
  .sort((a, b) => a.no - b.no)
  .map(({ no, ...item }) => item);

if (errors.length) {
  console.error(`kitchen-menu.csv has ${errors.length} problem(s):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}

fs.writeFileSync(outPath, `// Generated from content/kitchen-menu.csv and content/kitchen-icons.json.
// Do not edit by hand. Run \`npm run build:kitchen\`.
window.__KITCHEN_MENU__ = ${JSON.stringify(items, null, 2)};
`);
console.log(`Generated content/kitchenMenuData.js (${items.length} dishes).`);
