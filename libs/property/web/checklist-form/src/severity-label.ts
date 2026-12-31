import { Component, input } from '@angular/core'
import {
  HnStatusLabel,
  type HnStatusLabelVariant,
} from '@hieno/angular/status-label'
import type { Severity } from '@property/api-contract'

const VARIANTS: Readonly<Record<Severity, HnStatusLabelVariant>> = {
  minor: 'neutral',
  serious: 'alert',
  urgent: 'error',
}

export const SEVERITY_NAMES: Readonly<Record<Severity, string>> = {
  minor: 'Minor',
  serious: 'Serious',
  urgent: 'Urgent',
}

/** How soon somebody has to repair a fault. */
@Component({
  selector: 'property-severity-label',
  imports: [HnStatusLabel],
  template: `<span hnStatusLabel [variant]="variants[severity()]">{{
    names[severity()]
  }}</span>`,
})
export class SeverityLabel {
  readonly severity = input.required<Severity>()
  protected readonly names = SEVERITY_NAMES
  protected readonly variants = VARIANTS
}
