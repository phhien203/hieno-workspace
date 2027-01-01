import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Service, computed, inject, signal } from '@angular/core'
import type {
  ActiveTenant,
  Brand,
  Membership,
  Session,
} from '@property/api-contract'
import { firstValueFrom } from 'rxjs'

export const SESSION_URL = '/api/session'
export const TENANT_URL = '/api/session/tenant'

/** Who is signed in, and the companies that they belong to. */
@Service()
export class SessionStore {
  private readonly http = inject(HttpClient)
  private readonly session = signal<Session | null>(null)
  private readonly activeSlug = signal<string | null>(null)
  private readonly failed = signal(false)
  /** Goes up with each change from this tab, so an older answer cannot undo it. */
  private changes = 0

  /** Ends when we know who is signed in, or could not find out. */
  loaded: Promise<void> = Promise.resolve()

  readonly user = computed(() => this.session()?.user)
  readonly memberships = computed(() => this.session()?.memberships ?? [])
  /** The company that the person works in, in every tab. The backend refuses all others. */
  readonly activeMembership = computed(() =>
    this.membershipOf(this.activeSlug()),
  )
  /** Whether we could not find out if somebody is signed in. */
  readonly hasFailed = this.failed.asReadonly()

  /** Asks who is signed in. The app waits for it before it opens the first page. */
  load(): Promise<void> {
    this.loaded = this.refresh().catch((error) => {
      this.clear()
      this.failed.set(
        !(error instanceof HttpErrorResponse && error.status === 401),
      )
    })
    return this.loaded
  }

  /** Asks again, and keeps what we knew when that fails. */
  async refresh(): Promise<void> {
    const before = this.changes
    const session = await firstValueFrom(this.http.get<Session>(SESSION_URL))
    const { slug } = await firstValueFrom(
      this.http.get<ActiveTenant>(TENANT_URL),
    )
    if (this.changes !== before) return this.refresh()

    this.session.set(session)
    this.activeSlug.set(slug)
  }

  async signIn(userId: string): Promise<void> {
    const session = await firstValueFrom(
      this.http.post<Session>(SESSION_URL, { userId }),
    )
    this.changes++
    this.session.set(session)
    this.activeSlug.set(null)
  }

  /** Use `TenantSwitch`, which also tells the other tabs. */
  async chooseTenant(slug: string): Promise<void> {
    this.changes++
    await firstValueFrom(this.http.put(TENANT_URL, { slug }))
    this.changes++
    this.activeSlug.set(slug)
  }

  async signOut(): Promise<void> {
    await firstValueFrom(this.http.delete(SESSION_URL))
    this.clear()
  }

  /** Forgets the session, when the backend has already ended it. */
  clear() {
    this.changes++
    this.session.set(null)
    this.activeSlug.set(null)
  }

  /** Shows a brand that somebody just published. */
  setBrand(tenant: string, brand: Brand) {
    this.session.update(
      (session) =>
        session && {
          ...session,
          memberships: session.memberships.map((each) =>
            each.tenant.slug === tenant
              ? { ...each, tenant: { ...each.tenant, brand } }
              : each,
          ),
        },
    )
  }

  membershipOf(tenant: string | null | undefined): Membership | undefined {
    return this.memberships().find((each) => each.tenant.slug === tenant)
  }
}
