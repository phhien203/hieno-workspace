import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnHeading, HnText } from '@hieno/angular/typography'

@Component({
  selector: 'app-not-found',
  imports: [HnButton, HnHeading, HnText, RouterLink],
  template: `
    <main tabindex="-1">
      <h1 hnHeading size="l">We cannot find this page</h1>
      <p hnText>The address may be wrong, or the page may have moved.</p>
      <div class="actions"><a hnButton routerLink="/">Go to the start</a></div>
    </main>
  `,
  styleUrl: './page.css',
})
export class NotFound {}
