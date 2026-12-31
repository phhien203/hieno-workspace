import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight, User } from 'lucide-react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnTag } from '@hieno/react/tag'

const meta: Meta<typeof HnTag> = {
  title: 'Components/Tag',
  component: HnTag,
  // tag.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: { size: { control: 'inline-radio', options: ['small', 'large'] } },
}

export default meta

type Story = StoryObj<typeof HnTag>

/** By itself, a tag only informs. */
export const Default: Story = {
  args: { size: 'small', removable: false },
  render: (args) => <HnTag {...args}>Music</HnTag>,
  play: async ({ canvasElement }) => {
    const tag = within(canvasElement).getByText('Music').closest('.hn-tag')
    await expect(tag).toHaveStyle({ minHeight: '32px' })
    await userEvent.tab()
    await expect(tag).not.toHaveFocus()
  },
}

/** On an `<a>`, a tag goes somewhere. */
export const Link: Story = {
  render: () => <HnTag render={<a href="#music" />}>Music</HnTag>,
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
  render: () => <HnTag render={<button type="button" />}>Show films</HnTag>,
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
  render: () => (
    <ul
      aria-label="Chosen subjects"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        listStyle: 'none',
        margin: 0,
        padding: 0,
      }}
    >
      <li>
        <HnTag
          render={<button type="button" />}
          removable
          aria-label="Remove Music"
        >
          Music
        </HnTag>
      </li>
      <li>
        <HnTag
          render={<button type="button" />}
          removable
          aria-label="Remove Films"
        >
          Films
        </HnTag>
      </li>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Remove Music' }),
    ).toHaveTextContent('Music')
  },
}

export const Large: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <HnTag size="large">Music</HnTag>
      <HnTag render={<a href="#music" />} size="large">
        Music
      </HnTag>
      <HnTag
        render={<button type="button" />}
        size="large"
        removable
        aria-label="Remove Music"
      >
        Music
      </HnTag>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button')).toHaveStyle({
      minHeight: '48px',
    })
  },
}

/** `iconStart` and `iconEnd` place decorative icons. */
export const Icons: Story = {
  render: () => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
      }}
    >
      <HnTag iconStart={<User />}>Adults</HnTag>
      <HnTag
        render={<a href="#events" />}
        iconEnd={<ArrowRight />}
        size="large"
      >
        Events
      </HnTag>
    </div>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <HnTag render={<a href="#music" />}>Music</HnTag>
      <HnTag render={<button type="button" />}>Show films</HnTag>
      <HnTag
        render={<button type="button" />}
        removable
        aria-label="Remove Books"
      >
        Books
      </HnTag>
    </div>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <HnTag render={<a href="#music" />}>Music</HnTag>
      <HnTag render={<button type="button" />}>Show films</HnTag>
      <HnTag
        render={<button type="button" />}
        removable
        aria-label="Remove Books"
      >
        Books
      </HnTag>
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <HnTag
      render={<button type="button" disabled />}
      removable
      aria-label="Remove Music"
    >
      Music
    </HnTag>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button')).toBeDisabled()
  },
}

/** A long text wraps. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '12rem' }}>
      <HnTag
        render={<button type="button" />}
        removable
        aria-label="Remove Music for children and young people"
      >
        Music for children and young people
      </HnTag>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnTag
        render={<button type="button" />}
        removable
        aria-label="إزالة موسيقى"
      >
        موسيقى
      </HnTag>
    </div>
  ),
}
