import { HttpProblem } from '@property/http-server'
import type { Request } from 'express'
import { z } from 'zod'

export const notFound = () =>
  new HttpProblem(404, 'not-found', 'There is no such thing')

export const conflict = () =>
  new HttpProblem(409, 'conflict', 'Somebody saved after you read this')

export const invalid = () =>
  new HttpProblem(422, 'invalid', 'Some fields are not valid')

/** Postgres fails on an id with another shape. */
export function idOf(text: string): string {
  if (!z.guid().safeParse(text).success) throw notFound()
  return text
}

export function parse<T extends z.ZodType>(
  schema: T,
  { body }: Request,
): z.output<T> {
  const result = schema.safeParse(body)
  if (!result.success) throw invalid()
  return result.data
}

/** The version that somebody read. Larger numbers do not fit in the database. */
export const Version = z.int().min(1).max(1_000_000_000)

/** A text that Postgres can keep in JSON: without a zero character or half an emoji. */
export const text = (maxLength: number) =>
  z
    .string()
    .max(maxLength)
    .refine((value) => !value.includes('\0') && value.isWellFormed())
