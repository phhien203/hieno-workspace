import { NgIcon, provideIcons } from '@ng-icons/core'
import {
  lucideArrowRight,
  lucideDownload,
  lucideTrash2,
} from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnButton, type HnButtonVariant } from './button'

// `disabled` is a host directive input, so it is not a member of the class.
type ButtonArgs = HnButton & {
  disabled: boolean
  variants: HnButtonVariant[]
}

const VARIANTS: HnButtonVariant[] = [
  'primary',
  'secondary',
  'supplementary',
  'clear',
  'success',
  'danger',
]

const meta: Meta<ButtonArgs> = {
  title: 'Components/Button',
  component: HnButton,
  // button.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnButton] })],
  // `isDisabled` is internal, and `variants` belongs to the examples.
  parameters: { controls: { exclude: ['isDisabled', 'variants'] } },
  argTypes: {
    variant: {
      control: 'select',
      options: VARIANTS,
    },
    size: { control: 'inline-radio', options: ['medium', 'small'] },
    disabled: {
      control: 'boolean',
      description: 'Whether the button is disabled.',
      table: {
        category: 'inputs',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
  },
}

export default meta

type Story = StoryObj<ButtonArgs>

const withIcons = moduleMetadata({
  imports: [NgIcon],
  providers: [provideIcons({ lucideArrowRight, lucideDownload, lucideTrash2 })],
})

// Storybook derives the example code from the source of a story, so templates are
// written in full and contain no expressions.

/** The most important action of a view. Use the controls to try each input. */
export const Primary: Story = {
  args: {
    variant: 'primary',
    size: 'medium',
    fullWidth: false,
    disabled: false,
  },
  render: (args) => ({
    props: args,
    template: `<button hnButton type="button" [variant]="variant" [size]="size" [fullWidth]="fullWidth" [disabled]="disabled">Save</button>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save' })
    const pressed = fn()
    button.addEventListener('click', pressed)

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
    await expect(pressed).toHaveBeenCalledTimes(1)
    await userEvent.keyboard(' ')
    await expect(pressed).toHaveBeenCalledTimes(2)
  },
}

/** An alternative to the primary action. */
export const Secondary: Story = {
  render: () => ({
    template: `<button hnButton type="button" variant="secondary">Save draft</button>`,
  }),
}

/** A less important action. HDS always gives this variant an icon. */
export const Supplementary: Story = {
  decorators: [withIcons],
  render: () => ({
    template: `<button hnButton type="button" variant="supplementary">
  <ng-icon hnIconStart name="lucideDownload" />
  Download
</button>`,
  }),
}

/** An action without emphasis, such as closing a view. */
export const Clear: Story = {
  render: () => ({
    template: `<button hnButton type="button" variant="clear">Cancel</button>`,
  }),
}

/** Confirms something, such as an approval. */
export const Success: Story = {
  render: () => ({
    template: `<button hnButton type="button" variant="success">Approve</button>`,
  }),
}

/** An action that destroys something. */
export const Danger: Story = {
  render: () => ({
    template: `<button hnButton type="button" variant="danger">Delete</button>`,
  }),
}

/** Every variant in the small size, for places with little room. */
export const Small: Story = {
  args: { variants: VARIANTS },
  render: (args) => ({
    props: args,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  @for (variant of variants; track variant) {
    <button hnButton type="button" [variant]="variant" size="small">{{ variant }}</button>
  }
</div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button')) {
      await expect(button).toHaveStyle({ minHeight: '44px' })
    }
  },
}

export const FullWidth: Story = {
  render: () => ({
    template: `<button hnButton type="button" fullWidth>Continue</button>`,
  }),
}

/** `hnIconStart` and `hnIconEnd` place an icon before or after the label. */
export const Icons: Story = {
  decorators: [withIcons],
  render: () => ({
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <button hnButton type="button">
    <ng-icon hnIconStart name="lucideDownload" />
    Download
  </button>
  <button hnButton type="button">
    Continue
    <ng-icon hnIconEnd name="lucideArrowRight" />
  </button>
  <button hnButton type="button" variant="danger" size="small">
    <ng-icon hnIconStart name="lucideTrash2" />
    Delete
  </button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    // The label alone names the button.
    await expect(
      within(canvasElement).getByRole('button', { name: 'Download' }),
    ).toBeVisible()
  },
}

/** Any element can be the icon. An SVG or image gets the right size by itself. */
export const OwnIcon: Story = {
  render: () => ({
    template: `<button hnButton type="button" variant="secondary">
  <svg hnIconStart viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2 22 20H2Z" />
  </svg>
  Our product
</button>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveStyle({
      height: '24px',
      width: '24px',
    })
  },
}

/** The button keeps focus, and the app ignores presses until it is ready. */
export const Loading: Story = {
  decorators: [moduleMetadata({ imports: [HnLoadingSpinner] })],
  render: () => ({
    template: `<button hnButton type="button" aria-disabled="true">
  <hn-loading-spinner hnIconStart size="small" [texts]="{ loading: 'Saving', finished: 'Saved' }" />
  Saving
</button>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Saving' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
  },
}

/** A link that looks like a button. Use it to go somewhere, not to do something. */
export const Link: Story = {
  render: () => ({
    template: `<a hnButton href="#services">Browse services</a>`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', {
      name: 'Browse services',
    })
    const followed = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', followed)

    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(followed).toHaveBeenCalledTimes(1)
  },
}

export const Hover: Story = {
  args: { variants: VARIANTS },
  parameters: { pseudo: { hover: true } },
  render: (args) => ({
    props: args,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  @for (variant of variants; track variant) {
    <button hnButton type="button" [variant]="variant">{{ variant }}</button>
  }
</div>`,
  }),
}

export const Focus: Story = {
  args: { variants: VARIANTS },
  parameters: { pseudo: { focusVisible: true } },
  render: (args) => ({
    props: args,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  @for (variant of variants; track variant) {
    <button hnButton type="button" [variant]="variant">{{ variant }}</button>
  }
</div>`,
  }),
}

export const Active: Story = {
  args: { variants: VARIANTS },
  parameters: { pseudo: { active: true } },
  render: (args) => ({
    props: args,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  @for (variant of variants; track variant) {
    <button hnButton type="button" [variant]="variant">{{ variant }}</button>
  }
</div>`,
  }),
}

export const Disabled: Story = {
  args: { variants: VARIANTS },
  render: (args) => ({
    props: args,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  @for (variant of variants; track variant) {
    <button hnButton type="button" [variant]="variant" disabled>{{ variant }}</button>
  }
</div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button')) {
      await expect(button).toBeDisabled()
    }
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A disabled link cannot be followed or reached by keyboard. */
export const DisabledLink: Story = {
  render: () => ({
    template: `<a hnButton href="#services" disabled>Browse services</a>`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', {
      name: 'Browse services',
    })
    await expect(link).toHaveAttribute('aria-disabled', 'true')

    await userEvent.tab()
    await expect(link).not.toHaveFocus()
    await expect(link).toHaveStyle({ pointerEvents: 'none' })
  },
}

/** Icons change sides. Choose or mirror directional icons, such as arrows, in the app. */
export const RightToLeft: Story = {
  decorators: [withIcons],
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <button hnButton type="button">
    <ng-icon hnIconStart name="lucideDownload" />
    تنزيل
  </button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('.hn-button-icon')
    const label = canvasElement.querySelector('.hn-button-label')
    await expect(icon?.getBoundingClientRect().left).toBeGreaterThan(
      label?.getBoundingClientRect().right ?? Infinity,
    )
  },
}

/** A long label wraps, and the button grows. */
export const LongLabel: Story = {
  render: () => ({
    template: `<div style="inline-size: 14rem">
  <button hnButton type="button">
    Send the application and continue to the next step
  </button>
</div>`,
  }),
}
