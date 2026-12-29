# Own the tokens instead of depending on hds-design-tokens

`@hieno/tokens` copies its starting values from `hds-design-tokens` 6.0.10 (MIT, notice retained) and exposes them as `--hn-*` in two tiers: primitive values and roles. We do not depend on the HDS package because its names (`--color-black`, `--spacing-s`) are generic enough to collide with a consumer's CSS, it names a commercial typeface we may not use, and our brand must be replaceable.

## Consequences

- HDS token updates do not arrive automatically; we compare against upstream and adopt changes by hand.
- Components use role tokens only, never primitives, so a brand change does not touch component CSS.
