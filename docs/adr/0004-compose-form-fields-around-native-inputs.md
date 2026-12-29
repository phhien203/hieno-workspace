# Compose form fields around native inputs

HDS offers a text input as one component that takes its label, helper text and error as properties. We instead compose `hn-field`, `hnLabel`, `hnInput`, `hn-helper-text` and `hn-field-error` around a real `<input>`, so native attributes, autocomplete and Signal Forms work without being forwarded by hand. Every form component follows this pattern.

## Consequences

- `hn-field` owns the ARIA links between the control, its helper text and its error.
- Templates are longer than their HDS equivalents.
