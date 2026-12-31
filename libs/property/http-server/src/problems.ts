import type { Problem } from '@property/api-contract'
import type { ErrorRequestHandler, RequestHandler } from 'express'

/** An answer other than success, as the contract describes it. */
export class HttpProblem extends Error {
  readonly status: number
  readonly code: Problem['code']

  constructor(
    status: number,
    code: Problem['code'],
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.status = status
    this.code = code
  }
}

export const noSuchRoute: RequestHandler = () => {
  throw new HttpProblem(404, 'not-found', 'There is no such thing')
}

/** The last middleware. People see what a problem is, but never the details of a mistake of ours. */
export const handleErrors: ErrorRequestHandler = (
  error,
  request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error)
    return
  }
  const problem = toProblem(error)
  if (problem.status >= 500) request.log.error({ err: error }, problem.message)
  response
    .status(problem.status)
    .json({ code: problem.code, message: problem.message } satisfies Problem)
}

function toProblem(error: unknown): HttpProblem {
  if (error instanceof HttpProblem) return error

  // The parser of Express says what is wrong with a body.
  const status = (error as { status?: unknown } | null)?.status
  return typeof status === 'number' && status >= 400 && status < 500
    ? new HttpProblem(status, 'invalid', 'We cannot read this request')
    : new HttpProblem(500, 'unavailable', 'Something went wrong')
}
