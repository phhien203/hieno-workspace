import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  HnDropdownMenu,
  HnDropdownMenuTrigger,
  HnMenuContent,
  HnMenuGroup,
  HnMenuGroupLabel,
  HnMenuItem,
  HnMenuItemCheckbox,
  HnMenuItemRadio,
  HnMenuRadioGroup,
  HnMenuSub,
  HnMenuSubTrigger,
} from './index'

const done = vi.fn()

function Actions({ dir }: { dir?: string }) {
  const [order, setOrder] = useState('name')
  return (
    <div dir={dir} lang="ar">
      <HnDropdownMenu>
        <HnDropdownMenuTrigger>Actions</HnDropdownMenuTrigger>
        <HnMenuContent>
          <HnMenuItem onClick={() => done('rename')}>Rename</HnMenuItem>
          <HnMenuItem disabled onClick={() => done('move')}>
            Move
          </HnMenuItem>
          <HnMenuSub>
            <HnMenuSubTrigger>Share</HnMenuSubTrigger>
            <HnMenuContent>
              <HnMenuItem>Email</HnMenuItem>
            </HnMenuContent>
          </HnMenuSub>
          <HnMenuGroup>
            <HnMenuGroupLabel>View</HnMenuGroupLabel>
            <HnMenuItemCheckbox defaultChecked={false} onCheckedChange={done}>
              Covers
            </HnMenuItemCheckbox>
          </HnMenuGroup>
          <HnMenuRadioGroup value={order} onValueChange={setOrder}>
            <HnMenuGroupLabel>Sort by</HnMenuGroupLabel>
            <HnMenuItemRadio value="name">Name</HnMenuItemRadio>
            <HnMenuItemRadio value="date">Date</HnMenuItemRadio>
          </HnMenuRadioGroup>
        </HnMenuContent>
      </HnDropdownMenu>
    </div>
  )
}

const menus = () => screen.queryAllByRole('menu')
const focused = () => document.activeElement?.textContent
const item = (name: string, role = 'menuitem') =>
  screen.findByRole(role, { name })

async function open(dir?: string) {
  done.mockClear()
  render(<Actions dir={dir} />)
  const button = screen.getByRole('button', { name: 'Actions' })
  await userEvent.click(button)
  await expect.poll(focused).toBe('Rename')
  return button
}

describe('HnDropdownMenu', () => {
  it('opens from its button, with a name, a direction and a language', async () => {
    const button = await open('rtl')
    expect(button.getAttribute('aria-haspopup')).toBe('menu')
    expect(button.getAttribute('aria-expanded')).toBe('true')
    const menu = screen.getByRole('menu', { name: 'Actions' })
    expect(menu.className).toBe('hn-menu')
    expect(menu.dir).toBe('rtl')
    expect(menu.lang).toBe('ar')
    await userEvent.click(button)
    await expect.poll(menus).toHaveLength(0)
  })

  it('does what people choose, closes and gives focus back', async () => {
    const button = await open()
    await userEvent.click(await item('Rename'))
    expect(done).toHaveBeenCalledWith('rename')
    await expect.poll(menus).toHaveLength(0)
    expect(document.activeElement).toBe(button)
  })

  it('has disabled items that people can find but not choose', async () => {
    await open()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(focused).toBe('Move')
    const move = await item('Move')
    expect(move.getAttribute('aria-disabled')).toBe('true')
    expect(move.hasAttribute('disabled')).toBe(false)
    await userEvent.click(move)
    await userEvent.keyboard('{Enter}')
    expect(done).not.toHaveBeenCalled()
    expect(menus()).toHaveLength(1)
  })

  it('opens at the last item with the up arrow', async () => {
    render(<Actions />)
    screen.getByRole('button').focus()
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(focused).toBe('Date')
  })

  it.each([
    ['ltr', '{ArrowRight}', '{ArrowLeft}'],
    ['rtl', '{ArrowLeft}', '{ArrowRight}'],
  ])('opens and closes a submenu in %s text', async (dir, enter, leave) => {
    await open(dir)
    await userEvent.keyboard('sh')
    await expect.poll(focused).toBe('Share')
    await userEvent.keyboard(leave)
    expect(menus()).toHaveLength(1)
    await userEvent.keyboard(enter)
    await expect.poll(focused).toBe('Email')
    expect(screen.getByRole('menu', { name: 'Share' }).lang).toBe('ar')
    await userEvent.keyboard(leave)
    await expect.poll(focused).toBe('Share')
    await expect.poll(menus).toHaveLength(1)
    await userEvent.keyboard('{Escape}')
    await expect.poll(menus).toHaveLength(0)
    expect(focused()).toBe('Actions')
  })

  it('has items that people turn on and off', async () => {
    const button = await open()
    const covers = await item('Covers', 'menuitemcheckbox')
    expect(covers.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(covers)
    expect(done.mock.lastCall?.[0]).toBe(true)
    await expect.poll(menus).toHaveLength(0)
    await userEvent.click(button)
    expect(await item('Name', 'menuitemradio')).toBeTruthy()
  })

  it('has items of which one is chosen, in a group with a name', async () => {
    const button = await open()
    expect(screen.getByRole('group', { name: 'Sort by' })).toBeTruthy()
    const name = await item('Name', 'menuitemradio')
    expect(name.getAttribute('aria-checked')).toBe('true')
    await userEvent.click(await item('Date', 'menuitemradio'))
    await expect.poll(menus).toHaveLength(0)
    await userEvent.click(button)
    const date = await item('Date', 'menuitemradio')
    expect(date.getAttribute('aria-checked')).toBe('true')
  })

  it('can have a link', async () => {
    render(
      <HnDropdownMenu defaultOpen>
        <HnDropdownMenuTrigger>Actions</HnDropdownMenuTrigger>
        <HnMenuContent>
          <HnMenuItem iconStart={<svg />} render={<a href="#history" />}>
            History
          </HnMenuItem>
        </HnMenuContent>
      </HnDropdownMenu>,
    )
    const link = await item('History')
    expect(link.matches('a.hn-menu-item[href="#history"]')).toBe(true)
    expect(
      link.querySelector('.hn-menu-item-icon')?.getAttribute('aria-hidden'),
    ).toBe('true')
  })
})
