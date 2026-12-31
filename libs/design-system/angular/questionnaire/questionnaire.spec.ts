import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, form, required } from '@angular/forms/signals'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import {
  HnQuestion,
  HnQuestionnaire,
  hnProvideQuestionnaireTexts,
} from './index'

@Component({
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnInput,
    HnLabel,
    HnQuestion,
    HnQuestionnaire,
    ReactiveFormsModule,
  ],
  template: `
    <hn-questionnaire [(selected)]="selected" (finished)="finished()">
      <hn-question [control]="answers.name">
        <hn-field>
          <label hnLabel>Name</label>
          <input hnInput id="name" [formField]="answers.name" />
          <hn-field-error />
        </hn-field>
      </hn-question>
      @if (hasMore()) {
        <hn-question optional (skipped)="skipped()">
          <hn-field>
            <label hnLabel>Hobby</label>
            <input hnInput id="hobby" />
          </hn-field>
        </hn-question>
      }
      <hn-question [control]="town">
        <hn-field>
          <label hnLabel>Town</label>
          <input hnInput id="town" [formControl]="town" />
          <hn-field-error />
        </hn-field>
      </hn-question>
    </hn-questionnaire>
  `,
})
class Host {
  readonly answers = form(signal({ name: '' }), (path) => required(path.name))
  readonly town = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
  readonly selected = signal(0)
  readonly hasMore = signal(true)
  readonly finished = vi.fn()
  readonly skipped = vi.fn()
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const input = (id: string) =>
    host.querySelector(`[id=${id}]`) as HTMLInputElement
  const button = (name: string) =>
    [...host.querySelectorAll('button')].find(
      (element) => element.textContent?.trim() === name,
    )
  return {
    app: fixture.componentInstance,
    button,
    async fill(id: string, value: string) {
      input(id).value = value
      input(id).dispatchEvent(new Event('input', { bubbles: true }))
      await fixture.whenStable()
    },
    fixture,
    input,
    position: () =>
      host.querySelector('.hn-questionnaire-position')?.textContent?.trim(),
    async press(name: string) {
      const element = button(name)
      if (!element) throw new Error(`There is no button "${name}"`)
      element.click()
      await fixture.whenStable()
    },
    questions: () => [...host.querySelectorAll<HTMLElement>('hn-question')],
  }
}

describe('HnQuestionnaire', () => {
  it('shows one question, and says which one', async () => {
    const page = await setup()

    expect(page.questions().map((question) => question.hidden)).toEqual([
      false,
      true,
      true,
    ])
    expect(page.position()).toBe('Question 1 of 3')
    const [question] = page.questions()
    expect(question?.getAttribute('role')).toBe('group')
    const name = question?.getAttribute('aria-labelledby')
    expect(document.getElementById(name ?? '')?.textContent?.trim()).toBe(
      'Question 1 of 3',
    )
    expect(page.button('Back')).toBeUndefined()
    expect(page.button('Skip')).toBeUndefined()
  })

  it('stays at a question with an error, and moves focus to it', async () => {
    const page = await setup()
    await page.press('Next')

    expect(page.app.selected()).toBe(0)
    expect(page.questions()[0]?.textContent).toContain('Fill in this field')
    expect(document.activeElement).toBe(page.input('name'))
  })

  it('goes to the next question and back, and moves focus', async () => {
    const page = await setup()
    await page.fill('name', 'Ada')
    await page.press('Next')
    expect(page.app.selected()).toBe(1)
    expect(document.activeElement).toBe(page.questions()[1])

    await page.press('Back')
    expect(page.app.selected()).toBe(0)
    expect(document.activeElement).toBe(page.questions()[0])
    expect(page.input('name').value).toBe('Ada')
  })

  it('lets people skip only an optional question', async () => {
    const page = await setup()
    await page.fill('name', 'Ada')
    await page.press('Next')
    await page.press('Skip')

    expect(page.app.skipped).toHaveBeenCalledTimes(1)
    expect(page.app.selected()).toBe(2)
    expect(page.button('Skip')).toBeUndefined()
  })

  it('finishes when every answer is valid', async () => {
    const page = await setup()
    page.app.selected.set(2)
    await page.fixture.whenStable()
    // Only the app moved, so focus stays where it was.
    expect(document.activeElement).toBe(document.body)

    await page.press('Send')
    expect(page.questions()[2]?.textContent).toContain('Fill in this field')
    expect(document.activeElement).toBe(page.input('town'))

    // An earlier question still has an error.
    await page.fill('town', 'Oulu')
    await page.press('Send')
    expect(page.app.finished).not.toHaveBeenCalled()
    expect(page.app.selected()).toBe(0)
    expect(document.activeElement).toBe(page.input('name'))

    await page.fill('name', 'Ada')
    page.app.selected.set(2)
    await page.fixture.whenStable()
    await page.press('Send')
    expect(page.app.finished).toHaveBeenCalledTimes(1)
  })

  it('does not go on while an answer is being checked', async () => {
    const page = await setup()
    await page.fill('name', 'Ada')
    page.app.selected.set(2)
    await page.fill('town', 'Oulu')
    page.app.town.markAsPending()
    await page.press('Send')
    expect(page.app.finished).not.toHaveBeenCalled()

    page.app.town.updateValueAndValidity()
    await page.press('Send')
    expect(page.app.finished).toHaveBeenCalledTimes(1)
  })

  it('follows questions that come and go', async () => {
    const page = await setup()
    page.app.selected.set(2)
    page.app.hasMore.set(false)
    await page.fixture.whenStable()

    expect(page.position()).toBe('Question 2 of 2')
    expect(page.questions().map((question) => question.hidden)).toEqual([
      true,
      false,
    ])
  })

  it('takes texts from a shared provider', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideQuestionnaireTexts({ next: 'Seuraava' })],
    })
    const page = await setup()
    expect(page.button('Seuraava')).toBeTruthy()
  })
})
