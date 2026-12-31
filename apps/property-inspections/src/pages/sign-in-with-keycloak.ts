import { Component, booleanAttribute, computed, input } from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading, HnText } from '@hieno/angular/typography'

/** Sends people to Keycloak, by way of the BFF. This app never sees a password or a token. */
@Component({
  selector: 'app-sign-in',
  imports: [HnButton, HnHeading, HnNotification, HnText],
  template: `
    <main tabindex="-1">
      <h1 hnHeading size="l">Property Inspections</h1>
      <p hnText>Sign in to see the buildings of your company.</p>
      <div role="alert">
        @if (failed()) {
          <hn-notification label="We could not sign you in" variant="error">
            Try again. If it does not help, ask an admin of your company.
          </hn-notification>
        }
      </div>
      <a hnButton [href]="address()">Sign in</a>
    </main>
  `,
  styleUrl: './page.css',
})
export class SignInWithKeycloak {
  /** The page that people wanted to open. The router sets it from the address. */
  readonly returnTo = input<string>()
  /** The BFF adds it to the address. */
  readonly failed = input(false, { transform: booleanAttribute })

  // The BFF checks that it is a page of this app.
  protected readonly address = computed(
    () =>
      `/auth/login?${new URLSearchParams({ returnTo: this.returnTo() ?? '/' })}`,
  )
}
