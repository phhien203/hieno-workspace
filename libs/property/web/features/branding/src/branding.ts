import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import {
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core'
import { FormField, form, submit, validate } from '@angular/forms/signals'
import { HnButton } from '@hieno/angular/button'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnFile, HnFileInput } from '@hieno/angular/file-input'
import { HnInput } from '@hieno/angular/input'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading, HnText } from '@hieno/angular/typography'
import type { Brand, BrandUpdate } from '@property/api-contract'
import {
  MIN_CONTRAST,
  brandContrast,
  brandSteps,
  isReadable,
  nearestReadable,
  parseColor,
} from '@property/brand-colors'
import {
  CurrentTenant,
  SessionStore,
  TenantBrand,
  isConflict,
} from '@property/tenancy'
import { firstValueFrom } from 'rxjs'
import { BrandPreviewFrame } from './brand-preview-frame'
import { shrinkLogo } from './shrink-logo'

/** Changes the colour and logo of the company. Others see it when it is published. */
@Component({
  selector: 'property-branding',
  imports: [
    BrandPreviewFrame,
    FormField,
    HnButton,
    HnField,
    HnFieldError,
    HnFile,
    HnFileInput,
    HnHeading,
    HnHelperText,
    HnInput,
    HnLabel,
    HnNotification,
    HnText,
  ],
  templateUrl: './branding.html',
  styleUrl: './branding.css',
})
export class Branding {
  private readonly http = inject(HttpClient)
  private readonly session = inject(SessionStore)
  protected readonly current = inject(CurrentTenant)
  protected readonly published = inject(TenantBrand).brand

  private readonly draft = linkedSignal(() => ({
    color: this.published().color,
  }))
  protected readonly fields = form(this.draft, (path) => {
    validate(path.color, ({ value }) => {
      const color = parseColor(value())
      if (!color) {
        return { kind: 'color', message: 'Enter a colour, such as #0b5c4a' }
      }
      return isReadable(color)
        ? undefined
        : { kind: 'contrast', message: 'Choose a darker colour' }
    })
  })

  /** The last text that was a colour, so the preview stays while people type. */
  protected readonly color = linkedSignal<string | undefined, string>({
    source: () => parseColor(this.draft().color),
    computation: (color, previous) =>
      color ?? previous?.value ?? this.published().color,
  })
  /** The logo that people chose, or null to keep the one of the company. */
  protected readonly logo = signal<string | null>(null)
  protected readonly files = signal<File[]>([])
  protected readonly logoProblem = signal('')

  protected readonly brand = computed((): Brand => ({
    ...brandSteps(this.color()),
    logoUrl: this.logo() ?? this.published().logoUrl,
    version: this.published().version,
  }))
  protected readonly steps = computed(() => {
    const { color, colorDark, colorMediumLight, colorLight } = this.brand()
    return [
      { name: 'Dark', color: colorDark },
      { name: 'Main', color },
      { name: 'Medium light', color: colorMediumLight },
      { name: 'Light', color: colorLight },
    ]
  })
  /** What to do about a colour that is hard to read. */
  protected readonly advice = computed(() => {
    const color = this.color()
    if (isReadable(color)) return undefined

    return {
      // Rounded down, so that it never looks like enough.
      contrast: (Math.floor(brandContrast(color) * 10) / 10).toFixed(1),
      nearest: nearestReadable(color),
    }
  })
  protected readonly minContrast = MIN_CONTRAST

  protected readonly hasChanges = computed(
    () =>
      this.logo() !== null ||
      parseColor(this.draft().color) !== this.published().color,
  )
  protected readonly isPublished = signal(false)
  protected readonly problem = signal('')

  protected setColor(color: string) {
    this.draft.set({ color })
  }

  protected pick(event: Event) {
    this.setColor((event.target as HTMLInputElement).value)
  }

  protected async chooseLogo([file]: File[]) {
    if (!file) return

    this.files.set([])
    this.logoProblem.set('')
    try {
      this.logo.set(await shrinkLogo(file))
    } catch {
      this.logoProblem.set(`We could not read ${file.name}. Try another file.`)
    }
  }

  protected undo() {
    this.setColor(this.published().color)
    this.logo.set(null)
    this.logoProblem.set('')
    this.problem.set('')
  }

  protected async publish(event: Event) {
    event.preventDefault()
    if (this.fields().submitting()) return

    this.isPublished.set(false)
    this.problem.set('')
    await submit(this.fields, async () => {
      const update: BrandUpdate = {
        color: this.color(),
        logo: this.logo(),
        version: this.published().version,
      }
      try {
        const brand = await firstValueFrom(
          this.http.put<Brand>(this.current.apiUrl('brand'), update),
        )
        this.logo.set(null)
        this.session.setBrand(this.current.tenant.slug, brand)
        this.isPublished.set(true)
      } catch (error) {
        this.problem.set(explain(error))
      }
    })
    this.fields().errorSummary()[0]?.fieldTree().focusBoundControl()
  }
}

function explain(error: unknown): string {
  const status = error instanceof HttpErrorResponse ? error.status : 0
  if (status === 403) return 'You no longer have permission to do this.'
  if (isConflict(error)) {
    return 'Somebody else published a brand while you worked. Load this page again to see it.'
  }
  return 'Your changes are still here. Try again.'
}
