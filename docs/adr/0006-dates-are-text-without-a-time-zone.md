# Dates are text without a time zone

A date in a form is an ISO 8601 text such as `2026-12-31`, or an empty text. HDS gives a `Date`, which is a moment in time: midnight in Helsinki is the day before in UTC, so a date of birth can change by a day between the browser and the server. We considered `Date`, a date library and `Temporal.PlainDate`. The first has this problem, the second adds a dependency to every app, and not every browser that Angular 22 supports has the third.

## Consequences

- Dates compare as text, because the order of the texts is the order of the days. Rules for the first and last date need no library.
- `Date` is used only inside `date-input`, for arithmetic, and always in UTC. The one exception is "today", which is the day on the clock of the person.
- `Intl` gives the names of months and days, so every language of the browser works.
- The value does not depend on how an app writes dates. The format, language and first day of the week are settings of the app.
- A time is a text such as `09:30`, for the same reason. A moment in time needs a date, a time and a time zone, and the app has to combine them.
- The calendar is our own, on the popover of Brain. The calendar of Brain needs an adapter for the type of date, and its UTC adapter gives the wrong "today" for a part of the day. Its buttons for the next and previous month also move focus into the days.
