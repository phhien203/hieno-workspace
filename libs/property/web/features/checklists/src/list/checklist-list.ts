import { DatePipe } from '@angular/common'
import { Component, DestroyRef, computed, inject, signal } from '@angular/core'
import {
  FormField,
  form,
  maxLength,
  pattern,
  required,
  submit,
} from '@angular/forms/signals'
import { Router, RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnDialog, HnDialogActions } from '@hieno/angular/dialog'
import { HnEmpty, HnEmptyHeading } from '@hieno/angular/empty'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnLink } from '@hieno/angular/link'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'
import { HnNotification } from '@hieno/angular/notification'
import { HnStatusLabel } from '@hieno/angular/status-label'
import { HnTable } from '@hieno/angular/table'
import { HnHeading } from '@hieno/angular/typography'
import { LIMITS } from '@property/checklist-rules'
import { CurrentTenant } from '@property/tenancy'
import { ChecklistsApi } from '../checklists-api'

const EMPTY = { name: '', copyOf: '' }

/** The checklists of the company, and a dialog to make another one. */
@Component({
  selector: 'property-checklist-list',
  imports: [
    DatePipe,
    FormField,
    HnButton,
    HnDialog,
    HnDialogActions,
    HnEmpty,
    HnEmptyHeading,
    HnField,
    HnFieldError,
    HnHeading,
    HnInput,
    HnLabel,
    HnLink,
    HnLoadingSpinner,
    HnNativeSelect,
    HnNativeSelectControl,
    HnNotification,
    HnStatusLabel,
    HnTable,
    RouterLink,
  ],
  providers: [ChecklistsApi],
  template: `
    <div class="top">
      <h1 hnHeading id="checklists-heading" size="l">Checklists</h1>
      <button hnButton type="button" (click)="ask()">New checklist</button>
    </div>

    @if (result.hasValue()) {
      @if (result.value().length > 0) {
        <hn-table aria-label="Checklists">
          <table aria-labelledby="checklists-heading">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Questions</th>
                <th>Changed</th>
              </tr>
            </thead>
            <tbody>
              @for (checklist of result.value(); track checklist.id) {
                <tr>
                  <th scope="row">
                    <a hnLink [routerLink]="checklist.id" [visited]="false">{{
                      checklist.name
                    }}</a>
                  </th>
                  <td>
                    <div class="status">
                      @if (checklist.publishedNumber; as number) {
                        <span hnStatusLabel variant="success"
                          >Version {{ number }}</span
                        >
                        @if (checklist.hasChanges) {
                          <span hnStatusLabel variant="info"
                            >Unpublished changes</span
                          >
                        }
                      } @else {
                        <span hnStatusLabel>Not published</span>
                      }
                    </div>
                  </td>
                  <td>{{ checklist.questionCount }}</td>
                  <td>{{ checklist.updatedAt | date: 'd MMM y' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </hn-table>
      } @else {
        <div hnEmpty border>
          <h2 hnEmptyHeading>No checklists yet</h2>
          <p>Inspectors need one before they can start an inspection.</p>
        </div>
      }
    } @else if (result.error()) {
      <div role="alert">
        <hn-notification
          label="We could not load the checklists"
          variant="error"
        >
          <p>Check your connection, and try again.</p>
          <button hnButton size="small" type="button" (click)="result.reload()">
            Try again
          </button>
        </hn-notification>
      </div>
    } @else {
      <hn-loading-spinner />
    }

    <hn-dialog heading="New checklist" [(open)]="isAsking">
      <form id="new-checklist" novalidate (submit)="create($event)">
        <hn-field>
          <label hnLabel>Name</label>
          <input hnInput autocomplete="off" [formField]="fields.name" />
          <hn-field-error />
        </hn-field>
        <hn-field>
          <label hnLabel>Start with</label>
          <hn-native-select>
            <select hnNativeSelectControl [formField]="fields.copyOf">
              <option value="">No questions</option>
              @for (checklist of copies(); track checklist.id) {
                <option [value]="checklist.id">
                  A copy of {{ checklist.name }}
                </option>
              }
            </select>
          </hn-native-select>
        </hn-field>
        <div role="alert">
          @if (hasFailed()) {
            <hn-notification
              label="We could not make the checklist"
              variant="error"
            >
              Check your connection, and try again.
            </hn-notification>
          }
        </div>
      </form>
      <div hnDialogActions>
        <button hnButton form="new-checklist" type="submit">Create</button>
        <button
          hnButton
          type="button"
          variant="secondary"
          (click)="isAsking.set(false)"
        >
          Cancel
        </button>
      </div>
    </hn-dialog>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--hn-spacing-m);
      grid-template-columns: minmax(0, 1fr);
      max-inline-size: 75rem;
    }

    .top,
    .status {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: var(--hn-spacing-xs);
    }

    .top {
      justify-content: space-between;
    }

    form {
      display: grid;
      gap: var(--hn-spacing-m);
    }
  `,
})
export class ChecklistList {
  private readonly api = inject(ChecklistsApi)
  private readonly router = inject(Router)
  private readonly current = inject(CurrentTenant)
  private readonly destroyRef = inject(DestroyRef)

  protected readonly result = this.api.list()
  protected readonly copies = computed(() =>
    this.result.hasValue() ? this.result.value() : [],
  )

  protected readonly isAsking = signal(false)
  protected readonly hasFailed = signal(false)
  private readonly draft = signal(EMPTY)
  protected readonly fields = form(this.draft, (path) => {
    required(path.name, { message: 'Enter a name' })
    pattern(path.name, /\S/, { message: 'Enter a name' })
    maxLength(path.name, LIMITS.name)
  })

  protected ask() {
    this.fields().reset(EMPTY)
    this.hasFailed.set(false)
    this.isAsking.set(true)
  }

  protected async create(event: Event) {
    event.preventDefault()
    if (this.fields().submitting()) return

    this.hasFailed.set(false)
    await submit(this.fields, async () => {
      const { name, copyOf } = this.draft()
      try {
        const { id } = await this.api.create(name, copyOf || null)
        // Whoever left the page or closed the dialog does not want to go there.
        if (this.destroyRef.destroyed || !this.isAsking()) return

        await this.router.navigate(this.current.link('checklists', id))
      } catch {
        this.hasFailed.set(true)
      }
    })
    this.fields().errorSummary()[0]?.fieldTree().focusBoundControl()
  }
}
