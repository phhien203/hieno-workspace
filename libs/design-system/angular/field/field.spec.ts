import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnField, HnHelperText, type HnHelperTextVariant } from './index'

@Component({
  imports: [HnField, HnHelperText],
  template: `
    <hn-field>
      <hn-helper-text [variant]="variant()">{{ variant() }}</hn-helper-text>
    </hn-field>
    <hn-field>
      <hn-helper-text aria-live="off">Quiet</hn-helper-text>
    </hn-field>
  `,
})
class Host {
  readonly variant = signal<HnHelperTextVariant | undefined>(undefined)
}

it('passes the variant of helper text to the styles and announces changes', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const [text, quiet] = (
    fixture.nativeElement as HTMLElement
  ).querySelectorAll<HTMLElement>('hn-helper-text')
  expect(text?.hasAttribute('data-variant')).toBe(false)
  expect(text?.getAttribute('aria-live')).toBe('polite')
  expect(quiet?.getAttribute('aria-live')).toBe('off')

  fixture.componentInstance.variant.set('success')
  await fixture.whenStable()

  expect(text?.dataset['variant']).toBe('success')
})
