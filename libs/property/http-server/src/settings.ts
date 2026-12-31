import { z } from 'zod'

/** Reads the environment. A server with a wrong setting does not start. */
export function readSettings<T extends z.ZodType>(
  schema: T,
  source: Readonly<Record<string, string | undefined>> = process.env,
): z.output<T> {
  const result = schema.safeParse(source)
  if (!result.success) {
    throw new Error(`Wrong settings:\n${z.prettifyError(result.error)}`)
  }
  return result.data
}
