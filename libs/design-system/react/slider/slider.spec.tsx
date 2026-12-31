import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { HnField, HnHelperText, HnLabel } from '../field'
import { HnSlider } from './index'

const slider = () => screen.getByRole<HTMLInputElement>('slider')
const position = () => slider().style.getPropertyValue('--hn-slider-position')

it('is a native slider that shows where the value is', () => {
  const changed = vi.fn()
  render(
    <HnField>
      <HnLabel>Distance</HnLabel>
      <HnSlider
        max={50}
        defaultValue={10}
        className="mine"
        style={{ margin: 1 }}
        onValueChange={changed}
      />
      <HnHelperText id="help">In kilometres</HnHelperText>
    </HnField>,
  )
  expect(screen.getByLabelText('Distance')).toBe(slider())
  expect(slider().className).toBe('hn-slider mine')
  expect(slider().style.margin).toBe('1px')
  expect(slider().getAttribute('aria-describedby')).toBe('help')
  expect(position()).toBe('0.2')

  fireEvent.change(slider(), { target: { value: '25' } })
  expect(changed.mock.lastCall?.[0]).toBe('25')
  expect(position()).toBe('0.5')
})

it('follows the app', () => {
  const { rerender } = render(<HnSlider aria-label="Volume" value={10} />)
  expect(position()).toBe('0.1')
  fireEvent.change(slider(), { target: { value: '50' } })
  rerender(<HnSlider aria-label="Volume" value={20} />)
  expect(slider().value).toBe('20')
  expect(position()).toBe('0.2')
})

it('follows a form that is reset', async () => {
  render(
    <form>
      <HnSlider aria-label="Volume" defaultValue={10} />
      <button type="reset">Reset</button>
    </form>,
  )
  fireEvent.change(slider(), { target: { value: '50' } })
  fireEvent.click(screen.getByText('Reset'))
  await act(() => new Promise((done) => setTimeout(done, 5)))
  expect(position()).toBe('0.1')
})

it('shows the value before the app runs in the browser', () => {
  const html = (slider: React.ReactNode) => renderToString(slider)
  expect(html(<HnSlider min={10} max={30} defaultValue={15} />)).toContain(
    '--hn-slider-position:0.25',
  )
  expect(html(<HnSlider />)).toContain('--hn-slider-position:0.5')
})
