import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import {
  HnFileInput,
  type HnFileInputProps,
  HnFileInputTextsProvider,
} from './index'

const file = (name: string, type: string, size = 10) =>
  new File(['x'.repeat(size)], name, { type, lastModified: 1 })
const REPORT = file('report.pdf', 'application/pdf', 1536)
const PHOTO = file('photo.png', 'image/png')

function Attachments({
  fieldDisabled,
  ...props
}: HnFileInputProps & { fieldDisabled?: boolean }) {
  return (
    <form>
      <HnField disabled={fieldDisabled}>
        <HnLabel>Attachments</HnLabel>
        <HnFileInput multiple accept=".pdf,image/*" maxSize={2048} {...props} />
        <HnFieldError />
      </HnField>
      <button type="reset">Reset</button>
    </form>
  )
}

const input = () =>
  document.querySelector<HTMLInputElement>('input') as HTMLInputElement
const texts = (selector: string) =>
  [...document.querySelectorAll(selector)].map(({ textContent }) => textContent)
const files = () => texts('.hn-file-input-file')
const messages = () => texts('.hn-file-input-messages p')
const status = () => texts('.hn-file-input-status')[0]
const removeButton = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name: `Remove ${name}` })

// The browser fills `files` before it sends this event. jsdom cannot.
function choose(...chosen: File[]) {
  Object.defineProperty(input(), 'files', {
    value: chosen,
    configurable: true,
    writable: true,
  })
  fireEvent.change(input())
}

describe('HnFileInput', () => {
  it('adds the chosen files once, and lists them', () => {
    const changed = vi.fn()
    render(<Attachments onValueChange={changed} />)
    expect(status()).toBe('')
    choose(REPORT)
    choose(PHOTO, REPORT)

    expect(changed).toHaveBeenLastCalledWith([REPORT, PHOTO])
    expect(files()).toEqual(['report.pdf 1.5 kB', 'photo.png 10 byte'])
    expect(status()).toBe('2 files chosen')
    expect(screen.getByRole('list', { name: 'Attachments' })).toBeTruthy()
  })

  it('replaces the file when the input takes only one', () => {
    const changed = vi.fn()
    render(<Attachments multiple={false} onValueChange={changed} />)
    choose(REPORT)
    choose(PHOTO)
    expect(changed).toHaveBeenLastCalledWith([PHOTO])
  })

  it('does not add a file of another type or above the size limit, and says why', () => {
    const changed = vi.fn()
    render(<Attachments onValueChange={changed} />)
    choose(file('notes.txt', 'text/plain'), file('large.PDF', '', 4096), PHOTO)
    expect(changed).toHaveBeenCalledExactlyOnceWith([PHOTO])
    expect(messages()).toEqual([
      'notes.txt was not added. Choose a file of the type .pdf, image/*.',
      'large.PDF was not added. The file can be at most 2 kB.',
    ])

    choose(REPORT)
    expect(messages()).toEqual([])
  })

  it('removes a file, and moves focus to the next control', async () => {
    const changed = vi.fn()
    render(
      <Attachments defaultValue={[REPORT, PHOTO]} onValueChange={changed} />,
    )
    await userEvent.click(removeButton('report.pdf'))
    expect(changed).toHaveBeenLastCalledWith([PHOTO])
    expect(status()).toBe('report.pdf removed')
    expect(document.activeElement).toBe(removeButton('photo.png'))

    await userEvent.click(removeButton('photo.png'))
    expect(changed).toHaveBeenLastCalledWith([])
    expect(document.activeElement).toBe(input())
  })

  it('follows the app when it passes `value`', async () => {
    const changed = vi.fn()
    const { rerender } = render(
      <Attachments value={[REPORT]} onValueChange={changed} />,
    )
    choose(PHOTO)
    expect(changed).toHaveBeenCalledExactlyOnceWith([REPORT, PHOTO])
    expect(files()).toHaveLength(1)

    rerender(<Attachments value={[]} onValueChange={changed} />)
    expect(files()).toEqual([])
  })

  it('goes back to the first files when the form is reset', async () => {
    render(<Attachments defaultValue={[REPORT]} />)
    choose(PHOTO, file('notes.txt', 'text/plain'))
    expect(files()).toHaveLength(2)
    expect(messages()).toHaveLength(1)

    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(files()).toEqual(['report.pdf 1.5 kB'])
    expect(messages()).toEqual([])
  })

  it('disables the remove buttons with the input, also from the field', () => {
    const { rerender } = render(
      <Attachments defaultValue={[REPORT]} disabled />,
    )
    expect(input().disabled).toBe(true)
    expect(removeButton('report.pdf').disabled).toBe(true)

    rerender(<Attachments defaultValue={[REPORT]} />)
    expect(removeButton('report.pdf').disabled).toBe(false)
    rerender(<Attachments defaultValue={[REPORT]} fieldDisabled />)
    expect(removeButton('report.pdf').disabled).toBe(true)
  })

  it('only lists the files when it is read-only', () => {
    const changed = vi.fn()
    render(
      <Attachments
        readOnly
        required
        defaultValue={[REPORT]}
        onValueChange={changed}
      />,
    )
    expect(
      input().closest('.hn-file-input')?.hasAttribute('data-readonly'),
    ).toBe(true)
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull()
    expect(input().required).toBe(false)
    choose(PHOTO)
    expect(changed).not.toHaveBeenCalled()
  })

  it('does not count the file dialog as leaving the field', async () => {
    const left = vi.fn()
    render(<Attachments required onBlur={left} />)
    input().focus()
    // The window loses focus, and the input stays the active element.
    fireEvent.blur(input())
    await new Promise((done) => setTimeout(done, 5))
    expect(left).not.toHaveBeenCalled()
    expect(screen.queryByText('Fill in this field')).toBeNull()

    await userEvent.tab()
    expect(left).toHaveBeenCalledTimes(1)
    await waitFor(() =>
      expect(screen.getByText('Fill in this field')).toBeTruthy(),
    )
  })

  it('gives native props and the ref to the input, and the class to the whole', () => {
    const ref = createRef<HTMLInputElement>()
    render(<HnFileInput ref={ref} name="photo" className="mine" />)
    expect(ref.current).toBe(input())
    expect(input().name).toBe('photo')
    expect(input().className).toBe('hn-file')
    expect(document.querySelector('.hn-file-input.mine')).toBeTruthy()
  })

  it('takes texts from a shared provider, and first from the component', () => {
    const button = () => texts('.hn-file-input-button')
    render(
      <HnFileInputTextsProvider texts={{ choose: 'Välj fil' }}>
        <HnFileInput />
        <HnFileInput texts={{ choose: 'Välj foto' }} />
      </HnFileInputTextsProvider>,
    )
    expect(button()).toEqual(['Välj fil', 'Välj foto'])
  })
})
