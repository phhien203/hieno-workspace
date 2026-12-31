import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnCollapsible, HnCollapsibleFor } from './index'

@Component({
  imports: [HnCollapsible, HnCollapsibleFor],
  template: `
    <button type="button" [hnCollapsibleFor]="more">More</button>
    <div hnCollapsible #more="hnCollapsible" [(open)]="open">Details</div>
  `,
})
class Host {
  readonly open = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  return {
    app: fixture.componentInstance,
    button: host.querySelector('button') as HTMLButtonElement,
    content: host.querySelector('div') as HTMLElement,
    fixture,
  }
}

it('shows and hides the content with its button', async () => {
  const { app, button, content, fixture } = await setup()
  expect(button.getAttribute('aria-controls')).toBe(content.id)
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(content.getAttribute('hidden')).toBe('until-found')

  button.click()
  await fixture.whenStable()
  expect(app.open()).toBe(true)
  expect(button.getAttribute('aria-expanded')).toBe('true')
  expect(content.hasAttribute('hidden')).toBe(false)

  button.click()
  await fixture.whenStable()
  expect(content.getAttribute('hidden')).toBe('until-found')
})

it('keeps the id of the app', async () => {
  TestBed.overrideTemplate(
    Host,
    `<button type="button" [hnCollapsibleFor]="more">More</button>
    <div hnCollapsible id="details" #more="hnCollapsible">Details</div>`,
  )
  const { button, content } = await setup()
  expect(content.id).toBe('details')
  expect(button.getAttribute('aria-controls')).toBe('details')
})

it('opens when the browser finds a text in it', async () => {
  const { app, content } = await setup()
  content.dispatchEvent(new Event('beforematch'))
  expect(app.open()).toBe(true)
})
