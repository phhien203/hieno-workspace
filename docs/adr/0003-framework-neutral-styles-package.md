# Keep component CSS in a framework-neutral package

Component CSS lives in `@hieno/styles`, keyed on `hn-*` classes and state attributes, rather than inside the Angular components that use it. We may add React and Lit implementations later, and this lets them share `@hieno/tokens` and `@hieno/styles` while each supplies its own behaviour.

## Consequences

- `@hieno/angular` must bring in the CSS it needs, so consumers do not import a file per component.
- Class names and state attributes are a contract between packages; renaming one is a breaking change.
- Behaviour is not shared, because Spartan Brain is Angular-only.
