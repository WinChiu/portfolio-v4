# Token reference

Generated from `style/tokens.css` by `node scripts/generate-token-reference.js`. Three tiers, as in Material 3: reference, system, component. Components may consume system and component tokens only — never a raw value and never a reference token.

## Reference tokens (49)

Every approved raw value, named for what it is. One value has one name. Components never use these directly.

| Variable | Value | When to use |
| --- | --- | --- |
| `--ref-palette-neutral-0` | `#000000` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-neutral-8` | `#1d1712` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-neutral-35` | `#5a5048` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-neutral-97` | `#f8f6ed` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-neutral-98` | `#fbfbf6` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-green-55` | `#449449` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-brown-45` | `#945f44` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-slate-46` | `#5a6f7d` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-ochre-46` | `#8b662f` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-rust-46` | `#a95342` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-sage-48` | `#6a7758` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-plum-48` | `#8a6882` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-palette-red-45` | `#b74343` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-typeface-zev` | `'Zev', system-ui, sans-serif` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-typeface-zev-condensed` | `'Zev Condensed', system-ui, sans-serif` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-typeface-zev-wide` | `'Zev Wide', system-ui, sans-serif` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-typeface-zev-wide-strong` | `'Zev Wide Strong', system-ui, sans-serif` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-typeface-zev-wide-heavy` | `'Zev Wide Heavy', system-ui, sans-serif` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-typeface-caveat` | `'Caveat', cursive` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-font-weight-400` | `400` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-font-weight-500` | `500` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-line-height-100` | `1` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-line-height-120` | `1.2` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-line-height-150` | `1.5` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-letter-spacing-neg-1px` | `-1px` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-letter-spacing-neg-0-015em` | `-0.015em` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-neg-12` | `-0.75rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-neg-6` | `-0.375rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-0` | `0` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-2` | `0.125rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-4` | `0.25rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-8` | `0.5rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-12` | `0.75rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-14` | `0.875rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-16` | `1rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-20` | `1.25rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-24` | `1.5rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-32` | `2rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-40` | `2.5rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-48` | `3rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-56` | `3.5rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-64` | `4rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-72` | `4.5rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-80` | `5rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-96` | `6rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-128` | `8rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-160` | `10rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-272` | `17rem` | Raw value. Reference it from a system or component token, never from a component. |
| `--ref-size-512` | `32rem` | Raw value. Reference it from a system or component token, never from a component. |

## System tokens (95)

Decisions and roles. Each points at a reference token wherever the value exists there. Components consume these.

| Variable | Value | When to use |
| --- | --- | --- |
| `--sys-color-text` | `var(--ref-palette-neutral-8)` | Use for the semantic color role named by this token. |
| `--sys-color-text-muted` | `var(--ref-palette-neutral-35)` | Use for the semantic color role named by this token. |
| `--sys-color-background` | `var(--ref-palette-neutral-98)` | Use for the semantic color role named by this token. |
| `--sys-color-background-soft` | `var(--ref-palette-neutral-97)` | Use for the semantic color role named by this token. |
| `--sys-color-border` | `var(--ref-palette-neutral-8)` | Use for the semantic color role named by this token. |
| `--sys-color-brand` | `var(--ref-palette-green-55)` | Use for the semantic color role named by this token. |
| `--sys-color-chapter-work` | `var(--ref-palette-brown-45)` | Use for the semantic color role named by this token. |
| `--sys-color-chapter-about` | `var(--ref-palette-slate-46)` | Use for the semantic color role named by this token. |
| `--sys-color-chapter-kitchen` | `var(--ref-palette-ochre-46)` | Use for the semantic color role named by this token. |
| `--sys-color-chapter-life` | `var(--ref-palette-rust-46)` | Use for the semantic color role named by this token. |
| `--sys-color-project-sage` | `var(--ref-palette-sage-48)` | Use for the semantic color role named by this token. |
| `--sys-color-project-plum` | `var(--ref-palette-plum-48)` | Use for the semantic color role named by this token. |
| `--sys-color-focus` | `color-mix(in srgb, var(--ref-palette-red-45) 50%, transparent)` | Use for the semantic color role named by this token. |
| `--sys-color-confidential` | `var(--ref-palette-red-45)` | Use for the semantic color role named by this token. |
| `--sys-color-scrim` | `color-mix(in srgb, var(--ref-palette-neutral-8) 50%, transparent)` | Use for the semantic color role named by this token. |
| `--sys-color-transparent` | `transparent` | Use for the semantic color role named by this token. |
| `--sys-color-inherit` | `inherit` | Use for the semantic color role named by this token. |
| `--sys-opacity-hidden` | `0` | System decision. |
| `--sys-space-0` | `var(--ref-size-0)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-hairline` | `var(--ref-size-2)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-3xs` | `var(--ref-size-4)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-xs` | `var(--ref-size-8)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-sm` | `var(--ref-size-12)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-md` | `var(--ref-size-16)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-lg` | `var(--ref-size-20)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-xl` | `var(--ref-size-24)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-3xl` | `var(--ref-size-32)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-4xl` | `var(--ref-size-40)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-5xl` | `var(--ref-size-48)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-56` | `var(--ref-size-56)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-6xl` | `var(--ref-size-64)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-80` | `var(--ref-size-80)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-7xl` | `var(--ref-size-96)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-160` | `var(--ref-size-160)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-pull-xs` | `var(--ref-size-neg-6)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-pull-sm` | `var(--ref-size-neg-12)` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-space-auto` | `auto` | Use for spacing, inset, margin, padding, or gap. |
| `--sys-font-family-display` | `var(--ref-typeface-zev)` | Use for the named typography family. |
| `--sys-font-family-body` | `var(--ref-typeface-zev)` | Use for the named typography family. |
| `--sys-font-family-mono` | `var(--ref-typeface-zev-condensed)` | Use for the named typography family. |
| `--sys-font-family-title` | `var(--ref-typeface-zev-wide)` | Use for the named typography family. |
| `--sys-font-family-title-strong` | `var(--ref-typeface-zev-wide-strong)` | Use for the named typography family. |
| `--sys-font-family-title-heavy` | `var(--ref-typeface-zev-wide-heavy)` | Use for the named typography family. |
| `--sys-font-family-hand` | `var(--ref-typeface-caveat)` | Use for the named typography family. |
| `--sys-font-size-caption` | `var(--ref-size-12)` | Use for type sizing. |
| `--sys-font-size-small` | `var(--ref-size-14)` | Use for type sizing. |
| `--sys-font-size-body` | `var(--ref-size-16)` | Use for type sizing. |
| `--sys-font-size-title-xs` | `var(--ref-size-20)` | Use for type sizing. |
| `--sys-font-size-title-sm` | `var(--ref-size-24)` | Use for type sizing. |
| `--sys-font-size-title-md` | `var(--ref-size-32)` | Use for type sizing. |
| `--sys-font-size-title-lg` | `var(--ref-size-40)` | Use for type sizing. |
| `--sys-font-size-display-sm` | `var(--ref-size-56)` | Use for type sizing. |
| `--sys-font-size-section-title` | `clamp(var(--sys-font-size-title-md), 4vw, var(--sys-font-size-title-lg))` | Use for type sizing. |
| `--sys-font-size-section-number` | `clamp(var(--sys-font-size-display-sm), 8vw, var(--ref-size-96))` | Use for type sizing. |
| `--sys-font-size-project-title` | `clamp(var(--sys-font-size-title-lg), 5vw, var(--ref-size-72))` | Use for type sizing. |
| `--sys-font-size-chapter` | `clamp(var(--ref-size-96), 12vw, var(--ref-size-160))` | Use for type sizing. |
| `--sys-font-weight-regular` | `var(--ref-font-weight-400)` | Use for semantic text emphasis. |
| `--sys-font-weight-medium` | `var(--ref-font-weight-500)` | Use for semantic text emphasis. |
| `--sys-font-weight-inherit` | `inherit` | Use for semantic text emphasis. |
| `--sys-line-height-tight` | `var(--ref-line-height-100)` | Use for the named text density. |
| `--sys-line-height-heading` | `var(--ref-line-height-120)` | Use for the named text density. |
| `--sys-line-height-body` | `var(--ref-line-height-150)` | Use for the named text density. |
| `--sys-letter-spacing-tight` | `var(--ref-letter-spacing-neg-1px)` | Use for tracking on display type. |
| `--sys-letter-spacing-display` | `var(--ref-letter-spacing-neg-0-015em)` | Use for tracking on display type. |
| `--sys-radius-sm` | `var(--ref-size-4)` | Use for corner rounding. |
| `--sys-radius-round` | `50%` | Use for corner rounding. |
| `--sys-radius-pill` | `999px` | Use for corner rounding. |
| `--sys-shadow-floating` | `0 1.5rem 3rem color-mix(in srgb, var(--ref-palette-neutral-0) 20%, transparent)` | Use for the named elevation level. |
| `--sys-z-base` | `0` | Use only for the named stacking role. |
| `--sys-z-content` | `1` | Use only for the named stacking role. |
| `--sys-z-raised` | `2` | Use only for the named stacking role. |
| `--sys-z-sticky` | `10` | Use only for the named stacking role. |
| `--sys-z-zoom-backdrop` | `900` | Use only for the named stacking role. |
| `--sys-z-modal` | `1000` | Use only for the named stacking role. |
| `--sys-z-modal-control` | `1001` | Use only for the named stacking role. |
| `--sys-z-loader` | `9999` | Use only for the named stacking role. |
| `--sys-z-tabs` | `5` | Use only for the named stacking role. |
| `--sys-z-peek` | `20` | Use only for the named stacking role. |
| `--sys-z-overlay` | `30` | Use only for the named stacking role. |
| `--sys-z-skip-link` | `50` | Use only for the named stacking role. |
| `--sys-z-curtain` | `10000` | Use only for the named stacking role. |
| `--sys-motion-duration-stagger` | `50ms` | Use to compose transitions and animation timing. |
| `--sys-motion-duration-fast` | `200ms` | Use to compose transitions and animation timing. |
| `--sys-motion-duration-standard` | `300ms` | Use to compose transitions and animation timing. |
| `--sys-motion-duration-long` | `600ms` | Use to compose transitions and animation timing. |
| `--sys-motion-duration-curtain` | `800ms` | Use to compose transitions and animation timing. |
| `--sys-motion-duration-loading` | `1000ms` | Use to compose transitions and animation timing. |
| `--sys-motion-ease-smooth` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Use to compose transitions and animation timing. |
| `--sys-motion-ease-curtain` | `cubic-bezier(0.76, 0, 0.24, 1)` | Use to compose transitions and animation timing. |
| `--sys-font-size-root-fluid` | `clamp(1rem, calc(100vw / 90), 2.5rem)` | Use for type sizing. |
| `--sys-rule-width-thin` | `1px` | System decision. |
| `--sys-border-width-accent` | `var(--sys-space-3xs)` | System decision. |
| `--sys-border-hairline` | `var(--sys-space-hairline) solid var(--sys-color-border)` | System decision. |
| `--sys-outline-offset-inset` | `calc(-1 * var(--sys-space-xs))` | System decision. |
| `--sys-rule-nudge` | `calc(var(--sys-rule-width-thin) / -2)` | System decision. |

## Component tokens (48)

Measures and properties that belong to one component or section. They point at system or reference tokens.

| Variable | Value | When to use |
| --- | --- | --- |
| `--comp-portrait-shadow-cast` | `color-mix(in srgb, var(--sys-color-text) 22%, transparent)` | Measure or property of one component or section. |
| `--comp-portrait-shadow-blur` | `var(--sys-space-md)` | Measure or property of one component or section. |
| `--comp-portrait-shadow-blur-lift` | `var(--sys-space-3xl)` | Measure or property of one component or section. |
| `--comp-nav-width-home` | `var(--sys-space-56)` | Measure or property of one component or section. |
| `--comp-nav-none` | `0px` | Measure or property of one component or section. |
| `--comp-nav-height-home` | `var(--sys-space-56)` | Measure or property of one component or section. |
| `--comp-nav-height-home-phone` | `2.75rem` | Measure or property of one component or section. |
| `--comp-nav-width-project` | `var(--ref-size-72)` | Measure or property of one component or section. |
| `--comp-nav-width-project-expanded` | `var(--ref-size-272)` | Measure or property of one component or section. |
| `--comp-loader-count-font` | `var(--sys-font-family-body)` | Measure or property of one component or section. |
| `--comp-skip-link-offset` | `calc(-1 * var(--sys-space-80))` | Measure or property of one component or section. |
| `--comp-project-index-list-top` | `var(--sys-space-56)` | Measure or property of one component or section. |
| `--comp-hero-portrait-width` | `25.5rem` | Measure or property of one component or section. |
| `--comp-hero-caption-size` | `min(var(--sys-font-size-title-md), 2.6vw)` | Measure or property of one component or section. |
| `--comp-hero-copy-width` | `36rem` | Measure or property of one component or section. |
| `--comp-hero-accent` | `var(--sys-color-chapter-life)` | Measure or property of one component or section. |
| `--comp-hero-line2-indent` | `1.15em` | Measure or property of one component or section. |
| `--comp-life-min-height` | `38rem` | Measure or property of one component or section. |
| `--comp-life-card-max-width` | `78vw` | Measure or property of one component or section. |
| `--comp-life-card-max-height` | `30rem` | Measure or property of one component or section. |
| `--comp-life-card-max-height-phone` | `21rem` | Measure or property of one component or section. |
| `--comp-portrait-spot-width` | `3px` | Measure or property of one component or section. |
| `--comp-portrait-spot-dash` | `18px 12px` | Measure or property of one component or section. |
| `--comp-hero-narrow-portrait` | `0.32` | Measure or property of one component or section. |
| `--comp-hero-narrow-portrait-max` | `78vw` | Measure or property of one component or section. |
| `--comp-hero-narrow-caption` | `0.085` | Measure or property of one component or section. |
| `--comp-hero-narrow-title` | `0.129` | Measure or property of one component or section. |
| `--comp-hero-narrow-title-max` | `15vw` | Measure or property of one component or section. |
| `--comp-hero-title-fit` | `8.17cqw` | Measure or property of one component or section. |
| `--comp-chapter-title-fit-phone` | `21.5vw` | Measure or property of one component or section. |
| `--comp-project-cover-bleed` | `calc(-1 * var(--ref-size-72))` | Measure or property of one component or section. |
| `--comp-project-cover-width` | `var(--ref-size-512)` | Measure or property of one component or section. |
| `--comp-about-portrait-width` | `29rem` | Measure or property of one component or section. |
| `--comp-about-photo-offset` | `calc(var(--sys-font-size-chapter) * 0.155)` | Measure or property of one component or section. |
| `--comp-menu-item-padding-block` | `var(--sys-space-sm)` | Measure or property of one component or section. |
| `--comp-kitchen-peek-hint-padding-block` | `var(--sys-space-xs)` | Measure or property of one component or section. |
| `--comp-kitchen-peek-width` | `var(--ref-size-272)` | Measure or property of one component or section. |
| `--comp-kitchen-recipe-width` | `46rem` | Measure or property of one component or section. |
| `--comp-life-card-width` | `22rem` | Measure or property of one component or section. |
| `--comp-life-card-width-landscape` | `33rem` | Measure or property of one component or section. |
| `--comp-life-photo-height` | `24rem` | Measure or property of one component or section. |
| `--comp-typing-caret-height` | `1em` | Measure or property of one component or section. |
| `--comp-measure-copy` | `38rem` | Measure or property of one component or section. |
| `--comp-measure-quote` | `22rem` | Measure or property of one component or section. |
| `--comp-measure-lead` | `44rem` | Measure or property of one component or section. |
| `--comp-goal-icon-fill` | `0.8` | Measure or property of one component or section. |
| `--comp-goal-icon-art-size` | `var(--ref-size-128)` | Measure or property of one component or section. |
| `--comp-media-placeholder-min-height` | `12rem` | Measure or property of one component or section. |

