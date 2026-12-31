import type { Meta, StoryObj } from '@storybook/react-vite'
import { User } from 'lucide-react'
import { expect, waitFor, within } from 'storybook/test'
import { PHOTO } from '../.storybook/photo'
import { HnAvatar, HnAvatarFallback, HnAvatarImage } from '@hieno/react/avatar'

const meta: Meta<typeof HnAvatar> = {
  title: 'Components/Avatar',
  component: HnAvatar,
  subcomponents: { HnAvatarImage, HnAvatarFallback },
  // avatar.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<typeof HnAvatar>

/** Without a photo, people see the initials. Use the controls to try each prop. */
export const Default: Story = {
  args: { name: 'Ada Lovelace', size: 'medium' },
  render: (args) => <HnAvatar {...args} />,
  play: async ({ canvasElement }) => {
    const avatar = within(canvasElement).getByRole('img', {
      name: 'Ada Lovelace',
    })
    await expect(avatar).toHaveTextContent('AL')
    await expect(avatar).toHaveStyle({ height: '48px', width: '48px' })
  },
}

/** The initials disappear when the photo has loaded. */
export const Photo: Story = {
  render: () => (
    <HnAvatar name="Ada Lovelace">
      <HnAvatarImage src={PHOTO} />
      <HnAvatarFallback />
    </HnAvatar>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('img')).toBeVisible(),
    )
    await expect(within(canvasElement).getByText('AL')).not.toBeVisible()
  },
}

/** When the photo cannot load, the initials stay. */
export const BrokenPhoto: Story = {
  render: () => (
    <HnAvatar name="Ada Lovelace">
      <HnAvatarImage src="data:image/png;base64,none" />
      <HnAvatarFallback />
    </HnAvatar>
  ),
  play: async ({ canvasElement }) => {
    const photo = canvasElement.querySelector('img')
    await waitFor(() => expect(photo?.complete).toBe(true))
    await expect(photo).not.toBeVisible()
    await expect(within(canvasElement).getByText('AL')).toBeVisible()
  },
}

export const Sizes: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: '1rem' }}>
      <HnAvatar name="Ada Lovelace" size="small" />
      <HnAvatar name="Ada Lovelace" />
      <HnAvatar name="Ada Lovelace" size="large" />
    </div>
  ),
}

/** An icon in the fallback replaces the initials. */
export const Icon: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: '1rem' }}>
      <HnAvatar name="Guest" size="small">
        <HnAvatarFallback>
          <User />
        </HnAvatarFallback>
      </HnAvatar>
      <HnAvatar name="Guest">
        <HnAvatarFallback>
          <User />
        </HnAvatarFallback>
      </HnAvatar>
      <HnAvatar name="Guest" size="large">
        <HnAvatarFallback>
          <User />
        </HnAvatarFallback>
      </HnAvatar>
    </div>
  ),
}

/** Next to the name, the avatar is decoration. */
export const WithName: Story = {
  render: () => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '0.5rem',
      }}
    >
      <HnAvatar name="Ada Lovelace" aria-hidden="true" />
      Ada Lovelace
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('img')).toBeNull()
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          fontFamily: 'var(--hn-body-font-family)',
          gap: '0.5rem',
        }}
      >
        <HnAvatar name="ليلى حداد" aria-hidden="true" />
        ليلى حداد
      </div>
    </div>
  ),
}
