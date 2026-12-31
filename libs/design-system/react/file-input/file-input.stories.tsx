import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { example, description } from '../.storybook/example'
import { AttachmentsField } from './examples/attachments-field'
import attachmentsFieldSource from './examples/attachments-field.tsx?raw'
import { HookFileInput } from './examples/hook-file-input'
import hookFileInputSource from './examples/hook-file-input.tsx?raw'
import { HnFileInput } from '@hieno/react/file-input'

const meta: Meta<typeof HnFileInput> = {
  title: 'Components/File Input',
  component: HnFileInput,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // file-input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnFileInput>

const file = (name: string, size: number) =>
  new File(['x'.repeat(size)], name, { type: 'application/pdf' })

// The same as what the browser does after people choose files. `userEvent.upload` makes the
// files of the input read-only, but the component changes them.
function choose(input: HTMLInputElement, ...files: File[]) {
  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  input.files = transfer.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
}
const LONG_NAME = [
  file('minutes_of_the_annual_meeting_of_the_association.pdf', 1),
]
const FILES = [file('application.pdf', 250_000), file('budget.pdf', 1_600_000)]

/** People choose files with the dialog of the browser, or drop them on the button. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput multiple />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText<HTMLInputElement>('Attachments')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(
      canvasElement.querySelector('.hn-file-input-button'),
    ).toHaveStyle({ outlineStyle: 'solid' })

    choose(input, FILES[0])
    await waitFor(() => expect(canvas.getAllByRole('listitem')).toHaveLength(1))
    choose(input, FILES[1])
    await waitFor(() => expect(canvas.getAllByRole('listitem')).toHaveLength(2))
    // The native input has the same files, for screen readers and native forms.
    await expect(input.files).toHaveLength(2)

    await userEvent.tab()
    const remove = canvas.getByRole('button', {
      name: 'Remove application.pdf',
    })
    await expect(remove).toHaveFocus()
    await expect(remove).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getAllByRole('listitem')).toHaveLength(1))
    await expect(
      canvas.getByRole('button', { name: 'Remove budget.pdf' }),
    ).toHaveFocus()
    await expect(input.files).toHaveLength(1)
    await userEvent.keyboard(' ')
    await waitFor(() => expect(canvas.queryByRole('listitem')).toBeNull())
    await expect(input).toHaveFocus()
  },
}

/** `dropArea` shows a larger area to drop files on. */
export const DropArea: Story = {
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput dropArea multiple />
    </HnField>
  ),
}

/** Each file has a button that removes it. */
export const Files: Story = {
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput multiple defaultValue={FILES} />
    </HnField>
  ),
}

/** A file of another type or above the size limit is not added. The message goes away with the next choice. */
export const Rejected: Story = {
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput multiple accept=".pdf" maxSize={1_000_000} />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText<HTMLInputElement>('Attachments')
    choose(
      input,
      new File(['x'], 'notes.txt', { type: 'text/plain' }),
      FILES[1],
    )
    await expect(
      await canvas.findByText(
        'notes.txt was not added. Choose a file of the type .pdf.',
      ),
    ).toBeVisible()
    await expect(canvas.getByText(/^budget.pdf was not added/)).toBeVisible()
    await expect(canvas.queryByRole('listitem')).toBeNull()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput multiple defaultValue={FILES} />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput multiple defaultValue={FILES} />
    </HnField>
  ),
}

export const Disabled: Story = {
  parameters: {
    a11y: {
      // WCAG has no contrast rule for a disabled control, but the check does not see that
      // the prompt belongs to the input.
      context: { exclude: ['.hn-file-input-prompt'] },
    },
  },
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput multiple disabled defaultValue={FILES} />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByLabelText('Attachments', { selector: 'input' }),
    ).toBeDisabled()
    for (const button of canvas.getAllByRole('button', { name: /^Remove/ })) {
      await waitFor(() => expect(button).toBeDisabled())
    }
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** Shows only the files. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Attachments</HnLabel>
      <HnFileInput multiple readOnly defaultValue={FILES} />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('list', { name: 'Attachments' }),
    ).toBeVisible()
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** A field with a rule of the app. */
export const Invalid: Story = {
  ...example(attachmentsFieldSource),
  render: () => <AttachmentsField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText<HTMLInputElement>('Attachments')
    await userEvent.tab()
    await userEvent.tab()
    const message = 'Add at least one file'
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await waitFor(() => expect(description(input)).toContain(message))
  },
}

/** A field for one file, with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFileInputSource),
  render: () => <HookFileInput />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('Choose a file')).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** A long name wraps, and the button to remove the file keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>
          Attachments of the association that applies for support
        </HnLabel>
        <HnFileInput dropArea multiple defaultValue={LONG_NAME} />
        <HnHelperText>
          You can add more files later in the settings of the association.
        </HnHelperText>
      </HnField>
    </div>
  ),
}

/** The texts are a prop of the component. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>المرفقات</HnLabel>
        <HnFileInput
          dropArea
          multiple
          defaultValue={FILES}
          texts={{
            chooseSeveral: 'اختيار ملفات',
            drop: 'أسقط الملفات هنا، أو',
            remove: (name) => `إزالة ${name}`,
          }}
        />
      </HnField>
    </div>
  ),
}
