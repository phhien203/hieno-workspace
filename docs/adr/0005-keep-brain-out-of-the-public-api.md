# Keep Spartan Brain out of the public API

Consumers import only `Hn*` names from `@hieno/angular`; Brain types, tokens and services never appear in the documented API. This costs a thin wrapper in complex components such as Dialog and Select, but lets us replace Brain with Angular Aria, the Angular CDK or our own code without breaking consumer apps.

## Consequences

- Brain is still installed as a dependency, pinned to an exact version.
- Entry points share code through exports marked `@internal`, and some of these use Brain types. They are not documented, and can change at any time.
