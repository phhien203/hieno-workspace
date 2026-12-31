import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { StrictMode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { type HnStep, HnStepper, HnStepperTextsProvider } from './index'

const STEPS: HnStep[] = [
  { label: 'Child', state: 'completed' },
  { label: 'Daycare' },
  { label: 'Contact', state: 'attention' },
  { label: 'Summary', state: 'disabled' },
]

describe('HnStepper', () => {
  it('names every step with its number and state', () => {
    render(<HnStepper steps={STEPS} />)

    screen.getByRole('list', { name: 'Steps' })
    const buttons = screen.getAllByRole<HTMLButtonElement>('button')
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Child. Step 1 of 4. Completed',
      'Daycare. Step 2 of 4',
      'Contact. Step 3 of 4. Needs attention',
      'Summary. Step 4 of 4',
    ])
    expect(buttons.map((button) => button.dataset['state'])).toEqual([
      'completed',
      'available',
      'attention',
      'disabled',
    ])
    expect(buttons.map((button) => button.disabled)).toEqual([
      false,
      false,
      false,
      true,
    ])
  })

  it('opens the step that people press, and moves focus to its heading', async () => {
    const changed = vi.fn()
    render(
      <StrictMode>
        <HnStepper
          steps={STEPS}
          defaultSelected={1}
          onSelectedChange={changed}
          heading
          headingLevel={3}
        />
      </StrictMode>,
    )
    const heading = screen.getByRole('heading', { level: 3 })
    expect(heading.textContent).toBe('Step 2 of 4: Daycare')
    expect(document.activeElement).toBe(document.body)

    const contact = screen.getByRole('button', { name: /^Contact/ })
    await userEvent.click(contact)
    expect(changed).toHaveBeenCalledExactlyOnceWith(2)
    expect(contact.getAttribute('aria-current')).toBe('step')
    expect(heading.textContent).toBe('Step 3 of 4: Contact')
    expect(document.activeElement).toBe(heading)
  })

  it('follows the app, and leaves focus alone without a heading', async () => {
    const changed = vi.fn()
    const stepper = (selected: number) => (
      <HnStepper
        steps={STEPS}
        selected={selected}
        onSelectedChange={changed}
        size="small"
      />
    )
    const { rerender } = render(stepper(1))
    const [child, daycare] = screen.getAllByRole('button')
    await userEvent.click(child as HTMLElement)
    expect(changed).toHaveBeenCalledExactlyOnceWith(0)
    expect(daycare?.getAttribute('aria-current')).toBe('step')

    rerender(stepper(0))
    expect(child?.getAttribute('aria-current')).toBe('step')
    expect(document.activeElement).toBe(child)
    // A small one shows no labels.
    expect(screen.queryByText('Child')).toBeNull()
  })

  it('uses the texts of the app', () => {
    render(
      <HnStepperTextsProvider
        texts={{ position: (step, count) => `Vaihe ${step}/${count}` }}
      >
        <HnStepper steps={STEPS} heading texts={{ name: 'Vaiheet' }} />
      </HnStepperTextsProvider>,
    )

    screen.getByRole('list', { name: 'Vaiheet' })
    screen.getByRole('button', { name: 'Child. Vaihe 1/4. Completed' })
    screen.getByRole('heading', { name: 'Vaihe 1/4: Child' })
  })
})
