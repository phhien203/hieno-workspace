import { act, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { type FormEvent, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnCheckbox } from '../checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '../field'
import { HnSelectionGroup, type HnSelectionGroupProps } from './index'

const MESSAGE = 'Choose at least one language'

function Languages(props: HnSelectionGroupProps) {
  return (
    <HnSelectionGroup name="languages" {...props}>
      <HnLegend>Languages</HnLegend>
      <HnField>
        <HnCheckbox value="fi" />
        <HnLabel>Finnish</HnLabel>
        <HnHelperText id="option-help">The first</HnHelperText>
      </HnField>
      <HnField>
        <HnCheckbox value="sv" />
        <HnLabel>Swedish</HnLabel>
        <HnFieldError data-testid="option-error" />
      </HnField>
      <HnFieldError id="error" texts={{ required: MESSAGE }} />
      <HnHelperText id="help">Help</HnHelperText>
    </HnSelectionGroup>
  )
}

const group = () => screen.getByRole('group')
const boxes = () => screen.getAllByRole<HTMLInputElement>('checkbox')
const box = (index: number) => boxes()[index] as HTMLInputElement
const isShown = () => screen.queryByText(MESSAGE) !== null
/** The group waits for a moment, because focus may go to another option. */
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))

describe('HnSelectionGroup', () => {
  it('passes its props to the styles, and describes the group and its options separately', () => {
    render(
      <Languages
        direction="horizontal"
        aria-describedby="note"
        className="a"
      />,
    )
    expect(group().className).toBe('hn-selection-group a')
    expect(group().dataset['direction']).toBe('horizontal')
    expect(group().hasAttribute('data-required')).toBe(false)
    expect(group().getAttribute('aria-describedby')).toBe('note help')
    expect(box(0).getAttribute('aria-describedby')).toBe('option-help')
    expect(box(1).hasAttribute('aria-describedby')).toBe(false)
    expect(boxes().map(({ name }) => name)).toEqual(['languages', 'languages'])
  })

  it('waits with the error until people leave the whole group', async () => {
    render(<Languages required />)
    expect(group().hasAttribute('data-required')).toBe(true)
    await userEvent.tab()
    await userEvent.tab()
    await settle()
    expect(document.activeElement).toBe(box(1))
    expect(isShown()).toBe(false)

    await userEvent.tab()
    await settle()
    expect(isShown()).toBe(true)
    expect(group().hasAttribute('data-invalid')).toBe(true)
    expect(group().getAttribute('aria-describedby')).toBe('help error-message')
    // ARIA allows these on a radio group only.
    expect(group().hasAttribute('role')).toBe(false)
    expect(group().hasAttribute('aria-invalid')).toBe(false)
    expect(group().hasAttribute('aria-required')).toBe(false)
    // The error is not one of the options.
    expect(boxes().some((option) => option.ariaInvalid)).toBe(false)
    expect(screen.getByTestId('option-error').textContent).toBe('')
  })

  it('keeps the error while people return to correct it', async () => {
    render(<Languages required />)
    box(0).focus()
    box(0).blur()
    await settle()
    act(() => box(0).focus())
    await settle()
    expect(isShown()).toBe(true)

    await userEvent.click(box(0))
    expect(isShown()).toBe(false)
    await userEvent.click(box(0))
    expect(isShown()).toBe(true)
  })

  it('does not submit a native form without a choice, and moves focus to the first option', async () => {
    const submitted = vi.fn((event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      return new FormData(event.currentTarget).getAll('languages')
    })
    render(
      <form onSubmit={submitted}>
        <Languages required />
        <button>Send</button>
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.click(screen.getByText('Send'))
    await settle()
    expect(submitted).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(box(0))
    expect(isShown()).toBe(true)
    expect(boxes().some((option) => option.ariaInvalid)).toBe(false)

    await userEvent.click(screen.getByText('Swedish'))
    await userEvent.click(screen.getByText('Send'))
    expect(submitted).toHaveReturnedWith(['sv'])

    await userEvent.click(screen.getByText('Reset'))
    await settle()
    expect(isShown()).toBe(false)
    await userEvent.click(screen.getByText('Send'))
    await settle()
    expect(submitted).toHaveBeenCalledTimes(1)
    expect(isShown()).toBe(true)
  })

  it('needs no choice while its options are disabled', async () => {
    render(
      <form aria-label="Order">
        <Languages required disabled />
      </form>,
    )
    expect(screen.getByRole<HTMLFormElement>('form').checkValidity()).toBe(true)
  })

  it('checks the chosen values with a rule of the app', async () => {
    render(
      <Languages
        required
        validate={(values) => (values.length > 1 ? 'Only one' : undefined)}
      />,
    )
    await userEvent.click(box(0))
    await userEvent.click(box(1))
    await userEvent.tab()
    await settle()
    expect(screen.getByText('Only one')).toBeTruthy()

    await userEvent.click(box(1))
    expect(screen.queryByText('Only one')).toBeNull()
  })

  it('leaves the error of one option to that option', async () => {
    render(
      <HnSelectionGroup>
        <HnLegend>Terms</HnLegend>
        <HnField>
          <HnCheckbox required />
          <HnLabel>Accept</HnLabel>
          <HnFieldError data-testid="option" />
        </HnField>
        <HnFieldError data-testid="group" />
      </HnSelectionGroup>,
    )
    await userEvent.tab()
    await userEvent.tab()
    await settle()
    expect(screen.getByTestId('option').textContent).toBe('Fill in this field')
    expect(screen.getByTestId('group').textContent).toBe('')
    expect(group().hasAttribute('data-invalid')).toBe(false)
  })

  it('follows a choice that the app makes', () => {
    function Host() {
      const [checked, setChecked] = useState(false)
      return (
        <form aria-label="Order">
          <HnSelectionGroup required>
            <HnCheckbox aria-label="All" checked={checked} />
          </HnSelectionGroup>
          <button type="button" onClick={() => setChecked(true)}>
            Choose
          </button>
        </form>
      )
    }
    render(<Host />)
    const form = screen.getByRole<HTMLFormElement>('form')
    expect(box(0).validity.valid).toBe(false)
    fireEvent.click(screen.getByText('Choose'))
    expect(form.checkValidity()).toBe(true)
  })
})

describe('HnSelectionGroup with `invalid`', () => {
  /** A form library that finds an error after people leave the first option. */
  function Library() {
    const [isInvalid, setIsInvalid] = useState(false)
    return (
      <form onSubmit={(event) => event.preventDefault()}>
        <Languages
          aria-required
          invalid={isInvalid}
          onBlur={() => setIsInvalid(true)}
        />
        <button>Send</button>
      </form>
    )
  }

  it('waits until people leave the whole group too, and only marks it as required', async () => {
    render(<Library />)
    expect(group().hasAttribute('data-required')).toBe(true)
    expect(box(0).validity.valid).toBe(true)
    await userEvent.tab()
    await userEvent.tab()
    await settle()
    expect(group().hasAttribute('data-invalid')).toBe(false)

    await userEvent.tab()
    await settle()
    expect(group().hasAttribute('data-invalid')).toBe(true)
  })

  it('shows the error when people submit the form from inside the group', async () => {
    render(<Library />)
    await userEvent.tab()
    await userEvent.tab()
    fireEvent.submit(box(1).form as HTMLFormElement)
    expect(group().hasAttribute('data-invalid')).toBe(true)
  })

  it('shows an error that the app has before people come', () => {
    render(<Languages invalid />)
    expect(group().hasAttribute('data-invalid')).toBe(true)
    act(() => box(0).focus())
    expect(group().hasAttribute('data-invalid')).toBe(true)
  })
})

describe('while people press inside the group', () => {
  async function press() {
    render(<Languages required />)
    act(() => box(0).focus())
    // The browser takes focus away on press, and gives it to the option on release.
    fireEvent.mouseDown(screen.getByText('Swedish'))
    act(() => box(0).blur())
    await settle()
    expect(isShown()).toBe(false)
  }

  it('waits with the error when focus returns', async () => {
    await press()
    act(() => box(1).focus())
    fireEvent.mouseUp(document)
    await settle()
    expect(isShown()).toBe(false)
  })

  it('shows the error when focus does not return', async () => {
    await press()
    fireEvent.mouseUp(document)
    await settle()
    expect(isShown()).toBe(true)
  })
})
