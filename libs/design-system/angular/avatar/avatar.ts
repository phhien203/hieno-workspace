import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core'
import {
  BrnAvatar,
  BrnAvatarFallback,
  BrnAvatarImage,
} from '@spartan-ng/brain/avatar'

/** The size of an avatar. */
export type HnAvatarSize = 'small' | 'medium' | 'large'

/** The first letter. A string has two parts for some letters, but an array has one. */
const initial = (word: string) => Array.from(word)[0]?.toUpperCase() ?? ''

/**
 * Stands for a person or an organisation, with a photo or with initials. Content inside it
 * replaces the initials.
 *
 * @import import { HnAvatar, HnAvatarImage } from '@hieno/angular/avatar'
 */
@Component({
  selector: 'hn-avatar',
  imports: [BrnAvatarFallback],
  template: `
    <span class="hn-avatar-fallback" brnAvatarFallback
      ><ng-content>{{ initials() }}</ng-content></span
    >
    <ng-content select="[hnAvatarImage]" />
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/avatar.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnAvatar],
  host: {
    class: 'hn-avatar',
    role: 'img',
    '[attr.aria-label]': 'name()',
    '[attr.data-size]': 'size()',
  },
})
export class HnAvatar {
  /** The name of the person or organisation. Screen readers say it, and it has the initials. */
  readonly name = input.required<string>()

  /** The size. */
  readonly size = input<HnAvatarSize>('medium')

  protected readonly initials = computed(() => {
    const words = this.name().trim().split(/\s+/)
    const last = words.length > 1 ? words.at(-1) : undefined
    return initial(words[0] ?? '') + initial(last ?? '')
  })
}

/**
 * The photo in an `hn-avatar`. The initials are visible until it has loaded, and when it
 * cannot load. It needs no `alt`, because the avatar has the name.
 */
@Directive({
  selector: 'img[hnAvatarImage]',
  hostDirectives: [BrnAvatarImage],
  host: {
    class: 'hn-avatar-image',
    alt: '',
    // Brain sets these inline, where apps cannot change them with a class. avatar.css has them.
    '[style.position]': 'null',
    '[style.inset]': 'null',
    '[style.width]': 'null',
    '[style.height]': 'null',
  },
})
export class HnAvatarImage {}
