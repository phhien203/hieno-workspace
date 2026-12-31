import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnBreadcrumb, hnProvideBreadcrumbTexts } from './index'

@Component({
  imports: [HnBreadcrumb],
  template: `
    <nav hnBreadcrumb>
      <ol>
        <li><a href="#home">Home</a></li>
        <li><span aria-current="page">Loans</span></li>
      </ol>
    </nav>
    <nav hnBreadcrumb aria-label="Where you are"></nav>
  `,
})
class Host {}

async function navigations() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  return (fixture.nativeElement as HTMLElement).querySelectorAll('nav')
}

it('names the navigation, and keeps the list of the app', async () => {
  const [first, second] = await navigations()

  expect(first?.getAttribute('aria-label')).toBe('Breadcrumb')
  expect(first?.querySelectorAll(':scope > ol > li')).toHaveLength(2)
  expect(second?.getAttribute('aria-label')).toBe('Where you are')
})

it('uses the texts of the app', async () => {
  TestBed.configureTestingModule({
    providers: [hnProvideBreadcrumbTexts({ name: 'Murupolku' })],
  })
  const [first] = await navigations()

  expect(first?.getAttribute('aria-label')).toBe('Murupolku')
})
