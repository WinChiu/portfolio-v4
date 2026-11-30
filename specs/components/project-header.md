# Project Header

## 1. Metadata

- Name: Project Header
- Category: Case study
- Status: Stable

## 2. Overview

Use at the start of each project case study.

Do not use on the landing page.

## 3. Anatomy

- Title
- Facts line
- Scope tags

## 4. Tokens used

- `--sys-color-text`
- `--sys-font-size-project-title`
- `--sys-font-size-body`
- `--sys-radius-pill`
- `--sys-space-*`
- `--comp-measure-lead`

## 5. Props/API

CSS block `.project-header`, rendered by `templates/projectPage.js`.

## 6. States

- Default: responsive header layout
- Hover: no component-level hover
- Active: not applicable
- Focus: interactive descendants retain focus
- Disabled: not applicable
- Error: omit a missing fact or scope list

## 7. Code example

```html
<header class="project-header p-head"><h1 class="project-header__title p-title">Project</h1><p class="p-facts__line project-header__meta-item"><span>Role</span></p></header>
```

## 8. Cross-references

- [Project Navigation](./project-navigation.md)
- [Project Module](./project-module.md)
