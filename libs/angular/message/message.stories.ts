import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnAvatar } from '@hieno/angular/avatar'
import { HnBubble } from '@hieno/angular/bubble'
import { HnButton } from '@hieno/angular/button'
import {
  HnMessage,
  HnMessageAvatar,
  HnMessageFooter,
  HnMessageGroup,
  HnMessageHeader,
} from './message'

const meta: Meta<HnMessage> = {
  title: 'Components/Message',
  component: HnMessage,
  subcomponents: {
    HnMessageGroup,
    HnMessageAvatar,
    HnMessageHeader,
    HnMessageFooter,
  },
  // message.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnAvatar,
        HnBubble,
        HnButton,
        HnMessage,
        HnMessageAvatar,
        HnMessageFooter,
        HnMessageGroup,
        HnMessageHeader,
      ],
    }),
  ],
  argTypes: { side: { control: 'inline-radio', options: ['start', 'end'] } },
}

export default meta

type Story = StoryObj<HnMessage>

/** Use the control to move the message. */
export const Default: Story = {
  args: { side: 'start' },
  render: (args) => ({
    props: args,
    template: `<hn-message [side]="side">
  <hn-avatar hnMessageAvatar name="Tove Jansson" />
  <p hnMessageHeader>Tove Jansson, 10.24</p>
  <p hnBubble>The library is open until 20.00 today.</p>
  <p hnMessageFooter>Edited</p>
</hn-message>`,
  }),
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
  render: () => ({
    template: `<div style="display: grid; gap: 1.5rem">
  <hn-message>
    <hn-avatar hnMessageAvatar name="Tove Jansson" />
    <p hnMessageHeader>Tove Jansson, 10.24</p>
    <p hnBubble>The library is open until 20.00 today.</p>
  </hn-message>
  <hn-message side="end">
    <p hnMessageHeader visuallyHidden>You, 10.26</p>
    <p hnBubble variant="primary">Thank you! Can I return a book there?</p>
    <p hnMessageFooter>Read</p>
  </hn-message>
</div>`,
  }),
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
  render: () => ({
    template: `<div hnMessageGroup>
  <hn-message>
    <p hnMessageHeader>Tove Jansson, 10.24</p>
    <p hnBubble>The library is open until 20.00 today.</p>
  </hn-message>
  <hn-message>
    <p hnMessageHeader visuallyHidden>Tove Jansson, 10.25</p>
    <p hnBubble>You can also return books at night.</p>
  </hn-message>
  <hn-message>
    <hn-avatar hnMessageAvatar name="Tove Jansson" />
    <p hnMessageHeader visuallyHidden>Tove Jansson, 10.25</p>
    <p hnBubble>The box is next to the door.</p>
  </hn-message>
</div>`,
  }),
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
  render: () => ({
    template: `<hn-message>
  <p hnMessageHeader>Assistant</p>
  <p>You can apply for a place in daycare at any time. Apply at least four months before your child starts.</p>
  <ul>
    <li>Fill in the application.</li>
    <li>Add a certificate of your work or studies.</li>
  </ul>
  <div hnMessageFooter>
    <button hnButton type="button" size="small" variant="supplementary">Copy</button>
  </div>
</hn-message>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1.5rem; inline-size: 16rem">
  <hn-message>
    <hn-avatar hnMessageAvatar name="Tove Jansson" />
    <p hnMessageHeader>Tove Marika Jansson-Lebensmittelversicherungsgesellschaft</p>
    <p hnBubble>https://example.com/a-very-long-address-without-any-space-in-it</p>
  </hn-message>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const message = canvasElement.querySelector('.hn-message')
    await expect(message?.scrollWidth).toBe(message?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="display: grid; gap: 1.5rem">
  <hn-message>
    <hn-avatar hnMessageAvatar name="ليلى" />
    <p hnMessageHeader>ليلى</p>
    <p hnBubble>المكتبة مفتوحة اليوم</p>
  </hn-message>
  <hn-message side="end">
    <p hnMessageHeader visuallyHidden>أنت</p>
    <p hnBubble variant="primary">شكرا</p>
  </hn-message>
</div>`,
  }),
}
