/** Where the photos of answers go. What shows the questions provides it. */
export abstract class PhotoStore {
  /** Gives the id of the photo. */
  abstract addPhoto(photo: Blob): Promise<string>
  abstract photoUrl(id: string): string
}
