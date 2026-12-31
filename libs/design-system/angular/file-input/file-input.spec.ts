import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import {
  FormField,
  disabled,
  form,
  readonly,
  validate,
} from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import {
  HnFile,
  HnFileInput,
  type HnFileInputTexts,
  hnProvideFileInputTexts,
} from './index'

const PARTS = [HnField, HnFieldError, HnLabel, HnFile, HnFileInput]

interface FormHost {
  value(): readonly File[]
  setDisabled(): void
  reset(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Attachments</label>
      <hn-file-input>
        <input
          type="file"
          hnFile
          multiple
          accept=".pdf,image/*"
          [maxSize]="2048"
          [formField]="application.files"
        />
      </hn-file-input>
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ files: [] as File[] })
  private readonly off = signal(false)
  readonly application = form(this.model, (path) => {
    validate(path.files, ({ value }) =>
      value().length ? null : { kind: 'required' },
    )
    disabled(path.files, { when: () => this.off() })
  })
  value = () => this.model().files
  setDisabled = () => this.off.set(true)
  reset = () => this.application.files().reset([])
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Attachments</label>
      <hn-file-input>
        <input
          type="file"
          hnFile
          multiple
          accept=".pdf,image/*"
          [maxSize]="2048"
          [formControl]="files"
        />
      </hn-file-input>
      <hn-field-error />
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly files = new FormControl<File[]>([], {
    nonNullable: true,
    validators: Validators.required,
  })
  value = () => this.files.value
  setDisabled = () => this.files.disable()
  reset = () => this.files.reset()
}

const file = (name: string, type: string, size = 10) =>
  new File(['x'.repeat(size)], name, { type, lastModified: 1 })
const REPORT = file('report.pdf', 'application/pdf', 1536)
const PHOTO = file('photo.png', 'image/png')

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const input = host.querySelector('input') as HTMLInputElement
  const texts = (selector: string) =>
    [...host.querySelectorAll(selector)].map((element) =>
      element.textContent?.replace(/\s+/g, ' ').trim(),
    )
  return {
    fixture,
    app: fixture.componentInstance,
    input,
    files: () => texts('.hn-file-input-file'),
    messages: () => texts('.hn-file-input-messages .hn-field-error-message'),
    status: () => texts('.hn-file-input-status')[0],
    error: () => texts('hn-field-error')[0],
    remove: (name: string) =>
      host.querySelector(
        `button[aria-label="Remove ${name}"]`,
      ) as HTMLButtonElement,
    // The browser fills `files` before it sends this event. jsdom cannot.
    async choose(...files: File[]) {
      Object.defineProperty(input, 'files', {
        value: files,
        configurable: true,
        writable: true,
      })
      input.dispatchEvent(new Event('change', { bubbles: true }))
      await fixture.whenStable()
    },
  }
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnFileInput with %s', (_, type) => {
  it('forgets the files that it did not add when the form is reset', async () => {
    const page = await setup(type)
    await page.choose(file('notes.txt', 'text/plain'))
    expect(page.messages()).toHaveLength(1)
    page.app.reset()
    await page.fixture.whenStable()
    expect(page.messages()).toEqual([])
  })

  it('adds the chosen files to the form, and lists them', async () => {
    const page = await setup(type)
    await page.choose(REPORT)
    await page.choose(PHOTO, REPORT)

    expect(page.app.value()).toEqual([REPORT, PHOTO])
    expect(page.files()).toEqual(['report.pdf 1.5 kB', 'photo.png 10 byte'])
    expect(page.status()).toBe('2 files chosen')
  })

  it('does not add a file of another type or above the size limit, and says why', async () => {
    const page = await setup(type)
    await page.choose(
      file('notes.txt', 'text/plain'),
      file('large.PDF', '', 4096),
      PHOTO,
    )

    expect(page.app.value()).toEqual([PHOTO])
    expect(page.messages()).toEqual([
      'notes.txt was not added. Choose a file of the type .pdf, image/*.',
      'large.PDF was not added. The file can be at most 2 kB.',
    ])

    await page.choose(REPORT)
    expect(page.messages()).toEqual([])
  })

  it('removes a file, and moves focus to the next control', async () => {
    const page = await setup(type)
    await page.choose(REPORT, PHOTO)

    page.remove('report.pdf').focus()
    page.remove('report.pdf').click()
    await page.fixture.whenStable()
    expect(page.app.value()).toEqual([PHOTO])
    expect(page.status()).toBe('report.pdf removed')
    expect(document.activeElement).toBe(page.remove('photo.png'))

    page.remove('photo.png').click()
    await page.fixture.whenStable()
    expect(page.app.value()).toEqual([])
    expect(document.activeElement).toBe(page.input)
    expect(page.error()).toBe('')

    page.input.blur()
    await page.fixture.whenStable()
    expect(page.error()).toBe('Fill in this field')
  })

  it('disables the remove buttons with the input', async () => {
    const page = await setup(type)
    await page.choose(REPORT)
    page.app.setDisabled()
    await page.fixture.whenStable()

    expect(page.input.disabled).toBe(true)
    await expect.poll(() => page.remove('report.pdf').disabled).toBe(true)
  })
})

@Component({
  imports: [HnFile, HnFileInput],
  template: `
    <hn-file-input [texts]="texts()">
      <input type="file" hnFile aria-label="Photo" [(value)]="files" />
    </hn-file-input>
  `,
})
class PlainHost {
  readonly files = signal<File[]>([])
  readonly texts = signal<Partial<HnFileInputTexts>>({})
}

it('replaces the file when the input takes only one', async () => {
  const page = await setup(PlainHost)
  await page.choose(REPORT)
  await page.choose(PHOTO)
  expect(page.app.files()).toEqual([PHOTO])
})

it('takes texts from a shared provider, and from the component', async () => {
  TestBed.configureTestingModule({
    providers: [
      hnProvideFileInputTexts({ choose: 'Välj fil', chooseSeveral: 'Välj' }),
    ],
  })
  const page = await setup(PlainHost)
  const button = () =>
    page.fixture.nativeElement
      .querySelector('.hn-file-input-button')
      .textContent.trim()
  expect(button()).toBe('Välj fil')

  page.app.texts.set({ choose: 'Välj foto' })
  await page.fixture.whenStable()
  expect(button()).toBe('Välj foto')
})

@Component({
  imports: [...PARTS, FormField, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Attachments</label>
      <hn-file-input>
        <input type="file" hnFile multiple [formField]="application.files" />
      </hn-file-input>
    </hn-field>
    <hn-file-input class="nullable">
      <input type="file" hnFile aria-label="Photo" [formControl]="photo" />
    </hn-file-input>
  `,
})
class EdgeHost {
  readonly locked = signal(false)
  readonly application = form(signal({ files: [REPORT] }), (path) => {
    readonly(path.files, { when: () => this.locked() })
  })
  readonly photo = new FormControl<File[] | null>([PHOTO])
}

it('only lists the files with the readonly rule of Signal Forms', async () => {
  const page = await setup(EdgeHost)
  expect(page.remove('report.pdf')).toBeTruthy()
  page.app.locked.set(true)
  await page.fixture.whenStable()
  expect(page.files()[0]).toContain('report.pdf')
  expect(page.remove('report.pdf')).toBeNull()
  expect(
    page.input.closest('.hn-file-input')?.hasAttribute('data-readonly'),
  ).toBe(true)
  await page.choose(PHOTO)
  expect(page.app.application.files().value()).toEqual([REPORT])
})

it('takes null for no files', async () => {
  const page = await setup(EdgeHost)
  expect(page.remove('photo.png')).toBeTruthy()
  page.app.photo.reset()
  await page.fixture.whenStable()
  expect(page.remove('photo.png')).toBeNull()
})
