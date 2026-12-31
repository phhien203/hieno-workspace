# Menus use the Angular CDK

Brain has no menus. Spartan builds its dropdown menu, context menu and menubar on `@angular/cdk/menu`, and so does Hieno. A menu has submenus, a way to find items by their first letter, and a pointer that moves diagonally to a submenu. That is too much behaviour to write again.

Two problems of the CDK are solved in `libs/design-system/angular/dropdown-menu/menu-context.ts` and `libs/design-system/angular/context-menu`:

- The CDK takes the direction of the text from the whole page. Every menu, item and trigger gets a `Directionality` of its own, which reads the direction around it. [ADR 0009](0009-tabs-without-brain.md) describes the same problem in Brain.
- The CDK does not give focus back after a context menu closes. `hnContextMenuFor` does.

## Consequences

- `@angular/cdk` is a peer dependency of `@hieno/angular`. Brain already needs it, so apps have it.
- The rule of [ADR 0005](0005-keep-brain-out-of-the-public-api.md) is the same for the CDK: its names are not in the documented API.
- `HnMenubar` uses a protected property of the CDK to follow a change of direction. Its unit test fails when the CDK renames it.
- The menus of the CDK read `keyCode`, which a play function does not set. Storybook adds it, in `.storybook/key-codes.ts`.
