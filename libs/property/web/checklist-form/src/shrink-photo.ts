const MAX_SIDE = 1280
const QUALITY = 0.7

/**
 * Makes a photo from a phone small enough to upload in a cellar. It also leaves out what the camera
 * adds, such as the place. Rejects when the browser cannot read the file.
 */
export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot draw')
  // A JPEG has no transparency, and would show black instead.
  context.fillStyle = 'white'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Not saved'))),
      'image/jpeg',
      QUALITY,
    )
  })
}
