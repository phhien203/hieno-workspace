import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

/** Where the image is. A hero without an image has the layout `text`. */
export type HnHeroLayout =
  'text' | 'image-start' | 'image-end' | 'image-bottom' | 'background'

/** The background of a hero. */
export type HnHeroVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

/**
 * Introduces a page or a service, at the start of the page.
 *
 * @import import { HnHero, HnHeroImage, HnHeroInformation, HnHeroText, HnHeroTitle } from '@hieno/angular/hero'
 */
@Component({
  selector: '[hnHero]',
  template: `
    <div class="hn-hero-main">
      <div class="hn-hero-content"><ng-content /></div>
      <div class="hn-hero-image"><ng-content select="[hnHeroImage]" /></div>
    </div>
    <div class="hn-hero-information">
      <ng-content select="[hnHeroInformation]" />
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/surface.css';
    `,
    `
      @import '@hieno/styles/hero.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-hero hn-surface',
    '[attr.data-layout]': 'layout()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-centered]': 'centered() ? "" : null',
  },
})
export class HnHero {
  /** Where the image is. */
  readonly layout = input<HnHeroLayout>('text')

  /** The background. The text, links and buttons inside follow it. */
  readonly variant = input<HnHeroVariant>('plain')

  /** Whether the text is in the middle. Use it only without an image. */
  readonly centered = input(false, { transform: booleanAttribute })
}

/** The title of a hero. Use it on the `<h1>` of the page. */
@Directive({ selector: '[hnHeroTitle]', host: { class: 'hn-hero-title' } })
export class HnHeroTitle {}

/** A short text below the title. */
@Directive({ selector: '[hnHeroText]', host: { class: 'hn-hero-text' } })
export class HnHeroText {}

/** The `<img>` or `<picture>` of a hero. */
@Directive({ selector: '[hnHeroImage]' })
export class HnHeroImage {}

/** A small text below the hero, such as the name of the photographer. */
@Directive({ selector: '[hnHeroInformation]' })
export class HnHeroInformation {}
