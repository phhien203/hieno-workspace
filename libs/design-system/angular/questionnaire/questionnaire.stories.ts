import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnTextarea } from '@hieno/angular/textarea'
import { example } from '../.storybook/example'
import { QuestionnaireExample } from './examples/questionnaire-example'
import questionnaireExampleSource from './examples/questionnaire-example.ts?raw'
import { HnQuestion, HnQuestionnaire } from './questionnaire'

const meta: Meta<HnQuestionnaire> = {
  title: 'Components/Questionnaire',
  component: HnQuestionnaire,
  subcomponents: { HnQuestion },
  // questionnaire.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnField,
        HnLabel,
        HnQuestion,
        HnQuestionnaire,
        HnTextarea,
        QuestionnaireExample,
      ],
    }),
  ],
  parameters: {
    controls: { exclude: ['selectedChange', 'finished', 'texts'] },
  },
}

export default meta

type Story = StoryObj<HnQuestionnaire>

/** The first question needs an answer, and people can skip the second one. */
export const Default: Story = {
  ...example(QuestionnaireExample, questionnaireExampleSource),
  render: () => ({ template: `<app-questionnaire-example />` }),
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
  ...example(QuestionnaireExample, questionnaireExampleSource),
  render: () => ({ template: `<app-questionnaire-example />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await canvas.findByText('Choose how you visit us')
    ;(canvasElement.ownerDocument.activeElement as HTMLElement).blur()
  },
}

/** All buttons are there for an optional question in the middle. */
export const Optional: Story = {
  render: () => ({
    template: `<hn-questionnaire [selected]="1">
  <hn-question>
    <hn-field>
      <label hnLabel>What do you like about the library?</label>
      <textarea hnTextarea id="like"></textarea>
    </hn-field>
  </hn-question>
  <hn-question optional>
    <hn-field>
      <label hnLabel>What can we do better?</label>
      <textarea hnTextarea id="better"></textarea>
    </hn-field>
  </hn-question>
  <hn-question>
    <hn-field>
      <label hnLabel>Which books do you miss?</label>
      <textarea hnTextarea id="miss"></textarea>
    </hn-field>
  </hn-question>
</hn-questionnaire>`,
  }),
}

/** The last button sends the answers. */
export const LastQuestion: Story = {
  render: () => ({
    template: `<hn-questionnaire [selected]="2">
  <hn-question>
    <hn-field>
      <label hnLabel>What do you like about the library?</label>
      <textarea hnTextarea id="like"></textarea>
    </hn-field>
  </hn-question>
  <hn-question optional>
    <hn-field>
      <label hnLabel>What can we do better?</label>
      <textarea hnTextarea id="better"></textarea>
    </hn-field>
  </hn-question>
  <hn-question>
    <hn-field>
      <label hnLabel>Which books do you miss?</label>
      <textarea hnTextarea id="miss"></textarea>
    </hn-field>
  </hn-question>
</hn-questionnaire>`,
  }),
}

/** Buttons wrap when there is no space. */
export const Narrow: Story = {
  render: () => ({
    template: `<div style="inline-size: 15rem">
  <hn-questionnaire [selected]="1">
    <hn-question>
    <hn-field>
      <label hnLabel>What do you like about the library?</label>
      <textarea hnTextarea id="like"></textarea>
    </hn-field>
  </hn-question>
  <hn-question optional>
    <hn-field>
      <label hnLabel>What can we do better?</label>
      <textarea hnTextarea id="better"></textarea>
    </hn-field>
  </hn-question>
  <hn-question>
    <hn-field>
      <label hnLabel>Which books do you miss?</label>
      <textarea hnTextarea id="miss"></textarea>
    </hn-field>
  </hn-question>
  </hn-questionnaire>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form')
    await expect(form?.scrollWidth).toBe(form?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: {
      texts: {
        position: (question: number, count: number) =>
          `السؤال ${question} من ${count}`,
        back: 'رجوع',
        next: 'التالي',
        send: 'إرسال',
      },
    },
    template: `<div dir="rtl" lang="ar">
  <hn-questionnaire [selected]="1" [texts]="texts">
    <hn-question />
    <hn-question>
      <hn-field>
        <label hnLabel>ماذا تحب؟</label>
        <textarea hnTextarea id="like"></textarea>
      </hn-field>
    </hn-question>
    <hn-question />
  </hn-questionnaire>
</div>`,
  }),
}
