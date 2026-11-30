# Icon List

## 1. Metadata

- Name: Icon List
- Category: Case study content
- Status: Stable

## 2. Overview

Use for short parallel facts represented by an icon and label.

Do not use for long prose or ordered procedures.

## 3. Anatomy

- List
- Icon item
- Icon
- Label

## 4. Tokens used

- `--sys-color-text`
- `--sys-space-*`
- `--sys-font-size-*`
- `--sys-radius-*`

## 5. Props/API

Content module types `horizontalIconList` and `verticalIconList`, styled by `.goals`.

## 6. States

- Default: aligned icon items
- Hover: none
- Active: none
- Focus: linked items retain focus
- Disabled: not applicable
- Error: missing icons require meaningful text labels

## 7. Code example

```html
<div class="project-module project-module--icon-list-horizontal goals"><article class="project-module__item"><div class="goal-icon"><img alt=""></div><div class="project-module__item-content"><h6 class="project-module__item-title">Fast</h6></div></article></div>
```

## 8. Cross-references

- [Project Module](./project-module.md)
