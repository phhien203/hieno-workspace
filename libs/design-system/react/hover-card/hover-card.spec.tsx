import { act, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { HnHoverCard, HnHoverCardContent, HnHoverCardTrigger } from './index'

const card = () => document.querySelector<HTMLElement>('.hn-hover-card')
const pass = (time: number) =>
  act(() => new Promise((resolve) => setTimeout(resolve, time)))

function setup() {
  render(
    <div dir="rtl" lang="ar">
      <HnHoverCard>
        <HnHoverCardTrigger href="#top" className="mine">
          Oulu
        </HnHoverCardTrigger>
        <HnHoverCardContent>A city in Finland</HnHoverCardContent>
      </HnHoverCard>
    </div>,
  )
  return { link: screen.getByRole('link', { name: 'Oulu' }) }
}

describe('HnHoverCard', () => {
  it('opens when the pointer rests on the link, and describes the link', async () => {
    const { link } = setup()
    expect(link.className).toBe('mine')
    expect(link.hasAttribute('aria-describedby')).toBe(false)

    await userEvent.hover(link)
    await pass(300)
    expect(card()).toBeNull()
    await pass(300)
    expect(card()?.textContent).toBe('A city in Finland')
    expect(card()?.dir).toBe('rtl')
    expect(card()?.lang).toBe('ar')
    expect(link.getAttribute('aria-describedby')).toBe(card()?.id)

    await userEvent.unhover(link)
    await pass(600)
    expect(card()).toBeNull()
    expect(link.hasAttribute('aria-describedby')).toBe(false)
  })

  it('opens with keyboard focus, and closes when focus leaves', async () => {
    const { link } = setup()
    await userEvent.tab()
    await pass(600)
    expect(card()).toBeTruthy()
    act(() => link.blur())
    await pass(600)
    expect(card()).toBeNull()
  })

  it('does not open after Escape, until people come back', async () => {
    const { link } = setup()
    await userEvent.tab()
    await pass(200)
    fireEvent.keyDown(link, { key: 'Escape' })
    await pass(600)
    expect(card()).toBeNull()

    act(() => link.blur())
    await userEvent.tab()
    await pass(600)
    expect(card()).toBeTruthy()
  })

  it('does not open when the pointer only passes', async () => {
    const { link } = setup()
    await userEvent.hover(link)
    await pass(50)
    await userEvent.unhover(link)
    await pass(600)
    expect(card()).toBeNull()
  })
})
