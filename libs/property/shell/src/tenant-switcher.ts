import { Component, inject, input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnMenu, HnMenuFor, HnMenuItem } from '@hieno/angular/dropdown-menu'
import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideCheck, lucideChevronsUpDown } from '@ng-icons/lucide'
import { CurrentTenant, SessionStore, TenantBrand } from '@property/tenancy'

/** Shows the company, and a menu with the others when there are any. */
@Component({
  selector: 'property-tenant-switcher',
  imports: [HnMenu, HnMenuFor, HnMenuItem, NgIcon, RouterLink],
  viewProviders: [provideIcons({ lucideCheck, lucideChevronsUpDown })],
  host: { '[class.collapsed]': 'collapsed()' },
  template: `
    @if (memberships().length > 1) {
      <button
        class="company"
        type="button"
        [attr.aria-label]="'Company: ' + tenant.name"
        [attr.title]="collapsed() ? tenant.name : null"
        [hnMenuFor]="companies"
      >
        <img alt="" height="32" width="32" [src]="brand().logoUrl" />
        <span class="name">{{ tenant.name }}</span>
        <ng-icon
          class="arrows"
          aria-hidden="true"
          name="lucideChevronsUpDown"
        />
      </button>
    } @else {
      <div class="company">
        <img alt="" height="32" width="32" [src]="brand().logoUrl" />
        <span class="name">{{ tenant.name }}</span>
      </div>
    }

    <ng-template #companies>
      <div hnMenu aria-label="Companies">
        @for (each of memberships(); track each.tenant.slug) {
          <a
            hnMenuItem
            [attr.aria-current]="
              each.tenant.slug === tenant.slug ? 'true' : null
            "
            [routerLink]="['/t', each.tenant.slug]"
          >
            {{ each.tenant.name }}
            @if (each.tenant.slug === tenant.slug) {
              <ng-icon aria-hidden="true" name="lucideCheck" />
            }
          </a>
        }
      </div>
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }

    .company {
      align-items: center;
      background: none;
      border: 0;
      box-sizing: border-box;
      color: inherit;
      display: flex;
      font: inherit;
      font-weight: var(--hn-heading-font-weight);
      gap: var(--hn-spacing-xs);
      inline-size: 100%;
      min-block-size: 4rem;
      padding: var(--hn-spacing-2-xs) var(--hn-spacing-s);
      text-align: start;
    }

    button.company {
      cursor: pointer;
    }

    button.company:hover {
      background-color: var(--hn-color-surface-muted);
    }

    button.company:focus-visible {
      outline: var(--hn-focus-width) solid var(--hn-color-focus);
      outline-offset: calc(-1 * var(--hn-focus-width));
    }

    img {
      flex-shrink: 0;
      object-fit: contain;
    }

    .name {
      flex: 1;
      overflow-wrap: anywhere;
    }

    @media (min-width: 768px) {
      :host(.collapsed) .name,
      :host(.collapsed) .arrows {
        display: none;
      }
    }
  `,
})
export class TenantSwitcher {
  readonly collapsed = input(false)

  protected readonly tenant = inject(CurrentTenant).tenant
  protected readonly brand = inject(TenantBrand).brand
  protected readonly memberships = inject(SessionStore).memberships
}
