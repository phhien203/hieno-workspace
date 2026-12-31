import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnAspectRatio, type HnAspectRatioProps } from './index'

function setup(props: HnAspectRatioProps) {
  const { container } = render(<HnAspectRatio {...props} />)
  return container.firstElementChild as HTMLElement
}

it.each([
  [undefined, '16 / 9'],
  ['4 / 3', '4 / 3'],
  [1.5, '1.5'],
  [1, '1'],
])('passes the ratio %s to the styles', (ratio, expected) => {
  const area = setup({ ratio })
  expect(area.style.getPropertyValue('--hn-aspect-ratio')).toBe(expected)
})

it('keeps the style of the app, and passes the fit to the styles', () => {
  expect(setup({}).dataset['fit']).toBe('cover')

  const area = setup({ fit: 'contain', style: { width: 10 } })
  expect(area.dataset['fit']).toBe('contain')
  expect(area.style.width).toBe('10px')
})
