# Spacing

The core scale is `--sys-space-3xs`, `--sys-space-xs`, `--sys-space-sm`, `--sys-space-md`, `--sys-space-lg`, `--sys-space-xl`, `--sys-space-3xl`, `--sys-space-4xl`, `--sys-space-5xl`, `--sys-space-6xl`, and `--sys-space-7xl`.

Use `xs` through `xl` inside components, `3xl` through `5xl` between component regions, and `6xl` through `7xl` for page sections. Custom tokens preserve existing layouts and should not be added without evidence that the core scale cannot express the design.

## Project page rhythm

A chapter uses three distances, set as `--tight`, `--flow-gap` and `--block` on `.sec` (phone values first, desktop in brackets): tight `md` (`xl`), flow `3xl` (`5xl`), block `80` (`7xl`).

- **Tight**: a title and the text it introduces, or a card title and its text (`xs` inside an entry, `sm` inside a callout).
- **Flow**: one piece of content after another in the same block.
- **Block**: where a new block starts. The first thing under a chapter title (eyebrow, sub-heading, image or text) also starts a new block, so it uses the block distance, not the tight one.

Paragraphs inside one text module are separated by `md` once; do not add a margin on top of the container gap.
