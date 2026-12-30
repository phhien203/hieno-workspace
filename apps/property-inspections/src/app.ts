import { DOCUMENT } from '@angular/common'
import { Component, Injector, afterNextRender, inject } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router, RouterOutlet } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnNotification } from '@hieno/angular/notification'
import { SessionStore } from '@property/tenancy'
import { filter, map, pairwise } from 'rxjs'

@Component({
  selector: 'app-root',
  imports: [HnButton, HnNotification, RouterOutlet],
  template: `
    @if (session.hasFailed()) {
      <main class="failure">
        <hn-notification label="We could not start the app" variant="error">
          <p>Check your connection, and try again.</p>
          <button hnButton size="small" type="button" (click)="reload()">
            Try again
          </button>
        </hn-notification>
      </main>
    } @else {
      <router-outlet />
    }
  `,
  styles: `
    .failure {
      margin: var(--hn-spacing-l) auto;
      max-inline-size: 36rem;
      padding-inline: var(--hn-spacing-s);
    }
  `,
})
export class App {
  protected readonly session = inject(SessionStore)
  private readonly document = inject(DOCUMENT)

  constructor() {
    const injector = inject(Injector)
    // A browser starts at the top of a new page, and screen readers read it. A router does
    // neither. Changes of only the query, such as a search, leave focus where it is.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        map(({ urlAfterRedirects }) => urlAfterRedirects.split('?')[0]),
        pairwise(),
        filter(([before, after]) => before !== after),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        afterNextRender(
          () => this.document.querySelector<HTMLElement>('main')?.focus(),
          { injector },
        )
      })
  }

  protected reload() {
    this.document.location.reload()
  }
}
