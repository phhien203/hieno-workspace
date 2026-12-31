import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight, Download, Trash2 } from 'lucide-react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnLoadingSpinner } from '@hieno/react/loading-spinner'
import { HnButton, type HnButtonVariant } from '@hieno/react/button'

const VARIANTS: HnButtonVariant[] = [
  'primary',
  'secondary',
  'supplementary',
  'clear',
  'success',
  'danger',
]

const meta: Meta<typeof HnButton> = {
  title: 'Components/Button',
  component: HnButton,
  // button.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'inline-radio', options: ['medium', 'small'] },
    disabled: { control: 'boolean' },
    iconStart: { control: false },
    iconEnd: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof HnButton>

/** The most important action of a view. Use the controls to try each prop. */
export const Primary: Story = {
  args: {
    variant: 'primary',
    size: 'medium',
    fullWidth: false,
    disabled: false,
    children: 'Save',
  },
  render: (args) => <HnButton type="button" {...args} />,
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
  render: () => (
    <HnButton type="button" variant="secondary">
      Save draft
    </HnButton>
  ),
}

/** A less important action. HDS always gives this variant an icon. */
export const Supplementary: Story = {
  render: () => (
    <HnButton type="button" variant="supplementary" iconStart={<Download />}>
      Download
    </HnButton>
  ),
}

/** An action without emphasis, such as closing a view. */
export const Clear: Story = {
  render: () => (
    <HnButton type="button" variant="clear">
      Cancel
    </HnButton>
  ),
}

/** Confirms something, such as an approval. */
export const Success: Story = {
  render: () => (
    <HnButton type="button" variant="success">
      Approve
    </HnButton>
  ),
}

/** An action that destroys something. */
export const Danger: Story = {
  render: () => (
    <HnButton type="button" variant="danger">
      Delete
    </HnButton>
  ),
}

/** Every variant in the small size, for places with little room. */
export const Small: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      {VARIANTS.map((variant) => (
        <HnButton key={variant} type="button" variant={variant} size="small">
          {variant}
        </HnButton>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button')) {
      await expect(button).toHaveStyle({ minHeight: '44px' })
    }
  },
}

export const FullWidth: Story = {
  render: () => (
    <HnButton type="button" fullWidth>
      Continue
    </HnButton>
  ),
}

/** `iconStart` and `iconEnd` place an icon before or after the label. */
export const Icons: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <HnButton type="button" iconStart={<Download />}>
        Download
      </HnButton>
      <HnButton type="button" iconEnd={<ArrowRight />}>
        Continue
      </HnButton>
      <HnButton
        type="button"
        variant="danger"
        size="small"
        iconStart={<Trash2 />}
      >
        Delete
      </HnButton>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // The label alone names the button.
    await expect(
      within(canvasElement).getByRole('button', { name: 'Download' }),
    ).toBeVisible()
  },
}

/** Any element can be the icon. An SVG or image gets the right size by itself. */
export const OwnIcon: Story = {
  render: () => (
    <HnButton
      type="button"
      variant="secondary"
      iconStart={
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2 22 20H2Z" />
        </svg>
      }
    >
      Our product
    </HnButton>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveStyle({
      height: '24px',
      width: '24px',
    })
  },
}

/** The button keeps focus, and the app ignores presses until it is ready. */
export const Loading: Story = {
  render: () => (
    <HnButton
      type="button"
      aria-disabled="true"
      iconStart={
        <HnLoadingSpinner
          size="small"
          texts={{ loading: 'Saving', finished: 'Saved' }}
        />
      }
    >
      Saving
    </HnButton>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Saving' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
  },
}

/** A link that looks like a button. Use it to go somewhere, not to do something. */
export const Link: Story = {
  render: () => (
    <HnButton render={<a href="#services" />}>Browse services</HnButton>
  ),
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

const allVariants: Story['render'] = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
    {VARIANTS.map((variant) => (
      <HnButton key={variant} type="button" variant={variant}>
        {variant}
      </HnButton>
    ))}
  </div>
)

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: allVariants,
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: allVariants,
}

export const Active: Story = {
  globals: { pseudo: { active: true } },
  render: allVariants,
}

export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      {VARIANTS.map((variant) => (
        <HnButton key={variant} type="button" variant={variant} disabled>
          {variant}
        </HnButton>
      ))}
    </div>
  ),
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
  render: () => (
    <HnButton render={<a href="#services" />} disabled>
      Browse services
    </HnButton>
  ),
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
  render: () => (
    <div dir="rtl" lang="ar">
      <HnButton type="button" iconStart={<Download />}>
        تنزيل
      </HnButton>
    </div>
  ),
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
  render: () => (
    <div style={{ inlineSize: '14rem' }}>
      <HnButton type="button">
        Send the application and continue to the next step
      </HnButton>
    </div>
  ),
}
