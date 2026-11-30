# Motion

Durations (`--sys-motion-duration-*`): `stagger` for sequencing, `fast` for direct feedback, `standard` for ordinary UI transitions, `long` and `curtain` for entrances and page turns, `loading` for the loader.

Easing: `--sys-motion-ease-smooth` for everything except the page curtain, which uses `--sys-motion-ease-curtain`. Reduced-motion behavior must preserve visibility and state.
