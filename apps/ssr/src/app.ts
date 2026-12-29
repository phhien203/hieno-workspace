import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, email, form, required } from '@angular/forms/signals'
import { HnAccordion } from '@hieno/angular/accordion'
import { HnButton } from '@hieno/angular/button'
import { HnCard, HnCardHeading } from '@hieno/angular/card'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnColumns } from '@hieno/angular/columns'
import { HnContainer } from '@hieno/angular/container'
import { HnDateInput, HnDatePicker } from '@hieno/angular/date-input'
import { HnDialog, HnDialogActions } from '@hieno/angular/dialog'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import { HnFieldset } from '@hieno/angular/fieldset'
import { HnFile, HnFileInput } from '@hieno/angular/file-input'
import {
  HnHero,
  HnHeroImage,
  HnHeroText,
  HnHeroTitle,
} from '@hieno/angular/hero'
import { HnHighlight, HnHighlightText } from '@hieno/angular/highlight'
import { HnImageWithCard } from '@hieno/angular/image-with-card'
import { HnInput } from '@hieno/angular/input'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnNumberInput } from '@hieno/angular/number-input'
import { HnPasswordInput } from '@hieno/angular/password-input'
import { HnPhoneInput } from '@hieno/angular/phone-input'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSearchInput } from '@hieno/angular/search-input'
import { HnSection } from '@hieno/angular/section'
import {
  HnMultiSelect,
  HnSelect,
  type HnSelectOption,
} from '@hieno/angular/select'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { HnStatusLabel } from '@hieno/angular/status-label'
import { HnSwitch } from '@hieno/angular/switch'
import {
  HnTable,
  HnTableCaption,
  HnTableSelect,
  HnTableSelectAll,
  HnTableSortHeader,
} from '@hieno/angular/table'
import { HnTag } from '@hieno/angular/tag'
import { HnTextarea } from '@hieno/angular/textarea'
import { HnTimeInput } from '@hieno/angular/time-input'
import { HnTooltip } from '@hieno/angular/tooltip'

@Component({
  selector: 'app-root',
  imports: [
    FormField,
    HnAccordion,
    HnButton,
    HnCard,
    HnCardHeading,
    HnCheckbox,
    HnColumns,
    HnContainer,
    HnDateInput,
    HnDatePicker,
    HnDialog,
    HnDialogActions,
    HnField,
    HnFieldError,
    HnFieldset,
    HnFile,
    HnFileInput,
    HnHelperText,
    HnHero,
    HnHeroImage,
    HnHeroText,
    HnHeroTitle,
    HnHighlight,
    HnHighlightText,
    HnImageWithCard,
    HnInput,
    HnLabel,
    HnLegend,
    HnLoadingSpinner,
    HnMultiSelect,
    HnNotification,
    HnNumberInput,
    HnPasswordInput,
    HnPhoneInput,
    HnRadioButton,
    HnSearchInput,
    HnSection,
    HnSelect,
    HnSelectionGroup,
    HnStatusLabel,
    HnSwitch,
    HnTable,
    HnTableCaption,
    HnTableSelect,
    HnTableSelectAll,
    HnTableSortHeader,
    HnTag,
    HnTextarea,
    HnTimeInput,
    HnTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div hnHero layout="image-end" variant="primary">
      <img hnHeroImage alt="" [src]="photo" />
      <h1 hnHeroTitle>Hieno SSR check</h1>
      <p hnHeroText>Every component, rendered on the server.</p>
    </div>
    <main hnContainer>
      <button hnButton type="button" (click)="increase()">
        Pressed {{ count() }} times
      </button>

      <a hnButton href="#top">Link</a>
      <a hnButton href="#top" disabled>Disabled link</a>

      <div class="token-override">
        <button hnButton type="button">Token</button>
      </div>

      <button hnButton type="button" class="property-override">Property</button>

      <button hnButton type="button" class="class-override">Class</button>

      <hn-field>
        <label hnLabel>Email</label>
        <input hnInput type="email" [formField]="contact.email" />
        <hn-field-error />
        <hn-helper-text>We reply here</hn-helper-text>
      </hn-field>

      <fieldset hnFieldset border>
        <legend hnLegend>Booking</legend>

        <hn-field>
          <label hnLabel>Guests</label>
          <hn-number-input>
            <input hnInput type="number" [formField]="booking.guests" />
          </hn-number-input>
        </hn-field>

        <hn-field>
          <label hnLabel>Password</label>
          <hn-password-input>
            <input hnInput type="password" [formField]="booking.password" />
          </hn-password-input>
        </hn-field>

        <hn-field>
          <label hnLabel>Message</label>
          <textarea hnTextarea [formField]="booking.message"></textarea>
        </hn-field>

        <fieldset hnSelectionGroup>
          <legend hnLegend>Room</legend>
          <hn-field>
            <input
              type="radio"
              hnRadioButton
              value="small"
              [formField]="booking.room"
            />
            <label hnLabel>Small</label>
          </hn-field>
          <hn-field>
            <input
              type="radio"
              hnRadioButton
              value="large"
              [formField]="booking.room"
            />
            <label hnLabel>Large</label>
          </hn-field>
          <hn-field-error />
        </fieldset>

        <hn-field>
          <input type="checkbox" hnCheckbox [formField]="booking.terms" />
          <label hnLabel>I accept the terms</label>
        </hn-field>

        <hn-field>
          <label hnLabel>Reminders</label>
          <input type="checkbox" hnSwitch [formField]="booking.reminders" />
        </hn-field>
      </fieldset>

      <fieldset hnFieldset border>
        <legend hnLegend>Visit</legend>

        <hn-field>
          <label hnLabel>Phone number</label>
          <input hnPhoneInput [formField]="visit.phone" />
        </hn-field>

        <hn-field>
          <label hnLabel>Time</label>
          <input hnTimeInput [formField]="visit.time" />
        </hn-field>

        <hn-field>
          <label hnLabel>Date</label>
          <hn-date-picker>
            <input hnDateInput [formField]="visit.date" />
          </hn-date-picker>
        </hn-field>

        <hn-field>
          <label hnLabel>Attachments</label>
          <hn-file-input>
            <input type="file" hnFile multiple [formField]="visit.files" />
          </hn-file-input>
        </hn-field>

        <hn-field>
          <label hnLabel>Language</label>
          <hn-select [options]="languages" [formField]="visit.language" />
        </hn-field>

        <hn-field>
          <label hnLabel>Other languages</label>
          <hn-multi-select
            filterable
            [options]="languages"
            [formField]="visit.others"
          />
        </hn-field>

        <hn-field>
          <label hnLabel>Place</label>
          <hn-search-input [suggestions]="['Oulu', 'Turku']">
            <input hnInput type="search" [formField]="visit.place" />
          </hn-search-input>
        </hn-field>
      </fieldset>

      <section hnSection variant="secondary" aria-labelledby="content">
        <h2 id="content">Content</h2>

        <div hnColumns>
          <div hnCard border>
            <h3 hnCardHeading>Card</h3>
            <span hnStatusLabel variant="success">Approved</span>
            <span hnTag>Music</span>
          </div>
          <figure hnHighlight>
            <blockquote hnHighlightText>A quote</blockquote>
          </figure>
        </div>

        <div hnImageWithCard>
          <img alt="" [src]="photo" />
          <div hnCard>Card on an image</div>
        </div>

        <hn-accordion heading="Opening hours">Every day</hn-accordion>

        <p>
          Reference number
          <hn-tooltip label="About the reference number"
            >It is on your letter.</hn-tooltip
          >
        </p>

        <hn-table [(selection)]="selection">
          <table>
            <caption hnTableCaption>
              Libraries
            </caption>
            <thead>
              <tr>
                <th hnTableSelectAll></th>
                <th hnTableSortHeader="name">Name</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td hnTableSelect="oulu" rowName="Oulu"></td>
                <th scope="row">Oulu</th>
              </tr>
              <tr>
                <td hnTableSelect="turku" rowName="Turku"></td>
                <th scope="row">Turku</th>
              </tr>
            </tbody>
          </table>
        </hn-table>

        <hn-notification label="Selected">
          {{ selection().length }} libraries
        </hn-notification>
      </section>

      @if (isLoading()) {
        <hn-loading-spinner />
      }
      <button hnButton type="button" (click)="isLoading.set(false)">
        Stop loading
      </button>

      <button hnButton type="button" (click)="isDialogOpen.set(true)">
        Delete
      </button>
      <hn-dialog heading="Delete it?" variant="danger" [(open)]="isDialogOpen">
        You cannot undo this.
        <div hnDialogActions>
          <button hnButton type="button" (click)="remove()">Yes, delete</button>
        </div>
      </hn-dialog>
      <hn-notification
        label="Deleted"
        position="top-end"
        variant="success"
        dismissible
        [(open)]="isDeleted"
      />
    </main>
  `,
})
export class App {
  protected readonly count = signal(0)
  protected readonly contact = form(signal({ email: '' }), (path) => {
    required(path.email)
    email(path.email)
  })
  protected readonly booking = form(
    signal({
      guests: 2,
      password: '',
      message: '',
      room: '',
      terms: true,
      reminders: true,
    }),
    (path) => required(path.room, { message: 'Choose a room' }),
  )

  protected readonly languages: HnSelectOption<string>[] = [
    { value: 'fi', label: 'Finnish' },
    { value: 'sv', label: 'Swedish' },
  ]
  protected readonly visit = form(
    signal<{
      phone: string
      time: string
      date: string
      files: File[]
      language: string
      others: string[]
      place: string
    }>({
      phone: '+358401234567',
      time: '09:30',
      date: '2026-12-31',
      files: [],
      language: 'fi',
      others: ['sv'],
      place: '',
    }),
  )

  protected readonly photo =
    'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 1"/%3E'
  protected readonly selection = signal<readonly unknown[]>(['oulu'])
  protected readonly isLoading = signal(true)
  protected readonly isDialogOpen = signal(false)
  protected readonly isDeleted = signal(false)

  protected remove() {
    this.isDialogOpen.set(false)
    this.isDeleted.set(true)
  }

  protected increase() {
    this.count.update((count) => count + 1)
  }
}
