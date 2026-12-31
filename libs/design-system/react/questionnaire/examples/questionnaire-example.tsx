import { useState } from 'react'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import { HnQuestion, HnQuestionnaire } from '@hieno/react/questionnaire'
import { HnRadioButton } from '@hieno/react/radio-button'
import { HnSelectionGroup } from '@hieno/react/selection-group'
import { HnTextarea } from '@hieno/react/textarea'

export function QuestionnaireExample() {
  const [isSent, setIsSent] = useState(false)
  const [wish, setWish] = useState('')

  if (isSent) return <p role="status">Thank you!</p>

  return (
    <HnQuestionnaire
      onFinished={(answers) => {
        // Send the answers to your server here.
        setIsSent(answers.has('email'))
      }}
    >
      <HnQuestion>
        <HnSelectionGroup name="visit" required>
          <HnLegend>How do you usually visit us?</HnLegend>
          <HnField>
            <HnRadioButton value="library" />
            <HnLabel>At the library</HnLabel>
          </HnField>
          <HnField>
            <HnRadioButton value="online" />
            <HnLabel>At home, online</HnLabel>
          </HnField>
          <HnFieldError texts={{ required: 'Choose how you visit us' }} />
        </HnSelectionGroup>
      </HnQuestion>

      <HnQuestion optional onSkipped={() => setWish('')}>
        <HnField>
          <HnLabel>What can we do better?</HnLabel>
          <HnTextarea name="wish" value={wish} onValueChange={setWish} />
        </HnField>
      </HnQuestion>

      <HnQuestion>
        <HnField>
          <HnLabel>Email</HnLabel>
          <HnInput name="email" type="email" required />
          <HnFieldError
            texts={{
              required: 'Fill in your email address',
              email: 'Write an address such as ada@example.com',
            }}
          />
          <HnHelperText>We send you the results.</HnHelperText>
        </HnField>
      </HnQuestion>
    </HnQuestionnaire>
  )
}
