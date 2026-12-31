import type { Brand } from '@property/api-contract'

// The branding settings show the app itself in a frame, with a brand that is not published. The
// app in the frame asks for it, because it starts later than the frame.
const ASK = 'property-brand-ask'
const SHOW = 'property-brand-show'

/** Whether this message is from the app in our frame, which wants a brand to show. */
export function wantsPreviewBrand(
  { data, origin, source }: MessageEvent,
  frame: Window | null,
): boolean {
  return origin === location.origin && source === frame && data?.type === ASK
}

export function sendPreviewBrand(frame: Window | null, brand: Brand) {
  frame?.postMessage({ type: SHOW, brand }, location.origin)
}

/** Calls back with each brand from the page around us. Gives a function that stops it. */
export function receivePreviewBrand(show: (brand: Brand) => void): () => void {
  if (window.parent === window) return () => undefined

  const listen = ({ data, origin, source }: MessageEvent) => {
    if (
      origin === location.origin &&
      source === window.parent &&
      data?.type === SHOW
    ) {
      show(data.brand)
    }
  }
  window.addEventListener('message', listen)
  window.parent.postMessage({ type: ASK }, location.origin)
  return () => window.removeEventListener('message', listen)
}
