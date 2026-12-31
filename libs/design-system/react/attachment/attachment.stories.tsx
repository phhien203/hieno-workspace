import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnProgress } from '@hieno/react/progress'
import {
  HnAttachment,
  HnAttachmentActions,
  HnAttachmentContent,
  HnAttachmentGroup,
  HnAttachmentMedia,
  HnAttachmentName,
  HnAttachmentText,
} from '@hieno/react/attachment'

const IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'%3E%3Cpath fill='%23cfe3f5' d='M0 0h160v90H0z'/%3E%3Cpath fill='%23335c43' d='m0 55 40-30 35 30 30-20 55 25v30H0z'/%3E%3C/svg%3E"

const meta: Meta<typeof HnAttachment> = {
  title: 'Components/Attachment',
  component: HnAttachment,
  subcomponents: {
    HnAttachmentGroup,
    HnAttachmentMedia,
    HnAttachmentContent,
    HnAttachmentName,
    HnAttachmentText,
    HnAttachmentActions,
  },
  // attachment.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    layout: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    state: { control: 'inline-radio', options: ['done', 'uploading', 'error'] },
  },
}

export default meta

type Story = StoryObj<typeof HnAttachment>

/** People can press the whole attachment to open the file. */
export const Default: Story = {
  args: { state: 'done', layout: 'horizontal' },
  render: (args) => (
    <HnAttachment {...args}>
      <HnAttachmentMedia />
      <HnAttachmentContent>
        <HnAttachmentName render={<a href="#file" />}>
          Application.pdf
        </HnAttachmentName>{' '}
        <HnAttachmentText>PDF, 140 kB</HnAttachmentText>
      </HnAttachmentContent>
      <HnAttachmentActions>
        <HnButton
          type="button"
          size="small"
          variant="supplementary"
          aria-label="Remove Application.pdf"
        >
          Remove
        </HnButton>
      </HnAttachmentActions>
    </HnAttachment>
  ),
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
  render: () => (
    <HnAttachmentGroup aria-label="Attachments">
      <HnAttachment render={<li />}>
        <HnAttachmentMedia />
        <HnAttachmentContent>
          <HnAttachmentName>Application.pdf</HnAttachmentName>{' '}
          <HnAttachmentText>PDF, 140 kB</HnAttachmentText>
        </HnAttachmentContent>
      </HnAttachment>
      <HnAttachment render={<li />} state="uploading">
        <HnAttachmentMedia />
        <HnAttachmentContent>
          <HnAttachmentName>Certificate.pdf</HnAttachmentName>{' '}
          <HnAttachmentText>Uploading, 40%</HnAttachmentText>
          <HnProgress value={40} aria-label="Certificate.pdf" />
        </HnAttachmentContent>
      </HnAttachment>
      <HnAttachment render={<li />} state="error">
        <HnAttachmentMedia />
        <HnAttachmentContent>
          <HnAttachmentName>Video.mov</HnAttachmentName>{' '}
          <HnAttachmentText>The file is larger than 10 MB</HnAttachmentText>
        </HnAttachmentContent>
      </HnAttachment>
    </HnAttachmentGroup>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', {
      name: 'Attachments',
    })
    await expect(within(list).getAllByRole('listitem')).toHaveLength(3)
  },
}

export const Images: Story = {
  render: () => (
    <HnAttachmentGroup aria-label="Photos">
      <HnAttachment render={<li />}>
        <HnAttachmentMedia>
          <img alt="" src={IMAGE} />
        </HnAttachmentMedia>
        <HnAttachmentContent>
          <HnAttachmentName render={<a href="#lake" />}>
            Lake.jpg
          </HnAttachmentName>{' '}
          <HnAttachmentText>JPG, 2 MB</HnAttachmentText>
        </HnAttachmentContent>
      </HnAttachment>
      <HnAttachment render={<li />} layout="vertical">
        <HnAttachmentMedia>
          <img alt="" src={IMAGE} />
        </HnAttachmentMedia>
        <HnAttachmentContent>
          <HnAttachmentName render={<a href="#lake" />}>
            Lake.jpg
          </HnAttachmentName>{' '}
          <HnAttachmentText>JPG, 2 MB</HnAttachmentText>
        </HnAttachmentContent>
      </HnAttachment>
    </HnAttachmentGroup>
  ),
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
  render: () => (
    <HnAttachment>
      <HnAttachmentMedia />
      <HnAttachmentContent>
        <HnAttachmentName render={<button type="button" disabled />}>
          Application.pdf
        </HnAttachmentName>{' '}
        <HnAttachmentText>We are checking the file</HnAttachmentText>
      </HnAttachmentContent>
    </HnAttachment>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '14rem' }}>
      <HnAttachment>
        <HnAttachmentMedia />
        <HnAttachmentContent>
          <HnAttachmentName>
            Lebensmittelversicherungsgesellschaft_2026_final.pdf
          </HnAttachmentName>{' '}
          <HnAttachmentText>PDF, 140 kB</HnAttachmentText>
        </HnAttachmentContent>
      </HnAttachment>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const attachment = canvasElement.querySelector('.hn-attachment')
    await expect(attachment?.scrollWidth).toBe(attachment?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnAttachment>
        <HnAttachmentMedia />
        <HnAttachmentContent>
          <HnAttachmentName render={<a href="#file" />}>
            طلب.pdf
          </HnAttachmentName>{' '}
          <HnAttachmentText>صفحتان</HnAttachmentText>
        </HnAttachmentContent>
        <HnAttachmentActions>
          <HnButton type="button" size="small" variant="supplementary">
            حذف
          </HnButton>
        </HnAttachmentActions>
      </HnAttachment>
    </div>
  ),
}
