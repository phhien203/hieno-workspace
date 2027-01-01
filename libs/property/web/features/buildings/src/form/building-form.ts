import { KIND_NAMES } from '@property/checklist-rules'
import { HttpErrorResponse } from '@angular/common/http'
import { Component, input, linkedSignal, signal } from '@angular/core'
import {
  FormField,
  form,
  maxLength,
  pattern,
  required,
  submit,
} from '@angular/forms/signals'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'
import { HnNotification } from '@hieno/angular/notification'
import type { BuildingInput, BuildingKind } from '@property/api-contract'
import { isConflict } from '@property/tenancy'

/** What people write. The type is empty until they choose one. */
export interface BuildingDraft extends Omit<BuildingInput, 'kind'> {
  readonly kind: BuildingKind | ''
}

export const EMPTY_BUILDING: BuildingDraft = {
  name: '',
  kind: '',
  street: '',
  postalCode: '',
  city: '',
}

const NOT_BLANK = /\S/

/** The fields of a building, for a new one and for changes. */
@Component({
  selector: 'property-building-form',
  imports: [
    FormField,
    HnButton,
    HnField,
    HnFieldError,
    HnInput,
    HnLabel,
    HnNativeSelect,
    HnNativeSelectControl,
    HnNotification,
    RouterLink,
  ],
  templateUrl: './building-form.html',
  styles: `
    form {
      display: grid;
      gap: var(--hn-spacing-m);
      max-inline-size: 36rem;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--hn-spacing-s);
    }
  `,
})
export class BuildingForm {
  readonly initial = input.required<BuildingDraft>()
  /** Saves the building, and leaves the page. The form shows an error when it rejects. */
  readonly save =
    input.required<(building: BuildingInput) => Promise<unknown>>()
  /** The router commands of the page to go back to. */
  readonly back = input.required<string[]>()

  protected readonly kinds = Object.entries(KIND_NAMES)
  protected readonly problem = signal('')

  private readonly draft = linkedSignal(() => this.initial())
  protected readonly building = form(this.draft, (path) => {
    required(path.name, { message: 'Enter a name' })
    pattern(path.name, NOT_BLANK, { message: 'Enter a name' })
    maxLength(path.name, 80)
    required(path.kind, { message: 'Choose a type' })
    required(path.street, { message: 'Enter a street address' })
    pattern(path.street, NOT_BLANK, { message: 'Enter a street address' })
    maxLength(path.street, 120)
    required(path.postalCode, { message: 'Enter a postal code' })
    pattern(path.postalCode, /^\s*\d{5}\s*$/, {
      message: 'Enter five digits, such as 00100',
    })
    required(path.city, { message: 'Enter a city' })
    pattern(path.city, NOT_BLANK, { message: 'Enter a city' })
    maxLength(path.city, 80)
  })

  protected async send(event: Event) {
    event.preventDefault()
    if (this.building().submitting()) return

    this.problem.set('')
    await submit(this.building, async () => {
      const { name, kind, street, postalCode, city } = this.draft()
      if (!kind) return

      try {
        await this.save()({
          name: name.trim(),
          kind,
          street: street.trim(),
          postalCode: postalCode.trim(),
          city: city.trim(),
        })
      } catch (error) {
        this.problem.set(explain(error))
      }
    })
    this.building().errorSummary()[0]?.fieldTree().focusBoundControl()
  }
}

function explain(error: unknown): string {
  const status = error instanceof HttpErrorResponse ? error.status : 0
  if (status === 403) return 'You no longer have permission to do this.'
  if (isConflict(error)) {
    return 'Somebody else changed it while you worked. Copy what you need, and load this page again.'
  }
  return 'Your changes are still here. Try again.'
}
