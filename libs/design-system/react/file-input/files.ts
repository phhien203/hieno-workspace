/** Whether two files are the same choice of people. */
export function isSameFile(a: File, b: File): boolean {
  return (
    a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
  )
}

/** Follows the native `accept` attribute: extensions, types, and groups such as `image/*`. */
export function isAccepted(file: File, accept: string): boolean {
  const rules = accept
    .toLowerCase()
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean)
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()

  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule)
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1))
      return type === rule
    })
  )
}

/**
 * A choice replaces the files of the native input, but here it adds to them. This keeps both
 * the same, for screen readers, for forms that the browser sends, and so that people can choose
 * a file again after they removed it. Returns whether the native input was different.
 */
export function updateNativeFiles(
  input: HTMLInputElement,
  files: readonly File[],
): boolean {
  if (typeof DataTransfer === 'undefined') return false
  const last = [...(input.files ?? [])]
  if (
    last.length === files.length &&
    files.every((file, index) => isSameFile(file, last[index] as File))
  ) {
    return false
  }

  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  input.files = transfer.files
  return true
}

/** The size of a file for people, such as `1.5 MB`. */
export function formatSize(bytes: number, locale: string): string {
  const step = bytes < 1024 ? 0 : bytes < 1024 ** 2 ? 1 : 2
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: ['byte', 'kilobyte', 'megabyte'][step],
    maximumFractionDigits: 1,
  }).format(bytes / 1024 ** step)
}
