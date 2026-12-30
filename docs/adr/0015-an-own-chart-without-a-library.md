# An own chart without a library

Hieno draws its charts itself, as an SVG with bars or lines. The Helm chart of Spartan is a wrapper around ECharts. A chart library is many times larger than all of our other code, draws only after it has measured the page, so the server cannot render it, and has its own colours, texts and tooltips, which do not follow our tokens or forced colours.

The chart has places in percent, so it needs no measuring. It has no pie, area or stacked charts, because people compare lengths from the same line best. All values are also in a table.

The six colours for data are Role Tokens. A search over many colours chose them. The first is the Brand colour, every colour has a contrast of at least 3:1 with our light surfaces, and every two of them look different with full colour vision, protanopia, deuteranopia and tritanopia. `contrast.spec.js` checks this. Patterns and shapes tell the series apart without any colour.

## Consequences

- An app that changes the Brand colour has to check the colours for data again. The tests show whether they are still different.
- For maps, zooming or thousands of points, an app needs a library of its own. It can use the colours for data.
- A new type of chart needs a new decision.
