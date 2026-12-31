import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  HnResizable,
  HnResizableEnd,
  HnResizableHandle,
  type HnResizableProps,
  HnResizableStart,
} from './index'

function List({ dir, ...props }: HnResizableProps) {
  return (
    <div dir={dir}>
      <HnResizable defaultSize={40} min={20} max={70} {...props}>
        <HnResizableStart>List</HnResizableStart>
        <HnResizableHandle label="Width of the list" />
        <HnResizableEnd>Message</HnResizableEnd>
      </HnResizable>
    </div>
  )
}

function setup(props: HnResizableProps = {}) {
  const view = render(<List {...props} />)
  const handle = screen.getByRole('separator')
  const root = handle.parentElement as HTMLElement
  // jsdom has no layout and no pointer capture.
  root.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 500)
  handle.setPointerCapture = () => undefined
  const size = () => Number(handle.getAttribute('aria-valuenow'))
  return {
    ...view,
    handle,
    root,
    size,
    press(key: string) {
      fireEvent.keyDown(handle, { key })
      return size()
    },
    pointer(type: 'Down' | 'Move' | 'Up', clientX: number) {
      fireEvent(
        handle,
        new MouseEvent(`pointer${type.toLowerCase()}`, {
          bubbles: true,
          clientX,
        }),
      )
      return size()
    },
  }
}

describe('HnResizable', () => {
  it('has a handle with a name, a value and the panel that it changes', () => {
    const { handle, root } = setup()
    expect(handle.getAttribute('aria-label')).toBe('Width of the list')
    expect(handle.getAttribute('aria-valuenow')).toBe('40')
    expect(handle.getAttribute('aria-valuemin')).toBe('20')
    expect(handle.getAttribute('aria-valuemax')).toBe('70')
    expect(handle.getAttribute('aria-orientation')).toBe('vertical')
    expect(root.style.getPropertyValue('--hn-resizable-size')).toBe('40')
    const panel = document.getElementById(
      handle.getAttribute('aria-controls') ?? '',
    )
    expect(panel?.textContent).toBe('List')
  })

  it('changes the size with the keyboard, within its limits', () => {
    const { press } = setup()
    expect(press('ArrowRight')).toBe(45)
    expect(press('ArrowLeft')).toBe(40)
    expect(press('ArrowDown')).toBe(40)
    expect(press('End')).toBe(70)
    expect(press('ArrowRight')).toBe(70)
    expect(press('Home')).toBe(20)
  })

  it('goes the other way from right to left', () => {
    expect(setup({ dir: 'rtl' }).press('ArrowLeft')).toBe(45)
  })

  it('uses the other arrow keys when the panels are below each other', () => {
    const { handle, press } = setup({ orientation: 'vertical' })
    expect(handle.getAttribute('aria-orientation')).toBe('horizontal')
    expect(press('ArrowDown')).toBe(45)
    expect(press('ArrowRight')).toBe(45)
  })

  it('follows the pointer while people drag', () => {
    const { pointer } = setup()
    expect(pointer('Move', 600)).toBe(40)
    pointer('Down', 400)
    expect(pointer('Move', 600)).toBe(60)
    expect(pointer('Move', 990)).toBe(70)
    pointer('Up', 990)
    expect(pointer('Move', 300)).toBe(70)
  })

  it('goes to the next size after a press, for people who cannot drag', () => {
    const { pointer } = setup()
    const press = () => {
      pointer('Down', 400)
      return pointer('Up', 400)
    }
    expect(press()).toBe(70)
    expect(press()).toBe(20)
    expect(press()).toBe(40)
  })

  it('lets the app decide with `size`', () => {
    const changed = vi.fn()
    const { press, rerender, size } = setup({
      size: 30,
      onSizeChange: changed,
    })
    expect(press('ArrowRight')).toBe(30)
    expect(changed).toHaveBeenCalledExactlyOnceWith(35)
    rerender(<List size={90} />)
    expect(size()).toBe(70)
  })
})
