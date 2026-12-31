'use client'
import type { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/visually-hidden.css'
import { flag } from '../shared'
import { type HnLinkTexts, useLinkTexts } from './link-texts'

/** What every kind of link has in common. */
export interface HnLinkBaseProps extends useRender.ComponentProps<'a'> {
  /** Whether the link goes to another site. People see an icon, and screen readers say it. */
  external?: boolean
  /** The native `target`. With `_blank`, a text says that the link opens a new tab. */
  target?: string
  /** Built-in texts to replace in this link. The others stay the same. */
  texts?: Partial<HnLinkTexts>
}

/**
 * The attributes of a link, and what it says about where it goes. The texts are empty when
 * there is nothing to say.
 *
 * @internal
 */
export function useLinkBase({
  external,
  target,
  texts,
}: Pick<HnLinkBaseProps, 'external' | 'target' | 'texts'>) {
  const all = useLinkTexts(texts)
  return {
    attributes: { target, 'data-external': flag(external) },
    newTabText: target === '_blank' ? all.newTab : '',
    externalText: external ? all.external : '',
  }
}

/**
 * The texts at the end of a link that only screen readers get. Empty ones are left out. The
 * element is always there, because it is one of the items with a gap between them in some links.
 *
 * @internal
 */
export function LinkHint({ texts }: { texts: readonly string[] }) {
  const text = texts
    .filter(Boolean)
    .map((part) => ` (${part})`)
    .join('')
  return <span className={text ? 'hn-visually-hidden' : undefined}>{text}</span>
}
