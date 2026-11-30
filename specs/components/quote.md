# Quote

## 1. Metadata

- Name: Quote
- Category: Case study content
- Status: Stable

## 2. Overview

Use for confidentiality notices and for large statements that break up a case study.

Do not use as a generic decorative card.

## 3. Anatomy

- Container
- Notice paragraph, or optional icon and statement heading

## 4. Tokens used

- `--sys-color-confidential`
- `--sys-color-text-muted`
- `--sys-border-width-accent`
- `--sys-font-size-title-md`
- `--sys-space-*`
- `--comp-measure-quote`

## 5. Props/API

Content module types `quote` (the `.nda` notice) and `bigQuote` (`.big-quote`), rendered by `templates/projectBlocks.js`. `.ui-quote` is the animation hook and carries no style of its own.

## 6. States

- Default: tinted notice with a left rule (red when confidential, otherwise the project ink), or an unboxed large statement
- Hover: none
- Active: none
- Focus: links retain focus
- Disabled: not applicable
- Error: omit an empty notice

## 7. Code example

```html
<div class="ui-quote project-module project-module--quote nda nda--confidential"><p class="project-module__text body">Confidential work</p></div>
```

## 8. Cross-references

- [Callout](./callout.md)
- [Project Module](./project-module.md)
