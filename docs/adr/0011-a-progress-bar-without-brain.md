# A progress bar without Brain

Progress does not use Brain, although Brain has a progress bar. The one of Brain throws an error when the value is not between 0 and the maximum. That can happen for a moment, such as when an app changes the maximum before the value, and it then breaks the page.

A native `<progress>` keeps the value between the limits itself, takes its name from a `<label>`, and shows the right amount before the page is interactive. CSS can change everything that Hieno needs in Chrome, Firefox and Safari.

## Consequences

- The rule of [ADR 0008](0008-an-accordion-without-brain.md) stays: use Brain for complex behaviour. A progress bar has none. Neither has a separator, which only sets a role and a direction.
- The CSS has to style the parts that each browser draws itself.
