import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnAspectRatio, type HnAspectRatioFit } from './index'

@Component({
  imports: [HnAspectRatio],
  template: `
    <div hnAspectRatio><img alt="" /></div>
    <div hnAspectRatio="4 / 3"></div>
    <div [hnAspectRatio]="ratio()" [fit]="fit()"></div>
  `,
})
class Host {
  readonly ratio = signal<number | string>(1.5)
  readonly fit = signal<HnAspectRatioFit>('cover')
}

it('passes the ratio to the styles, as a number or as CSS writes it', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const areas = [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      '.hn-aspect-ratio',
    ),
  ]
  const ratios = () =>
    areas.map((area) => area.style.getPropertyValue('--hn-aspect-ratio'))
  expect(ratios()).toEqual(['16 / 9', '4 / 3', '1.5'])
  expect(areas[2]?.dataset['fit']).toBe('cover')

  fixture.componentInstance.ratio.set(1)
  fixture.componentInstance.fit.set('contain')
  await fixture.whenStable()
  expect(ratios()[2]).toBe('1')
  expect(areas[2]?.dataset['fit']).toBe('contain')
})
