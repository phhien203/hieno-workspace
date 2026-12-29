# The app supplies the rows of a table

`hn-table` shows the native `<table>` that the app writes, with the rows of one page. It reports how people want to sort and what they select, but never sorts, filters or pages the data. Data for a large table is usually on a server, which has to do this anyway, and an app with little data needs a few lines. We considered sorting inside the component, as HDS does, and virtual scrolling. The first gives two ways to sort that apps can mix up. The second breaks the search of the browser, printing and the number of rows that screen readers say.

## Consequences

- The table works in the same way with ten rows and with a million.
- `selection` holds keys and not rows or positions, so it survives sorting and other pages. The checkbox in the header changes only the rows that the table shows.
- The app writes the cells, so merged cells, several headers and any content work without an API.
- Every app writes its own sorting. The documentation has a complete example.
- Virtual scrolling would be a new component, not an option.
