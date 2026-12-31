import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnBubble } from '@hieno/angular/bubble'
import { HnButton } from '@hieno/angular/button'
import { HnMarker } from '@hieno/angular/marker'
import { HnMessage, HnMessageHeader } from '@hieno/angular/message'
import { HnMessageScroller, HnMessageScrollerItem } from './message-scroller'

const MESSAGES = Array.from({ length: 8 }, (_, index) => ({
  id: `message-${index + 1}`,
  own: index % 2 === 1,
  text:
    index % 2 === 1
      ? `Question ${(index + 1) / 2}`
      : `The library is open until 20.00 today. This is answer ${index / 2 + 1}.`,
}))

const meta: Meta<HnMessageScroller> = {
  title: 'Components/Message Scroller',
  component: HnMessageScroller,
  subcomponents: { HnMessageScrollerItem },
  // message-scroller.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnBubble,
        HnButton,
        HnMarker,
        HnMessage,
        HnMessageHeader,
        HnMessageScroller,
        HnMessageScrollerItem,
      ],
    }),
  ],
  parameters: { controls: { exclude: ['texts'] } },
  argTypes: {
    startAt: {
      control: 'inline-radio',
      options: ['start', 'end', 'last-anchor'],
    },
  },
}

export default meta

type Story = StoryObj<HnMessageScroller>

const atEnd = (area: HTMLElement) =>
  Math.abs(area.scrollHeight - area.clientHeight - area.scrollTop)

/** It opens at the latest message, and follows new ones while people are there. */
export const Default: Story = {
  args: { follow: true, startAt: 'end' },
  render: (args) => ({
    props: {
      ...args,
      messages: MESSAGES,
      add(this: { messages: typeof MESSAGES }) {
        const id = `message-${this.messages.length + 1}`
        this.messages = [...this.messages, { id, own: false, text: 'New' }]
      },
    },
    template: `<hn-message-scroller [follow]="follow" [startAt]="startAt" style="--hn-message-scroller-size: 20rem">
  <h2 hnMarker line hnMessageScrollerItem="today">Today</h2>
  @for (message of messages; track message.id) {
    <hn-message [hnMessageScrollerItem]="message.id" [side]="message.own ? 'end' : 'start'">
      <p hnMessageHeader>{{ message.own ? 'You' : 'Tove' }}</p>
      <p hnBubble [variant]="message.own ? 'primary' : 'tertiary'">{{ message.text }}</p>
    </hn-message>
  }
</hn-message-scroller>
<button hnButton type="button" size="small" variant="secondary" (click)="add()">Add a message</button>`,
  }),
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

/** With `anchor` on the questions, people read a long answer from its start. */
export const Anchor: Story = {
  render: () => ({
    props: {
      messages: [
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
      ],
    },
    template: `<hn-message-scroller startAt="last-anchor" style="--hn-message-scroller-size: 16rem">
  @for (message of messages; track message.id) {
    <hn-message [hnMessageScrollerItem]="message.id" [anchor]="message.own" [side]="message.own ? 'end' : 'start'">
      <p hnMessageHeader>{{ message.own ? 'You' : 'Assistant' }}</p>
      <p hnBubble [variant]="message.own ? 'primary' : 'tertiary'">{{ message.text }}</p>
    </hn-message>
  }
</hn-message-scroller>`,
  }),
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

/** When people read something earlier, a button goes to the latest message. */
export const Earlier: Story = {
  render: () => ({
    props: { messages: MESSAGES },
    template: `<hn-message-scroller startAt="start" style="--hn-message-scroller-size: 20rem">
  @for (message of messages; track message.id) {
    <hn-message [hnMessageScrollerItem]="message.id" [side]="message.own ? 'end' : 'start'">
      <p hnMessageHeader>{{ message.own ? 'You' : 'Tove' }}</p>
      <p hnBubble [variant]="message.own ? 'primary' : 'tertiary'">{{ message.text }}</p>
    </hn-message>
  }
</hn-message-scroller>`,
  }),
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
  render: () => ({
    props: { messages: MESSAGES },
    template: `<hn-message-scroller startAt="start" style="--hn-message-scroller-size: 20rem">
  @for (message of messages; track message.id) {
    <hn-message [hnMessageScrollerItem]="message.id" [side]="message.own ? 'end' : 'start'">
      <p hnMessageHeader>{{ message.own ? 'You' : 'Tove' }}</p>
      <p hnBubble [variant]="message.own ? 'primary' : 'tertiary'">{{ message.text }}</p>
    </hn-message>
  }
</hn-message-scroller>`,
  }),
}

/** Without enough messages to scroll, it is not a stop for the keyboard. */
export const FewMessages: Story = {
  render: () => ({
    props: { messages: MESSAGES.slice(0, 1) },
    template: `<hn-message-scroller style="--hn-message-scroller-size: 12rem">
  @for (message of messages; track message.id) {
    <hn-message [hnMessageScrollerItem]="message.id" [side]="message.own ? 'end' : 'start'">
      <p hnMessageHeader>{{ message.own ? 'You' : 'Tove' }}</p>
      <p hnBubble [variant]="message.own ? 'primary' : 'tertiary'">{{ message.text }}</p>
    </hn-message>
  }
</hn-message-scroller>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region')).toHaveAttribute(
      'tabindex',
      '-1',
    )
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: {
      texts: { name: 'رسائل', latest: 'أحدث رسالة' },
      messages: ['a', 'b', 'c', 'd'],
    },
    template: `<div dir="rtl" lang="ar">
  <hn-message-scroller startAt="start" [texts]="texts" style="--hn-message-scroller-size: 14rem">
    @for (id of messages; track id) {
      <hn-message [hnMessageScrollerItem]="id">
        <p hnMessageHeader>ليلى</p>
        <p hnBubble>المكتبة مفتوحة اليوم</p>
      </hn-message>
    }
  </hn-message-scroller>
</div>`,
  }),
}
