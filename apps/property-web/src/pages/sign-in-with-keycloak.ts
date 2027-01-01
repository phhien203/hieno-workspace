import { Component, booleanAttribute, computed, input } from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnNotification } from '@hieno/angular/notification'
import { HnTable, HnTableCaption } from '@hieno/angular/table'
import { HnHeading, HnText } from '@hieno/angular/typography'

/** Everybody can see these, so they must never open anything but demo data. */
const DEMO_ACCOUNTS = [
  {
    username: 'aino',
    password: 'aino',
    role: 'Admin of Northside Care, inspector of Harbour Property Services',
  },
  { username: 'mikko', password: 'mikko', role: 'Inspector of Northside Care' },
  {
    username: 'sofia',
    password: 'sofia',
    role: 'Admin of Harbour Property Services',
  },
  { username: 'noora', password: 'noora', role: 'Belongs to no company' },
]

/** Sends people to Keycloak, by way of the BFF. This app never sees a password or a token. */
@Component({
  selector: 'app-sign-in',
  imports: [
    HnButton,
    HnHeading,
    HnNotification,
    HnTable,
    HnTableCaption,
    HnText,
  ],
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

      <hn-table dense>
        <table>
          <caption hnTableCaption>
            Accounts to try the demo
          </caption>
          <thead>
            <tr>
              <th>Username</th>
              <th>Password</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            @for (account of accounts; track account.username) {
              <tr>
                <th scope="row">{{ account.username }}</th>
                <td>{{ account.password }}</td>
                <td>{{ account.role }}</td>
              </tr>
            }
          </tbody>
        </table>
      </hn-table>
    </main>
  `,
  styleUrl: './page.css',
})
export class SignInWithKeycloak {
  protected readonly accounts = DEMO_ACCOUNTS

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
