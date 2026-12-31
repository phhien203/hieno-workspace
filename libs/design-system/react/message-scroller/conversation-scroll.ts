/** Where a conversation opens: at the first, the last or the last anchored message. */
export type HnMessageScrollerStart = 'start' | 'end' | 'last-anchor'

/** What the component shows of the scrolling. @internal */
export interface ScrollState {
  /** Whether the messages do not fit. */
  readonly isScrollable: boolean
  /** Whether people do not see the latest message, and it does not follow new ones. */
  readonly hasLater: boolean
}

/** @internal */
export interface ScrollOptions {
  readonly follow: boolean
  readonly startAt: HnMessageScrollerStart
}

/** People are at the end when this many pixels or fewer are left. */
const NEAR_END = 8

/** How much of the message before an anchored one stays visible, in pixels. */
const PEEK = 64

/**
 * - `free`: it stays where people read.
 * - `following`: it stays at the end.
 * - `anchored`: it keeps a message near the top, while the answer below it grows.
 * - `jumped`: it went to a message, which can be near the end. That does not follow new ones.
 */
type Mode = 'free' | 'following' | 'anchored' | 'jumped'

const pixels = (value: string) => Number.parseFloat(value) || 0

/**
 * Decides when a conversation scrolls. `area` scrolls, and `content` directly holds the messages
 * and, as its last child, the hidden `spacer`. That becomes as high as needed to move a message
 * to the top when little follows it.
 *
 * It finds the messages in the DOM, so it does not matter which component renders them.
 *
 * @internal
 */
export class ConversationScroll {
  private mode: Mode = 'free'
  /** The messages after the last change. Empty until the conversation has opened. */
  private known = new Set<string | Element>()
  private anchor?: HTMLElement
  private spacerSize = 0
  private lastTop = 0
  /** The first message that people see, and where it is in the area. */
  private reading?: { item: HTMLElement; top: number }
  private frame = 0

  constructor(
    private readonly area: HTMLElement,
    private readonly content: HTMLElement,
    private readonly spacer: HTMLElement,
    private options: ScrollOptions,
    private readonly onChange: (state: ScrollState) => void,
  ) {}

  /** Opens the conversation, and follows it until the returned function runs. */
  connect(): () => void {
    const onScroll = () => this.onScroll()
    this.area.addEventListener('scroll', onScroll, { passive: true })
    const changes = new MutationObserver(() => this.onContentChange())
    changes.observe(this.content, { childList: true })
    const sizes = new ResizeObserver(() => {
      // Another size of the spacer inside the observer would be an error in the browser.
      cancelAnimationFrame(this.frame)
      if (this.mode === 'following' && this.spacerSize === 0) this.onResize()
      else this.frame = requestAnimationFrame(() => this.onResize())
    })
    sizes.observe(this.area)
    sizes.observe(this.content)

    this.onContentChange()
    return () => {
      changes.disconnect()
      sizes.disconnect()
      cancelAnimationFrame(this.frame)
      this.setSpacer(0)
      this.area.removeEventListener('scroll', onScroll)
    }
  }

  configure(options: ScrollOptions) {
    const { startAt } = this.options
    this.options = options
    if (!options.follow && this.mode === 'following') this.mode = 'free'
    if (startAt !== options.startAt && this.known.size > 0) this.open()
    this.followAtEnd()
    this.update()
  }

  /** Goes to the latest message, and follows new ones when the app wants that. */
  scrollToEnd() {
    this.setSpacer(0)
    this.anchor = undefined
    this.mode = this.options.follow ? 'following' : 'free'
    this.scrollTo(this.area.scrollHeight - this.area.clientHeight)
  }

  /** Goes to the message with this id. Returns false when there is no such message. */
  scrollToMessage(id: string): boolean {
    const item = this.items().find(({ dataset }) => dataset['messageId'] === id)
    if (!item) return false
    this.mode = 'jumped'
    this.anchor = undefined
    const { paddingTop } = getComputedStyle(this.area)
    this.place(item, pixels(paddingTop))
    return true
  }

  private items() {
    return [...this.content.children].filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child !== this.spacer,
    )
  }

  /** Where an element is, from the top of the visible part. */
  private topOf(element: Element) {
    return (
      element.getBoundingClientRect().top -
      this.area.getBoundingClientRect().top
    )
  }

  /** How far the messages continue below the visible part. Negative when there is space left. */
  private left() {
    const last = this.items().at(-1)
    if (!last) return 0
    const { paddingBottom } = getComputedStyle(this.area)
    const bottom = this.topOf(last) + last.getBoundingClientRect().height
    return bottom + pixels(paddingBottom) - this.area.clientHeight
  }

  private setSpacer(size: number) {
    const next = Math.max(0, Math.ceil(size))
    if (next === this.spacerSize) return
    this.spacerSize = next
    this.spacer.hidden = next === 0
    this.spacer.style.blockSize = `${next}px`
    // The space between messages is not needed before it.
    const { rowGap } = getComputedStyle(this.content)
    this.spacer.style.marginBlockStart = `${-pixels(rowGap)}px`
  }

  private scrollTo(top: number) {
    this.area.scrollTop = Math.max(0, top)
    this.lastTop = this.area.scrollTop
    this.remember()
    this.update()
  }

  /** Moves a message to this distance from the top. */
  private place(item: HTMLElement, distance: number) {
    const by = this.topOf(item) - distance
    const top = Math.max(0, this.area.scrollTop + by)
    this.setSpacer(top - this.area.scrollTop - this.left())
    this.scrollTo(top)
  }

  private anchorTo(item: HTMLElement) {
    this.mode = 'anchored'
    this.anchor = item
    this.place(item, PEEK)
  }

  private open() {
    const { startAt } = this.options
    const anchor =
      startAt === 'last-anchor'
        ? this.items().filter(isAnchor).at(-1)
        : undefined
    if (startAt === 'start') {
      this.setSpacer(0)
      this.anchor = undefined
      this.mode = 'free'
      this.scrollTo(0)
      this.followAtEnd()
    } else if (anchor && this.left() > this.topOf(anchor)) {
      this.anchorTo(anchor)
    } else {
      // Also when people see the anchored message and everything after it there.
      this.scrollToEnd()
    }
  }

  private onContentChange() {
    // A hidden conversation has no sizes. It opens when it gets one.
    if (this.area.clientHeight === 0) return
    const items = this.items()
    const { known } = this
    this.known = new Set(items.map(keyOf))
    const isKnown = (item: HTMLElement) => known.has(keyOf(item))

    const first = items.findIndex(isKnown)
    if (first < 0) {
      // The first messages, or those of another conversation.
      if (items.length > 0) this.open()
      else this.setSpacer(0)
      this.update()
      return
    }

    const last = items.map(isKnown).lastIndexOf(true)
    const anchors = items.slice(last + 1).filter(isAnchor)
    const [anchor] = anchors
    // Several new questions at once are not one that people just asked.
    if (anchor && !(this.mode === 'following' && anchors.length > 1)) {
      this.anchorTo(anchor)
      return
    }
    if (first > 0 && this.mode !== 'following') this.restore()
    this.onResize()
  }

  private onResize() {
    if (this.area.clientHeight === 0) return
    if (this.known.size === 0) {
      this.onContentChange()
      return
    }
    if (this.mode === 'following') {
      this.scrollToEnd()
    } else if (this.anchor?.isConnected) {
      this.anchorTo(this.anchor)
    } else {
      // New messages take the place of the empty space.
      this.setSpacer(Math.min(this.spacerSize, -this.left()))
      this.followAtEnd()
      this.remember()
      this.update()
    }
  }

  private onScroll() {
    const by = this.area.scrollTop - this.lastTop
    this.lastTop = this.area.scrollTop
    if (this.mode === 'following') {
      // It also goes up when messages go away, but it is still at the end then.
      if (by < 0 && this.left() > 1) this.mode = 'free'
    } else if (Math.abs(by) > 1) {
      // People scrolled themselves, so nothing holds a message any longer.
      this.mode = 'free'
      this.anchor = undefined
      if (by > 0) this.followAtEnd()
    }
    this.remember()
    this.update()
  }

  /** Follows new messages when people came to the end themselves. */
  private followAtEnd() {
    if (
      this.options.follow &&
      this.mode === 'free' &&
      this.spacerSize === 0 &&
      this.left() <= NEAR_END
    ) {
      this.mode = 'following'
    }
  }

  /** Remembers which message people read, for when earlier ones appear above it. */
  private remember() {
    const item = this.items().find(
      (candidate) =>
        candidate.dataset['messageId'] !== undefined &&
        this.topOf(candidate) + candidate.getBoundingClientRect().height > 0,
    )
    this.reading = item && { item, top: this.topOf(item) }
  }

  /** Not every browser keeps the message in its place, and none does at the very top. */
  private restore() {
    if (!this.reading) return
    const { item, top } = this.reading
    const id = item.dataset['messageId']
    const current = item.isConnected
      ? item
      : this.items().find(({ dataset }) => dataset['messageId'] === id)
    if (!current) return
    this.area.scrollTop += this.topOf(current) - top
    this.lastTop = this.area.scrollTop
  }

  private update() {
    if (this.area.clientHeight === 0) return
    this.onChange({
      isScrollable: this.area.scrollHeight - this.area.clientHeight > 1,
      hasLater: this.mode !== 'following' && this.left() > NEAR_END,
    })
  }
}

const isAnchor = ({ dataset }: HTMLElement) => dataset['anchor'] !== undefined

/** The same message can get another element, but its id stays. */
const keyOf = (item: HTMLElement) => item.dataset['messageId'] ?? item
