import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import {
  HnFooter,
  HnFooterBackToTop,
  HnFooterBase,
  HnFooterLink,
  HnFooterLogo,
  HnFooterNavigation,
  HnFooterTextsProvider,
  HnFooterTitle,
} from './index'

it('has the elements that the app chooses, with its own logo', () => {
  render(
    <HnFooter className="mine">
      <HnFooterTitle render={<div />}>Library</HnFooterTitle>
      <HnFooterNavigation />
      <HnFooterLink href="#chat" external iconStart={<svg />}>
        Chat
      </HnFooterLink>
      <HnFooterBase>
        <HnFooterLogo render={<img alt="Hieno" src="logo.svg" />} />
      </HnFooterBase>
    </HnFooter>,
  )

  expect(screen.getByRole('contentinfo').className).toBe('hn-footer mine')
  screen.getByRole('navigation', { name: 'Footer' })
  expect(screen.queryByRole('heading')).toBeNull()
  expect(screen.getByRole('img', { name: 'Hieno' }).className).toBe(
    'hn-footer-logo',
  )
  const chat = screen.getByRole('link')
  expect(chat.textContent).toBe('Chat (goes to another site)')
  expect(chat.querySelector('svg')?.parentElement?.ariaHidden).toBe('true')
})

it('goes back to the top, also with the keyboard', async () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockReturnValue(undefined)
  const pressed = vi.fn()
  render(<HnFooterBackToTop onClick={pressed} />)

  await userEvent.click(screen.getByRole('button', { name: 'Back to top' }))
  expect(pressed).toHaveBeenCalledTimes(1)
  expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
  expect(document.activeElement).toBe(document.body)
  expect(document.body.hasAttribute('tabindex')).toBe(false)
  scrollTo.mockRestore()
})

it('uses the texts of the app, and those of one footer', () => {
  render(
    <HnFooterTextsProvider texts={{ backToTop: 'Sivun alkuun' }}>
      <HnFooter texts={{ navigation: 'Alatunniste' }}>
        <HnFooterNavigation />
        <HnFooterBackToTop />
      </HnFooter>
    </HnFooterTextsProvider>,
  )

  screen.getByRole('navigation', { name: 'Alatunniste' })
  screen.getByRole('button', { name: 'Sivun alkuun' })
})
