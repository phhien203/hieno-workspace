# Hieno Design System

Hieno is an Angular design system. It takes its spacing, sizing, interaction states and error patterns from the [Helsinki Design System](https://hds.hel.fi) (HDS), and has its own brand, component API and tokens. Behaviour comes from [Spartan](https://www.spartan.ng) Brain, and appearance is plain CSS, so apps do not need Tailwind.

**Hieno is an unofficial project. It is not affiliated with, or endorsed by, the City of Helsinki.**

The plan has 78 components: 41 based on HDS and 37 Hieno Originals. Work is at an early stage. The Status page in Storybook shows the progress of each component.

| Package          | Contents                                                           |
| ---------------- | ------------------------------------------------------------------ |
| `@hieno/tokens`  | Design tokens, as CSS custom properties and JSON                   |
| `@hieno/styles`  | Component CSS that does not depend on a framework                  |
| `@hieno/angular` | Angular components, with one entry point each, and their Storybook |

The packages are not published to npm yet.

- [Plan](docs/design-system-plan.md)
- [Glossary](GLOSSARY.md)
- [Decisions](docs/adr)

## Typeface

The default typeface is Inter. The library does not include it: an app loads Inter itself, or the text uses the system font. To use another typeface, override `--hn-font-family-sans`.

## Breakpoints

CSS does not allow custom properties in media queries. Write the value in the query, or read it from `@hieno/tokens/tokens.json`.

## Who made what

The owner decided the direction: the product and its scope, the name, the use of HDS and Spartan, the brand, the architecture, the quality requirements and the order of work. These decisions are recorded in the plan and the ADRs. The owner also reviews the work.

AI, working from those decisions, wrote the code, styles, tests, Storybook pages and documentation. It also chose details that the plan leaves open, such as the names of Role Tokens and the set of icons.

## Deploy Storybook to Vercel

Import the repository in Vercel and use these settings:

| Setting          | Value                            |
| ---------------- | -------------------------------- |
| Framework preset | Other                            |
| Root directory   | The repository root              |
| Install command  | `pnpm install --frozen-lockfile` |
| Build command    | `pnpm build-storybook`           |
| Output directory | `libs/angular/dist-storybook`    |
| Node.js version  | 24.x                             |

The build command also builds the packages that Storybook needs. The repository pins its pnpm version in `package.json`. If Vercel uses another version and the install fails, set the environment variable `ENABLE_EXPERIMENTAL_COREPACK` to `1`.

## Development

Use Node.js 24 and pnpm, then run `pnpm install`.

| Command                            | What it does                                                      |
| ---------------------------------- | ----------------------------------------------------------------- |
| `pnpm lint`                        | Run ESLint in every project                                       |
| `pnpm typecheck`                   | Type-check tests, stories and configuration                       |
| `pnpm test`                        | Run unit tests                                                    |
| `pnpm test-storybook`              | Run story tests in Chromium                                       |
| `pnpm e2e`                         | Test the SSR app against the built packages                       |
| `pnpm build`                       | Build every project                                               |
| `pnpm build-storybook`             | Build Storybook into `libs/angular/dist-storybook`                |
| `pnpm nx storybook @hieno/angular` | Start Storybook                                                   |
| `pnpm output:check`                | Check built output for protected assets, fonts, notices and Brain |
| `pnpm format`                      | Format the workspace with Prettier                                |
| `pnpm deps:check`                  | Fail if a dependency is not in the catalog, or not exact          |
| `pnpm deps:pin`                    | Move dependencies into the catalog at installed versions          |

- Story and SSR tests need Chromium once per Playwright version: `pnpm --filter @hieno/angular exec playwright install --only-shell chromium`.
- **pre-commit** runs ESLint and Prettier on staged files, and `deps:check` when a `package.json` or `pnpm-workspace.yaml` is staged.
- **commit-msg** requires [Conventional Commits](https://www.conventionalcommits.org), for example `feat: add button`.
- Third-party versions live in the `catalog` in `pnpm-workspace.yaml`; every `package.json` refers to them with `catalog:`. `pnpm add` does this automatically.
- Nx generators write versions directly into `package.json`. After `nx add` or `nx g`, run `pnpm deps:pin && pnpm install`.

### How packages find each other

Packages in `libs/*` and `apps/*` import each other through pnpm links, not through `paths` in `tsconfig.base.json`:

- Declare every `@hieno/*` import in the importing package's `package.json` with `workspace:^`. `@hieno/angular` lists `@hieno/styles` and `@hieno/tokens` as development dependencies, because their CSS is compiled into its components.
- `@hieno/tokens` and `@hieno/styles` point `exports` to their built output.
- `@hieno/angular` points `exports` to its TypeScript entry points, which `@angular/build:library` compiles. `publishConfig.directory` makes pnpm link other packages to `libs/angular/dist`, so they use the built package.
- To add a component, create `libs/styles/src/<name>.css` and `libs/angular/<name>/index.ts`, and add each to `exports` in its package's `package.json`.
- To add a token, edit `libs/tokens/src/tokens.json`. Components use Role Tokens only. Add each new colour role to the pairs in `libs/tokens/contrast.spec.js`.
- When work on a component starts or ends, update `libs/angular/.storybook/status/components.ts`.
- Nx generators add `paths` to `tsconfig.base.json`. Remove them after generating a library.
- Do not enable `composite` in `tsconfig.base.json`. Angular does not support TypeScript project references, and Nx would then block its Angular generators.

## License

Hieno has the [MIT license](LICENSE). [Third-party notices](THIRD_PARTY_NOTICES.md) cover HDS, Spartan, Lucide, Feather and Inter. The built Storybook shows both files.
