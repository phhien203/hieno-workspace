import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  numberAttribute,
} from '@angular/core'
import {
  HnAccordion,
  type HnAccordionHeadingLevel,
} from '@hieno/angular/accordion'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnField, HnHelperText, HnLabel } from '@hieno/angular/field'
import { HnTable } from '@hieno/angular/table'
import {
  HnCookieConsent,
  type HnCookieGroup,
  type HnCookieItem,
} from './cookie-consent'
import { HN_COOKIE_CONSENT_TEXTS } from './cookie-consent-texts'

/**
 * The groups with their checkboxes and their items.
 *
 * @internal
 */
@Component({
  selector: 'hn-cookie-groups',
  imports: [HnAccordion, HnCheckbox, HnField, HnHelperText, HnLabel, HnTable],
  template: `
    <ul class="hn-cookie-groups" role="list">
      @for (group of groups(); track group.id) {
        <li>
          @if (group.required) {
            <div class="hn-cookie-group-label">
              {{ group.label }}
              <span class="hn-cookie-group-required">{{
                texts().required
              }}</span>
            </div>
            <div>{{ group.description }}</div>
          } @else {
            <hn-field>
              <input
                hnCheckbox
                type="checkbox"
                [checked]="selection().includes(group.id)"
                (change)="toggle(group.id)"
              />
              <label class="hn-cookie-group-label" hnLabel>{{
                group.label
              }}</label>
              <hn-helper-text>{{ group.description }}</hn-helper-text>
            </hn-field>
          }
          @if (group.items.length > 0) {
            <hn-accordion
              size="small"
              [closeButton]="false"
              [heading]="texts().items(group.label, group.items.length)"
              [headingLevel]="headingLevel()"
            >
              <hn-table dense variant="secondary" [aria-label]="group.label">
                <table [attr.aria-label]="group.label">
                  <thead>
                    <tr>
                      <th scope="col">{{ texts().name }}</th>
                      <th scope="col">{{ texts().storage }}</th>
                      <th scope="col">{{ texts().purpose }}</th>
                      <th scope="col">{{ texts().provider }}</th>
                      <th scope="col">{{ texts().duration }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (item of group.items; track $index) {
                      <tr>
                        <th scope="row">{{ item.name }}</th>
                        <td>{{ texts().storages[item.storage] }}</td>
                        <td>{{ item.purpose }}</td>
                        <td>{{ item.provider }}</td>
                        <td>{{ item.duration }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </hn-table>
            </hn-accordion>
          }
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HnCookieGroups {
  private readonly consent = inject(HnCookieConsent)
  protected readonly texts = inject(HN_COOKIE_CONSENT_TEXTS)

  /** The ids of the optional groups that people want to accept. */
  readonly selection = model.required<readonly string[]>()

  /** The level of the headings above the items. */
  readonly headingLevel = input.required<HnAccordionHeadingLevel, unknown>({
    transform: (level) =>
      numberAttribute(level, 3) as unknown as HnAccordionHeadingLevel,
  })

  /** The groups of the app, with the cookie of the component itself in the first required one. */
  protected readonly groups = computed((): readonly HnCookieGroup[] => {
    const texts = this.texts()
    const { cookieName, maxAgeDays } = this.consent
    const own: HnCookieItem = {
      name: cookieName,
      storage: 'cookie',
      purpose: texts.ownPurpose,
      provider: this.consent.site(),
      duration: texts.days(maxAgeDays),
    }
    const groups = this.consent.groups()
    const first = groups.find(({ required }) => required)
    if (!first) {
      const { necessary: label, necessaryDescription: description } = texts
      const id = cookieName
      return [
        { id, label, description, required: true, items: [own] },
        ...groups,
      ]
    }
    const isListed = first.items.some(({ name }) => name === cookieName)
    return isListed
      ? groups
      : groups.map((group) =>
          group === first ? { ...group, items: [own, ...group.items] } : group,
        )
  })

  protected toggle(id: string) {
    this.selection.update((selection) =>
      selection.includes(id)
        ? selection.filter((other) => other !== id)
        : [...selection, id],
    )
  }
}
