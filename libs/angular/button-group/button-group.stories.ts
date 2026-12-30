import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnButtonGroup } from './button-group'

const meta: Meta<HnButtonGroup> = {
  title: 'Components/Button Group',
  component: HnButtonGroup,
  // button-group.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnButton, HnButtonGroup] })],
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
  },
}

export default meta

type Story = StoryObj<HnButtonGroup>

/** Buttons with an edge share it. */
export const Default: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `<div hnButtonGroup aria-label="Loan" [orientation]="orientation">
  <button hnButton type="button" variant="secondary">Renew</button>
  <button hnButton type="button" variant="secondary">Return</button>
  <button hnButton type="button" variant="secondary">Report a problem</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Loan' })
    const buttons = within(group).getAllByRole('button')
    const [first, second] = buttons.map((button) =>
      button.getBoundingClientRect(),
    )
    // The edges are 2 pixels wide.
    await expect((first?.right ?? 0) - (second?.left ?? 0)).toBeCloseTo(2, 1)

    for (const button of buttons) {
      await userEvent.tab()
      await expect(button).toHaveFocus()
      await expect(button).toHaveStyle({ outlineStyle: 'solid', zIndex: '3' })
      const pressed = fn()
      button.addEventListener('click', pressed, { once: true })
      await userEvent.keyboard('{Enter}')
      await expect(pressed).toHaveBeenCalledTimes(1)
      button.addEventListener('click', pressed, { once: true })
      await userEvent.keyboard(' ')
      await expect(pressed).toHaveBeenCalledTimes(2)
    }
    buttons.at(-1)?.blur()
  },
}

export const Vertical: Story = {
  render: () => ({
    template: `<div hnButtonGroup aria-label="Loan" orientation="vertical">
  <button hnButton type="button" variant="secondary">Renew</button>
  <button hnButton type="button" variant="secondary">Return</button>
  <button hnButton type="button" variant="secondary">Report a problem</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const [first, second] = within(canvasElement)
      .getAllByRole('button')
      .map((button) => button.getBoundingClientRect())
    await expect((first?.bottom ?? 0) - (second?.top ?? 0)).toBeCloseTo(2, 1)
    await expect(second?.width).toBe(first?.width)
  },
}

/** Buttons with a background have a thin line between them. */
export const Variants: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1rem; justify-items: start">
  <div hnButtonGroup aria-label="Primary">
    <button hnButton type="button">Previous</button>
    <button hnButton type="button">Next</button>
  </div>
  <div hnButtonGroup aria-label="Supplementary">
    <button hnButton type="button" variant="supplementary">Previous</button>
    <button hnButton type="button" variant="supplementary">Next</button>
  </div>
  <div hnButtonGroup aria-label="Small">
    <button hnButton type="button" size="small" variant="secondary">Previous</button>
    <button hnButton type="button" size="small" variant="secondary">Next</button>
  </div>
</div>`,
  }),
}

/** The edge of the enabled button is on top. */
export const Disabled: Story = {
  render: () => ({
    template: `<div hnButtonGroup aria-label="Pages">
  <button hnButton type="button" variant="secondary" disabled>Previous</button>
  <button hnButton type="button" variant="secondary">Next</button>
</div>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: ['#middle'] } },
  render: () => ({
    template: `<div hnButtonGroup aria-label="Loan">
  <button hnButton type="button" variant="secondary">Renew</button>
  <button hnButton type="button" variant="secondary" id="middle">Return</button>
  <button hnButton type="button" variant="secondary">Report a problem</button>
</div>`,
  }),
}

export const Active: Story = {
  parameters: { pseudo: { active: ['#middle'], hover: ['#middle'] } },
  render: () => ({
    template: `<div hnButtonGroup aria-label="Loan">
  <button hnButton type="button" variant="secondary">Renew</button>
  <button hnButton type="button" variant="secondary" id="middle">Return</button>
  <button hnButton type="button" variant="secondary">Report a problem</button>
</div>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: ['#middle'] } },
  render: () => ({
    template: `<div hnButtonGroup aria-label="Loan">
  <button hnButton type="button" variant="secondary">Renew</button>
  <button hnButton type="button" variant="secondary" id="middle">Return</button>
  <button hnButton type="button" variant="secondary">Report a problem</button>
</div>`,
  }),
}

/** Buttons that do not fit continue on the next row. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 18rem">
  <div hnButtonGroup aria-label="Loan">
    <button hnButton type="button" variant="secondary">Renew</button>
    <button hnButton type="button" variant="secondary">Return</button>
    <button hnButton type="button" variant="secondary">Report a problem</button>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.hn-button-group')?.parentElement
    await expect(box?.scrollWidth).toBe(box?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnButtonGroup aria-label="إعارة">
    <button hnButton type="button" variant="secondary">تجديد</button>
    <button hnButton type="button" variant="secondary">إرجاع</button>
  </div>
</div>`,
  }),
}
