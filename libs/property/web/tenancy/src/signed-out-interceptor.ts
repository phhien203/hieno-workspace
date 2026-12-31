import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http'
import { inject } from '@angular/core'
import { Router } from '@angular/router'
import { tap } from 'rxjs'
import { SESSION_URL, SessionStore } from './session-store'

/** Asks people to sign in again when their session ends while they work. */
export const signedOutInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.url === SESSION_URL) return next(request)

  const session = inject(SessionStore)
  const router = inject(Router)
  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
          return
        }
        // Several requests can fail at the same time.
        if (!session.user()) return

        session.clear()
        void router.navigate(['/sign-in'], {
          queryParams: { returnTo: router.url },
        })
      },
    }),
  )
}
