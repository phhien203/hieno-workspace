# Interactive components without Brain

These components do not use Brain, although it has all of them:

| Component               | Problem in Brain 1.11                                                                           | Instead                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Slider                  | Not a native control, and hidden until the app has measured it                                  | `<input type="range">`                     |
| Input OTP               | Draws its boxes as separate elements and sets inline styles                                     | One `<input>` with the boxes as background |
| Resizable               | The handle has no value for screen readers, and its arrow keys go the wrong way in Arabic       | A separator with a value                   |
| Collapsible             | Hides closed content from the search of the browser                                             | `hidden="until-found"`                     |
| Navigation Menu         | Has an English name by default, and puts the panel at the end of the page, away from its button | A button and a panel after it              |
| Command                 | `Home` and `End` move in the list instead of in the text                                        | An `<input>` that points to an option      |
| Drawer, for dragging    | Moves with an animation that ignores the setting for reduced motion                             | The drawer follows the pointer only        |
| Toggle and Toggle Group | None, but a button with `aria-pressed` is less code than a wrapper                              | A `<button>`                               |

Popover, Hover Card, Sheet and Drawer use the overlays of Brain. Hover Card has its own timers, because the card of Brain does not close with `Escape`.

## Consequences

- The slider and the code follow [ADR 0004](0004-compose-form-fields-around-native-inputs.md): they are native inputs in an `hn-field`.
- A slider has one thumb, because a native one cannot have two.
- Check Brain again when these components change there. The API of Hieno does not show which one is used.
