const SIZE = 128

/**
 * Makes a logo small, square and a PNG, and gives it as a data URL. The parts around a logo that is
 * not square stay transparent. Rejects when the browser cannot read the file.
 */
export async function shrinkLogo(file: Blob): Promise<string> {
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot draw')

  const scale = SIZE / Math.max(image.width, image.height)
  const width = image.width * scale
  const height = image.height * scale
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    image,
    (SIZE - width) / 2,
    (SIZE - height) / 2,
    width,
    height,
  )
  image.close()
  return canvas.toDataURL('image/png')
}
