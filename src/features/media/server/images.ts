import 'server-only'

// Item images: the only way into the storage for the rest of the code. saveImage() checks the
// file, re-encodes it as WebP in two sizes with sharp (which also drops EXIF data such as a
// phone's GPS position, and any payload hidden in the original file), and stores both under a
// key it generates. imageUrl() turns a stored key back into the public URL of one size.
import sharp from 'sharp'
import { env } from '@/lib/env'
import {
  IMAGE_MAX_BYTES,
  IMAGE_MAX_PIXELS,
  IMAGE_SIZES,
  ImageError,
  imageObjectKey,
  newImageKey,
  sniffImageFormat,
  type ImageSize,
} from '../domain/images'
import { putObject } from './storage'

/** A stored image: its key (saved in `items.imageKey`) and the size of its `full` version. */
export type SavedImage = { key: string; width: number; height: number }

/** Resizes `input` to fit `size` (never enlarging) and encodes it as WebP. */
function render(input: Buffer, size: ImageSize) {
  const longest = IMAGE_SIZES[size]
  return (
    sharp(input, { limitInputPixels: IMAGE_MAX_PIXELS, failOn: 'error' })
      // Apply the camera's orientation before EXIF is dropped, so photos are not sideways.
      .rotate()
      .resize({ width: longest, height: longest, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer({ resolveWithObject: true })
  )
}

/**
 * Stores an uploaded image with its thumbnail and returns its key.
 *
 * Accepts JPEG, PNG, GIF (first frame) and WebP up to 5 MB and 25 megapixels, recognised by
 * their bytes. Throws `ImageError` with `too_large`, `unsupported_type` or `invalid_image`.
 * Callers must check who is uploading first (docs/ARCHITECTURE.md, server action checklist).
 */
export async function saveImage(file: Blob | Uint8Array): Promise<SavedImage> {
  const byteLength = file instanceof Blob ? file.size : file.byteLength
  if (byteLength > IMAGE_MAX_BYTES) {
    throw new ImageError('too_large', `Image is larger than ${IMAGE_MAX_BYTES} bytes`)
  }
  const input = file instanceof Blob ? Buffer.from(await file.arrayBuffer()) : Buffer.from(file)
  // Only files that start like an accepted format ever reach sharp (it would parse SVG too).
  if (!sniffImageFormat(input)) {
    throw new ImageError('unsupported_type', 'Only JPEG, PNG, GIF and WebP images are accepted')
  }

  let full, thumb
  try {
    ;[full, thumb] = await Promise.all([render(input, 'full'), render(input, 'thumb')])
  } catch (error) {
    throw new ImageError('invalid_image', `Image could not be read: ${(error as Error).message}`)
  }

  const key = newImageKey()
  await Promise.all([
    putObject(imageObjectKey(key, 'full'), full.data, 'image/webp'),
    putObject(imageObjectKey(key, 'thumb'), thumb.data, 'image/webp'),
  ])
  return { key, width: full.info.width, height: full.info.height }
}

/** Public URL of one size of a stored image. Throws on a key saveImage() did not make. */
export function imageUrl(key: string, size: ImageSize = 'full'): string {
  return `${env.storage.publicUrl}/${imageObjectKey(key, size)}`
}
