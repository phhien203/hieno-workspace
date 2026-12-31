import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { HnBubble } from '@hieno/react/bubble'
import { HnButton } from '@hieno/react/button'
import {
  HnMessage,
  HnMessageAvatar,
  HnMessageContent,
  HnMessageFooter,
  HnMessageGroup,
  HnMessageHeader,
} from '@hieno/react/message'

const meta: Meta<typeof HnMessage> = {
  title: 'Components/Message',
  component: HnMessage,
  subcomponents: {
    HnMessageGroup,
    HnMessageAvatar,
    HnMessageContent,
    HnMessageHeader,
    HnMessageFooter,
  },
  // message.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: { side: { control: 'inline-radio', options: ['start', 'end'] } },
}

export default meta

type Story = StoryObj<typeof HnMessage>

/** Use the control to move the message. */
export const Default: Story = {
  args: { side: 'start' },
  render: (args) => (
    <HnMessage {...args}>
      <HnMessageAvatar name="Tove Jansson" />
      <HnMessageContent>
        <HnMessageHeader>Tove Jansson, 10.24</HnMessageHeader>
        <HnBubble render={<p />}>
          The library is open until 20.00 today.
        </HnBubble>
        <HnMessageFooter>Edited</HnMessageFooter>
      </HnMessageContent>
    </HnMessage>
  ),
  play: async ({ canvasElement }) => {
    const message = within(canvasElement).getByRole('article', {
      name: 'Tove Jansson, 10.24',
    })
    const avatar = message.querySelector('.hn-message-avatar')
    const bubble = message.querySelector('.hn-bubble')
    await expect(avatar?.getBoundingClientRect().right).toBeLessThan(
      bubble?.getBoundingClientRect().left ?? 0,
    )
  },
}

/** People see their own messages at the end. The header is there for screen readers. */
export const Conversation: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <HnMessage>
        <HnMessageAvatar name="Tove Jansson" />
        <HnMessageContent>
          <HnMessageHeader>Tove Jansson, 10.24</HnMessageHeader>
          <HnBubble render={<p />}>
            The library is open until 20.00 today.
          </HnBubble>
        </HnMessageContent>
      </HnMessage>
      <HnMessage side="end">
        <HnMessageContent>
          <HnMessageHeader visuallyHidden>You, 10.26</HnMessageHeader>
          <HnBubble render={<p />} variant="primary">
            Thank you! Can I return a book there?
          </HnBubble>
          <HnMessageFooter>Read</HnMessageFooter>
        </HnMessageContent>
      </HnMessage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const own = within(canvasElement).getByRole('article', {
      name: 'You, 10.26',
    })
    const bubble = own.querySelector('.hn-bubble')
    await expect(bubble?.getBoundingClientRect().right).toBe(
      own.getBoundingClientRect().right,
    )
  },
}

/** Only one message has the avatar and the name, and the others keep the space. */
export const Group: Story = {
  render: () => (
    <HnMessageGroup>
      <HnMessage>
        <HnMessageContent>
          <HnMessageHeader>Tove Jansson, 10.24</HnMessageHeader>
          <HnBubble render={<p />}>
            The library is open until 20.00 today.
          </HnBubble>
        </HnMessageContent>
      </HnMessage>
      <HnMessage>
        <HnMessageContent>
          <HnMessageHeader visuallyHidden>Tove Jansson, 10.25</HnMessageHeader>
          <HnBubble render={<p />}>
            You can also return books at night.
          </HnBubble>
        </HnMessageContent>
      </HnMessage>
      <HnMessage>
        <HnMessageAvatar name="Tove Jansson" />
        <HnMessageContent>
          <HnMessageHeader visuallyHidden>Tove Jansson, 10.25</HnMessageHeader>
          <HnBubble render={<p />}>The box is next to the door.</HnBubble>
        </HnMessageContent>
      </HnMessage>
    </HnMessageGroup>
  ),
  play: async ({ canvasElement }) => {
    const starts = [...canvasElement.querySelectorAll('.hn-bubble')].map(
      (bubble) => bubble.getBoundingClientRect().left,
    )
    await expect(starts).toHaveLength(3)
    await expect(new Set(starts).size).toBe(1)
  },
}

/** A long text, such as the answer of an assistant, is easier to read without a bubble. */
export const WithoutBubble: Story = {
  render: () => (
    <HnMessage>
      <HnMessageContent>
        <HnMessageHeader>Assistant</HnMessageHeader>
        <p>
          You can apply for a place in daycare at any time. Apply at least four
          months before your child starts.
        </p>
        <ul>
          <li>Fill in the application.</li>
          <li>Add a certificate of your work or studies.</li>
        </ul>
        <HnMessageFooter>
          <HnButton type="button" size="small" variant="supplementary">
            Copy
          </HnButton>
        </HnMessageFooter>
      </HnMessageContent>
    </HnMessage>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem', inlineSize: '16rem' }}>
      <HnMessage>
        <HnMessageAvatar name="Tove Jansson" />
        <HnMessageContent>
          <HnMessageHeader>
            Tove Marika Jansson-Lebensmittelversicherungsgesellschaft
          </HnMessageHeader>
          <HnBubble render={<p />}>
            https://example.com/a-very-long-address-without-any-space-in-it
          </HnBubble>
        </HnMessageContent>
      </HnMessage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const message = canvasElement.querySelector('.hn-message')
    await expect(message?.scrollWidth).toBe(message?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ display: 'grid', gap: '1.5rem' }}>
      <HnMessage>
        <HnMessageAvatar name="ليلى" />
        <HnMessageContent>
          <HnMessageHeader>ليلى</HnMessageHeader>
          <HnBubble render={<p />}>المكتبة مفتوحة اليوم</HnBubble>
        </HnMessageContent>
      </HnMessage>
      <HnMessage side="end">
        <HnMessageContent>
          <HnMessageHeader visuallyHidden>أنت</HnMessageHeader>
          <HnBubble render={<p />} variant="primary">
            شكرا
          </HnBubble>
        </HnMessageContent>
      </HnMessage>
    </div>
  ),
}
