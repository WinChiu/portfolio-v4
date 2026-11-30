# Button

## 1. Metadata

- Name: Button
- Category: Action
- Status: Stable

## 2. Overview

Use for actions that change state or start a task.

Do not use a button for navigation when a link is semantically correct.

## 3. Anatomy

- Link container
- Label
- Optional icon

## 4. Tokens used

- `--sys-color-background`
- `--sys-color-border`
- `--sys-color-focus`
- `--sys-space-*`
- `--sys-font-weight-medium`
- `--sys-motion-duration-fast`

## 5. Props/API

`UI.Button({ label, href, variant, icon, external, className })` from `components/Button/button.js` (browser and Node). `variant` is `outline` (accent ink, inside a chapter) or `bordered` (ink border, inside a project page). `icon` is a decorative glyph. `external` opens a new tab with `rel="noopener noreferrer"`. Styles live in `components/Button/_button.scss`.

## 6. States

- Default: variant surface and label
- Hover: outline darkens; bordered has no change
- Active: same as hover
- Focus: visible focus outline
- Disabled: not applicable
- Error: not applicable

## 7. Code example

```html
<a class="button button--outline" href="pages/en/rfid.html"><span class="button__label">View project</span> <span class="button__icon" aria-hidden="true">→</span></a>
```

## 8. Cross-references

- [Link](./link.md)
