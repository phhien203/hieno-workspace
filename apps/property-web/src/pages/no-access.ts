import { Component, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnHeading, HnText } from '@hieno/angular/typography'
import { SessionStore, TenantLink } from '@property/tenancy'

@Component({
  selector: 'app-no-access',
  imports: [HnButton, HnHeading, HnText, RouterLink, TenantLink],
  template: `
    <main tabindex="-1">
      <h1 hnHeading size="l">You do not have access to this page</h1>
      <p hnText>
        Ask an admin of the company to give you access, or go to a company that
        you belong to.
      </p>
      <div class="actions">
        @for (each of memberships(); track each.tenant.slug) {
          <a
            hnButton
            variant="secondary"
            [propertyTenantLink]="['/t', each.tenant.slug]"
            >{{ each.tenant.name }}</a
          >
        } @empty {
          <a hnButton routerLink="/sign-out">Sign in as somebody else</a>
        }
      </div>
    </main>
  `,
  styleUrl: './page.css',
})
export class NoAccess {
  protected readonly memberships = inject(SessionStore).memberships
}
