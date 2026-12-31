import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HnTooltip, HnTooltipTextsProvider } from './index'

const popup = () => document.querySelector<HTMLElement>('.hn-tooltip-popup')

const setup = () =>
  render(
    <div dir="rtl" lang="ar">
      <HnTooltip label="About the reference">It is on your letter.</HnTooltip>
    </div>,
  )

describe('HnTooltip', () => {
  it('shows its text after a press, and screen readers say it', async () => {
    setup()
    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'About the reference',
    })
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(popup()).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('')

    await userEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(popup()?.textContent).toBe('It is on your letter.')
    expect(popup()?.dir).toBe('rtl')
    expect(popup()?.lang).toBe('ar')
    expect(screen.getByRole('status').textContent).toBe('It is on your letter.')

    await userEvent.click(button)
    await expect.poll(popup).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('does not open under the pointer or with focus alone', async () => {
    setup()
    await userEvent.hover(screen.getByRole('button'))
    await userEvent.tab()
    await new Promise((resolve) => setTimeout(resolve, 700))
    expect(popup()).toBeNull()
  })

  it('closes when focus leaves the button', async () => {
    setup()
    await userEvent.click(screen.getByRole('button'))
    expect(popup()).toBeTruthy()
    act(() => screen.getByRole('button').blur())
    await expect.poll(popup).toBeNull()
  })

  it('closes with Escape, which does nothing else', async () => {
    const pressed = vi.fn()
    render(
      <div onKeyDown={pressed}>
        <HnTooltip>Text</HnTooltip>
      </div>,
    )
    const button = screen.getByRole('button', { name: 'More information' })
    await userEvent.click(button)
    await userEvent.keyboard('{Escape}')
    await expect.poll(popup).toBeNull()
    expect(document.activeElement).toBe(button)
    expect(pressed).not.toHaveBeenCalled()
  })

  it('uses the texts of the app', () => {
    render(
      <HnTooltipTextsProvider texts={{ open: 'Lisätietoja' }}>
        <HnTooltip>Text</HnTooltip>
      </HnTooltipTextsProvider>,
    )
    expect(screen.getByRole('button', { name: 'Lisätietoja' })).toBeTruthy()
  })
})
