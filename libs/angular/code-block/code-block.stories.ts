import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test'
import { HnCodeBlock } from './code-block'

const CODE = `import { HnButton } from '@hieno/angular/button'

@Component({
  imports: [HnButton],
  template: '<button hnButton type="button">Save</button>',
})
export class Example {}`

const LONG_CODE =
  'pnpm --filter @hieno/angular exec playwright install --with-deps --only-shell chromium && pnpm test-storybook && pnpm test-visual'

const meta: Meta<HnCodeBlock> = {
  title: 'Components/Code Block',
  component: HnCodeBlock,
  // code-block.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnCodeBlock] })],
  // These are internal.
  parameters: { controls: { exclude: ['allTexts', 'status'] } },
}

export default meta

type Story = StoryObj<HnCodeBlock>

/** Use the controls to try each input. */
export const Default: Story = {
  args: { label: 'example.ts', code: CODE, wrap: false },
  render: (args) => ({
    props: args,
    template: `<hn-code-block [label]="label" [code]="code" [wrap]="wrap" />`,
  }),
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
  render: () => ({
    template: `<hn-code-block label="Terminal" code="pnpm install" />`,
  }),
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
  render: () => ({
    template: `<hn-code-block label="Terminal" code="pnpm install" />`,
  }),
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
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-code-block label="Terminal" code="pnpm install" />`,
  }),
}

/** Both the button and the code, which people can scroll. */
export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    props: { code: LONG_CODE },
    template: `<div style="max-inline-size: 24rem">
  <hn-code-block label="Terminal" [code]="code" />
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole('region', { name: 'Terminal' })
  },
}

/** Code that does not fit scrolls, also with the keyboard. */
export const Scrolling: Story = {
  render: () => ({
    props: { code: LONG_CODE },
    template: `<div style="max-inline-size: 24rem">
  <hn-code-block label="Terminal" [code]="code" />
</div>`,
  }),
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
  render: () => ({
    props: { code: LONG_CODE },
    template: `<div style="max-inline-size: 24rem">
  <hn-code-block label="Terminal" wrap [code]="code" />
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector('pre')
    await expect(area?.scrollWidth).toBe(area?.clientWidth)
  },
}

/** Content inside replaces the code that people see. The button copies `code`. */
export const Highlighted: Story = {
  render: () => ({
    props: { code: `const color = '#5b2a86'` },
    template: `<hn-code-block label="brand.ts" [code]="code"><b>const</b> color = <span style="color: var(--hn-color-success)">'#5b2a86'</span></hn-code-block>`,
  }),
}

/** `texts` replaces built-in texts of one component. */
export const OwnTexts: Story = {
  render: () => ({
    template: `<hn-code-block label="Terminal" code="pnpm install" lang="sv" [texts]="{ copy: 'Kopiera' }" />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Kopiera Terminal' }),
    ).toHaveTextContent('Kopiera')
  },
}

/** The header changes sides. The code does not. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-code-block label="الطرفية" code="pnpm install" [texts]="{ copy: 'نسخ' }" />
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('pre')).toHaveStyle({
      direction: 'ltr',
    })
  },
}
