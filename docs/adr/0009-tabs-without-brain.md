# Tabs without Brain

Tabs does not use Brain, although Brain has tabs. Brain makes the ids of the panels from the keys, so two sets of tabs with the same keys on one page have the same ids, and a key with a space gives an id that `aria-controls` cannot use. It takes the direction of the text from the whole app, so the arrow keys go the wrong way in a part of the page with another `dir`. It also hides the closed panels from the search of the browser.

A `<button role="tab">` with the arrow keys, `Home` and `End` has none of these problems, and is not more code than a wrapper.

## Consequences

- The rule of [ADR 0008](0008-an-accordion-without-brain.md) stays: use Brain for complex behaviour, and check first that it does not break the content.
- Check Brain again when its tabs change. The API of Hieno does not show which one is used.
