import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { HnMenuContent, HnMenuItem } from '../dropdown-menu'
import { HnMenubar, HnMenubarMenu, HnMenubarTrigger } from './index'

const editor = (dir = 'ltr') => (
  <div dir={dir}>
    <HnMenubar aria-label="Editor" className="mine">
      <HnMenubarMenu>
        <HnMenubarTrigger>File</HnMenubarTrigger>
        <HnMenuContent>
          <HnMenuItem>New</HnMenuItem>
          <HnMenuItem>Print</HnMenuItem>
        </HnMenuContent>
      </HnMenubarMenu>
      <HnMenubarMenu>
        <HnMenubarTrigger>Edit</HnMenubarTrigger>
        <HnMenuContent>
          <HnMenuItem>Undo</HnMenuItem>
        </HnMenuContent>
      </HnMenubarMenu>
      <HnMenubarMenu>
        <HnMenubarTrigger disabled>Table</HnMenubarTrigger>
        <HnMenuContent>
          <HnMenuItem>Add</HnMenuItem>
        </HnMenuContent>
      </HnMenubarMenu>
    </HnMenubar>
  </div>
)

const focused = () => document.activeElement?.textContent
const press = async (key: string, text: string) => {
  await userEvent.keyboard(`{${key}}`)
  await expect.poll(focused).toBe(text)
}

describe('HnMenubar', () => {
  it('is one stop for Tab, and the arrow keys move in it', async () => {
    render(editor())
    const bar = screen.getByRole('menubar', { name: 'Editor' })
    expect(bar.className).toBe('hn-menubar mine')
    await userEvent.tab()
    expect(focused()).toBe('File')
    await press('ArrowRight', 'Edit')
    await press('ArrowRight', 'Table')
    await press('ArrowRight', 'File')
    await press('ArrowLeft', 'Table')
    await userEvent.tab()
    expect(bar.contains(document.activeElement)).toBe(false)
  })

  it('opens a menu at its first or its last item', async () => {
    render(editor())
    await userEvent.tab()
    await press('ArrowDown', 'New')
    await press('Escape', 'File')
    await press('ArrowUp', 'Print')
    await press('Escape', 'File')
    await press('ArrowDown', 'New')
  })

  it('goes to the next menu with the arrow keys', async () => {
    render(editor())
    await userEvent.tab()
    await press('ArrowDown', 'New')
    await userEvent.keyboard('{ArrowRight}')
    expect(await screen.findByRole('menu', { name: 'Edit' })).toBeTruthy()
    await expect.poll(() => screen.getAllByRole('menu')).toHaveLength(1)
  })

  it('has disabled buttons that people can find but not open', async () => {
    render(editor())
    const table = screen.getByRole('menuitem', { name: 'Table' })
    expect(table.getAttribute('aria-disabled')).toBe('true')
    expect(table.hasAttribute('disabled')).toBe(false)
    await userEvent.click(table)
    await userEvent.keyboard('{Enter}{ArrowDown}{ArrowUp}')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('goes the other way after the direction of the text changes', async () => {
    const { rerender } = render(editor())
    rerender(editor('rtl'))
    await userEvent.tab()
    await press('ArrowLeft', 'Edit')
    await press('ArrowRight', 'File')
    await press('ArrowDown', 'New')
    await userEvent.keyboard('{ArrowLeft}')
    expect(await screen.findByRole('menu', { name: 'Edit' })).toBeTruthy()
  })
})
