'use client'
import '@hieno/styles/cookie-consent.css'
import '@hieno/styles/visually-hidden.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import type { HnAccordionHeadingLevel } from '../accordion'
import { HnButton } from '../button'
import { HnNotification } from '../notification'
import { cx, useIsomorphicLayoutEffect, useMergedRefs } from '../shared'
import {
  type HnCookieConsent,
  useConsentContext,
  useHnCookieConsent,
} from './cookie-consent'
import {
  type HnCookieConsentTexts,
  useCookieConsentTexts,
} from './cookie-consent-texts'
import { CookieGroups } from './cookie-groups'

function introduction(
  { groups, site }: HnCookieConsent,
  texts: HnCookieConsentTexts,
): string {
  const providers = groups
    .flatMap(({ items }) => items.map(({ provider }) => provider))
    .filter((provider) => provider !== site)
  return texts.introduction(
    site,
    groups.filter(({ required }) => !required).map(({ label }) => label),
    [...new Set(providers)],
  )
}

/** The checkboxes. They start again from the choice of people after every choice. */
function useSelection({ accepted, record }: HnCookieConsent) {
  const source = JSON.stringify([record?.id, accepted])
  const [last, setLast] = useState(source)
  const [selection, setSelection] = useState(accepted)
  if (last !== source) {
    setLast(source)
    setSelection(accepted)
  }
  return [selection, setSelection] as const
}

export interface HnCookieBannerProps extends ComponentProps<'div'> {
  /** Built-in texts to replace in this banner. The others stay the same. */
  texts?: Partial<HnCookieConsentTexts>
  /** Comes after the built-in text, such as a link to the privacy statement. */
  children?: ReactNode
}

/**
 * Asks people which cookies they accept, at the bottom of the page. Put it at the start of the
 * page, so that people who use the keyboard find it first.
 */
export function HnCookieBanner({
  texts,
  className,
  children,
  ...props
}: HnCookieBannerProps) {
  const { isBannerOpen } = useHnCookieConsent()
  const allTexts = useCookieConsentTexts(texts)
  const statusRef = useRef<HTMLSpanElement>(null)
  // What had focus when people opened the banner.
  const openerRef = useRef<HTMLElement>(null)
  // How many times people made a choice here.
  const [choices, setChoices] = useState(0)

  // The button in the banner is gone after a choice, and the opener can be too.
  useEffect(() => {
    if (choices === 0) return
    const opener = openerRef.current
    openerRef.current = null
    const target = opener?.isConnected ? opener : statusRef.current
    target?.focus({ preventScroll: true })
  }, [choices])

  return (
    <div
      {...props}
      data-slot="cookie-banner"
      className={cx('hn-cookie-banner', className)}
    >
      {isBannerOpen && (
        <Panel
          texts={allTexts}
          openerRef={openerRef}
          onChosen={() => setChoices((count) => count + 1)}
        >
          {children}
        </Panel>
      )}
      <span
        ref={statusRef}
        className="hn-visually-hidden"
        role="status"
        tabIndex={-1}
      >
        {choices > 0 && !isBannerOpen ? allTexts.saved : ''}
      </span>
    </div>
  )
}

function Panel({
  texts,
  openerRef,
  onChosen,
  children,
}: {
  texts: HnCookieConsentTexts
  openerRef: RefObject<HTMLElement | null>
  onChosen: () => void
  children: ReactNode
}) {
  const { consent, wantsBanner } = useConsentContext()
  const id = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [isChoosing, setIsChoosing] = useState(false)
  const [selection, setSelection] = useSelection(consent)

  // People who press a link to the banner should land in it. Others are not interrupted.
  useEffect(() => {
    if (!wantsBanner) return
    const heading = headingRef.current
    if (document.activeElement === heading) return
    openerRef.current = document.activeElement as HTMLElement | null
    heading?.focus()
  }, [wantsBanner, openerRef])

  // The banner does not hide the end of the page, or an element that gets focus.
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const { style } = document.documentElement
    const observer = new ResizeObserver(() => {
      const height = `${panel.offsetHeight}px`
      style.paddingBlockEnd = height
      style.scrollPaddingBlockEnd = height
    })
    observer.observe(panel)
    return () => {
      observer.disconnect()
      style.paddingBlockEnd = ''
      style.scrollPaddingBlockEnd = ''
    }
  }, [])

  const choose = (save: () => void) => () => {
    save()
    onChosen()
  }

  return (
    <div
      ref={panelRef}
      className="hn-cookie-banner-panel"
      role="region"
      aria-labelledby={id}
    >
      <div className="hn-cookie-banner-content">
        <h2
          ref={headingRef}
          className="hn-cookie-banner-heading"
          tabIndex={-1}
          id={id}
        >
          {texts.heading(consent.site)}
        </h2>
        <div className="hn-cookie-text">
          <p>{introduction(consent, texts)}</p>
          {children}
        </div>
        <button
          className="hn-cookie-banner-trigger"
          type="button"
          aria-controls={`${id}-groups`}
          aria-expanded={isChoosing}
          onClick={() => setIsChoosing(!isChoosing)}
        >
          {texts.choose}
        </button>
        <div id={`${id}-groups`}>
          {isChoosing && (
            <CookieGroups
              headingLevel={3}
              selection={selection}
              onSelectionChange={setSelection}
              texts={texts}
            />
          )}
        </div>
        {/* The law wants accepting and refusing to look the same. See ADR 0010. */}
        <div className="hn-cookie-actions">
          <HnButton type="button" onClick={choose(() => consent.acceptAll())}>
            {texts.acceptAll}
          </HnButton>
          <HnButton
            type="button"
            onClick={choose(() => consent.rejectOptional())}
          >
            {texts.rejectOptional}
          </HnButton>
          {isChoosing && (
            <HnButton
              type="button"
              variant="secondary"
              onClick={choose(() => consent.save(selection))}
            >
              {texts.acceptSelected}
            </HnButton>
          )}
        </div>
      </div>
    </div>
  )
}

export interface HnCookieSettingsProps extends ComponentProps<'div'> {
  /** The level of the headings above the items of a group. */
  headingLevel?: HnAccordionHeadingLevel
  /** Built-in texts to replace on this page. The others stay the same. */
  texts?: Partial<HnCookieConsentTexts>
  /** Comes after the built-in text, such as a link to the privacy statement. */
  children?: ReactNode
}

/**
 * Lets people read and change their choices on a page of their own. The banner stays away while
 * it is on the page.
 */
export function HnCookieSettings({
  headingLevel = 2,
  texts,
  className,
  children,
  ref,
  ...props
}: HnCookieSettingsProps) {
  const { consent, store } = useConsentContext()
  const allTexts = useCookieConsentTexts(texts)
  const hostRef = useRef<HTMLDivElement>(null)
  const [hasSaved, setHasSaved] = useState(false)
  const [selection, setSelection] = useSelection(consent)

  useIsomorphicLayoutEffect(
    () =>
      hostRef.current ? store.registerSettings(hostRef.current) : undefined,
    [store],
  )

  let status = ''
  // The server does not know it.
  if (consent.isReady) {
    status = consent.record
      ? allTexts.chosen(new Date(consent.record.time))
      : allTexts.notChosen
  }

  const choose = (save: () => void) => () => {
    save()
    setHasSaved(true)
  }

  return (
    <div
      {...props}
      ref={useMergedRefs(hostRef, ref)}
      data-slot="cookie-settings"
      className={cx('hn-cookie-settings', className)}
    >
      <div className="hn-cookie-text">
        <p>{introduction(consent, allTexts)}</p>
        {children}
        <p>{status}</p>
      </div>
      <CookieGroups
        headingLevel={headingLevel}
        selection={selection}
        onSelectionChange={setSelection}
        texts={allTexts}
      />
      <div className="hn-cookie-actions">
        <HnButton
          type="button"
          onClick={choose(() => consent.save(selection, 'settings'))}
        >
          {allTexts.acceptSelected}
        </HnButton>
        <HnButton
          type="button"
          variant="secondary"
          onClick={choose(() => consent.acceptAll('settings'))}
        >
          {allTexts.acceptAll}
        </HnButton>
        <HnButton
          type="button"
          variant="secondary"
          onClick={choose(() => consent.rejectOptional('settings'))}
        >
          {allTexts.rejectOptional}
        </HnButton>
      </div>
      <HnNotification
        autoClose
        dismissible
        position="top-end"
        variant="success"
        label={allTexts.saved}
        open={hasSaved}
        onOpenChange={setHasSaved}
      />
    </div>
  )
}
