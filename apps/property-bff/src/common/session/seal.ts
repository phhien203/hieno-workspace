import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const IV_LENGTH = 12
const TAG_LENGTH = 16

/**
 * Encrypts a text, so that only we can read or change it.
 *
 * @param purpose What it is for. It cannot be opened for something else.
 */
export function seal(key: Buffer, purpose: string, text: string): string {
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv('aes-256-gcm', key, iv).setAAD(
    Buffer.from(purpose),
  )
  const sealed = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), sealed]).toString('base64url')
}

/** Gives undefined when we did not make it for this purpose. */
export function unseal(
  key: Buffer,
  purpose: string,
  sealed: string,
): string | undefined {
  const bytes = Buffer.from(sealed, 'base64url')
  if (bytes.length < IV_LENGTH + TAG_LENGTH) return undefined

  const decipher = createDecipheriv(
    'aes-256-gcm',
    key,
    bytes.subarray(0, IV_LENGTH),
    { authTagLength: TAG_LENGTH },
  )
    .setAAD(Buffer.from(purpose))
    .setAuthTag(bytes.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH))
  try {
    return Buffer.concat([
      decipher.update(bytes.subarray(IV_LENGTH + TAG_LENGTH)),
      decipher.final(),
    ]).toString('utf8')
  } catch {
    return undefined
  }
}
