import { isReadable } from '@property/brand-colors'
import { expect, it } from 'vitest'
import { TENANTS } from './companies'

it.each(TENANTS)('people can read the brand of $name', ({ brand }) => {
  expect(isReadable(brand.color)).toBe(true)
})
