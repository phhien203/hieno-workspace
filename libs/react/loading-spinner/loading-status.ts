// The styles of the spinner go away with the last one, a moment before this region.
const HIDDEN: Partial<CSSStyleDeclaration> = {
  blockSize: '1px',
  clipPath: 'inset(50%)',
  inlineSize: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
}

// One live region for every spinner on the page. A spinner cannot have its own, because
// screen readers say nothing about a region that goes away.
let region: HTMLElement | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let spinners = 0

// Later, because screen readers notice a change only in a region that they know.
function say(text: string, then?: () => void) {
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (region) region.textContent = text
    then?.()
  }, 100)
}

function createRegion(): HTMLElement {
  const element = document.createElement('div')
  element.className = 'hn-loading-status'
  Object.assign(element.style, HIDDEN)
  element.setAttribute('role', 'status')
  // An open dialog hides everything around it, except elements with this attribute.
  element.setAttribute('aria-live', 'polite')
  document.body.append(element)
  return element
}

/** @internal */
export function startLoading(text: string) {
  spinners++
  region ??= createRegion()
  say(text)
}

/** @internal */
export function stopLoading(text: string) {
  spinners--
  if (spinners > 0) return

  say(text, () => {
    timer = setTimeout(() => {
      region?.remove()
      region = undefined
    }, 1000)
  })
}
