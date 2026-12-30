import { httpResource } from '@angular/common/http'
import { Component, inject, input, signal } from '@angular/core'
import { Router } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading, HnText } from '@hieno/angular/typography'
import type { DemoUser } from '@property/api-contract'
import { SessionStore } from '@property/tenancy'

/** People choose who they are in the demo. Keycloak replaces this page. */
@Component({
  selector: 'app-sign-in',
  imports: [HnButton, HnHeading, HnLoadingSpinner, HnNotification, HnText],
  template: `
    <main tabindex="-1">
      <h1 hnHeading size="l">Property Inspections</h1>
      <p hnText>
        This is a demo with invented companies. Choose who you want to be. You
        do not need a password.
      </p>

      <div role="alert">
        @if (hasFailed() || users.error()) {
          <hn-notification label="That did not work" variant="error">
            Check your connection, and try again.
          </hn-notification>
        }
      </div>

      @if (users.hasValue()) {
        <ul>
          @for (user of users.value(); track user.id) {
            <li>
              <div>
                <div class="name">{{ user.name }}</div>
                <div class="description" [id]="'about-' + user.id">
                  {{ user.description }}
                </div>
              </div>
              <button
                hnButton
                size="small"
                type="button"
                variant="secondary"
                [attr.aria-describedby]="'about-' + user.id"
                [attr.aria-label]="'Continue as ' + user.name"
                (click)="signIn(user.id)"
              >
                Continue
              </button>
            </li>
          }
        </ul>
      } @else if (users.isLoading()) {
        <hn-loading-spinner />
      }
    </main>
  `,
  styleUrl: './page.css',
})
export class SignIn {
  private readonly session = inject(SessionStore)
  private readonly router = inject(Router)

  /** The page that people wanted to open. The router sets it from the address. */
  readonly returnTo = input<string>()

  protected readonly users = httpResource<DemoUser[]>(() => '/api/demo-users')
  protected readonly hasFailed = signal(false)

  protected async signIn(userId: string) {
    this.hasFailed.set(false)
    try {
      await this.session.signIn(userId)
    } catch {
      this.hasFailed.set(true)
      return
    }
    // The router only opens pages of this app, whatever the address says.
    await this.router.navigateByUrl(this.returnTo() ?? '/')
  }
}
