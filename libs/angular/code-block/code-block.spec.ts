import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  HnCodeBlock,
  type HnCodeBlockTexts,
  hnProvideCodeBlockTexts,
} from './index'

@Component({
  imports: [HnCodeBlock],
  template: `
    <hn-code-block
      label="Terminal"
      [code]="code()"
      [texts]="texts()"
      [wrap]="wrap()"
    />
    <hn-code-block label="main.ts" code="const a = 1"
      ><b>const</b> a = 1</hn-code-block
    >
  `,
})
class Host {
  readonly code = signal('pnpm install\n  pnpm build')
  readonly texts = signal<Partial<HnCodeBlockTexts>>({})
  readonly wrap = signal(false)
}

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const [block, highlighted] = (
    fixture.nativeElement as HTMLElement
  ).querySelectorAll<HTMLElement>('hn-code-block')
  if (!block || !highlighted) throw new Error('The host did not render')
  const button = (element: HTMLElement) =>
    element.querySelector('button') as HTMLButtonElement
  return {
    app: fixture.componentInstance,
    block,
    button: button(block),
    fixture,
    highlighted,
    async copy(element = block) {
      button(element).click()
      // The clipboard answers later.
      await Promise.resolve()
      await Promise.resolve()
      fixture.detectChanges()
    },
    status: () => block.querySelector('[role=status]')?.textContent?.trim(),
  }
}

describe('HnCodeBlock', () => {
  it('shows the code as it is, from left to right and without translation', async () => {
    const { block } = await setup()
    const code = block.querySelector('pre > code')

    expect(code?.textContent).toBe('pnpm install\n  pnpm build')
    const pre = block.querySelector('pre')
    expect(pre?.getAttribute('dir')).toBe('ltr')
    expect(pre?.getAttribute('translate')).toBe('no')
    expect(block.textContent).toContain('Terminal')
  })

  it('has a button that copies the code and says so for a moment', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const page = await setup()
    expect(page.button.textContent?.trim()).toBe('Copy')
    expect(page.button.getAttribute('aria-label')).toBe('Copy Terminal')
    expect(page.status()).toBe('')

    await page.copy()
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'pnpm install\n  pnpm build',
    )
    expect(page.status()).toBe('Copied')

    vi.advanceTimersByTime(5000)
    page.fixture.detectChanges()
    expect(page.status()).toBe('')
  })

  it('shows highlighted content, and copies the code without it', async () => {
    const page = await setup()
    expect(page.highlighted.querySelector('code > b')?.textContent).toBe(
      'const',
    )

    await page.copy(page.highlighted)
    expect(writeText).toHaveBeenCalledExactlyOnceWith('const a = 1')
  })

  it('says each result again when people try again', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const page = await setup()
    writeText.mockRejectedValueOnce(new Error('Not allowed'))
    await page.copy()
    expect(page.status()).toBe('Could not copy')

    const copyAgain = async () => {
      await page.copy()
      // A live region says only what changes, so the text disappears first.
      expect(page.status()).toBe('')
      vi.advanceTimersByTime(300)
      page.fixture.detectChanges()
    }

    // A page without HTTPS has no clipboard.
    vi.stubGlobal('navigator', {})
    await copyAgain()
    expect(page.status()).toBe('Could not copy')

    vi.stubGlobal('navigator', { clipboard: { writeText } })
    await copyAgain()
    expect(page.status()).toBe('Copied')
    await copyAgain()
    expect(page.status()).toBe('Copied')
  })

  it('passes whether long lines wrap to the styles', async () => {
    const { app, block, fixture } = await setup()
    expect(block.hasAttribute('data-wrap')).toBe(false)

    app.wrap.set(true)
    await fixture.whenStable()
    expect(block.hasAttribute('data-wrap')).toBe(true)
  })

  it('takes texts from a shared provider, below those of the component', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideCodeBlockTexts({ copy: 'Kopioi', copied: 'Ok' })],
    })
    const page = await setup()
    page.app.texts.set({ copied: 'Kopioitu' })
    await page.fixture.whenStable()

    // The name has to contain the visible text.
    expect(page.button.getAttribute('aria-label')).toBe('Kopioi Terminal')
    await page.copy()
    expect(page.status()).toBe('Kopioitu')
  })
})
