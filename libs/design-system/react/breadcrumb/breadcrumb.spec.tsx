import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnBreadcrumb, HnBreadcrumbTextsProvider } from './index'

it('names the navigation, also with the texts of the app', () => {
  render(
    <>
      <HnBreadcrumb className="mine">
        <ol />
      </HnBreadcrumb>
      <HnBreadcrumb aria-label="Where you are" />
      <HnBreadcrumbTextsProvider texts={{ name: 'Murupolku' }}>
        <HnBreadcrumb />
        <HnBreadcrumb texts={{ name: 'Sijainti' }} />
      </HnBreadcrumbTextsProvider>
    </>,
  )

  const all = screen.getAllByRole('navigation')
  expect(all.map((nav) => nav.getAttribute('aria-label'))).toEqual([
    'Breadcrumb',
    'Where you are',
    'Murupolku',
    'Sijainti',
  ])
  expect(all[0]?.className).toBe('hn-breadcrumb mine')
  // The styles need the list directly inside.
  expect(all[0]?.querySelector(':scope > ol')).not.toBeNull()
})
