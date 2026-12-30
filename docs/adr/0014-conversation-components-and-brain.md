# Conversation components and Brain

Brain 1.11 has behaviour for two of the conversation components. We use one of them:

- **Message Scroller** uses Brain. It decides when to follow new messages, and keeps people at the same message when earlier ones load. That is complex behaviour, and Brain has tests for it. The button that goes to the latest message is ours, because the one of Brain has a fixed English text, drops focus when people press it, and moves with an animation that ignores the setting for reduced motion.
- **Questionnaire** does not use Brain. The one of Brain draws its own choices with its own form control and keyboard handling, against [ADR 0004](0004-compose-form-fields-around-native-inputs.md). Ours holds ordinary fields, and only decides which question people see.

Message, Bubble, Attachment, Marker and Trace are HTML and CSS, with a button and `hidden="until-found"` in the trace.

## Consequences

- The app sends the answers, uploads the files and streams the messages. The components only show the state.
- The ids of messages belong to the app, because Brain finds a message by its id.
- Check Brain again when these components change there. The API of Hieno does not show which one is used.
