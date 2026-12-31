import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test'
import { HnCodeBlock } from '@hieno/react/code-block'

// The same code as in @hieno/angular, because the pictures of both packages are compared.
const CODE = `import { HnButton } from '@hieno/angular/button'

@Component({
  imports: [HnButton],
  template: '<button hnButton type="button">Save</button>',
})
export class Example {}`

const LONG_CODE =
  'pnpm --filter @hieno/angular exec playwright install --with-deps --only-shell chromium && pnpm test-storybook && pnpm test-visual'

const meta: Meta<typeof HnCodeBlock> = {
  title: 'Components/Code Block',
  component: HnCodeBlock,
  // code-block.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['texts'] } },
}

export default meta

type Story = StoryObj<typeof HnCodeBlock>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: { label: 'example.ts', code: CODE, wrap: false },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('code')?.textContent).toBe(CODE)
    // The code fits, so it is not one more stop for the keyboard.
    await expect(canvasElement.querySelector('pre')).not.toHaveAttribute(
      'tabindex',
    )
  },
}

/** A press on the button copies the code, and a text says so for a moment. */
export const Copying: Story = {
  render: () => <HnCodeBlock label="Terminal" code="pnpm install" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Copy Terminal' })
    const writeText = spyOn(
      navigator.clipboard,
      'writeText',
    ).mockResolvedValue()

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(writeText).toHaveBeenCalledExactlyOnceWith('pnpm install')
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('Copied'),
    )
    writeText.mockRestore()

    await waitFor(
      () => expect(canvas.getByRole('status').textContent).toBe(''),
      {
        timeout: 6000,
      },
    )
    button.blur()
  },
}

/** The browser can refuse, for example on a page without HTTPS. */
export const Failed: Story = {
  render: () => <HnCodeBlock label="Terminal" code="pnpm install" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const writeText = spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new Error('Not allowed'),
    )
    const button = canvas.getByRole('button', { name: 'Copy Terminal' })

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard(' ')
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('Could not copy'),
    )
    writeText.mockRestore()
    button.blur()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => <HnCodeBlock label="Terminal" code="pnpm install" />,
}

/** Both the button and the code, which people can scroll. */
export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ maxInlineSize: '24rem' }}>
      <HnCodeBlock label="Terminal" code={LONG_CODE} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole('region', { name: 'Terminal' })
  },
}

/** Code that does not fit scrolls, also with the keyboard. */
export const Scrolling: Story = {
  render: () => (
    <div style={{ maxInlineSize: '24rem' }}>
      <HnCodeBlock label="Terminal" code={LONG_CODE} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region', {
      name: 'Terminal',
    })
    await userEvent.tab()
    await userEvent.tab()
    await expect(area).toHaveFocus()
    await expect(area).toHaveStyle({ outlineStyle: 'solid' })
    area.blur()
  },
}

/** With `wrap`, long lines continue on the next line. */
export const Wrapping: Story = {
  render: () => (
    <div style={{ maxInlineSize: '24rem' }}>
      <HnCodeBlock label="Terminal" code={LONG_CODE} wrap />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector('pre')
    await expect(area?.scrollWidth).toBe(area?.clientWidth)
  },
}

/** Children replace the code that people see. The button copies `code`. */
export const Highlighted: Story = {
  render: () => (
    <HnCodeBlock label="brand.ts" code="const color = '#5b2a86'">
      <b>const</b>
      {' color = '}
      <span style={{ color: 'var(--hn-color-success)' }}>
        &apos;#5b2a86&apos;
      </span>
    </HnCodeBlock>
  ),
}

/** `texts` replaces built-in texts of one component. */
export const OwnTexts: Story = {
  render: () => (
    <HnCodeBlock
      label="Terminal"
      code="pnpm install"
      lang="sv"
      texts={{ copy: 'Kopiera' }}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Kopiera Terminal' }),
    ).toHaveTextContent('Kopiera')
  },
}

/** The header changes sides. The code does not. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnCodeBlock
        label="الطرفية"
        code="pnpm install"
        texts={{ copy: 'نسخ' }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('pre')).toHaveStyle({
      direction: 'ltr',
    })
  },
}
