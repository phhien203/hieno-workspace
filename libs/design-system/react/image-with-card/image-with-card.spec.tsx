import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnCard } from '../card'
import { HnImageWithCard } from './index'

it('keeps the image and the card directly inside, and passes its props to the styles', () => {
  const children = (
    <>
      <img alt="A reading room" src="data:," />
      <HnCard>Read more</HnCard>
    </>
  )
  const { container, rerender } = render(
    <HnImageWithCard className="mine">{children}</HnImageWithCard>,
  )

  const element = container.firstElementChild as HTMLElement
  expect(element.className).toBe('hn-image-with-card mine')
  expect(element.dataset).toMatchObject({ layout: 'inside', side: 'start' })
  expect(element.querySelector(':scope > img')).toBeTruthy()
  expect(element.querySelector(':scope > .hn-card')).toBeTruthy()

  rerender(
    <HnImageWithCard layout="split" side="end">
      {children}
    </HnImageWithCard>,
  )
  expect(element.dataset).toMatchObject({ layout: 'split', side: 'end' })
})
