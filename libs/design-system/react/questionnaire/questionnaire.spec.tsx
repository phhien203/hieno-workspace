import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnInput } from '../input'
import {
  HnQuestion,
  type HnQuestionProps,
  HnQuestionnaire,
  type HnQuestionnaireProps,
  HnQuestionnaireTextsProvider,
} from './index'

interface Props extends Omit<HnQuestionnaireProps, 'children'> {
  hasMore?: boolean
  onSkipped?: () => void
  town?: Pick<HnQuestionProps, 'check'>
}

function Person({ hasMore = true, onSkipped, town, ...props }: Props) {
  return (
    <HnQuestionnaire {...props}>
      <HnQuestion>
        <HnField>
          <HnLabel>Name</HnLabel>
          <HnInput name="name" required />
          <HnFieldError />
        </HnField>
      </HnQuestion>
      <>
        {hasMore && (
          <HnQuestion optional onSkipped={onSkipped}>
            <HnField>
              <HnLabel>Hobby</HnLabel>
              <HnInput name="hobby" />
            </HnField>
          </HnQuestion>
        )}
      </>
      <HnQuestion {...town}>
        <HnField>
          <HnLabel>Town</HnLabel>
          <HnInput name="town" required />
          <HnFieldError />
        </HnField>
      </HnQuestion>
    </HnQuestionnaire>
  )
}

const input = (label: string) => screen.getByLabelText<HTMLInputElement>(label)
const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))
const position = () =>
  document.querySelector('.hn-questionnaire-position')?.textContent
const question = () => screen.getByRole('group')

describe('HnQuestionnaire', () => {
  it('shows one question, and says which one', () => {
    render(<Person />)
    const questions = document.querySelectorAll<HTMLElement>('.hn-question')
    expect([...questions].map(({ hidden }) => hidden)).toEqual([
      false,
      true,
      true,
    ])
    expect(screen.getByRole('group', { name: 'Question 1 of 3' })).toBe(
      questions[0],
    )
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull()
  })

  it('stays at a question with an error, and moves focus to it', async () => {
    const changed = vi.fn()
    render(<Person onSelectedChange={changed} />)
    await press('Next')
    expect(changed).not.toHaveBeenCalled()
    expect(question().textContent).toContain('Fill in this field')
    expect(document.activeElement).toBe(input('Name'))
  })

  it('goes to the next question and back, and moves focus', async () => {
    const changed = vi.fn()
    render(<Person onSelectedChange={changed} />)
    await userEvent.type(input('Name'), 'Ada{Enter}')
    expect(changed).toHaveBeenLastCalledWith(1)
    expect(position()).toBe('Question 2 of 3')
    expect(document.activeElement).toBe(question())

    await press('Back')
    expect(position()).toBe('Question 1 of 3')
    expect(document.activeElement).toBe(question())
    expect(input('Name').value).toBe('Ada')
  })

  it('lets people skip only an optional question', async () => {
    const skipped = vi.fn()
    render(<Person defaultSelected={1} onSkipped={skipped} />)
    await press('Skip')
    expect(skipped).toHaveBeenCalledTimes(1)
    expect(position()).toBe('Question 3 of 3')
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull()
  })

  it('finishes when every answer is valid', async () => {
    const finished = vi.fn()
    render(<Person defaultSelected={2} onFinished={finished} />)
    // Only the app moved, so focus stays where it was.
    expect(document.activeElement).toBe(document.body)
    await press('Send')
    expect(question().textContent).toContain('Fill in this field')
    expect(document.activeElement).toBe(input('Town'))

    // An earlier question still has an error.
    await userEvent.type(input('Town'), 'Oulu')
    await press('Send')
    expect(finished).not.toHaveBeenCalled()
    expect(position()).toBe('Question 1 of 3')
    expect(document.activeElement).toBe(input('Name'))

    await userEvent.type(input('Name'), 'Ada{Enter}')
    await press('Skip')
    await press('Send')
    expect(finished).toHaveBeenCalledTimes(1)
    const answers = finished.mock.calls[0]?.[0] as FormData
    expect(Object.fromEntries(answers)).toEqual({
      name: 'Ada',
      hobby: '',
      town: 'Oulu',
    })
  })

  it('waits for a check of the app', async () => {
    const finished = vi.fn()
    const waiting: ((isValid: boolean) => void)[] = []
    const check = vi.fn(
      () => new Promise<boolean>((resolve) => waiting.push(resolve)),
    )
    render(<Person hasMore={false} onFinished={finished} town={{ check }} />)
    await userEvent.type(input('Name'), 'Ada{Enter}')
    await userEvent.type(input('Town'), 'Oulu')
    await press('Send')
    await press('Send')
    expect(check).toHaveBeenCalledTimes(1)
    expect(finished).not.toHaveBeenCalled()

    await act(async () => waiting.shift()?.(false))
    expect(document.activeElement).toBe(input('Town'))
    expect(finished).not.toHaveBeenCalled()

    await press('Send')
    await act(async () => waiting.shift()?.(true))
    expect(finished).toHaveBeenCalledTimes(1)
    expect(check).toHaveBeenCalledTimes(2)
  })

  it('follows the app, and questions that come and go', async () => {
    const changed = vi.fn()
    const { rerender } = render(
      <Person selected={2} onSelectedChange={changed} />,
    )
    await press('Back')
    expect(changed).toHaveBeenCalledExactlyOnceWith(1)
    expect(position()).toBe('Question 3 of 3')

    rerender(<Person selected={2} hasMore={false} />)
    expect(position()).toBe('Question 2 of 2')
    expect(question().contains(input('Town'))).toBe(true)
  })

  it('takes texts from a shared provider', () => {
    render(
      <HnQuestionnaireTextsProvider texts={{ next: 'Seuraava' }}>
        <Person />
      </HnQuestionnaireTextsProvider>,
    )
    expect(screen.getByRole('button', { name: 'Seuraava' })).toBeTruthy()
  })

  it('knows its questions on the server', () => {
    const html = renderToString(<Person defaultSelected={1} />)
    expect(html).toContain('Question 2 of 3')
    expect(html).toContain('Skip')
    expect(html.match(/hidden=""/g)).toHaveLength(2)
  })
})
