# Hieno Design System

Hieno is a design system for Angular and React. It takes its spacing, sizing, interaction states and error patterns from the [Helsinki Design System](https://hds.hel.fi) (HDS), and has its own brand, component API and tokens. Appearance is plain CSS that both packages share, so apps do not need Tailwind. Behaviour comes from [Spartan](https://www.spartan.ng) Brain and the Angular CDK in Angular, and from [Base UI](https://base-ui.com) in React, where the components follow the conventions of [shadcn/ui](https://ui.shadcn.com).

**Hieno is an unofficial project. It is not affiliated with, or endorsed by, the City of Helsinki.**

The plan has 78 components: 41 based on HDS and 37 Hieno Originals. Work is at an early stage. The Status page in the Storybook of [Angular](https://hieno-angular-design-system.vercel.app) and of [React](https://hieno-react-design-system.vercel.app) shows the progress of each component.

| Package          | Contents                                                           |
| ---------------- | ------------------------------------------------------------------ |
| `@hieno/tokens`  | Design tokens, as CSS custom properties and JSON                   |
| `@hieno/styles`  | Component CSS that does not depend on a framework                  |
| `@hieno/angular` | Angular components, with one entry point each, and their Storybook |
| `@hieno/react`   | React components, with one entry point each, and their Storybook   |

The packages are not published to npm yet.

- [Plan](docs/design-system-plan.md)
- [Glossary](GLOSSARY.md)
- [Decisions](docs/adr)

## Property Inspections

`apps/property-inspections` is a multi-tenant SaaS app built with the design system. Property maintenance companies use it to inspect buildings. The demo runs in the browser with a mock backend. A real one, with a BFF, Keycloak and PostgreSQL, runs with Docker. The [plan](docs/property-inspections/plan.md) has the decisions, the progress and how to run it.

```sh
pnpm nx serve @property/inspections   # http://localhost:4320
```

## Typeface

The default typeface is Inter. The library does not include it: an app loads Inter itself, or the text uses the system font. To use another typeface, override `--hn-font-family-sans`.

## Breakpoints

CSS does not allow custom properties in media queries. Write the value in the query, or read it from `@hieno/tokens/tokens.json`.

## Who made what

The owner decided the direction: the product and its scope, the name, the use of HDS and Spartan, the brand, the architecture, the quality requirements and the order of work. These decisions are recorded in the plan and the ADRs. The owner also reviews the work.

AI, working from those decisions, wrote the code, styles, tests, Storybook pages and documentation. It also chose details that the plan leaves open, such as the names of Role Tokens and the set of icons.

## Deploy Storybook to Vercel

The Storybook of Angular is at **https://hieno-angular-design-system.vercel.app**. The Vercel project `hieno-angular-design-system` is connected to this repository: a push to `main` deploys to production, and a push to another branch makes a preview. Vercel does not wait for CI.

`vercel.json` contains the install command, build command and output directory. The project setting for Node.js is 24.x.

To deploy by hand, run these from the repository root. The first two are needed once per computer:

```sh
npx vercel@latest login
npx vercel@latest link --project hieno-angular-design-system
npx vercel@latest          # preview
npx vercel@latest --prod   # production
```

`vercel link` writes a token to `.env.local`. Git ignores this file.

### React

The Storybook of React is at **https://hieno-react-design-system.vercel.app**, from the Vercel project `hieno-react-design-system`. Its root directory is `libs/design-system/react`, so it uses `libs/design-system/react/vercel.json`. The project is connected to this repository in the same way as the project of Angular.

To deploy it by hand, use a checkout that is not linked to the project of Angular, such as a Git worktree, and run these from the repository root:

```sh
npx vercel@latest link --project hieno-react-design-system
npx vercel@latest --prod
```

### Analytics

The published Storybook uses [Vercel Web Analytics](https://vercel.com/docs/analytics) to count page views. The code is in `.storybook/manager.ts` of both packages. Turn on Web Analytics in the Vercel project first; until then, a Storybook reports nothing. It reports each story as `/story/<id>` and each docs page as `/docs/<id>`, because Storybook changes only the query of the URL, which Vercel does not count. `storybook dev` reports nothing, and the `@hieno/*` packages contain no analytics.

## Development

Use Node.js 24 and pnpm, then run `pnpm install`.

| Command                            | What it does                                                      |
| ---------------------------------- | ----------------------------------------------------------------- |
| `pnpm lint`                        | Run ESLint in every project                                       |
| `pnpm typecheck`                   | Type-check tests, stories and configuration                       |
| `pnpm test`                        | Run unit tests                                                    |
| `pnpm test-storybook`              | Run story tests in Chromium                                       |
| `pnpm test-visual`                 | Run browser tests, and compare every story with its baseline      |
| `pnpm update-visual`               | Update the baselines on this computer; see below                  |
| `pnpm e2e`                         | Test the apps in a browser                                        |
| `pnpm build`                       | Build every project                                               |
| `pnpm build-storybook`             | Build each Storybook into its `dist-storybook`                    |
| `pnpm nx storybook @hieno/angular` | Start Storybook of Angular                                        |
| `pnpm nx storybook @hieno/react`   | Start Storybook of React. `HN_ONLY=tabs,card` shows only those    |
| `pnpm output:check`                | Check built output for protected assets, fonts, notices and Brain |
| `pnpm format`                      | Format the workspace with Prettier                                |
| `pnpm deps:check`                  | Fail if a dependency is not in the catalog, or not exact          |
| `pnpm deps:pin`                    | Move dependencies into the catalog at installed versions          |

- Story and SSR tests need Chromium once per Playwright version: `pnpm --filter @hieno/angular exec playwright install --only-shell chromium`.
- **pre-commit** runs ESLint and Prettier on staged files, and `deps:check` when a `package.json` or `pnpm-workspace.yaml` is staged.
- **commit-msg** requires [Conventional Commits](https://www.conventionalcommits.org), for example `feat: add button`.
- Third-party versions live in the `catalog` in `pnpm-workspace.yaml`; every `package.json` refers to them with `catalog:`. `pnpm add` does this automatically.
- Nx generators write versions directly into `package.json`. After `nx add` or `nx g`, run `pnpm deps:pin && pnpm install`.

### Test a component

Every component has these checks. `libs/design-system/angular/button` is the example to follow, `libs/design-system/angular/input` for form controls, and `libs/design-system/angular/number-input` for an input with buttons.

- **Unit tests**, in `<name>.spec.ts`, cover inputs, outputs, state and the attributes that `@hieno/styles` depends on.
- **Stories** cover every variant, size and state. Show hover, focus and active with `globals: { pseudo: { hover: true } }`, not with `parameters`, which would change every other story too. `pnpm test-storybook` runs each story with its `play` function and axe. A violation of the WCAG 2.2 AA or best-practice rules fails.
- **Visual baselines**, in `libs/design-system/angular/e2e/baselines`, exist for every story. After an intended change, push it and run `gh workflow run update-visual.yml --ref <branch>`, or start **Update visual baselines** on the Actions page. It commits the new images to that branch and starts CI. Pull the commit and look at the images. Fonts can render differently on your computer, so `pnpm test-visual` may report differences there that CI does not, and images from `pnpm update-visual` may not match CI. When CI fails, its `visual-report-angular` or `visual-report-react` artifact shows the differences.
- **Browser tests**, in `libs/design-system/angular/e2e/<name>.e2e.ts`, or in one file for similar components, cover what a story cannot do: a real pointer, forced colours and reduced motion. `pnpm test-visual` runs them too.

Write the template of a story in full, without `${}`. Storybook derives the example code from it and shows a warning sign when it cannot. An example that needs a class, such as a form, is a component in `<name>/examples`; the story shows its file as the example code, with `example()` from `.storybook/example.ts`. The `@import` tag of a component sets the import in that code.

#### Keyboard tests

Test the keyboard in the `play` function of a story, so that the documentation shows the same behaviour:

```ts
play: async ({ canvasElement }) => {
  const button = within(canvasElement).getByRole('button', { name: 'Save' })
  const pressed = fn()
  button.addEventListener('click', pressed)

  await userEvent.tab()
  await expect(button).toHaveFocus()
  await expect(button).toHaveStyle({ outlineStyle: 'solid' })

  await userEvent.keyboard('{Enter}')
  await expect(pressed).toHaveBeenCalledTimes(1)
  await userEvent.keyboard(' ')
  await expect(pressed).toHaveBeenCalledTimes(2)
}
```

1. Reach the control with `userEvent.tab()`, never with `focus()` or a click.
2. Find it by role and name, as a screen reader does.
3. Check that it has focus and that the focus indicator is visible.
4. Press every key that the pattern supports, and check what a person would notice.
5. Check that disabled controls are skipped. For overlays, check that focus moves in and returns.

### React components

`libs/design-system/react/button` is the example to follow, `libs/design-system/react/input` for form controls, and `libs/design-system/react/dialog` for a component with parts. [ADR 0018](docs/adr/0018-a-react-package-on-base-ui.md) has the conventions.

- A story has the same title and name as the one of Angular. Only `SignalForms` is `NativeForm` in React, and `ReactiveForms` is `ReactHookForm`.
- `pnpm test-visual` compares each story with the **baseline of Angular**, and also runs the browser tests of `libs/design-system/angular/e2e` against the Storybook of React. After an intended change to the CSS, update the baselines of Angular.
- Your computer can draw fonts differently. To compare on it, make baselines of Angular in another directory, and set `HN_BASELINES` to it.
- `libs/design-system/react/shared/server.spec.tsx` renders every story on the server and hydrates it.
- Inside the package, import other components with a relative path. Stories and examples use `@hieno/react/...`, because the documentation shows them.

### How packages find each other

Packages in `libs` and `apps` import each other through pnpm links, not through `paths` in `tsconfig.base.json`:

- Declare every `@hieno/*` import in the importing package's `package.json` with `workspace:^`. `@hieno/angular` lists `@hieno/styles` and `@hieno/tokens` as development dependencies, because their CSS is compiled into its components.
- `@hieno/tokens` and `@hieno/styles` point `exports` to their built output.
- `@hieno/angular` points `exports` to its TypeScript entry points, which `@angular/build:library` compiles. `publishConfig.directory` makes pnpm link other packages to `libs/design-system/angular/dist`, so they use the built package.
- `@hieno/react` points `exports` to its TypeScript entry points too, and `libs/design-system/react/build.mjs` builds them to `dist`. `@hieno/styles` and `@hieno/tokens` are normal dependencies, because the components import the CSS.
- To add a component, create `libs/design-system/styles/src/<name>.css` and `libs/design-system/angular/<name>/index.ts`, and add each to `exports` in its package's `package.json`.
- Do not use backticks in the CSS of `@hieno/styles`, not even in comments. The story tests put the CSS in a template literal without escaping it, and then fail with a syntax error.
- To add a token, edit `libs/design-system/tokens/src/tokens.json`. Components use Role Tokens only. Add each new colour role to the pairs in `libs/design-system/tokens/contrast.spec.js`.
- When work on a component starts or ends, update `libs/design-system/angular/.storybook/status/components.ts`.
- Nx generators add `paths` to `tsconfig.base.json`. Remove them after generating a library.
- Do not enable `composite` in `tsconfig.base.json`. Angular does not support TypeScript project references, and Nx would then block its Angular generators.

## License

Hieno has the [MIT license](LICENSE). [Third-party notices](THIRD_PARTY_NOTICES.md) cover HDS, Spartan, Lucide, Feather and Inter, and [those of the React package](libs/design-system/react/THIRD_PARTY_NOTICES.md) cover Base UI. Each built Storybook shows its files.
