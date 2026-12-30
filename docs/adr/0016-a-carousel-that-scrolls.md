# A carousel that scrolls

The carousel is an area that scrolls, with scroll snap in CSS and two buttons. It does not use Embla, as the Helm carousel of Spartan does. Embla moves the slides with a transform, so the scroll bar, the keyboard and the search of the browser do not know about them, and nobody can reach the other slides before the JavaScript has loaded.

There is no autoplay, and no option for it. Text that moves by itself is hard to read, and WCAG 2.2.2 then needs a button that stops it.

## Consequences

- The slides do not start again after the last one.
- The browser decides how swiping feels, so it differs between browsers.
- All slides stay available to screen readers, also those outside the visible part.
