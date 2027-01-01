import { HttpClient, httpResource } from '@angular/common/http'
import { Component, inject, input, signal } from '@angular/core'
import { Router } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnDialog, HnDialogActions } from '@hieno/angular/dialog'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading, HnText } from '@hieno/angular/typography'
import type { DemoUser } from '@property/api-contract'
import { SessionStore } from '@property/tenancy'
import { firstValueFrom } from 'rxjs'

/** People choose who they are in the demo. Keycloak replaces this page. */
@Component({
  selector: 'app-sign-in',
  imports: [
    HnButton,
    HnDialog,
    HnDialogActions,
    HnHeading,
    HnLoadingSpinner,
    HnNotification,
    HnText,
  ],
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

      <div role="status">
        @if (isReset()) {
          <hn-notification label="The demo starts again" variant="success">
            All buildings, inspections and brands are as at the start.
          </hn-notification>
        }
      </div>
      <button
        hnButton
        class="reset"
        size="small"
        type="button"
        variant="supplementary"
        (click)="isAsking.set(true)"
      >
        Reset the demo
      </button>
    </main>

    <hn-dialog
      aria-describedby="about-reset"
      heading="Reset the demo?"
      variant="danger"
      [(open)]="isAsking"
    >
      <p id="about-reset">
        Everything that you changed in this tab goes away. You cannot undo this.
      </p>
      <div hnDialogActions>
        <button hnButton type="button" variant="danger" (click)="reset()">
          Reset
        </button>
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
  styleUrl: './page.css',
})
export class SignIn {
  private readonly session = inject(SessionStore)
  private readonly http = inject(HttpClient)
  private readonly router = inject(Router)

  /** The page that people wanted to open. The router sets it from the address. */
  readonly returnTo = input<string>()

  protected readonly users = httpResource<DemoUser[]>(() => '/api/demo-users')
  protected readonly hasFailed = signal(false)
  protected readonly isAsking = signal(false)
  protected readonly isReset = signal(false)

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

  protected async reset() {
    this.isAsking.set(false)
    this.isReset.set(false)
    this.hasFailed.set(false)
    try {
      await firstValueFrom(this.http.delete('/api/demo-data'))
    } catch {
      this.hasFailed.set(true)
      return
    }
    this.session.clear()
    this.isReset.set(true)
  }
}
