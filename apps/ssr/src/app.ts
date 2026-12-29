import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { HnButton } from '@hieno/angular/button'

@Component({
  selector: 'app-root',
  imports: [HnButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <h1>Hieno SSR check</h1>

      <button hnButton type="button" (click)="increase()">
        Pressed {{ count() }} times
      </button>

      <a hnButton href="#top">Link</a>
      <a hnButton href="#top" disabled>Disabled link</a>

      <div class="token-override">
        <button hnButton type="button">Token</button>
      </div>

      <button hnButton type="button" class="property-override">Property</button>

      <button hnButton type="button" class="class-override">Class</button>
    </main>
  `,
})
export class App {
  protected readonly count = signal(0)

  protected increase() {
    this.count.update((count) => count + 1)
  }
}
