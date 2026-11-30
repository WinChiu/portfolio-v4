# Typography

Families: `--sys-font-family-body` for UI and prose, `--sys-font-family-display` for editorial headings, `--sys-font-family-mono` for metadata (condensed), `--sys-font-family-title` / `-title-strong` / `-title-heavy` for wide titles at 500 / 600 / 800, `--sys-font-family-hand` for handwritten notes.

Sizes (`--sys-font-size-*`): `caption`, `small`, `body`, `title-xs`, `title-sm`, `title-md`, `title-lg`, `display-sm`, plus the fluid `section-title`, `section-number`, `project-title`, and `chapter`. Choose by content role, not by the closest numeric value.

Use the regular and medium weight tokens for emphasis. Pair body copy with `--sys-line-height-body`; pair headings with `--sys-line-height-tight` or `--sys-line-height-heading`.

Do not introduce numeric font weights, raw font sizes, or a new font stack in component CSS.

## Project pages: type roles

Big to small. Each role has one size and one weight, so two different roles never look the same:

| Role | Class | Size | Weight |
| --- | --- | --- | --- |
| Chapter title | `.project-module__chapter-title` (`h2`) | `section-title`, 32 to 40 | medium |
| Sub-heading, statement | `.project-module__subheading`, `h3` | `title-sm` 24 (phone: `title-xs` 20) | medium |
| Card and item title | `.project-module__item-title`, `.project-module__callout-title` | `title-xs` 20 | medium |
| Body copy, lists | `.body`, `.project-module__text`, `.project-module__item-text`, `.project-module__list` | `body` 16, line height `body` | regular |
| Label, caption, tag | eyebrow, `figcaption`, header chips | `small` 14, mono for labels | regular |

The dark statement heading in a problem band is `title-md` 32 (phone: `title-sm` 24). Never give a sub-heading and a card title the same size and weight.
