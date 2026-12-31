'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/step-by-step.css'
import '@hieno/tokens/tokens.css'
import { cx } from '../shared'

export type HnStepByStepProps = useRender.ComponentProps<'ol'>

/**
 * Explains a process, one step after the other. Every `<li>` is a step. The steps have numbers,
 * and with `render={<ul />}` they do not.
 */
export function HnStepByStep({
  className,
  render,
  ref,
  ...props
}: HnStepByStepProps) {
  return useRender({
    defaultTagName: 'ol',
    render,
    ref,
    props: {
      // Safari does not treat a list without marks as a list.
      role: 'list',
      ...props,
      'data-slot': 'step-by-step',
      className: cx('hn-step-by-step', className),
    },
  })
}

export type HnStepByStepHeadingProps = useRender.ComponentProps<'h2'>

/** The heading of a step. Choose the level that fits the page with `render={<h3 />}`. */
export function HnStepByStepHeading({
  className,
  render,
  ref,
  ...props
}: HnStepByStepHeadingProps) {
  return useRender({
    defaultTagName: 'h2',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'step-by-step-heading',
      className: cx('hn-step-by-step-heading', className),
    },
  })
}
