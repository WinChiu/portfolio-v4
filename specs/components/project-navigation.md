# Project Navigation

## 1. Metadata

- Name: Project Navigation
- Category: Navigation
- Status: Stable

## 2. Overview

Use as the fixed project-page navigation and mobile navigation bar.

Do not combine with Main Navigation on the same page.

## 3. Anatomy

- Home link
- Section links
- Language action

## 4. Tokens used

- `--sys-color-background`
- `--sys-color-border`
- `--sys-color-text`
- `--sys-space-*`
- `--sys-font-size-*`
- `--sys-font-weight-*`
- `--sys-motion-duration-standard`
- `--sys-z-sticky`

## 5. Props/API

CSS block `.project-nav.index`; `utility/createToc.js` generates one `.project-toc` link per section.

## 6. States

- Default: fixed rail
- Hover: link feedback
- Active: current section may be marked in markup
- Focus: keyboard focus-visible
- Disabled: not applicable
- Error: broken targets must be removed or corrected

## 7. Code example

```html
<nav class="project-nav index" aria-label="Project sections"><a class="index__back mono" href="/#work">Back</a></nav>
```

## 8. Cross-references

- [Project Header](./project-header.md)
- [Main Navigation](./main-navigation.md)
