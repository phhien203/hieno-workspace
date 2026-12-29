# An accordion without Brain

Accordion does not use Brain, although Brain has one. The accordion of Brain stops `Enter`, `Space` and the arrow keys everywhere inside it, so links, buttons and text fields in the content do not work with the keyboard. It also removes hidden content from the search of the browser. A native `<button>` with `aria-expanded` and `hidden="until-found"` has neither problem, and needs less code than a wrapper.

## Consequences

- The rule stays: use Brain for complex behaviour, such as positions, focus and layers. Check first that it does not break the content.
- Arrow keys do not move between accordions. The pattern of WAI-ARIA makes this optional.
