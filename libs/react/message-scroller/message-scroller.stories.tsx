import type { Meta, StoryObj } from '@storybook/react-vite'
import { type CSSProperties, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnBubble } from '@hieno/react/bubble'
import { HnButton } from '@hieno/react/button'
import { HnMarker } from '@hieno/react/marker'
import {
  HnMessage,
  HnMessageContent,
  HnMessageHeader,
} from '@hieno/react/message'
import {
  HnMessageScroller,
  HnMessageScrollerItem,
} from '@hieno/react/message-scroller'

const MESSAGES = Array.from({ length: 8 }, (_, index) => ({
  id: `message-${index + 1}`,
  own: index % 2 === 1,
  text:
    index % 2 === 1
      ? `Question ${(index + 1) / 2}`
      : `The library is open until 20.00 today. This is answer ${index / 2 + 1}.`,
}))

const size = (value: string) =>
  ({ '--hn-message-scroller-size': value }) as CSSProperties

const ChatMessage = ({
  name,
  own,
  text,
}: {
  name: string
  own: boolean
  text: string
}) => (
  <HnMessage side={own ? 'end' : 'start'}>
    <HnMessageContent>
      <HnMessageHeader>{own ? 'You' : name}</HnMessageHeader>
      <HnBubble render={<p />} variant={own ? 'primary' : 'tertiary'}>
        {text}
      </HnBubble>
    </HnMessageContent>
  </HnMessage>
)

const meta: Meta<typeof HnMessageScroller> = {
  title: 'Components/Message Scroller',
  component: HnMessageScroller,
  subcomponents: { HnMessageScrollerItem },
  // message-scroller.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['actionsRef', 'texts'] } },
  argTypes: {
    startAt: {
      control: 'inline-radio',
      options: ['start', 'end', 'last-anchor'],
    },
  },
}

export default meta

type Story = StoryObj<typeof HnMessageScroller>

const atEnd = (area: HTMLElement) =>
  Math.abs(area.scrollHeight - area.clientHeight - area.scrollTop)

/** It opens at the latest message, and follows new ones while people are there. */
export const Default: Story = {
  args: { follow: true, startAt: 'end' },
  render: function Conversation(args) {
    const [messages, setMessages] = useState(MESSAGES)
    const add = () =>
      setMessages((all) => [
        ...all,
        { id: `message-${all.length + 1}`, own: false, text: 'New' },
      ])
    return (
      <>
        <HnMessageScroller {...args} style={size('20rem')}>
          <HnMessageScrollerItem messageId="today">
            <HnMarker render={<h2 />} line>
              Today
            </HnMarker>
          </HnMessageScrollerItem>
          {messages.map(({ id, own, text }) => (
            <HnMessageScrollerItem key={id} messageId={id}>
              <ChatMessage name="Tove" own={own} text={text} />
            </HnMessageScrollerItem>
          ))}
        </HnMessageScroller>
        <HnButton type="button" size="small" variant="secondary" onClick={add}>
          Add a message
        </HnButton>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const area = canvas.getByRole('region', { name: 'Messages' })
    await waitFor(() => expect(area.scrollTop).toBeGreaterThan(0))
    await waitFor(() => expect(atEnd(area)).toBeLessThanOrEqual(1))
    await expect(canvas.getByRole('log')).toBeVisible()

    const add = canvas.getByRole('button', { name: 'Add a message' })
    await userEvent.click(add)
    await canvas.findByText('New')
    await waitFor(() => expect(atEnd(area)).toBeLessThanOrEqual(1))
    add.blur()
  },
}

const ANSWERS = [
  { id: 'question-1', own: true, text: 'Is the library open today?' },
  { id: 'answer-1', own: false, text: 'Yes, until 20.00.' },
  { id: 'question-2', own: true, text: 'How do I get a card?' },
  {
    id: 'answer-2',
    own: false,
    text: 'Come to any library with your passport or identity card. '.repeat(
      12,
    ),
  },
]

/** With `anchor` on the questions, people read a long answer from its start. */
export const Anchor: Story = {
  render: () => (
    <HnMessageScroller startAt="last-anchor" style={size('16rem')}>
      {ANSWERS.map(({ id, own, text }) => (
        <HnMessageScrollerItem key={id} messageId={id} anchor={own}>
          <ChatMessage name="Assistant" own={own} text={text} />
        </HnMessageScrollerItem>
      ))}
    </HnMessageScroller>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const area = canvas.getByRole('region', { name: 'Messages' })
    const question = canvas.getByText('How do I get a card?')
    await waitFor(() => expect(area.scrollTop).toBeGreaterThan(0))
    await waitFor(() => {
      const top =
        question.getBoundingClientRect().top - area.getBoundingClientRect().top
      expect(top).toBeGreaterThanOrEqual(0)
      expect(top).toBeLessThan(area.clientHeight / 2)
    })
    // One frame after it scrolls. The accessibility check comes next, and needs it.
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
  },
}

const fromTheStart: Story['render'] = () => (
  <HnMessageScroller startAt="start" style={size('20rem')}>
    {MESSAGES.map(({ id, own, text }) => (
      <HnMessageScrollerItem key={id} messageId={id}>
        <ChatMessage name="Tove" own={own} text={text} />
      </HnMessageScrollerItem>
    ))}
  </HnMessageScroller>
)

/** When people read something earlier, a button goes to the latest message. */
export const Earlier: Story = {
  render: fromTheStart,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const area = canvas.getByRole('region', { name: 'Messages' })
    const button = await canvas.findByRole('button', { name: 'Latest message' })
    await userEvent.click(button)
    await waitFor(() => expect(atEnd(area)).toBeLessThanOrEqual(1))
    await expect(area).toHaveFocus()
    await waitFor(() => expect(canvas.queryByRole('button')).toBeNull())

    // Back to where the story started, for the picture.
    area.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }))
    area.scrollTop = 0
    await canvas.findByRole('button', { name: 'Latest message' })
    area.blur()
  },
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: fromTheStart,
}

/** Without enough messages to scroll, it is not a stop for the keyboard. */
export const FewMessages: Story = {
  render: () => (
    <HnMessageScroller style={size('12rem')}>
      <HnMessageScrollerItem messageId="message-1">
        <ChatMessage
          name="Tove"
          own={false}
          text="The library is open until 20.00 today. This is answer 1."
        />
      </HnMessageScrollerItem>
    </HnMessageScroller>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region')).toHaveAttribute(
      'tabindex',
      '-1',
    )
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnMessageScroller
        startAt="start"
        texts={{ name: 'رسائل', latest: 'أحدث رسالة' }}
        style={size('14rem')}
      >
        {['a', 'b', 'c', 'd'].map((id) => (
          <HnMessageScrollerItem key={id} messageId={id}>
            <ChatMessage name="ليلى" own={false} text="المكتبة مفتوحة اليوم" />
          </HnMessageScrollerItem>
        ))}
      </HnMessageScroller>
    </div>
  ),
}
