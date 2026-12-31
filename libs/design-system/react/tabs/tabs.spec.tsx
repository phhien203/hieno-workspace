import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import {
  HnTabs,
  HnTabsList,
  HnTabsPanel,
  type HnTabsProps,
  HnTabsTab,
} from './index'

function Example({
  hasMore = true,
  ...props
}: HnTabsProps & { hasMore?: boolean }) {
  return (
    <HnTabs {...props}>
      <HnTabsList aria-label="Services">
        <HnTabsTab value="day care">Daycare</HnTabsTab>
        <HnTabsTab value="closed" disabled>
          Closed
        </HnTabsTab>
        <HnTabsTab value="school">School</HnTabsTab>
        {hasMore && <HnTabsTab value="more">More</HnTabsTab>}
      </HnTabsList>
      <HnTabsPanel value="day care">For children</HnTabsPanel>
      <HnTabsPanel value="closed">Nothing</HnTabsPanel>
      <HnTabsPanel value="school">For pupils</HnTabsPanel>
      {hasMore && <HnTabsPanel value="more">For everyone</HnTabsPanel>}
    </HnTabs>
  )
}

const tab = (name: string) =>
  screen.getByRole<HTMLButtonElement>('tab', { name })
const visible = () =>
  screen.getAllByRole('tabpanel').map((panel) => panel.textContent)
const focused = () => document.activeElement?.textContent

describe('HnTabs', () => {
  it('connects every tab with its panel', () => {
    render(<Example />)

    screen.getByRole('tablist', { name: 'Services' })
    const panel = screen.getByRole('tabpanel', { name: 'Daycare' })
    expect(tab('Daycare').getAttribute('aria-controls')).toBe(panel.id)
    expect(panel.id).not.toContain(' ')
  })

  it('opens the first tab by default, and the one that people press', async () => {
    const changed = vi.fn()
    render(<Example onValueChange={changed} />)
    expect(visible()).toEqual(['For children'])
    expect(tab('Daycare').getAttribute('aria-selected')).toBe('true')
    expect(tab('Daycare').tabIndex).toBe(0)
    expect(tab('School').tabIndex).toBe(-1)

    await userEvent.click(tab('School'))
    expect(changed).toHaveBeenCalledExactlyOnceWith('school')
    expect(visible()).toEqual(['For pupils'])
    expect(tab('Daycare').getAttribute('aria-selected')).toBe('false')
    await userEvent.click(tab('School'))
    expect(changed).toHaveBeenCalledTimes(1)
  })

  it('leaves the open tab to the app when the app sets it', async () => {
    const changed = vi.fn()
    const { rerender } = render(
      <Example value="day care" onValueChange={changed} />,
    )
    await userEvent.click(tab('School'))
    expect(changed).toHaveBeenCalledExactlyOnceWith('school')
    expect(visible()).toEqual(['For children'])
    rerender(<Example value="school" onValueChange={changed} />)
    expect(visible()).toEqual(['For pupils'])
  })

  it('opens the first tab when the app asks for one that people cannot open', () => {
    const { rerender } = render(<Example value="closed" />)
    expect(visible()).toEqual(['For children'])

    rerender(<Example value="more" />)
    expect(visible()).toEqual(['For everyone'])
    rerender(<Example value="more" hasMore={false} />)
    expect(visible()).toEqual(['For children'])
  })

  it('moves with the arrow keys, Home and End, and skips disabled tabs', async () => {
    render(<Example />)
    await userEvent.tab()
    expect(focused()).toBe('Daycare')

    await userEvent.keyboard('{ArrowRight}')
    expect(focused()).toBe('School')
    expect(visible()).toEqual(['For pupils'])
    await userEvent.keyboard('{End}')
    expect(focused()).toBe('More')
    await userEvent.keyboard('{ArrowRight}')
    expect(focused()).toBe('Daycare')
    await userEvent.keyboard('{ArrowLeft}')
    expect(focused()).toBe('More')
    await userEvent.keyboard('{Home}{ArrowDown}')
    expect(focused()).toBe('Daycare')
  })

  it('follows the direction around it, also when that changes', async () => {
    const { container } = render(<Example />)
    container.style.direction = 'rtl'
    // jsdom does not inherit the direction.
    screen.getByRole('tablist').style.direction = 'rtl'
    await userEvent.tab()
    await userEvent.keyboard('{ArrowLeft}')
    expect(focused()).toBe('School')
    await userEvent.keyboard('{ArrowRight}')
    expect(focused()).toBe('Daycare')
  })

  it('opens the tab in which the browser finds a text', () => {
    render(<Example />)
    const panel = screen.getByText('For pupils')
    expect(panel.getAttribute('hidden')).toBe('until-found')
    expect(panel.hasAttribute('tabindex')).toBe(false)
    expect(panel.hasAttribute('role')).toBe(false)
    // People cannot open this one, so the browser should not either.
    expect(screen.getByText('Nothing').getAttribute('hidden')).toBe('')

    act(() => {
      panel.dispatchEvent(new Event('beforematch', { bubbles: true }))
    })
    expect(visible()).toEqual(['For pupils'])
    expect(panel.hasAttribute('hidden')).toBe(false)
    expect(screen.getByText('For children').getAttribute('hidden')).toBe(
      'until-found',
    )
  })

  it('shows the default tab on the server, and starts without a mismatch', () => {
    const element = <Example defaultValue="school" />
    const container = document.createElement('div')
    container.innerHTML = renderToString(element)
    document.body.append(container)
    expect(visible()).toEqual(['For pupils'])

    const failed = vi.spyOn(console, 'error')
    render(element, { container, hydrate: true })
    expect(failed).not.toHaveBeenCalled()
    expect(visible()).toEqual(['For pupils'])
    failed.mockRestore()
  })
})
