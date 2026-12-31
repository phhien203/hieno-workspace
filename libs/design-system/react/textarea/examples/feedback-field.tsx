import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnTextarea } from '@hieno/react/textarea'

function checkLength(value: string) {
  return value.length > 500 ? 'Write at most 500 characters' : undefined
}

export function FeedbackField() {
  return (
    <HnField validate={checkLength}>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea name="feedback" rows={4} required />
      <HnFieldError texts={{ required: 'Write your feedback' }} />
      <HnHelperText>Do not include personal information.</HnHelperText>
    </HnField>
  )
}
