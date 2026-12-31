import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnTextarea } from '@hieno/react/textarea'
import { example } from '../.storybook/example'
import { QuestionnaireExample } from './examples/questionnaire-example'
import questionnaireExampleSource from './examples/questionnaire-example.tsx?raw'
import { HnQuestion, HnQuestionnaire } from '@hieno/react/questionnaire'

const meta: Meta<typeof HnQuestionnaire> = {
  title: 'Components/Questionnaire',
  component: HnQuestionnaire,
  subcomponents: { HnQuestion },
  // questionnaire.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnQuestionnaire>

/** The first question needs an answer, and people can skip the second one. */
export const Default: Story = {
  ...example(questionnaireExampleSource),
  render: () => <QuestionnaireExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const isAt = (name: string) =>
      waitFor(() => expect(canvas.getByRole('group', { name })).toHaveFocus())
    const tabTo = async (name: string) => {
      const button = canvas.getByRole('button', { name })
      for (let stops = 0; stops < 5; stops++) {
        if (button.matches(':focus')) break
        await userEvent.tab()
      }
      await expect(button).toHaveFocus()
    }

    await tabTo('Next')
    await userEvent.keyboard('{Enter}')
    await expect(
      await canvas.findByText('Choose how you visit us'),
    ).toBeVisible()
    const library = canvas.getByRole('radio', { name: 'At the library' })
    await waitFor(() => expect(library).toHaveFocus())

    await userEvent.keyboard(' ')
    await tabTo('Next')
    await userEvent.keyboard('{Enter}')
    await isAt('Question 2 of 3')
    await expect(canvasElement.ownerDocument.activeElement).toHaveStyle({
      outlineStyle: 'solid',
    })

    await tabTo('Back')
    await userEvent.keyboard('{Enter}')
    await isAt('Question 1 of 3')
    await expect(library).toBeChecked()

    await tabTo('Next')
    await userEvent.keyboard('{Enter}')
    await isAt('Question 2 of 3')
    await tabTo('Skip')
    await userEvent.keyboard(' ')
    await isAt('Question 3 of 3')

    // Enter in a text field goes on too.
    await userEvent.tab()
    await userEvent.keyboard('ada@example.com{Enter}')
    await expect(await canvas.findByText('Thank you!')).toBeVisible()
  },
}

/** What people see when they go on without an answer. */
export const WithError: Story = {
  ...example(questionnaireExampleSource),
  render: () => <QuestionnaireExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await canvas.findByText('Choose how you visit us')
    ;(canvasElement.ownerDocument.activeElement as HTMLElement).blur()
  },
}

/** All buttons are there for an optional question in the middle. */
export const Optional: Story = {
  render: () => (
    <HnQuestionnaire defaultSelected={1}>
      <HnQuestion>
        <HnField>
          <HnLabel>What do you like about the library?</HnLabel>
          <HnTextarea name="like" />
        </HnField>
      </HnQuestion>
      <HnQuestion optional>
        <HnField>
          <HnLabel>What can we do better?</HnLabel>
          <HnTextarea name="better" />
        </HnField>
      </HnQuestion>
      <HnQuestion>
        <HnField>
          <HnLabel>Which books do you miss?</HnLabel>
          <HnTextarea name="miss" />
        </HnField>
      </HnQuestion>
    </HnQuestionnaire>
  ),
}

/** The last button sends the answers. */
export const LastQuestion: Story = {
  render: () => (
    <HnQuestionnaire defaultSelected={2}>
      <HnQuestion>
        <HnField>
          <HnLabel>What do you like about the library?</HnLabel>
          <HnTextarea name="like" />
        </HnField>
      </HnQuestion>
      <HnQuestion optional>
        <HnField>
          <HnLabel>What can we do better?</HnLabel>
          <HnTextarea name="better" />
        </HnField>
      </HnQuestion>
      <HnQuestion>
        <HnField>
          <HnLabel>Which books do you miss?</HnLabel>
          <HnTextarea name="miss" />
        </HnField>
      </HnQuestion>
    </HnQuestionnaire>
  ),
}

/** Buttons wrap when there is no space. */
export const Narrow: Story = {
  render: () => (
    <div style={{ inlineSize: '15rem' }}>
      <HnQuestionnaire defaultSelected={1}>
        <HnQuestion>
          <HnField>
            <HnLabel>What do you like about the library?</HnLabel>
            <HnTextarea name="like" />
          </HnField>
        </HnQuestion>
        <HnQuestion optional>
          <HnField>
            <HnLabel>What can we do better?</HnLabel>
            <HnTextarea name="better" />
          </HnField>
        </HnQuestion>
        <HnQuestion>
          <HnField>
            <HnLabel>Which books do you miss?</HnLabel>
            <HnTextarea name="miss" />
          </HnField>
        </HnQuestion>
      </HnQuestionnaire>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form')
    await expect(form?.scrollWidth).toBe(form?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnQuestionnaire
        defaultSelected={1}
        texts={{
          position: (question, count) => `السؤال ${question} من ${count}`,
          back: 'رجوع',
          next: 'التالي',
          send: 'إرسال',
        }}
      >
        <HnQuestion />
        <HnQuestion>
          <HnField>
            <HnLabel>ماذا تحب؟</HnLabel>
            <HnTextarea name="like" />
          </HnField>
        </HnQuestion>
        <HnQuestion />
      </HnQuestionnaire>
    </div>
  ),
}
