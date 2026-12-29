import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideArrowRight, lucideUser } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnTag } from './tag'

const meta: Meta<HnTag> = {
  title: 'Components/Tag',
  component: HnTag,
  // tag.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnTag] })],
  argTypes: { size: { control: 'inline-radio', options: ['small', 'large'] } },
}

export default meta

type Story = StoryObj<HnTag>

/** On a `<span>`, a tag only informs. */
export const Default: Story = {
  args: { size: 'small', removable: false },
  render: (args) => ({
    props: args,
    template: `<span hnTag [size]="size" [removable]="removable">Music</span>`,
  }),
  play: async ({ canvasElement }) => {
    const tag = within(canvasElement).getByText('Music').closest('.hn-tag')
    await expect(tag).toHaveStyle({ minHeight: '32px' })
    await userEvent.tab()
    await expect(tag).not.toHaveFocus()
  },
}

/** On an `<a>`, a tag goes somewhere. */
export const Link: Story = {
  render: () => ({ template: `<a hnTag href="#music">Music</a>` }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Music' })
    const followed = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', followed)
    await expect(link).toHaveStyle({ textDecorationLine: 'underline' })

    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(followed).toHaveBeenCalledTimes(1)
  },
}

/** On a `<button>`, a tag does something. */
export const Action: Story = {
  render: () => ({
    template: `<button hnTag type="button">Show films</button>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    const pressed = fn()
    button.addEventListener('click', pressed)

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter} ')
    await expect(pressed).toHaveBeenCalledTimes(2)
  },
}

/** A button that removes the tag has a cross, and a name that says what it does. */
export const Removable: Story = {
  render: () => ({
    template: `<ul aria-label="Chosen subjects" style="display: flex; flex-wrap: wrap; gap: 1rem; list-style: none; margin: 0; padding: 0">
  <li><button hnTag type="button" removable aria-label="Remove Music">Music</button></li>
  <li><button hnTag type="button" removable aria-label="Remove Films">Films</button></li>
</ul>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Remove Music' }),
    ).toHaveTextContent('Music')
  },
}

export const Large: Story = {
  render: () => ({
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <span hnTag size="large">Music</span>
  <a hnTag size="large" href="#music">Music</a>
  <button hnTag size="large" type="button" removable aria-label="Remove Music">Music</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button')).toHaveStyle({
      minHeight: '48px',
    })
  },
}

/** `hnIconStart` and `hnIconEnd` place decorative icons. */
export const Icons: Story = {
  decorators: [
    moduleMetadata({
      imports: [NgIcon],
      providers: [provideIcons({ lucideArrowRight, lucideUser })],
    }),
  ],
  render: () => ({
    template: `<div style="align-items: center; display: flex; flex-wrap: wrap; gap: 1rem">
  <span hnTag><ng-icon hnIconStart name="lucideUser" />Adults</span>
  <a hnTag size="large" href="#events">Events<ng-icon hnIconEnd name="lucideArrowRight" /></a>
</div>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <a hnTag href="#music">Music</a>
  <button hnTag type="button">Show films</button>
  <button hnTag type="button" removable aria-label="Remove Books">Books</button>
</div>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <a hnTag href="#music">Music</a>
  <button hnTag type="button">Show films</button>
  <button hnTag type="button" removable aria-label="Remove Books">Books</button>
</div>`,
  }),
}

export const Disabled: Story = {
  render: () => ({
    template: `<button hnTag type="button" removable disabled aria-label="Remove Music">Music</button>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button')).toBeDisabled()
  },
}

/** A long text wraps. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 12rem">
  <button hnTag type="button" removable aria-label="Remove Music for children and young people">Music for children and young people</button>
</div>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <button hnTag type="button" removable aria-label="إزالة موسيقى">موسيقى</button>
</div>`,
  }),
}
