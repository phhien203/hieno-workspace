import { Component, inject, signal } from '@angular/core'
import { Router } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading } from '@hieno/angular/typography'
import { SessionStore } from '@property/tenancy'

/**
 * Ends the session. It is a page, so the page before it can first save what people did, while they
 * are still signed in.
 */
@Component({
  selector: 'app-sign-out',
  imports: [HnButton, HnHeading, HnLoadingSpinner, HnNotification],
  template: `
    <main tabindex="-1">
      <h1 hnHeading size="l">Signing out</h1>
      <div role="alert">
        @if (hasFailed()) {
          <hn-notification label="You are still signed in" variant="error">
            <p>Check your connection, and try again.</p>
            <button hnButton size="small" type="button" (click)="signOut()">
              Try again
            </button>
          </hn-notification>
        }
      </div>
      @if (!hasFailed()) {
        <hn-loading-spinner />
      }
    </main>
  `,
  styleUrl: './page.css',
})
export class SignOut {
  private readonly session = inject(SessionStore)
  private readonly router = inject(Router)

  protected readonly hasFailed = signal(false)

  constructor() {
    void this.signOut()
  }

  protected async signOut() {
    this.hasFailed.set(false)
    try {
      await this.session.signOut()
    } catch {
      this.hasFailed.set(true)
      return
    }
    await this.router.navigateByUrl('/sign-in', { replaceUrl: true })
  }
}
