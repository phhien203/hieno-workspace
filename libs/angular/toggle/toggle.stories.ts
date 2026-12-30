import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideStar } from '@ng-icons/lucide'
import { HnToggle } from './toggle'

const meta: Meta<HnToggle> = {
  title: 'Components/Toggle',
  component: HnToggle,
  // toggle.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnToggle, NgIcon],
      providers: [provideIcons({ lucideStar })],
    }),
  ],
  parameters: { controls: { include: ['pressed', 'disabled'] } },
  args: { pressed: false, disabled: false },
}

export default meta

type Story = StoryObj<HnToggle>

/** `Enter` and `Space` press and release it. */
export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<button hnToggle type="button" [disabled]="disabled" [(pressed)]="pressed">Bold</button>`,
  }),
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Bold' })
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await expect(toggle).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard(' ')
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    toggle.blur()
  },
}

export const Pressed: Story = {
  render: () => ({
    template: `<button hnToggle type="button" [pressed]="true">Bold</button>`,
  }),
}

/** Without a visible text, the toggle needs an `aria-label`. */
export const Icons: Story = {
  render: () => ({
    template: `<div style="display: flex; gap: 0.5rem">
  <button hnToggle type="button"><ng-icon hnIconStart name="lucideStar" />Favourite</button>
  <button hnToggle type="button" aria-label="Favourite" [pressed]="true"><ng-icon hnIconStart name="lucideStar" /></button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const toggles = within(canvasElement).getAllByRole('button', {
      name: 'Favourite',
    })
    await expect(toggles).toHaveLength(2)
    const box = toggles[1]?.getBoundingClientRect()
    await expect(box?.width).toBeGreaterThanOrEqual(44)
    await expect(box?.height).toBeGreaterThanOrEqual(44)
  },
}

export const Disabled: Story = {
  render: () => ({
    template: `<div style="display: flex; gap: 0.5rem">
  <button hnToggle type="button" disabled>Bold</button>
  <button hnToggle type="button" disabled [pressed]="true">Italic</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const [toggle] = within(canvasElement).getAllByRole('button')
    await expect(toggle).toBeDisabled()
    await userEvent.tab()
    await expect(toggle).not.toHaveFocus()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => ({
    template: `<div style="display: flex; gap: 0.5rem">
  <button hnToggle type="button">Bold</button>
  <button hnToggle type="button" [pressed]="true">Italic</button>
</div>`,
  }),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div style="display: flex; gap: 1rem; padding: 0.5rem">
  <button hnToggle type="button">Bold</button>
  <button hnToggle type="button" [pressed]="true">Italic</button>
</div>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 12rem">
  <button hnToggle type="button"><ng-icon hnIconStart name="lucideStar" />Follow the Donaudampfschifffahrtsgesellschaft</button>
</div>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <button hnToggle type="button" [pressed]="true"><ng-icon hnIconStart name="lucideStar" />المفضلة</button>
</div>`,
  }),
}
