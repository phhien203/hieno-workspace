import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { example, description } from '../.storybook/example'
import { AttachmentsField } from './examples/attachments-field'
import attachmentsFieldSource from './examples/attachments-field.ts?raw'
import { ReactiveFileInput } from './examples/reactive-file-input'
import reactiveFileInputSource from './examples/reactive-file-input.ts?raw'
import { HnFile } from './file'
import { HnFileInput } from './file-input'

const meta: Meta<HnFileInput> = {
  title: 'Components/File Input',
  component: HnFileInput,
  subcomponents: { HnFile, HnField, HnLabel, HnHelperText, HnFieldError },
  // file-input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnField, HnFile, HnFileInput, HnHelperText, HnLabel],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnFileInput>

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
const FILES = [file('application.pdf', 250_000), file('budget.pdf', 1_600_000)]

/** People choose files with the dialog of the browser, or drop them on the button. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input>
    <input type="file" hnFile multiple />
  </hn-file-input>
</hn-field>`,
  }),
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
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input dropArea>
    <input type="file" hnFile multiple />
  </hn-file-input>
</hn-field>`,
  }),
}

/** Each file has a button that removes it. */
export const Files: Story = {
  render: () => ({
    props: { chosen: FILES },
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input>
    <input type="file" hnFile multiple [value]="chosen" />
  </hn-file-input>
</hn-field>`,
  }),
}

/** A file of another type or above the size limit is not added. The message goes away with the next choice. */
export const Rejected: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input>
    <input type="file" hnFile multiple accept=".pdf" [maxSize]="1000000" />
  </hn-file-input>
</hn-field>`,
  }),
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
  parameters: { pseudo: { hover: true } },
  render: () => ({
    props: { chosen: FILES },
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input>
    <input type="file" hnFile multiple [value]="chosen" />
  </hn-file-input>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    props: { chosen: FILES },
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input>
    <input type="file" hnFile multiple [value]="chosen" />
  </hn-file-input>
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  parameters: {
    a11y: {
      // WCAG has no contrast rule for a disabled control, but the check does not see that
      // the prompt belongs to the input.
      context: { exclude: ['.hn-file-input-prompt'] },
    },
  },
  render: () => ({
    props: { chosen: FILES },
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input>
    <input type="file" hnFile multiple disabled [value]="chosen" />
  </hn-file-input>
</hn-field>`,
  }),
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

/** Shows only the files. With Signal Forms, use the `readonly()` rule. */
export const ReadOnly: Story = {
  render: () => ({
    props: { chosen: FILES },
    template: `<hn-field>
  <label hnLabel>Attachments</label>
  <hn-file-input>
    <input type="file" hnFile multiple readonly [value]="chosen" />
  </hn-file-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('list', { name: 'Attachments' }),
    ).toBeVisible()
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** A field with Signal Forms. */
export const Invalid: Story = {
  ...example(AttachmentsField, attachmentsFieldSource),
  render: () => ({
    template: `<app-attachments-field />`,
  }),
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

/** A field for one file, with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveFileInput, reactiveFileInputSource),
  render: () => ({
    template: `<app-reactive-file-input />`,
  }),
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
  render: () => ({
    props: {
      chosen: [file('minutes_of_the_annual_meeting_of_the_association.pdf', 1)],
    },
    template: `<div style="inline-size: 16rem">
<hn-field>
  <label hnLabel>Attachments of the association that applies for support</label>
  <hn-file-input dropArea>
    <input type="file" hnFile multiple [value]="chosen" />
  </hn-file-input>
  <hn-helper-text>You can add more files later in the settings of the association.</hn-helper-text>
</hn-field>
</div>`,
  }),
}

/** The texts are inputs of the component. */
export const RightToLeft: Story = {
  render: () => ({
    props: {
      chosen: FILES,
      texts: {
        chooseSeveral: 'اختيار ملفات',
        drop: 'أسقط الملفات هنا، أو',
        remove: (name: string) => `إزالة ${name}`,
      },
    },
    template: `<div dir="rtl" lang="ar">
<hn-field>
  <label hnLabel>المرفقات</label>
  <hn-file-input dropArea [texts]="texts">
    <input type="file" hnFile multiple [value]="chosen" />
  </hn-file-input>
</hn-field>
</div>`,
  }),
}
