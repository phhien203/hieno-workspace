'use client'
import '@hieno/styles/code-block.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { HnButton } from '../button'
import { cx, flag, useScrollable } from '../shared'
import { type HnCodeBlockTexts, useCodeBlockTexts } from './code-block-texts'
import { useCopy } from './use-copy'

export interface HnCodeBlockProps extends ComponentProps<'div'> {
  /** What the code is, such as the name of a file. People see it above the code. */
  label: string
  /** The code, which the button copies. */
  code: string
  /** Whether long lines wrap. Otherwise people scroll to read them. */
  wrap?: boolean
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnCodeBlockTexts>
}

/**
 * Several lines of code, with a button that copies them. Children replace the code that people
 * see, for example with highlighted code.
 */
export function HnCodeBlock({
  label,
  code,
  wrap = false,
  texts,
  className,
  children,
  ...props
}: HnCodeBlockProps) {
  const { copy, copyName, ...results } = useCodeBlockTexts(texts)
  const { result, copy: copyCode } = useCopy()
  const area = useScrollable<HTMLPreElement>()
  return (
    <div
      {...props}
      data-slot="code-block"
      data-wrap={flag(wrap)}
      className={cx('hn-code-block', className)}
    >
      <div className="hn-code-block-header">
        <span className="hn-code-block-label">{label}</span>
        <span className="hn-code-block-status" role="status">
          {result && results[result]}
        </span>
        <HnButton
          type="button"
          size="small"
          variant="supplementary"
          aria-label={copyName(label, copy)}
          iconStart={<span className="hn-code-block-copy-icon" />}
          onClick={() => void copyCode(code)}
        >
          {copy}
        </HnButton>
      </div>
      <pre
        {...area.props}
        className="hn-code-block-scroll"
        dir="ltr"
        translate="no"
        role={area.isScrollable ? 'region' : undefined}
        aria-label={area.isScrollable ? label : undefined}
      >
        <code className="hn-code-block-code">{children ?? code}</code>
      </pre>
    </div>
  )
}
