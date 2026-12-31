import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnNativeSelect, type HnNativeSelectProps } from './index'

const options = ['', 'fi', 'sv'].map((value) => (
  <option key={value} value={value}>
    {value || 'Choose'}
  </option>
))

function Language(props: HnNativeSelectProps) {
  return (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnNativeSelect {...props}>{options}</HnNativeSelect>
      <HnFieldError />
      <HnHelperText id="help">We write in this language</HnHelperText>
    </HnField>
  )
}

const select = () => screen.getByLabelText<HTMLSelectElement>('Language')

it('is a native select in an element that draws the icon', async () => {
  const changed = vi.fn()
  const ref = createRef<HTMLSelectElement>()
  render(
    <Language
      ref={ref}
      defaultValue="fi"
      className="mine"
      required
      onValueChange={changed}
    />,
  )
  expect(ref.current).toBe(select())
  expect(select().tagName).toBe('SELECT')
  expect(select().className).toBe('hn-input mine')
  expect(select().parentElement?.className).toBe('hn-native-select')
  expect(select().getAttribute('aria-describedby')).toBe('help')
  expect(select().value).toBe('fi')

  await userEvent.selectOptions(select(), 'sv')
  expect(changed.mock.lastCall?.[0]).toBe('sv')

  await userEvent.selectOptions(select(), '')
  await userEvent.click(document.body)
  await act(() => new Promise((done) => setTimeout(done, 5)))
  expect(screen.getByText('Fill in this field')).toBeTruthy()
  expect(select().getAttribute('aria-invalid')).toBe('true')
})

it('stays as the app says', async () => {
  render(<Language value="fi" />)
  await userEvent.selectOptions(select(), 'sv')
  expect(select().value).toBe('fi')
})
