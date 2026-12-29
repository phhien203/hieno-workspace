import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnTooltip, hnProvideTooltipTexts } from './index'

@Component({
  imports: [HnTooltip],
  template: `
    <div dir="rtl" lang="ar">
      <hn-tooltip label="About the reference">It is on your letter.</hn-tooltip>
    </div>
    <hn-tooltip>Another text</hn-tooltip>
  `,
})
class Host {}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const [button, other] = host.querySelectorAll('button')
  if (!button || !other) throw new Error('The host did not render')
  return {
    button,
    fixture,
    other,
    press: async (target: HTMLElement) => {
      target.click()
      await fixture.whenStable()
    },
    status: host.querySelector('[role=status]') as HTMLElement,
  }
}

const popups = () => document.querySelectorAll<HTMLElement>('.hn-tooltip-popup')

describe('HnTooltip', () => {
  it('has a button with a name', async () => {
    const { button, other } = await setup()

    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-label')).toBe('About the reference')
    expect(other.getAttribute('aria-label')).toBe('More information')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(popups()).toHaveLength(0)
  })

  it('shows its text after a press, and screen readers say it', async () => {
    const { button, press, status } = await setup()
    expect(status.textContent).toBe('')

    await press(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(popups()[0]?.textContent?.trim()).toBe('It is on your letter.')
    expect(status.textContent).toBe('It is on your letter.')

    await press(button)
    expect(popups()).toHaveLength(0)
    expect(status.textContent).toBe('')
  })

  it('takes the direction and language of the text around it', async () => {
    const { button, press } = await setup()
    await press(button)

    expect(popups()[0]?.dir).toBe('rtl')
    expect(popups()[0]?.lang).toBe('ar')
  })

  it('closes when focus leaves the button', async () => {
    const { button, fixture, press } = await setup()
    button.focus()
    await press(button)
    button.blur()
    await fixture.whenStable()

    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(popups()).toHaveLength(0)
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideTooltipTexts({ open: 'Lisätietoja' })],
    })
    const { other } = await setup()
    expect(other.getAttribute('aria-label')).toBe('Lisätietoja')
  })
})
