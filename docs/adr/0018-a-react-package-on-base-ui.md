# A React package on Base UI, with the conventions of shadcn/ui

`@hieno/react` has the same components as `@hieno/angular`. Behaviour comes from [Base UI](https://base-ui.com), which has the place that Spartan Brain has in Angular. The way to use the components follows [shadcn/ui](https://ui.shadcn.com): small parts that people compose, `className` that is merged, `data-slot` on every part, and `render` for another element. Developers who know shadcn/ui know how to use Hieno.

We do not take the appearance of shadcn/ui, because it is made of Tailwind classes. [ADR 0001](0001-plain-css-instead-of-tailwind.md) is still valid. As [ADR 0003](0003-framework-neutral-styles-package.md) planned, both packages share `@hieno/tokens` and `@hieno/styles`, so there is one design.

## Considered Options

- **The registry of shadcn/ui, with our tokens as its theme**: the least code, but another design than the Angular package, a second set of styles to maintain, and Tailwind for every app.
- **The same API as Angular, with a `heading` prop and so on**: easier to compare, but not what React developers expect.

## Consequences

- Parts have the names of the classes in `@hieno/styles`, such as `HnDialogHeading` for `.hn-dialog-heading`. The names and values of variants are the same in both packages.
- The visual tests of `@hieno/react` have no baselines of their own. They compare each story with the baseline of the Angular story with the same id. A change to the CSS therefore changes both packages, or fails.
- The browser tests in `libs/design-system/angular/e2e` also run against the Storybook of React. They may only use classes, roles and attributes, not anything of Angular.
- `overlay.css` in `@hieno/styles` places panels on top of the page. In Angular, the CDK does that.
- Base UI stays out of the exported names, as Brain does ([ADR 0005](0005-keep-brain-out-of-the-public-api.md)). Its props are part of ours where a part only adds a class, so a change of the library is a breaking change.
- Components import their CSS. An app needs a bundler that handles CSS from packages, as Vite and Next.js do.
