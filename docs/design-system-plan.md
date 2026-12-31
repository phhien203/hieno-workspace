# Hieno Design System plan

Status: plan agreed. Implementation is in progress. Vocabulary is in [GLOSSARY.md](../GLOSSARY.md); the reasons behind the main decisions are in [docs/adr](./adr).

## Agreed

### Product

- Showcase first, product later.
- Name: Hieno Design System. npm scope `@hieno`, prefix `hn`.
- License: MIT.
- The repository stays private for now. Nothing is published to npm yet.
- Storybook is deployed to Vercel by the owner.

### Scope

78 components:

- 41 HDS-based Components: every `hds-react` 6.0.10 component group except Logo (registered trademark), Koros (City of Helsinki identity) and Login (authentication infrastructure). Hero and Footer omit the Koros motif.
- 37 Hieno Originals, taken from the Spartan components that have no HDS counterpart:
  - Display (12): Avatar, Progress, Skeleton, Separator, Typography, Kbd, Empty, Item, Code Block, Button Group, Aspect Ratio, Native Select
  - Interactive (16): Popover, Dropdown Menu, Context Menu, Menubar, Navigation Menu, Command, Hover Card, Drawer, Sheet, Slider, Toggle, Toggle Group, Input OTP, Collapsible, Resizable, Scroll Area
  - Conversation (7): Message, Bubble, Message Scroller, Attachment, Marker, Questionnaire, Trace
  - Separate design work (2): Chart, Carousel

### Appearance

- HDS Foundation with our own Brand.
- Temporary brand colour `#5b2a86`, replaceable through tokens.
- Inter typeface, loaded by the app and not bundled.
- Lucide icons through `@ng-icons/lucide`.
- Light mode only.

### Architecture

- Angular 22 in the existing Nx and pnpm workspace.
- Packages: `@hieno/tokens`, `@hieno/styles`, `@hieno/angular` and `@hieno/react` (one entry point per component). Lit may follow later.
- React has the same 78 components, on Base UI and with the conventions of shadcn/ui. It looks the same, which the visual tests check against the baselines of Angular ([ADR 0018](adr/0018-a-react-package-on-base-ui.md)).
- Behaviour from Spartan Brain, and the Angular CDK for menus; appearance in plain CSS, without Tailwind.
- Brain stays out of the public API, and its version is pinned exactly.
- Tokens have one JSON source. Style Dictionary generates the CSS and the Storybook data.
- Consumers override styles at three levels: tokens, then per-component custom properties, then ordinary classes. All library CSS is in `@layer hieno`, so consumer classes win without `!important`. Token and custom property names are public API.
- Our own component API, with HDS vocabulary for variants. Switch and Toggle are named as in the glossary.
- Signal Forms, with form fields composed around native inputs.
- SSR and zoneless support from the start.
- Built-in text defaults to English and can be replaced through inputs or a shared provider.

### Quality

- Target: WCAG 2.2 AA.
- CSS supports right-to-left text, reduced motion and forced colours.
- Browser support follows Angular 22.
- Stories are the main test seam: behaviour, keyboard, axe and visual regression tests run against them in a real browser.
- Every component also has unit tests.
- Tests on the built tokens check contrast and that every Role Token resolves.
- A small SSR app that uses the built packages checks server rendering, zoneless operation, CSS delivery and overrides.

### Storybook

- Foundations: colour, spacing, typography, borders, shadows, breakpoints and icons.
- Components: stories, API and accessibility notes.
- Status: all 78 components, with progress and origin (HDS-based or Hieno Original).

### Notices and README

- `THIRD_PARTY_NOTICES.md` carries the license notices for HDS, Spartan and Lucide. The deployed Storybook includes them too.
- The README states that the project is not affiliated with the City of Helsinki, and which parts were made by AI and which were decided by the owner.

### Order of work

1. Workspace, tokens, Storybook, CI, then Button and Text Input. Stop for the owner's review.
2. The remaining HDS-based Components.
3. Display and interactive Hieno Originals. Popover and menus move earlier if an HDS-based Component needs them.
4. Conversation components, Chart and Carousel.

## Later

- [Property Inspections](property-inspections/plan.md), the showcase app, has started.
- Dark mode, and a Lit package.
- Before publishing: versioning, changelog and deprecation policy.
- Before becoming a product: a trademark search for "Hieno".
