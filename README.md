# HienoWorkspace

<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

✨ Your new, shiny [Nx workspace](https://nx.dev) is ready ✨.

[Learn more about this workspace setup and its capabilities](https://nx.dev/getting-started/intro#learn-nx?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or run `npx nx graph` to visually explore what was created. Now, let's get you up to speed!

## Tooling

| Command                            | What it does                                                |
| ---------------------------------- | ----------------------------------------------------------- |
| `pnpm lint`                        | Run ESLint in every project                                 |
| `pnpm typecheck`                   | Type-check tests, stories and configuration                 |
| `pnpm test`                        | Run unit tests                                              |
| `pnpm test-storybook`              | Run story tests in Chromium                                 |
| `pnpm e2e`                         | Test the SSR app against the built packages                 |
| `pnpm build`                       | Build every project                                         |
| `pnpm build-storybook`             | Build Storybook into `libs/angular/dist-storybook`          |
| `pnpm nx storybook @hieno/angular` | Start Storybook                                             |
| `pnpm output:check`                | Fail if built output uses protected assets or exposes Brain |
| `pnpm format`                      | Format the workspace with Prettier                          |
| `pnpm deps:check`                  | Fail if a dependency is not in the catalog, or not exact    |
| `pnpm deps:pin`                    | Move dependencies into the catalog at installed versions    |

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
- To add a component, create `libs/angular/<name>/index.ts` and add it to `exports`, `tsconfig.lib.json`, `tsconfig.spec.json` and `.storybook/tsconfig.json`.
- Nx generators add `paths` to `tsconfig.base.json`. Remove them after generating a library.
- Do not enable `composite` in `tsconfig.base.json`. Angular does not support TypeScript project references, and Nx would then block its Angular generators.

## Run tasks

To run tasks with Nx use:

```sh
npx nx <target> <project-name>
```

For example:

```sh
npx nx build myproject
```

These targets are either [inferred automatically](https://nx.dev/concepts/inferred-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or defined in the `project.json` or `package.json` files.

[More about running tasks in the docs &raquo;](https://nx.dev/features/run-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Add new projects

While you could add new projects to your workspace manually, you might want to leverage [Nx plugins](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) and their [code generation](https://nx.dev/features/generate-code?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) feature.

To install a new plugin you can use the `nx add` command. Here's an example of adding the React plugin:

```sh
npx nx add @nx/react
```

Use the plugin's generator to create new projects. For example, to create a new React app or library:

```sh
# Generate an app
npx nx g @nx/react:app demo

# Generate a library
npx nx g @nx/react:lib some-lib
```

You can use `npx nx list` to get a list of installed plugins. Then, run `npx nx list <plugin-name>` to learn about more specific capabilities of a particular plugin. Alternatively, [install Nx Console](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) to browse plugins and generators in your IDE.

[Learn more about Nx plugins &raquo;](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) | [Browse the plugin registry &raquo;](https://nx.dev/plugin-registry?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Set up CI!

### Step 1

To connect to Nx Cloud, run the following command:

```sh
npx nx connect
```

Connecting to Nx Cloud ensures a [fast and scalable CI](https://nx.dev/ci/intro/why-nx-cloud?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) pipeline. It includes features such as:

- [Remote caching](https://nx.dev/ci/features/remote-cache?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task distribution across multiple machines](https://nx.dev/ci/features/distribute-task-execution?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Automated e2e test splitting](https://nx.dev/ci/features/split-e2e-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task flakiness detection and rerunning](https://nx.dev/ci/features/flaky-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

### Step 2

Use the following command to configure a CI workflow for your workspace:

```sh
npx nx g ci-workflow
```

[Learn more about Nx on CI](https://nx.dev/ci/intro/ci-with-nx#ready-get-started-with-your-provider?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Useful links

Learn more:

- [Learn more about this workspace setup](https://nx.dev/getting-started/intro#learn-nx?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Learn about Nx on CI](https://nx.dev/ci/intro/ci-with-nx?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Releasing Packages with Nx release](https://nx.dev/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [What are Nx plugins?](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

And join the Nx community:

- [Discord](https://go.nx.dev/community)
- [Follow us on X](https://twitter.com/nxdevtools) or [LinkedIn](https://www.linkedin.com/company/nrwl)
- [Our Youtube channel](https://www.youtube.com/@nxdevtools)
- [Our blog](https://nx.dev/blog?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
