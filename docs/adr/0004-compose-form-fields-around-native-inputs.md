# Compose form fields around native inputs

HDS offers a text input as one component that takes its label, helper text and error as properties. We instead compose `hn-field`, `hnLabel`, `hnInput`, `hn-helper-text` and `hn-field-error` around a real `<input>`, so native attributes, autocomplete and Signal Forms work without being forwarded by hand. Every form component follows this pattern.

## Consequences

- `hn-field` owns the ARIA links between the control, its helper text and its error.
- Templates are longer than their HDS equivalents.
- Styles depend on native attributes, such as `aria-invalid`, `required` and `readonly`, not on attributes of our own. A React or Lit version only has to set those.
- `hn-field-error` and `hn-helper-text` are always-present live regions, because screen readers announce changes inside a region but not a region that is added.
- Brain tracks the state of the form control. We replace its rule for when errors appear, because it ignores that a Reactive Form was submitted.
