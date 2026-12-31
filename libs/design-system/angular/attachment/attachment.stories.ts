import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnProgress } from '@hieno/angular/progress'
import {
  HnAttachment,
  HnAttachmentActions,
  HnAttachmentGroup,
  HnAttachmentMedia,
  HnAttachmentName,
  HnAttachmentText,
} from './attachment'

const IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'%3E%3Cpath fill='%23cfe3f5' d='M0 0h160v90H0z'/%3E%3Cpath fill='%23335c43' d='m0 55 40-30 35 30 30-20 55 25v30H0z'/%3E%3C/svg%3E"

const meta: Meta<HnAttachment> = {
  title: 'Components/Attachment',
  component: HnAttachment,
  subcomponents: {
    HnAttachmentGroup,
    HnAttachmentMedia,
    HnAttachmentName,
    HnAttachmentText,
    HnAttachmentActions,
  },
  // attachment.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnAttachment,
        HnAttachmentActions,
        HnAttachmentGroup,
        HnAttachmentMedia,
        HnAttachmentName,
        HnAttachmentText,
        HnButton,
        HnProgress,
      ],
    }),
  ],
  argTypes: {
    layout: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    state: { control: 'inline-radio', options: ['done', 'uploading', 'error'] },
  },
}

export default meta

type Story = StoryObj<HnAttachment>

/** People can press the whole attachment to open the file. */
export const Default: Story = {
  args: { state: 'done', layout: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `<div hnAttachment [state]="state" [layout]="layout">
  <a hnAttachmentName href="#file">Application.pdf</a>
  <span hnAttachmentText>PDF, 140 kB</span>
  <div hnAttachmentActions>
    <button hnButton type="button" size="small" variant="supplementary" aria-label="Remove Application.pdf">Remove</button>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const link = canvas.getByRole('link', { name: 'Application.pdf' })
    const opened = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', opened)

    // The point is on the icon, away from the text of the link.
    const box = (
      canvasElement.querySelector('.hn-attachment') as HTMLElement
    ).getBoundingClientRect()
    const target = canvasElement.ownerDocument.elementFromPoint(
      box.left + 5,
      box.top + 5,
    )
    await expect(target).toBe(link)
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link, '::after').outlineStyle).toBe('solid')
    await userEvent.keyboard('{Enter}')
    await expect(opened).toHaveBeenCalledTimes(1)

    const remove = canvas.getByRole('button', {
      name: 'Remove Application.pdf',
    })
    await userEvent.tab()
    await expect(remove).toHaveFocus()
    await userEvent.click(remove)
    await expect(opened).toHaveBeenCalledTimes(1)
    remove.blur()
  },
}

/** The text says the state too. */
export const States: Story = {
  render: () => ({
    template: `<ul hnAttachmentGroup aria-label="Attachments">
  <li hnAttachment>
    <span hnAttachmentName>Application.pdf</span>
    <span hnAttachmentText>PDF, 140 kB</span>
  </li>
  <li hnAttachment state="uploading">
    <span hnAttachmentName>Certificate.pdf</span>
    <span hnAttachmentText>Uploading, 40%</span>
    <progress hnProgress max="100" value="40" aria-label="Certificate.pdf"></progress>
  </li>
  <li hnAttachment state="error">
    <span hnAttachmentName>Video.mov</span>
    <span hnAttachmentText>The file is larger than 10 MB</span>
  </li>
</ul>`,
  }),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', {
      name: 'Attachments',
    })
    await expect(within(list).getAllByRole('listitem')).toHaveLength(3)
  },
}

export const Images: Story = {
  render: () => ({
    props: { image: IMAGE },
    template: `<ul hnAttachmentGroup aria-label="Photos">
  <li hnAttachment>
    <img hnAttachmentMedia alt="" [src]="image" />
    <a hnAttachmentName href="#lake">Lake.jpg</a>
    <span hnAttachmentText>JPG, 2 MB</span>
  </li>
  <li hnAttachment layout="vertical">
    <img hnAttachmentMedia alt="" [src]="image" />
    <a hnAttachmentName href="#lake">Lake.jpg</a>
    <span hnAttachmentText>JPG, 2 MB</span>
  </li>
</ul>`,
  }),
}

export const Hover: Story = {
  ...Default,
  globals: { pseudo: { hover: true } },
  play: undefined,
}

export const Focus: Story = {
  ...Default,
  globals: { pseudo: { focusVisible: true } },
  play: undefined,
}

/** People cannot open the file, for example while the app checks it. */
export const Disabled: Story = {
  render: () => ({
    template: `<div hnAttachment>
  <button hnAttachmentName type="button" disabled>Application.pdf</button>
  <span hnAttachmentText>We are checking the file</span>
</div>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 14rem">
  <div hnAttachment>
    <span hnAttachmentName>Lebensmittelversicherungsgesellschaft_2026_final.pdf</span>
    <span hnAttachmentText>PDF, 140 kB</span>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const attachment = canvasElement.querySelector('.hn-attachment')
    await expect(attachment?.scrollWidth).toBe(attachment?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnAttachment>
    <a hnAttachmentName href="#file">طلب.pdf</a>
    <span hnAttachmentText>صفحتان</span>
    <div hnAttachmentActions>
      <button hnButton type="button" size="small" variant="supplementary">حذف</button>
    </div>
  </div>
</div>`,
  }),
}
