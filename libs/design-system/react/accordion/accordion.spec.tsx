import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import {
  HnAccordion,
  HnAccordionContent,
  type HnAccordionContentProps,
  type HnAccordionProps,
  HnAccordionTextsProvider,
  HnAccordionTrigger,
} from './index'

function Hours({
  closeButton,
  ...props
}: HnAccordionProps & Pick<HnAccordionContentProps, 'closeButton'>) {
  return (
    <HnAccordion {...props}>
      <HnAccordionTrigger headingLevel={4}>Opening hours</HnAccordionTrigger>
      <HnAccordionContent closeButton={closeButton}>
        <a href="#hours">All hours</a>
      </HnAccordionContent>
    </HnAccordion>
  )
}

const trigger = () => screen.getByRole('button', { name: 'Opening hours' })
const content = () =>
  document.querySelector('.hn-accordion-content') as HTMLElement

describe('HnAccordion', () => {
  it('has a button in a heading, which names the content', async () => {
    render(<Hours />)

    const heading = screen.getByRole('heading', { level: 4 })
    expect(heading.contains(trigger())).toBe(true)
    expect(trigger().getAttribute('type')).toBe('button')
    // Also while it is closed.
    expect(trigger().getAttribute('aria-controls')).toBe(content().id)
    expect(content().hasAttribute('role')).toBe(false)

    await userEvent.click(trigger())
    expect(content().getAttribute('role')).toBe('region')
    expect(content().getAttribute('aria-labelledby')).toBe(trigger().id)
  })

  it('opens and closes by itself, and tells the app', async () => {
    const changed = vi.fn()
    render(<Hours onOpenChange={changed} />)
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(content().getAttribute('hidden')).toBe('until-found')

    await userEvent.click(trigger())
    expect(changed).toHaveBeenLastCalledWith(true)
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(content().hasAttribute('hidden')).toBe(false)

    await userEvent.click(trigger())
    expect(changed).toHaveBeenLastCalledWith(false)
    expect(content().getAttribute('hidden')).toBe('until-found')
  })

  it('follows the app when it passes `open`', async () => {
    const changed = vi.fn()
    const { rerender } = render(<Hours open={false} onOpenChange={changed} />)
    await userEvent.click(trigger())
    expect(changed).toHaveBeenCalledExactlyOnceWith(true)
    expect(content().getAttribute('hidden')).toBe('until-found')

    rerender(<Hours open onOpenChange={changed} />)
    expect(content().hasAttribute('hidden')).toBe(false)
  })

  it('opens when the browser finds a text inside', () => {
    const changed = vi.fn()
    render(<Hours onOpenChange={changed} />)
    fireEvent(content(), new Event('beforematch', { bubbles: true }))
    expect(changed).toHaveBeenCalledExactlyOnceWith(true)
    expect(content().hasAttribute('hidden')).toBe(false)
  })

  it('has a second button at the end, which moves focus to the first', async () => {
    const { rerender } = render(<Hours defaultOpen />)
    const close = screen.getByRole('button', { name: 'Close Opening hours' })
    expect(close.textContent).toBe('Close')

    await userEvent.click(close)
    expect(content().getAttribute('hidden')).toBe('until-found')
    expect(document.activeElement).toBe(trigger())

    rerender(<Hours closeButton={false} />)
    expect(content().querySelector('button')).toBeNull()
  })

  it('takes the text of the button from the provider, and first from `texts`', () => {
    render(
      <HnAccordionTextsProvider texts={{ close: 'Sulje' }}>
        <Hours defaultOpen />
        <Hours defaultOpen texts={{ close: 'Stäng' }} />
      </HnAccordionTextsProvider>,
    )
    expect(
      screen.getByRole('button', { name: 'Sulje Opening hours' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Stäng Opening hours' }),
    ).toBeTruthy()
  })

  it('keeps the attributes, the class and the ref of the app', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Hours ref={ref} card border className="mine" title="Hours" />)
    expect(ref.current?.className).toBe('hn-accordion mine')
    expect(ref.current?.title).toBe('Hours')
    expect(ref.current?.dataset).toMatchObject({
      size: 'medium',
      card: '',
      border: '',
    })
  })

  it('is closed on the server too', () => {
    expect(renderToString(<Hours />)).toMatch(
      /<div[^>]*hidden=""[^>]*class="hn-accordion-content"|<div[^>]*class="hn-accordion-content"[^>]*hidden=""/,
    )
  })
})
