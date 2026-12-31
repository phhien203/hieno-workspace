import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  HnCodeBlock,
  type HnCodeBlockProps,
  HnCodeBlockTextsProvider,
} from './index'

const CODE = 'pnpm install\n  pnpm build'

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  writeText.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const Block = (props: Partial<HnCodeBlockProps>) => (
  <HnCodeBlock label="Terminal" code={CODE} {...props} />
)
const status = () => screen.getByRole('status').textContent
const wait = (time: number) => act(() => vi.advanceTimersByTime(time))
const copy = () =>
  // The clipboard answers later.
  act(async () => void fireEvent.click(screen.getByRole('button')))

describe('HnCodeBlock', () => {
  it('shows the code as it is, from left to right and without translation', () => {
    const { container } = render(<Block className="mine" id="install" />)
    const pre = container.querySelector('pre')

    expect(pre?.textContent).toBe(CODE)
    expect(pre?.getAttribute('dir')).toBe('ltr')
    expect(pre?.getAttribute('translate')).toBe('no')
    expect(container.firstElementChild?.className).toBe('hn-code-block mine')
    expect(container.firstElementChild?.id).toBe('install')
    expect(screen.getByText('Terminal')).toBeTruthy()
  })

  it('has a button that copies the code and says so for a moment', async () => {
    render(<Block />)
    const button = screen.getByRole('button', { name: 'Copy Terminal' })
    expect(button.textContent).toBe('Copy')
    expect(status()).toBe('')

    await copy()
    expect(writeText).toHaveBeenCalledExactlyOnceWith(CODE)
    expect(status()).toBe('Copied')

    wait(5000)
    expect(status()).toBe('')
  })

  it('shows highlighted children, and copies the code without them', async () => {
    const { container } = render(
      <Block code="const a = 1">
        <b>const</b> a = 1
      </Block>,
    )
    expect(container.querySelector('code > b')?.textContent).toBe('const')

    await copy()
    expect(writeText).toHaveBeenCalledExactlyOnceWith('const a = 1')
  })

  it('says each result again when people try again', async () => {
    render(<Block />)
    writeText.mockRejectedValueOnce(new Error('Not allowed'))
    await copy()
    expect(status()).toBe('Could not copy')

    const copyAgain = async () => {
      await copy()
      // A live region says only what changes, so the text disappears first.
      expect(status()).toBe('')
      wait(300)
    }

    // A page without HTTPS has no clipboard.
    vi.stubGlobal('navigator', {})
    await copyAgain()
    expect(status()).toBe('Could not copy')

    vi.stubGlobal('navigator', { clipboard: { writeText } })
    await copyAgain()
    expect(status()).toBe('Copied')
    await copyAgain()
    expect(status()).toBe('Copied')
  })

  it('passes whether long lines wrap to the styles', () => {
    const { container, rerender } = render(<Block />)
    expect(container.firstElementChild?.hasAttribute('data-wrap')).toBe(false)
    rerender(<Block wrap />)
    expect(container.firstElementChild?.hasAttribute('data-wrap')).toBe(true)
  })

  it('takes texts from a provider, below its own', async () => {
    render(
      <HnCodeBlockTextsProvider texts={{ copy: 'Kopioi', copied: 'Ok' }}>
        <Block texts={{ copied: 'Kopioitu' }} />
      </HnCodeBlockTextsProvider>,
    )
    // The name has to contain the visible text.
    expect(screen.getByRole('button', { name: 'Kopioi Terminal' })).toBeTruthy()
    await copy()
    expect(status()).toBe('Kopioitu')
  })
})
