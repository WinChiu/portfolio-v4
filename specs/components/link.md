# Link

## 1. Metadata

- Name: Link
- Category: Navigation
- Status: Stable

## 2. Overview

Use for a linked paragraph inside a case study.

Do not use a link for an action that does not navigate.

## 3. Anatomy

- Anchor
- Paragraph

## 4. Tokens used

- `--sys-font-size-body`
- `--sys-line-height-body`

## 5. Props/API

Content item type `linkParagraph`. `.ui-link` takes the project ink (`style/work/_theme.scss`).

## 6. States

- Default: project ink
- Hover: no custom change
- Active: browser default
- Focus: browser default outline
- Disabled: omit the href
- Error: empty destinations are invalid

## 7. Code example

```html
<a class="ui-link" href="https://example.com"><p class="project-module__text body">Read the reflection</p></a>
```

## 8. Cross-references

- [Button](./button.md)
- [Project Module](./project-module.md)
