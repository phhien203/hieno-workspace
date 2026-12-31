import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnTrace,
  HnTraceStep,
  type HnTraceStepState,
  hnProvideTraceTexts,
} from './index'

@Component({
  imports: [HnTrace, HnTraceStep],
  template: `
    <hn-trace label="Searched two places" [(open)]="open">
      <hn-trace-step label="Read the catalogue" detail="2 s" [state]="state()">
        <p>3 books</p>
      </hn-trace-step>
      <hn-trace-step label="Read the calendar" />
    </hn-trace>
  `,
})
class Host {
  readonly open = signal(false)
  readonly state = signal<HnTraceStepState>('running')
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const button = host.querySelector('button') as HTMLButtonElement
  return {
    app: fixture.componentInstance,
    button,
    content: host.querySelector(
      `[id="${button.getAttribute('aria-controls')}"]`,
    ) as HTMLElement,
    fixture,
    steps: [...host.querySelectorAll<HTMLElement>('hn-trace-step')],
  }
}

const text = (element?: Element) =>
  element?.textContent?.replace(/\s+/g, ' ').trim()

describe('HnTrace', () => {
  it('shows and hides the steps with its button', async () => {
    const { app, button, content, fixture } = await setup()
    expect(text(button)).toBe('Searched two places')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(content.getAttribute('hidden')).toBe('until-found')

    button.click()
    await fixture.whenStable()
    expect(app.open()).toBe(true)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(content.hasAttribute('hidden')).toBe(false)
  })

  it('opens when the browser finds a text in it', async () => {
    const { app, content } = await setup()
    content.dispatchEvent(new Event('beforematch'))
    expect(app.open()).toBe(true)
  })

  it('is a list of steps that say how far they are', async () => {
    const { app, content, fixture, steps } = await setup()
    expect(content.querySelector('[role=list]')).toBeTruthy()
    expect(steps.map((step) => step.getAttribute('role'))).toEqual([
      'listitem',
      'listitem',
    ])
    expect(text(steps[0])).toBe('Read the catalogue Running 2 s 3 books')
    expect(text(steps[1])).toBe('Read the calendar Done')

    app.state.set('error')
    await fixture.whenStable()
    expect(steps[0]?.dataset['state']).toBe('error')
    expect(text(steps[0])).toContain('Failed')
  })

  it('takes texts from a shared provider', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideTraceTexts({ done: 'Valmis' })],
    })
    const { steps } = await setup()
    expect(text(steps[0])).toContain('Running')
    expect(text(steps[1])).toBe('Read the calendar Valmis')
  })
})
