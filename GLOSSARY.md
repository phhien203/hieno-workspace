# Hieno Design System

A design system built on the foundations of the Helsinki Design System (HDS), with its own brand and its own component API. Angular is its first implementation, and React the second.

## Language

**Hieno**:
The name of this design system. Its components and tokens carry the prefix `hn`.
_Avoid_: HDS, Helsinki

**Primitive Token**:
A named raw value, such as one step of the **Brand** colour.
_Avoid_: Base token, global token

**Role Token**:
A named purpose, such as action or error, that points to a **Primitive Token**. Components refer only to these.
_Avoid_: Semantic token, alias

**HDS**:
The Helsinki Design System, the upstream source of our spacing, sizing, states and error patterns. It is a reference, never the name of our product.
_Avoid_: Helsinki (as a product name)

**Foundation**:
The visual rules we keep from **HDS**: spacing, sizing, square corners, interaction states and error presentation. It excludes the **Brand**.
_Avoid_: Base theme

**Brand**:
The colours and typeface that are ours and that can be replaced without changing the **Foundation** or any component.
_Avoid_: Skin, theme

**Brain**:
Spartan's behaviour layer, which supplies keyboard handling, focus and ARIA without any appearance.
_Avoid_: Headless layer, primitives

**Base UI**:
The behaviour layer of the React package, which has the place that **Brain** has in Angular.
_Avoid_: Headless layer, primitives

**Variant**:
A named level of emphasis or meaning for a component, using **HDS** vocabulary such as primary, secondary and supplementary.
_Avoid_: Kind, style, default, outline, ghost

**HDS-based Component**:
A component whose appearance and usage rules come from an **HDS** counterpart.
_Avoid_: Port, clone

**Hieno Original**:
A component with no **HDS** counterpart, designed by us from the **Foundation**.
_Avoid_: Extra, custom component

**Switch**:
A control that turns one setting on or off with immediate effect. **HDS** calls this a toggle button.
_Avoid_: Toggle button

**Toggle**:
A button that stays pressed until it is pressed again, such as Bold in a text editor.
_Avoid_: Toggle button, switch

**Dialog**:
Something on top of the page that people have to close before they go on. A **Sheet** and a **Drawer** are dialogs in another place.
_Avoid_: Modal, pop-up

**Sheet**:
A **Dialog** at one side of the window, as high as the window.
_Avoid_: Side panel, sidebar

**Drawer**:
A **Dialog** at the bottom of the window, which people can also drag down to close.
_Avoid_: Bottom sheet

**Popover**:
A panel next to its button. People can go on with the page while it is open.
_Avoid_: Dropdown, non-modal dialog

**Menu**:
A list of things that people can do. A list of pages is a navigation, never a menu, except in the name Navigation Menu. A **Dropdown Menu** is the menu of a button.
_Avoid_: Dropdown, options

**Selection Group**:
Checkboxes or radio buttons that answer one question, with one legend, helper text and error.
_Avoid_: Radio group, checkbox group

**Fieldset**:
Fields of any kind that belong together under one legend, such as the parts of an address. It has no error of its own.
_Avoid_: Form group, section

**Stepper**:
The steps of a form that people go through, with a state for each step.
_Avoid_: Wizard, progress bar

**Step by Step**:
A list that explains a process. People read it and do nothing in it.
_Avoid_: Stepper, timeline

**Questionnaire**:
Questions that people answer one at a time. A **Stepper** only shows named steps, and the app shows what is in them.
_Avoid_: Wizard, survey, quiz

**Message**:
What one person or assistant wrote in a conversation at one time, with who wrote it.
_Avoid_: Chat item, comment, post

**Bubble**:
The background of a short **Message**. A message can be without one.
_Avoid_: Message, balloon

**Marker**:
A short text between messages that nobody wrote, such as a day or "Ada joined".
_Avoid_: System message, divider

**Attachment**:
A file that belongs to a **Message**.
_Avoid_: Upload, file card

**Trace**:
The steps that an automatic process took, which people can open and check. People do nothing in it.
_Avoid_: Stepper, log, chain of thought

**Cookie Group**:
Everything that a site stores for one purpose, whatever the kind of storage. People accept or refuse it as a whole.
_Avoid_: Cookie category

**Consent Record**:
The proof of a choice about cookies: when people chose, where, and what they accepted and refused.
_Avoid_: Consent log
