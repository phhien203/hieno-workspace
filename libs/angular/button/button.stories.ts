import type { Meta, StoryObj } from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnButton } from './button'

// `disabled` is a host directive input, so it is not a member of the class.
type ButtonArgs = HnButton & { disabled: boolean; pressed: () => void }

const meta: Meta<ButtonArgs> = {
  title: 'Components/Button',
  component: HnButton,
  argTypes: {
    variant: { control: 'select', options: ['primary'] },
    disabled: {
      control: 'boolean',
      description: 'Whether the button is disabled.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
  },
}

export default meta

type Story = StoryObj<ButtonArgs>

export const Primary: Story = {
  args: {
    variant: 'primary',
    disabled: false,
    pressed: fn(),
  },
  argTypes: {
    pressed: { table: { disable: true } },
  },
  render: (args) => ({
    props: args,
    template: `<button hnButton type="button" [variant]="variant" [disabled]="disabled" (click)="pressed()">Save</button>`,
  }),
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save' })

    // The expected values are the temporary Brand and the HDS button size.
    await expect(button).toHaveStyle({
      backgroundColor: 'rgb(91, 42, 134)',
      color: 'rgb(255, 255, 255)',
      minHeight: '56px',
    })

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })

    await userEvent.keyboard('{Enter}')
    await expect(args.pressed).toHaveBeenCalledTimes(1)
  },
}
