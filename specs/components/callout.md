# Callout

## 1. Metadata

- Name: Callout
- Category: Content
- Status: Stable

## 2. Overview

Use for parallel findings, problems and key supporting points.

Do not use as a quotation or generic decoration.

## 3. Anatomy

- Container
- Title
- Text

## 4. Tokens used

- `--sys-color-border`
- `--sys-color-background`
- `--sys-font-size-title-xs`
- `--sys-space-*`

## 5. Props/API

Content item type `callOut`, styled by `.callout`. Inside a dark problem band (`.problems`) only the top rule remains. `.ui-callout` carries no style of its own.

## 6. States

- Default: hairline box, or a top rule inside a dark band
- Hover: none
- Active: none
- Focus: links retain focus
- Disabled: not applicable
- Error: omit empty callouts

## 7. Code example

```html
<div class="ui-callout project-module__callout callout"><p class="project-module__callout-title">Finding</p><p class="project-module__text body">Supporting information</p></div>
```

## 8. Cross-references

- [Quote](./quote.md)
- [Project Module](./project-module.md)
