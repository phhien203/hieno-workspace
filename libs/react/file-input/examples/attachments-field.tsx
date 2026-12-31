import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnFileInput } from '@hieno/react/file-input'

export function AttachmentsField() {
  return (
    <HnField
      validate={(value) => (value ? undefined : 'Add at least one file')}
    >
      <HnLabel>Attachments</HnLabel>
      <HnFileInput
        name="attachments"
        multiple
        accept=".pdf,.png"
        maxSize={1024 * 1024}
      />
      <HnFieldError />
      <HnHelperText>PDF or PNG files of at most 1 MB each.</HnHelperText>
    </HnField>
  )
}
