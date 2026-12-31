import type { HttpInterceptorFn } from '@angular/common/http'

/**
 * Marks requests that change something as ours. Other sites cannot send this header with the
 * cookie of a person, and the BFF refuses a change without it.
 */
export const fromTheAppInterceptor: HttpInterceptorFn = (request, next) =>
  next(
    request.url.startsWith('/api/') && !['GET', 'HEAD'].includes(request.method)
      ? request.clone({
          setHeaders: { 'X-Requested-By': 'property-inspections' },
        })
      : request,
  )
