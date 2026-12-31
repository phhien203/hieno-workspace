# The React fields read the native validity

In Angular, `hn-field` gets its errors from Signal Forms or Reactive Forms. React has no forms of its own. `HnField` therefore reads what the browser already knows about the control: `required`, `type`, `minLength`, `min`, `max`, `pattern` and `setCustomValidity()`. A native `<form>` needs no other component, a form with an error is not submitted, and the same rules work before the JavaScript has loaded.

Base UI also has validation in its `Field`. We use its links between the control and the texts, but not its timing: it says nothing about a required field that people visit and leave empty, and it hides an error at the first key. In Angular an error appears when people leave the field, and changes with the value.

## Consequences

- A form library, or a server, decides instead when the app sets `invalid`. Its message is the content of `HnFieldError`.
- Inputs whose value differs from their text, such as a date, report their own problem to the field with `setCustomValidity()`. Nobody sees the text of the browser.
- Moving focus to the first field with an error is part of `HnField`, because it replaces the message of the browser, which does that otherwise.
- `Form` of Base UI is not supported. It has another way to register fields.
