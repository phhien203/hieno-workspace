import { HttpProblem } from '@property/http-server'
import type { RequestHandler } from 'express'

/**
 * Other sites can make a browser send a request with our cookie, but not with this header: the
 * browser asks us first, and we never say yes.
 */
export const onlyFromTheApp: RequestHandler = (request, _response, next) => {
  if (
    !['GET', 'HEAD'].includes(request.method) &&
    request.get('x-requested-by') !== 'property-inspections'
  ) {
    throw new HttpProblem(403, 'forbidden', 'This is not from the app')
  }
  next()
}
