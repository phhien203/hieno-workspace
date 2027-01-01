import { HttpErrorResponse } from '@angular/common/http'

/** Whether a request was about a company that is not the active one. */
export const isOtherTenant = (error: unknown): boolean =>
  error instanceof HttpErrorResponse &&
  error.status === 409 &&
  error.error?.code === 'other-tenant'

/** Whether somebody else saved first. */
export const isConflict = (error: unknown): boolean =>
  error instanceof HttpErrorResponse &&
  error.status === 409 &&
  !isOtherTenant(error)
