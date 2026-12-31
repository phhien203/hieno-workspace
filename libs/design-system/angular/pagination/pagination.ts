import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core'
import { HN_PAGINATION_TEXTS, type HnPaginationTexts } from './pagination-texts'

type Item = number | 'start' | 'end'

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index)

/** The pages to show. The row has the same length on every page, so that nothing moves. */
function visibleItems(page: number, count: number, siblings: number): Item[] {
  // The first and last page, both gaps, and the current page with its siblings.
  const length = 2 * siblings + 5
  if (count <= length) return range(1, count)

  const edge = length - 2
  if (page <= edge - siblings) return [...range(1, edge), 'end', count]
  if (page > count - edge + siblings) {
    return [1, 'start', ...range(count - edge + 1, count)]
  }
  return [1, 'start', ...range(page - siblings, page + siblings), 'end', count]
}

/**
 * Lets people go through the pages of a list. The app loads the page that `page` says.
 *
 * @import import { HnPagination } from '@hieno/angular/pagination'
 */
@Component({
  selector: 'hn-pagination',
  imports: [NgTemplateOutlet],
  template: `
    @if (pageCount() > 0) {
      <nav
        class="hn-pagination-content"
        [attr.aria-label]="label() ?? allTexts().name"
      >
        @if (!hidePrevious()) {
          <ng-container
            [ngTemplateOutlet]="step"
            [ngTemplateOutletContext]="{ name: 'previous', to: current() - 1 }"
          />
        }
        <ul class="hn-pagination-pages">
          @for (item of items(); track item) {
            <li>
              @if (item === 'start' || item === 'end') {
                <span class="hn-pagination-gap">…</span>
              } @else if (pageHref(); as href) {
                <a
                  class="hn-pagination-page"
                  [attr.aria-current]="item === current() ? 'page' : null"
                  [attr.aria-label]="allTexts().page(item)"
                  [attr.href]="href(item)"
                  (click)="follow($event, item)"
                  >{{ item }}</a
                >
              } @else {
                <button
                  class="hn-pagination-page"
                  type="button"
                  [attr.aria-current]="item === current() ? 'page' : null"
                  [attr.aria-label]="allTexts().page(item)"
                  (click)="goTo(item)"
                >
                  {{ item }}
                </button>
              }
            </li>
          }
        </ul>
        @if (!hideNext()) {
          <ng-container
            [ngTemplateOutlet]="step"
            [ngTemplateOutletContext]="{ name: 'next', to: current() + 1 }"
          />
        }
      </nav>
      <span class="hn-visually-hidden" role="status">{{ status() }}</span>
    }

    <!-- At the first and last page these stay, because focus would be lost with them. -->
    <ng-template #step let-name="name" let-to="to">
      @if (pageHref(); as href) {
        <a
          class="hn-pagination-step"
          [attr.aria-disabled]="isPage(to) ? null : 'true'"
          [attr.data-step]="name"
          [attr.href]="isPage(to) ? href(to) : null"
          [attr.role]="isPage(to) ? null : 'link'"
          [attr.tabindex]="isPage(to) ? null : -1"
          (click)="follow($event, to)"
          ><span class="hn-pagination-step-label">{{
            name === 'next' ? allTexts().next : allTexts().previous
          }}</span></a
        >
      } @else {
        <button
          class="hn-pagination-step"
          type="button"
          [attr.aria-disabled]="isPage(to) ? null : 'true'"
          [attr.data-step]="name"
          (click)="goTo(to)"
        >
          <span class="hn-pagination-step-label">{{
            name === 'next' ? allTexts().next : allTexts().previous
          }}</span>
        </button>
      }
    </ng-template>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/pagination.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The name belongs to the navigation inside.
  host: { class: 'hn-pagination', '[attr.aria-label]': 'null' },
})
export class HnPagination {
  private readonly sharedTexts = inject(HN_PAGINATION_TEXTS)

  /** The page that is open. The first one is 1. Use `[(page)]` to follow it. */
  readonly page = model(1)

  /** How many pages there are. */
  readonly pageCount = input.required<number, unknown>({
    transform: (count) => numberAttribute(count, 0),
  })

  /**
   * Gives the address of a page. With it, the pages are links that people can copy and open in
   * a new tab, and that work before the app runs. A plain click only changes `page`.
   */
  readonly pageHref = input<(page: number) => string>()

  /** How many pages to show on each side of the current one. */
  readonly siblingCount = input(1, {
    transform: (count: unknown) =>
      Math.max(0, Math.trunc(numberAttribute(count, 1))),
  })

  /** Whether to leave out the button for the previous page. */
  readonly hidePrevious = input(false, { transform: booleanAttribute })

  /** Whether to leave out the button for the next page. */
  readonly hideNext = input(false, { transform: booleanAttribute })

  /** The name of the navigation, for a page with more than one. */
  readonly label = input<string>(undefined, { alias: 'aria-label' })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnPaginationTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  /** A list can get shorter while `page` stays the same. */
  protected readonly current = computed(() =>
    Math.max(1, Math.min(this.page(), this.pageCount())),
  )
  protected readonly items = computed(() =>
    visibleItems(this.current(), this.pageCount(), this.siblingCount()),
  )

  private readonly hasChanged = signal(false)
  protected readonly status = computed(() =>
    this.hasChanged() ? this.allTexts().opened(this.current()) : '',
  )

  protected isPage(page: number): boolean {
    return page >= 1 && page <= this.pageCount()
  }

  protected goTo(page: number) {
    if (!this.isPage(page) || page === this.page()) return

    this.hasChanged.set(true)
    this.page.set(page)
  }

  protected follow(event: MouseEvent, page: number) {
    // With one of these keys, people want a new tab or window, or to save the page.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    this.goTo(page)
  }
}
