import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideUser } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, waitFor, within } from 'storybook/test'
import { PHOTO } from '../.storybook/photo'
import { HnAvatar, HnAvatarImage } from './avatar'

const meta: Meta<HnAvatar> = {
  title: 'Components/Avatar',
  component: HnAvatar,
  subcomponents: { HnAvatarImage },
  // avatar.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnAvatar, HnAvatarImage] })],
  // `initials` is internal.
  parameters: { controls: { exclude: ['initials'] } },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<HnAvatar>

/** Without a photo, people see the initials. Use the controls to try each input. */
export const Default: Story = {
  args: { name: 'Ada Lovelace', size: 'medium' },
  render: (args) => ({
    props: args,
    template: `<hn-avatar [name]="name" [size]="size" />`,
  }),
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
  render: () => ({
    props: { photo: PHOTO },
    template: `<hn-avatar name="Ada Lovelace"><img hnAvatarImage [src]="photo"></hn-avatar>`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('img')).toBeVisible(),
    )
    await expect(within(canvasElement).getByText('AL')).not.toBeVisible()
  },
}

/** When the photo cannot load, the initials stay. */
export const BrokenPhoto: Story = {
  render: () => ({
    template: `<hn-avatar name="Ada Lovelace"><img hnAvatarImage src="data:image/png;base64,none"></hn-avatar>`,
  }),
  play: async ({ canvasElement }) => {
    const photo = canvasElement.querySelector('img')
    await waitFor(() => expect(photo?.complete).toBe(true))
    await expect(photo).not.toBeVisible()
    await expect(within(canvasElement).getByText('AL')).toBeVisible()
  },
}

export const Sizes: Story = {
  render: () => ({
    template: `<div style="align-items: center; display: flex; gap: 1rem">
  <hn-avatar name="Ada Lovelace" size="small" />
  <hn-avatar name="Ada Lovelace" />
  <hn-avatar name="Ada Lovelace" size="large" />
</div>`,
  }),
}

/** Other content, such as an icon, replaces the initials. */
export const Icon: Story = {
  decorators: [
    moduleMetadata({
      imports: [NgIcon],
      providers: [provideIcons({ lucideUser })],
    }),
  ],
  render: () => ({
    template: `<div style="align-items: center; display: flex; gap: 1rem">
  <hn-avatar name="Guest" size="small"><ng-icon name="lucideUser" /></hn-avatar>
  <hn-avatar name="Guest"><ng-icon name="lucideUser" /></hn-avatar>
  <hn-avatar name="Guest" size="large"><ng-icon name="lucideUser" /></hn-avatar>
</div>`,
  }),
}

/** Next to the name, the avatar is decoration. */
export const WithName: Story = {
  render: () => ({
    template: `<div style="align-items: center; display: flex; font-family: var(--hn-body-font-family); gap: 0.5rem">
  <hn-avatar name="Ada Lovelace" aria-hidden="true" />
  Ada Lovelace
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('img')).toBeNull()
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div style="align-items: center; display: flex; font-family: var(--hn-body-font-family); gap: 0.5rem">
    <hn-avatar name="ليلى حداد" aria-hidden="true" />
    ليلى حداد
  </div>
</div>`,
  }),
}
