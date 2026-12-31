import { act, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import {
  HnTrace,
  HnTraceContent,
  type HnTraceProps,
  HnTraceStep,
  type HnTraceStepState,
  HnTraceTextsProvider,
  HnTraceTrigger,
} from './index'

function Trace({
  state = 'running',
  ...props
}: HnTraceProps & { state?: HnTraceStepState }) {
  return (
    <HnTrace {...props}>
      <HnTraceTrigger>Searched two places</HnTraceTrigger>
      <HnTraceContent data-testid="content">
        <HnTraceStep label="Read the catalogue" detail="2 s" state={state}>
          <p>3 books</p>
        </HnTraceStep>
        <HnTraceStep label="Read the calendar" />
      </HnTraceContent>
    </HnTrace>
  )
}

const text = (element?: Element) =>
  element?.textContent?.replace(/\s+/g, ' ').trim()

const steps = () =>
  within(screen.getByTestId('content')).getAllByRole('listitem', {
    hidden: true,
  })

describe('HnTrace', () => {
  it('shows and hides the steps with its button', async () => {
    render(<Trace />)
    const button = screen.getByRole('button', { name: 'Searched two places' })
    const content = screen.getByTestId('content')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(content.getAttribute('hidden')).toBe('until-found')

    await userEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe(content.id)
    expect(content.hasAttribute('hidden')).toBe(false)

    await userEvent.click(button)
    expect(content.getAttribute('hidden')).toBe('until-found')
  })

  it('leaves it to the app when that has a value', async () => {
    const changed = vi.fn()
    render(<Trace open={false} onOpenChange={(open) => changed(open)} />)
    const button = screen.getByRole('button')
    await userEvent.click(button)
    expect(changed).toHaveBeenCalledExactlyOnceWith(true)
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('opens when the browser finds a text in it', () => {
    render(<Trace />)
    act(() => {
      screen.getByTestId('content').dispatchEvent(new Event('beforematch'))
    })
    expect(screen.getByRole('button').getAttribute('aria-expanded')).toBe(
      'true',
    )
  })

  it('is a list of steps that say how far they are', () => {
    const { rerender } = render(<Trace defaultOpen />)
    expect(screen.getByRole('list')).toBeTruthy()
    expect(steps().map(text)).toEqual([
      'Read the catalogue Running 2 s 3 books',
      'Read the calendar Done',
    ])

    rerender(<Trace defaultOpen state="error" />)
    expect(steps()[0]?.dataset['state']).toBe('error')
    expect(
      screen.getByText('Failed').classList.contains('hn-visually-hidden'),
    ).toBe(false)
  })

  it('takes texts from a provider and its own', () => {
    render(
      <HnTraceTextsProvider texts={{ done: 'Valmis' }}>
        <Trace texts={{ running: 'Kesken' }} />
      </HnTraceTextsProvider>,
    )
    expect(steps().map(text)).toEqual([
      'Read the catalogue Kesken 2 s 3 books',
      'Read the calendar Valmis',
    ])
  })

  it('has its closed steps in the HTML of the server', () => {
    expect(renderToString(<Trace />)).toContain('Read the calendar')
  })
})
