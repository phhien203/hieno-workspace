# Style components with plain CSS on top of Spartan Brain, not Tailwind

Spartan ships its appearance layer (Helm) as Tailwind classes, which would force every consumer of our library to run Tailwind v4. We intend to turn this into a product, so each component gets its own plain CSS driven by custom properties, and we take only behaviour from Spartan Brain. HDS already writes its CSS this way under MIT, so porting it is direct.

## Considered Options

- **Fork Helm and restyle it**: reuses more code, but imposes Tailwind on consumers and keeps a shadcn-style API.

## Consequences

- Helm is a structural reference only; upstream Helm changes are not merged.
- Brain still declares Tailwind as a peer dependency, so package managers may install it even though consumers do not need to configure it.
