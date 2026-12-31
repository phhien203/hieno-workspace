import { composeStories } from '@storybook/react-vite'
import { act } from '@testing-library/react'
import type { ComponentType } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

type Stories = Parameters<typeof composeStories>[0]

const files = import.meta.glob<Stories>('../*/*.stories.tsx', { eager: true })

// About this test, not about a story: a panel that is open at first gets its place just after
// `act` has ended.
const ABOUT_ACT =
  'The current testing environment is not configured to support act(...)'

// Every story also works for an app that renders on the server.
describe('on the server', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.replaceChildren()
  })

  for (const [file, stories] of Object.entries(files)) {
    const examples = Object.entries(
      composeStories(stories) as Record<string, ComponentType>,
    )
    it.each(examples)(`${file.slice(3)}: %s`, async (_name, Example) => {
      const logged = vi.spyOn(console, 'error').mockReturnValue()
      const html = renderToString(<Example />)

      const container = document.createElement('div')
      container.innerHTML = html
      document.body.append(container)
      const recovered = vi.fn()
      const root = await act(() =>
        hydrateRoot(container, <Example />, { onRecoverableError: recovered }),
      )
      expect(recovered.mock.calls).toEqual([])
      const messages = logged.mock.calls.map(([message]) => message as unknown)
      expect(messages.filter((message) => message !== ABOUT_ACT)).toEqual([])
      act(() => root.unmount())
    })
  }
})
