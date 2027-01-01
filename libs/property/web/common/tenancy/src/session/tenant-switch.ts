import { HttpErrorResponse } from '@angular/common/http'
import { DOCUMENT, DestroyRef, Service, inject, signal } from '@angular/core'
import {
  NavigationCancel,
  NavigationCancellationCode,
  NavigationEnd,
  NavigationError,
  Router,
} from '@angular/router'
import { tenantOf } from '../tenant/tenant-url'
import { SessionStore } from './session-store'

const RETRY_DELAYS = [2_000, 5_000, 15_000, 30_000]

/** Keeps all tabs of this browser in the same company. */
@Service()
export class TenantSwitch {
  private readonly session = inject(SessionStore)
  private readonly router = inject(Router)
  private readonly document = inject(DOCUMENT)
  private readonly otherTabs = new BroadcastChannel('property-tenant')
  private readonly choosing = signal(false)

  private pendingChoice: Promise<unknown> | undefined
  private following: Promise<void> | undefined
  private isDue = false
  private failures = 0
  private retry: ReturnType<typeof setTimeout> | undefined

  /** From the choice of a company until its page is there. What people type now would be lost. */
  readonly isChoosing = this.choosing.asReadonly()

  constructor() {
    const follow = () => void this.follow()
    const followWhenVisible = () => {
      if (this.document.visibilityState === 'visible') follow()
    }
    // The message has no company in it. This tab asks the backend, which knows.
    this.otherTabs.onmessage = follow
    // A tab that slept or was offline can have missed the message.
    const window = this.document.defaultView
    window?.addEventListener('online', follow)
    this.document.addEventListener('visibilitychange', followWhenVisible)

    const navigations = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.settle()
      // After these two, another navigation goes on.
      else if (
        event instanceof NavigationCancel &&
        event.code !== NavigationCancellationCode.Redirect &&
        event.code !== NavigationCancellationCode.SupersededByNewNavigation
      ) {
        this.settle()
      } else if (event instanceof NavigationError) {
        this.choosing.set(false)
        // At once, the same page would fail again.
        if (this.isElsewhere()) this.followLater()
      }
    })

    inject(DestroyRef).onDestroy(() => {
      this.otherTabs.close()
      window?.removeEventListener('online', follow)
      this.document.removeEventListener('visibilitychange', followWhenVisible)
      navigations.unsubscribe()
      clearTimeout(this.retry)
    })
  }

  /** Makes a company the active one, here and in the other tabs. */
  async choose(slug: string): Promise<void> {
    this.choosing.set(true)
    const choice = this.session.chooseTenant(slug)
    this.pendingChoice = choice.catch(() => undefined)
    try {
      await choice
    } catch (error) {
      // The backend can have done it, when only its answer was lost.
      void this.follow()
      throw error
    } finally {
      this.otherTabs.postMessage(null)
      // People can have gone to another page in the meantime.
      if (!this.router.currentNavigation()) this.settle()
    }
  }

  /** Asks for the active company, and goes there when this tab shows another one. */
  follow(): Promise<void> {
    this.isDue = true
    this.following ??= this.run()
    return this.following
  }

  private async run() {
    clearTimeout(this.retry)
    // Somebody can switch again while we ask.
    while (this.isDue) {
      this.isDue = false
      await this.pendingChoice
      await this.move()
    }
    this.following = undefined
  }

  private async move() {
    await this.session.loaded
    const person = this.session.user()?.id
    if (!person) return

    const before = this.session.activeMembership()?.tenant.slug
    try {
      await this.session.refresh()
    } catch (error) {
      // Without a session, the next request asks people to sign in.
      const isSignedOut =
        error instanceof HttpErrorResponse && error.status === 401
      if (!isSignedOut) this.followLater()
      return
    }
    this.failures = 0
    if (this.session.user()?.id !== person) {
      this.reload()
      return
    }
    const after = this.session.activeMembership()?.tenant.slug
    if (
      this.isElsewhere() ||
      (after && after !== before && this.isWithoutCompany())
    ) {
      // When it fails, NavigationError tries again.
      await this.router.navigateByUrl('/').catch(() => undefined)
    }
  }

  private settle() {
    this.choosing.set(false)
    if (this.isElsewhere()) void this.follow()
  }

  /** Whether this tab shows a company that is not the active one. */
  private isElsewhere(): boolean {
    const shown = tenantOf(this.router.parseUrl(this.router.url))
    return (
      !!shown &&
      !!this.session.user() &&
      shown !== this.session.activeMembership()?.tenant.slug
    )
  }

  /** A page where people wait for a company. Not when they still have to answer about a link. */
  private isWithoutCompany(): boolean {
    const url = this.router.parseUrl(this.router.url)
    const path = url.root.children['primary']?.segments[0]?.path
    return (
      path === 'no-access' ||
      (path === 'select-company' && !url.queryParamMap.has('returnTo'))
    )
  }

  private followLater() {
    clearTimeout(this.retry)
    const delay =
      RETRY_DELAYS[Math.min(this.failures++, RETRY_DELAYS.length - 1)]
    this.retry = setTimeout(() => void this.follow(), delay)
  }

  /**
   * Starts again for another person, because much of a page is only made once. What is not saved
   * belongs to somebody who is no longer signed in, so the page cannot ask about it.
   */
  private reload() {
    const window = this.document.defaultView
    window?.addEventListener(
      'beforeunload',
      (event) => event.stopImmediatePropagation(),
      { capture: true, once: true },
    )
    window?.location.reload()
  }
}
