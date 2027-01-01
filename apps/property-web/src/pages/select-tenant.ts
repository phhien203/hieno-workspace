import {
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core'
import { Router } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading, HnText } from '@hieno/angular/typography'
import {
  ROLE_NAMES,
  SessionStore,
  TenantLink,
  tenantOf,
} from '@property/tenancy'

/** People choose the company that they work in, after signing in or from a link to another one. */
@Component({
  selector: 'app-select-company',
  imports: [HnButton, HnHeading, HnNotification, HnText, TenantLink],
  template: `
    <main tabindex="-1">
      <h1 hnHeading size="l">Choose a company</h1>
      <p hnText>
        You work in one company at a time. Your other tabs go to the same
        company, and lose changes that are not saved.
      </p>
      <div role="alert">
        @if (failed()) {
          <hn-notification label="That did not work" variant="error">
            Check your connection, and try again.
          </hn-notification>
        }
      </div>
      <ul>
        @for (each of companies(); track each.slug) {
          <li>
            <div>
              <div class="name">{{ each.name }}</div>
              <div class="description" [id]="'about-' + each.slug">
                {{ each.about }}
              </div>
            </div>
            <a
              hnButton
              size="small"
              variant="secondary"
              [attr.aria-describedby]="'about-' + each.slug"
              [attr.aria-label]="'Open ' + each.name"
              replaceUrl
              [propertyTenantLink]="each.link"
              >Open</a
            >
          </li>
        }
      </ul>
    </main>
  `,
  styleUrl: './page.css',
})
export class SelectTenant {
  private readonly session = inject(SessionStore)
  private readonly router = inject(Router)

  /** The page that people wanted to open. The router sets it from the address. */
  readonly returnTo = input<string>()
  readonly failed = input(false, { transform: booleanAttribute })

  protected readonly companies = computed(() => {
    const active = this.session.activeMembership()
    const wanted = this.router.parseUrl(this.returnTo() ?? '/')
    return this.session.memberships().map((each) => {
      const { name, slug } = each.tenant
      return {
        name,
        slug,
        about: ROLE_NAMES[each.role] + (each === active ? ', open now' : ''),
        // The page that they wanted belongs to one company only.
        link: tenantOf(wanted) === slug ? wanted : ['/t', slug],
      }
    })
  })
}
