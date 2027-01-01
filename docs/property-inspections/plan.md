# Property Inspections plan

Status: the MVP (Milestones 1 to 3) and the checklist builder are built. The demo is at https://property-inspections-seven.vercel.app.

This file records what we discussed and decided, so work can go on in a later session. Update it when a decision changes or a milestone ends. The reasons behind the tenancy design are in [ADR 0017](../adr/0017-one-component-tree-for-each-company.md).

## Goal

A multi-tenant SaaS platform that shows the owner's experience, built with the Hieno Design System. It is a showcase first: reviewers have to see in a few minutes that tenancy, permissions, white labelling and data-heavy screens are done well.

**The product:** property maintenance companies inspect buildings, record faults, follow the repairs and share reports with building owners.

**Why this one:** it needs dynamic questionnaires, permissions, plans and large tables, which match the owner's experience. It uses many components of the design system. Tenancy is more than a column, because one person can have different roles in several companies, and a building owner can work with several companies. A project manager or CRM is easier to explain, but also easier to forget.

**What it stays away from:** supply-chain quality. No suppliers, factories, purchase orders, product sampling or compliance scores. The centre is building → inspection → fault → repair job → owner report. Nothing comes from a former employer: no code, screens, templates or documents. Before selling it, the owner checks old contracts for non-compete, confidentiality and IP clauses.

## Words

| Word           | Meaning                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Company        | A maintenance company, which is the tenant. The code says `tenant`, and the screen "company"                                               |
| Active company | The one that a session works in, in all tabs. The code says `activeTenant` or `activeMembership`                                           |
| Membership     | One person in one company, with a role and permissions                                                                                     |
| Role           | A name to show, such as Admin. Code never checks it                                                                                        |
| Permission     | What code checks, such as `building.create`                                                                                                |
| Building       | What a company looks after                                                                                                                 |
| Checklist      | The questions for an inspection, in sections. It has a draft, and versions once it is published                                            |
| Version        | A published checklist with a number. An inspection keeps the one that it started with                                                      |
| Question       | One thing to look at, with a type of answer. The code says `item`                                                                          |
| Follow-up      | A question that is asked only after some answers to an earlier one                                                                         |
| Inspection     | One visit to a building with a checklist. A draft until somebody submits it                                                                |
| Fault          | An answer that shows something wrong in a submitted inspection: a failed check, an answer marked as a fault, or a number outside its range |
| Severity       | How soon somebody has to repair a fault: minor, serious or urgent. Each question has one                                                   |
| Brand          | The logo and colours of a company, on top of the design system                                                                             |

## Decisions

### Names

- Folders say what people do in the app. They do not contain a product name, so a new brand does not rename projects.
- `apps/property-web`: the Angular app for admins and inspectors. `apps/staff` was too vague.
- `apps/property-bff` signs people in, and `apps/property-api` is the backend. Later: `apps/property-owner-portal` (React).
- There is no product name yet. Kunto, Finnish for "condition", was the favourite. Nobody has checked names, domains or trademarks.

### Frontend first

- MSW answers the API in the browser until there is a backend. It checks the session, membership and permission of each request, so the app handles real refusals.
- MSW proves nothing about isolation. Only the real backend can. `isolation.database.ts` tries to cross companies on every endpoint that it has.
- The contract is OpenAPI, in `libs/property/shared/api-contract`. The types come from it, and `typecheck` fails when they differ.
- The app calls `/api/...` on its own origin and reads `GET /api/session`. It never sees a token, so the same app works with the BFF. See [ADR 0020](../adr/0020-tokens-stay-in-the-bff.md).
- The company is in the URL: `/t/:tenant/...`. People work in one company at a time, in all tabs. See [ADR 0021](../adr/0021-one-active-company-for-each-session.md).

### Layout

A sidebar as high as the window, with the company and its switcher at the top, the pages in the middle and the person at the bottom. A button on its edge makes it small. This arrangement follows the owner's `dracula` repository. The code and styles are new.

### Projects

| Project                                   | Tag                | Contents                                                                      |
| ----------------------------------------- | ------------------ | ----------------------------------------------------------------------------- |
| `apps/property-web`                       | `type:app`         | Routes, the pages to sign in and choose a company, error pages, browser tests |
| `libs/property/web/features/shell`        | `type:feature`     | The layout                                                                    |
| `libs/property/web/features/buildings`    | `type:feature`     | The pages about buildings                                                     |
| `libs/property/web/features/inspections`  | `type:feature`     | The list of inspections, the checklist and the summary                        |
| `libs/property/web/common/tenancy`        | `type:data-access` | Session, current company, guards, brand, page title                           |
| `libs/property/web/features/branding`     | `type:feature`     | The branding settings                                                         |
| `libs/property/shared/brand-colors`       | `type:util`        | The steps of a brand colour, and whether people can read it                   |
| `libs/property/web/features/checklists`   | `type:feature`     | The checklist builder                                                         |
| `libs/property/web/common/checklist-form` | `type:ui`          | The questions as inspectors see them, for inspections and for trying a draft  |
| `libs/property/shared/checklist-rules`    | `type:util`        | What to ask, what is a fault, and what is wrong with a checklist              |
| `libs/property/shared/demo-data`          | `type:util`        | The checklists and answers of the demo, for the mock and the database         |
| `libs/property/server/http-server`        | `type:server`      | Settings, logs, errors and a clean stop for the BFF and the API               |
| `libs/property/shared/mock-api`           | `type:mock`        | The mock backend, with its data                                               |
| `libs/property/shared/api-contract`       | `type:contract`    | OpenAPI and its types                                                         |

The folders say where code can run, and each has a tag:

- `shared` (`platform:shared`): everywhere. It has no framework.
- `web` (`platform:web`): in the browser. All of it is Angular so far.
- `server` (`platform:server`): in Node.

`web` and `server` can use `shared`, but not each other. The same is true for the apps.

`web` has two groups:

- `features`: what the app routes to. Features do not import each other.
- `common`: what several features or the app use, such as the session and the questions of a checklist.

Inside a feature there is one folder for each screen or task, such as `list` and `form`. Only `index.ts`, the routes and the API calls stay at the top of `src`. Small libraries have no folders.

ESLint enforces the direction: app → feature → data-access → contract. Features can also use `type:ui`, and features and the mock backend `type:util`. `type:util` knows only the contract. Features do not know each other. Only the app knows the mock backend. The design system knows none of these.

The libraries have no build of their own. The app compiles their source.

Node runs the source of the shared libraries that the API uses. Imports inside those libraries therefore end in `.ts`, except imports of types, which Node leaves out.

The app uses the Angular CLI from its own folder, like `apps/ssr`, because pnpm installs packages there and not in the root. `prebundle` is off in `angular.json`: with it, the dev server cannot find the packages that the libraries use, and takes our TypeScript source for finished packages.

### Folders of the servers

`apps/property-api` and `apps/property-bff` have the same folders in `src`:

- `modules/`: one folder for each part of the API, such as `buildings`. Modules do not import each other.
- `common/`: what several modules use, such as companies, tokens and sessions.
- `infra/`: PostgreSQL, Valkey and Keycloak.
- `config/`: the settings from the environment.

`main.ts` connects everything, and `app.ts` puts the modules together. What both servers need is in `libs/property/server/http-server`.

### Inspections

- Admins and inspectors can both inspect. Only the person who started a draft changes it. Others with permission read it.
- A person has one draft for each building. "Start inspection" opens it again.
- An inspection keeps its own copy of the questions, so a later checklist does not change old answers.
- A fault needs a note. It becomes a fault when the inspection is submitted, and nobody can change the inspection after that.
- Answers save by themselves, one request at a time. Each save sends the version that it read, and the backend refuses an old one with `409`. A second try has the same `saveId`, so a save that arrived without its answer coming back is not a conflict.
- After a lost connection the app tries again by itself. Leaving the page saves first, and asks when that fails, except after a switch of company in another tab ([ADR 0021](../adr/0021-one-active-company-for-each-session.md)). Sign-out is a page for this reason: the page before it can save while the session still exists.
- Building edits use the same versions.
- The real backend keeps the name of the inspector with the inspection, because only Keycloak knows the names of people. A new name shows from the next inspection on.
- The date of the last inspection is the day in Finland, wherever the server is.
- The browser makes photos smaller, which also removes the place where they were taken. The mock keeps them in the session storage, with room for only a few. The real backend keeps them in PostgreSQL, where the policies for companies and the transactions also cover them. A photo can have 2 MB, those of an inspection 50 MB, and all photos of a company 200 MB.
- The building page shows inspections and faults through its own API calls, because features do not know each other.

### Checklists

The owner wanted to show experience with large questionnaires, without a copy of earlier work. We looked only at what such a builder has to do. The model, screens and words are our own, and come from inspecting buildings.

- A question has one of five types: pass or fail, one answer, several answers, number and text. A fault is a failed check, an answer that is marked as one, or a number outside its range. Each question says how urgent its faults are.
- A follow-up is a rule on the question: ask it only when an earlier question has one of these answers. Rules point back only, so they cannot go in a circle. Moving or removing questions can break a rule. The builder shows that at once, and it stops the publication.
- A section can be for some types of building. The builder also finds rules that some buildings could never meet.
- The answers to questions that are no longer asked stay in the draft, so a wrong click loses nothing. They do not count, and go away when the inspection is submitted.
- An answer is a list of texts for every type of question. This keeps the contract and the autosave the same for all.
- The builder changes a draft, with undo and redo. Publishing makes a new version and shows what is different. An inspection keeps the version that it started with.
- Only people who manage checklists can read drafts. Inspectors choose from the published ones that ask something in their building, so nobody can submit an empty inspection.
- "Try it" uses the same form as an inspection.
- The backend, the builder and the form use the same rules, from `libs/property/shared/checklist-rules`.
- Left out on purpose: questions inside answers, a second set of answers for a reviewer, a library of shared answers, and mapping between checklists.

### Report and demo

- The report is a page that people print or save as a PDF with their browser. No PDF library or server is needed.
- It shows the brand of today, not the brand on the day of the inspection. The name and address of the building are also those of today.
- The sign-in page has a button that resets the demo, because only the demo has that page.

### White labelling

- A company replaces the logo and four Primitive Tokens: `--hn-color-brand` and its `-dark`, `-medium-light` and `-light` steps. The Role Tokens follow.
- The tokens are set on the root element, because the Role Tokens get their value there. A preview therefore has to be in an iframe.
- Companies cannot change error and success colours, spacing or layout, or add CSS. This protects accessibility and keeps support small.
- An admin chooses one colour, and the backend makes the other three steps. They cannot publish a colour with a contrast below 4.5 on the backgrounds of the app. The page offers the nearest darker colour that works.
- The page and the backend use the same rules, from `libs/property/shared/brand-colors`.
- The preview is the app itself in a frame. The two talk with `postMessage`, and only on the same origin. A real host therefore has to allow frames from its own origin: `frame-ancestors 'self'`.
- Logos become a PNG of 128 pixels in the browser. The backend refuses SVG, because it can hold scripts.
- A brand has a version, like buildings and inspections.
- It shows in the app and on the report. Later: the sign-in page and the owner portal.

## Milestones

### 1. Companies and buildings — built

- [x] App, libraries, contract and MSW with demo data
- [x] Demo sign-in without a password
- [x] Two companies with their own brand, and a switcher
- [x] Buildings: search, sort, pages, add and edit
- [x] Actions that follow permissions
- [x] Loading, empty, error, no-access and not-found states
- [x] Browser tests, with axe on every page

### 2. Inspections — built

- [x] Start an inspection from a building, with one ready-made checklist
- [x] Answer pass, fail or not applicable, with a note and a photo
- [x] Save a draft and go on later
- [x] A failed answer makes a fault
- [x] Submit, then read a summary

### 3. Ready to show — built

- [x] Branding settings: choose one colour, make the four steps, check contrast, preview, publish
- [x] An inspection report to print, with the brand
- [x] A button that resets the demo data
- [x] Public deployment
- [ ] A short case study, with what we left out and why. Not now: the owner decides when

### After the MVP

1. Checklist builder — built
2. Repair jobs
3. The real backend. Built: the BFF, Keycloak, and an API on PostgreSQL with row-level security, for the session, buildings, checklists, and inspections with photos. Next: branding
4. React owner portal, with single sign-on between it and the Angular app. It can use `@hieno/tokens` and `@hieno/styles`, but not the Angular components
5. Docker and k3s
6. Plans with limits and features, and Stripe in test mode
7. Audit log

Not planned: microservices, a database for each company, a mobile app and AI features.

## Known gaps

- The hosted database has no backups yet.
- With the real backend, branding is hidden. The API gives only the permissions for what it can do.
- The BFF shares a refresh between requests in one process. Two processes could both refresh, which works as long as Keycloak allows a refresh token more than once, as it does now.
- The limit on the number of requests is in Traefik, for all people together or for each address, depending on what the server lets Traefik see. Keycloak slows down people who guess passwords.

- People cannot archive or delete a checklist, or see older versions of one.
- With the keyboard, questions move with buttons, not in the outline itself.
- Inspections do not work offline. Closing the tab without a connection loses answers that are not saved, after a warning from the browser.
- After a conflict, people load the latest version and enter their last change again.
- A photo that is uploaded, but never saved in an answer, stays in the storage. The real backend removes it when the inspection is submitted, or after a week, when somebody in the company adds another photo.
- Faults have no status. Closing them comes with repair jobs.
- The building form and the branding page do not warn about unsaved changes, also when people switch company.
- A switch in one tab moves the others at once, and what is not saved there is lost.
- The demo data is in the session storage, so each tab has its own. Tabs of the demo therefore do not follow each other to another company. With the real backend they do.
- The screen texts are only in English.

## Deployment

The app is the Vercel project `property-inspections`, with `apps/property-web` as its root. The Storybook is another project, which uses the `vercel.json` in the root of the repository. The mock backend runs in the browser, so the host only serves files.

The routes in `apps/property-web/vercel.json` are written out on purpose. With `rewrites`, Vercel adds a rule that answers every unknown path with `index.html`. A script that is gone after a new version would then be HTML, and the browser would keep it.

## The hosted real backend

It is at https://property.hien.page, with Keycloak at https://auth.hien.page, on a server with k3s. The manifests and the passwords are in the private repository `hp-gitops`, in `overlays/property/prod`. The sign-in page shows the usernames and passwords of the demo accounts to everybody, so there may only be demo data.

A database that had companies before the checklists came gets the new tables, but no demo checklists or inspections: the seed with `--only-when-empty` does nothing there. Publish a checklist by hand, or run the seed without it, which removes everything that was there.

- The BFF serves the built app, so both have one origin. `build-bff` makes that build.
- A tag such as `property-v0.1.1` makes the images, and Argo CD starts them. A push to `main` does not.

## Run it with the real backend

It needs Docker. The first command starts PostgreSQL, Valkey and Keycloak, and puts the demo data in the database. It removes what was there.

```sh
pnpm nx run @property/api:seed
pnpm nx run @property/web:serve-bff              # http://localhost:4325, with the BFF and the API
pnpm nx run @property/api:test-database
pnpm nx run @property/web:e2e-bff
docker compose -f infra/property/compose.yaml down
```

Sign in as `aino`, `mikko`, `sofia` or `noora`, who has no company. The password is the same as the username. Keycloak is at http://localhost:8080, with `admin` and `dev-only`. After a change in `property-realm.json`, run `down` first, because Keycloak imports a realm only once.

## Run it with the mock

```sh
pnpm nx serve @property/web                      # http://localhost:4320
pnpm nx e2e @property/web
pnpm nx run @property/api-contract:generate      # after a change in openapi.yaml
```

| Person         | Northside Care | Harbour Property Services |
| -------------- | -------------- | ------------------------- |
| Aino Virtanen  | Admin          | Inspector                 |
| Mikko Laine    | Inspector      | —                         |
| Sofia Lindberg | —              | Admin                     |

To see slow answers and errors, run one of these in the console:

```js
sessionStorage.setItem('property-mock-settings', '{"delay":2000}')
sessionStorage.setItem('property-mock-settings', '{"fail":"/buildings"}')
sessionStorage.removeItem('property-mock-settings')
```
