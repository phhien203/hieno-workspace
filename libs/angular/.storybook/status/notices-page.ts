import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import license from '../../../../LICENSE?raw'
import notices from '../../../../THIRD_PARTY_NOTICES.md?raw'

/** Shows the license files of the repository, so that the built Storybook includes them. */
@Component({
  selector: 'docs-notices-page',
  template: `
    <main class="docs">
      <h1>Licences</h1>
      <p>
        Hieno is an unofficial project. It is not affiliated with the City of
        Helsinki.
      </p>
      <h2>Hieno</h2>
      <pre>{{ license }}</pre>
      <h2>Third parties</h2>
      <pre>{{ notices }}</pre>
    </main>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
  ],
  styleUrl: '../docs.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoticesPage {
  protected readonly license = license
  protected readonly notices = notices
}
