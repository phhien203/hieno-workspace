/** A drawing that stands in for a photo, so that the examples load nothing. */
export const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
  <path fill="#cfe3ee" d="M0 0h1200v600H0z"/>
  <circle cx="900" cy="150" r="70" fill="#fff4d6"/>
  <path fill="#7fa8b8" d="m0 420 260-180 220 150 260-220 460 260v170H0z"/>
  <path fill="#3f6b63" d="m0 500 320-90 380 80 500-110v220H0z"/>
</svg>`,
)}`
