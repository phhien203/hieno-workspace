import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Service, computed, inject, signal } from '@angular/core'
import type { Brand, Membership, Session } from '@property/api-contract'
import { firstValueFrom } from 'rxjs'

export const SESSION_URL = '/api/session'

/** Who is signed in, and the companies that they belong to. */
@Service()
export class SessionStore {
  private readonly http = inject(HttpClient)
  private readonly session = signal<Session | null>(null)
  private readonly failed = signal(false)

  readonly user = computed(() => this.session()?.user)
  readonly memberships = computed(() => this.session()?.memberships ?? [])
  /** Whether we could not find out if somebody is signed in. */
  readonly hasFailed = this.failed.asReadonly()

  /** Asks who is signed in. The app waits for it before it opens the first page. */
  async load(): Promise<void> {
    try {
      this.session.set(
        await firstValueFrom(this.http.get<Session>(SESSION_URL)),
      )
    } catch (error) {
      this.session.set(null)
      this.failed.set(
        !(error instanceof HttpErrorResponse && error.status === 401),
      )
    }
  }

  async signIn(userId: string): Promise<void> {
    this.session.set(
      await firstValueFrom(this.http.post<Session>(SESSION_URL, { userId })),
    )
  }

  async signOut(): Promise<void> {
    await firstValueFrom(this.http.delete(SESSION_URL))
    this.clear()
  }

  /** Forgets the session, when the backend has already ended it. */
  clear() {
    this.session.set(null)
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
