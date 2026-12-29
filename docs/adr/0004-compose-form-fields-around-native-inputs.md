# Compose form fields around native inputs

HDS offers a text input as one component that takes its label, helper text and error as properties. We instead compose `hn-field`, `hnLabel`, `hnInput`, `hn-helper-text` and `hn-field-error` around a real `<input>`, so native attributes, autocomplete and Signal Forms work without being forwarded by hand. Every form component follows this pattern.

## Consequences

- `hn-field` owns the ARIA links between the control, its helper text and its error.
- Templates are longer than their HDS equivalents.
- Styles depend on native attributes, such as `aria-invalid`, `required` and `readonly`, where one exists. Success has none, so it depends on `data-variant` of the helper text. A React or Lit version only has to set these.
- `hn-field-error` and `hn-helper-text` are always-present live regions, because screen readers announce changes inside a region but not a region that is added.
- Brain tracks the state of the form control. We replace its rule for when errors appear, because it ignores that a Reactive Form was submitted.
- Checkbox, Radio Button and Switch are native inputs too, not the button-based controls of Brain. Both Signal Forms and Reactive Forms bind to them directly, and the server sends a control that works before hydration.
- `hnSelectionGroup` owns the ARIA links and the error of a group of options, as `hn-field` does for one control. Its error waits until people leave the whole group, because moving from one option to the next already marks the control as touched.
- An input cannot contain a button. `hn-number-input` and `hn-password-input` therefore wrap `hnInput` and add the buttons, and the input keeps its own API.
