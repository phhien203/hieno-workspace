import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core'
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
import { HnAspectRatio } from '@hieno/angular/aspect-ratio'
import { HnAvatar, HnAvatarImage } from '@hieno/angular/avatar'
import { HnButtonGroup } from '@hieno/angular/button-group'
import { HnCodeBlock } from '@hieno/angular/code-block'
import { HnEmpty, HnEmptyHeading } from '@hieno/angular/empty'
import {
  HnItem,
  HnItemActions,
  HnItemGroup,
  HnItemHeading,
  HnItemMedia,
  HnItemText,
} from '@hieno/angular/item'
import { HnKbd } from '@hieno/angular/kbd'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'
import { HnProgress } from '@hieno/angular/progress'
import { HnSeparator } from '@hieno/angular/separator'
import { HnSkeleton } from '@hieno/angular/skeleton'
import { HnHeading, HnProse, HnText } from '@hieno/angular/typography'
import { HnBreadcrumb } from '@hieno/angular/breadcrumb'
import {
  HnCookieBanner,
  HnCookieConsent,
  HnCookieSettings,
} from '@hieno/angular/cookie-consent'
import {
  HnFooter,
  HnFooterBackToTop,
  HnFooterBase,
  HnFooterLink,
  HnFooterLogo,
  HnFooterNavigation,
  HnFooterTitle,
} from '@hieno/angular/footer'
import {
  HnHeader,
  HnHeaderLink,
  HnHeaderLogo,
  HnHeaderMenu,
  HnHeaderMenuItem,
  HnHeaderNavigation,
  HnHeaderSubmenu,
  HnSkipLink,
} from '@hieno/angular/header'
import { HnLink } from '@hieno/angular/link'
import {
  HnLinkbox,
  HnLinkboxHeading,
  HnLinkboxLink,
} from '@hieno/angular/linkbox'
import { HnPagination } from '@hieno/angular/pagination'
import {
  HnSideNavigation,
  HnSideNavigationGroup,
  HnSideNavigationLink,
} from '@hieno/angular/side-navigation'
import { HnStepByStep, HnStepByStepHeading } from '@hieno/angular/step-by-step'
import { HnStepper, type HnStep } from '@hieno/angular/stepper'
import { HnTab, HnTabs } from '@hieno/angular/tabs'

@Component({
  selector: 'app-root',
  imports: [
    FormField,
    HnAccordion,
    HnAspectRatio,
    HnAvatar,
    HnAvatarImage,
    HnBreadcrumb,
    HnButton,
    HnButtonGroup,
    HnCard,
    HnCardHeading,
    HnCheckbox,
    HnCodeBlock,
    HnColumns,
    HnContainer,
    HnCookieBanner,
    HnCookieSettings,
    HnDateInput,
    HnDatePicker,
    HnDialog,
    HnDialogActions,
    HnEmpty,
    HnEmptyHeading,
    HnField,
    HnFieldError,
    HnFieldset,
    HnFile,
    HnFileInput,
    HnFooter,
    HnFooterBackToTop,
    HnFooterBase,
    HnFooterLink,
    HnFooterLogo,
    HnFooterNavigation,
    HnFooterTitle,
    HnHeader,
    HnHeaderLink,
    HnHeaderLogo,
    HnHeaderMenu,
    HnHeaderMenuItem,
    HnHeaderNavigation,
    HnHeaderSubmenu,
    HnHeading,
    HnHelperText,
    HnHero,
    HnHeroImage,
    HnHeroText,
    HnHeroTitle,
    HnHighlight,
    HnHighlightText,
    HnImageWithCard,
    HnInput,
    HnItem,
    HnItemActions,
    HnItemGroup,
    HnItemHeading,
    HnItemMedia,
    HnItemText,
    HnKbd,
    HnLabel,
    HnLegend,
    HnLink,
    HnLinkbox,
    HnLinkboxHeading,
    HnLinkboxLink,
    HnLoadingSpinner,
    HnMultiSelect,
    HnNativeSelect,
    HnNativeSelectControl,
    HnNotification,
    HnNumberInput,
    HnPagination,
    HnPasswordInput,
    HnPhoneInput,
    HnProgress,
    HnProse,
    HnRadioButton,
    HnSearchInput,
    HnSection,
    HnSelect,
    HnSelectionGroup,
    HnSeparator,
    HnSideNavigation,
    HnSideNavigationGroup,
    HnSideNavigationLink,
    HnSkeleton,
    HnSkipLink,
    HnStatusLabel,
    HnStepByStep,
    HnStepByStepHeading,
    HnStepper,
    HnSwitch,
    HnTab,
    HnTable,
    HnTableCaption,
    HnTableSelect,
    HnTableSelectAll,
    HnTableSortHeader,
    HnTabs,
    HnTag,
    HnText,
    HnTextarea,
    HnTimeInput,
    HnTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-cookie-banner />
    <a hnSkipLink href="#main-content">Skip to the content</a>
    <header hnHeader>
      <a hnHeaderLogo href="/"><img alt="" [src]="photo" />Hieno</a>
      <hn-header-menu label="Account">
        <ul>
          <li><a hnHeaderMenuItem href="#top">Settings</a></li>
        </ul>
      </hn-header-menu>
      <nav hnHeaderNavigation>
        <ul>
          <li><a hnHeaderLink href="#top" aria-current="page">Start</a></li>
          <li>
            <hn-header-submenu label="Services">
              <ul>
                <li><a hnHeaderLink href="#top">Rooms</a></li>
              </ul>
            </hn-header-submenu>
          </li>
        </ul>
      </nav>
    </header>
    <nav hnBreadcrumb>
      <ol>
        <li><a href="#top">Front page</a></li>
        <li><span aria-current="page">SSR check</span></li>
      </ol>
    </nav>
    <div hnHero layout="image-end" variant="primary">
      <img hnHeroImage alt="" [src]="photo" />
      <h1 hnHeroTitle>Hieno SSR check</h1>
      <p hnHeroText>Every component, rendered on the server.</p>
    </div>
    <main id="main-content" hnContainer>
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

      <section aria-label="Navigation">
        <hn-side-navigation label="In this section">
          <ul>
            <li>
              <hn-side-navigation-group label="Loans">
                <ul>
                  <li><a hnSideNavigationLink href="#top">Renew</a></li>
                </ul>
              </hn-side-navigation-group>
            </li>
          </ul>
        </hn-side-navigation>
        <p>
          <a hnLink external href="https://example.com">City of Oulu</a>
        </p>
        <div hnLinkbox border>
          <h2 hnLinkboxHeading>
            <a hnLinkboxLink href="#top">Music lessons</a>
          </h2>
          <p>Learn an instrument.</p>
        </div>
        <ol hnStepByStep>
          <li><h2 hnStepByStepHeading>Apply</h2></li>
          <li><h2 hnStepByStepHeading>Wait</h2></li>
        </ol>
        <hn-stepper heading [steps]="steps" [(selected)]="step" />
        <hn-tabs aria-label="Services">
          <hn-tab key="daycare" label="Daycare">For small children</hn-tab>
          <hn-tab key="school" label="School">For pupils</hn-tab>
        </hn-tabs>
        <hn-pagination [pageCount]="9" [pageHref]="pageHref" [(page)]="page" />
        <p>
          Statistics:
          {{ consent.has('statistics') ? 'allowed' : 'not allowed' }}
        </p>
        <button hnButton type="button" (click)="consent.openBanner()">
          Cookies
        </button>
        <button hnButton type="button" (click)="hasSettings.set(true)">
          Cookie settings
        </button>
        @if (hasSettings()) {
          <hn-cookie-settings />
        }
      </section>

      <section aria-labelledby="display">
        <h2 hnHeading id="display">Display</h2>
        <p hnText muted>Press <kbd hnKbd>Esc</kbd> to close.</p>
        <div hnProse><h3>Rules</h3></div>
        <div style="inline-size: 160px">
          <div hnAspectRatio><img alt="Lake" [src]="photo" /></div>
        </div>
        <hn-avatar name="Tove Jansson">
          <img hnAvatarImage [src]="photo" />
        </hn-avatar>
        <hr hnSeparator />
        <hn-skeleton />
        <progress
          hnProgress
          aria-label="Sending"
          [value]="progress()"
        ></progress>
        <ul hnItemGroup aria-label="Members">
          <li hnItem>
            <hn-avatar hnItemMedia name="Ada Lovelace">
              <img hnAvatarImage src="data:image/png;base64,none" />
            </hn-avatar>
            <span hnItemHeading>Ada Lovelace</span>
            <p hnItemText>Member since 2024</p>
            <div hnItemActions>
              <div hnButtonGroup aria-label="Ada Lovelace">
                <button
                  hnButton
                  type="button"
                  variant="secondary"
                  (click)="progress.set(80)"
                >
                  Send more
                </button>
                <button
                  hnButton
                  type="button"
                  variant="secondary"
                  (click)="progress.set(null)"
                >
                  Send again
                </button>
              </div>
            </div>
          </li>
        </ul>
        <hn-code-block label="Terminal" code="pnpm install" />
        <div hnEmpty><h3 hnEmptyHeading>No loans</h3></div>
        <hn-field>
          <label hnLabel>Delivery</label>
          <hn-native-select>
            <select hnNativeSelectControl [formField]="order.delivery">
              <option value="post">By post</option>
              <option value="pickup">At the library</option>
            </select>
          </hn-native-select>
        </hn-field>
        <p>Order: {{ order.delivery().value() }}</p>
      </section>
    </main>
    <footer hnFooter>
      <p hnFooterTitle>Hieno</p>
      <nav hnFooterNavigation>
        <ul>
          <li><a hnFooterLink href="#top">Contact</a></li>
        </ul>
      </nav>
      <div hnFooterBase>
        <img hnFooterLogo alt="Hieno" [src]="photo" />
        <button hnFooterBackToTop type="button"></button>
      </div>
    </footer>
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

  protected readonly order = form(signal({ delivery: 'pickup' }))
  protected readonly progress = signal<number | null>(40)

  protected readonly photo =
    'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 1"/%3E'
  protected readonly selection = signal<readonly unknown[]>(['oulu'])
  protected readonly isLoading = signal(true)
  protected readonly isDialogOpen = signal(false)
  protected readonly isDeleted = signal(false)

  protected readonly consent = inject(HnCookieConsent)
  protected readonly hasSettings = signal(false)
  protected readonly steps: HnStep[] = [
    { label: 'Child', state: 'completed' },
    { label: 'Daycare' },
  ]
  protected readonly step = signal(1)
  protected readonly page = signal(1)
  protected readonly pageHref = (page: number) => `/?page=${page}`

  protected remove() {
    this.isDialogOpen.set(false)
    this.isDeleted.set(true)
  }

  protected increase() {
    this.count.update((count) => count + 1)
  }
}
