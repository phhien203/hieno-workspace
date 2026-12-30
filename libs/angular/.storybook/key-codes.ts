const KEY_CODES: Partial<Record<string, number>> = {
  Tab: 9,
  Escape: 27,
  End: 35,
  Home: 36,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
}

const MENUS = '.cdk-menu, .cdk-menu-bar, .cdk-menu-trigger'

/**
 * Adds the old `keyCode` to the keys that a play function presses in a menu. Browsers always set it, and
 * the menus of the Angular CDK read nothing else. `Enter` and `Space` do not need it, because
 * a press of these keys on a button is also a click.
 */
export function addKeyCodes() {
  const add = (event: KeyboardEvent) => {
    if (event.isTrusted || event.keyCode) return
    // Other components would do something else with it than their stories expect.
    if (!(event.target as Element).closest?.(MENUS)) return
    const value = KEY_CODES[event.key]
    if (value) Object.defineProperty(event, 'keyCode', { value })
  }
  addEventListener('keydown', add, { capture: true })
}
