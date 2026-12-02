// Integration tests for image upload against the real local storage (the RustFS container):
// an upload comes back, from its public URL, as a WebP with its thumbnail; bad files are refused.
import sharp from 'sharp'
import { beforeAll, describe, expect, it } from 'vitest'
import { env } from '@/lib/env'
import { IMAGE_MAX_BYTES, ImageError, type ImageErrorReason } from '../domain/images'
import { imageUrl, saveImage } from './images'
import { ensureBucket } from './storage'

beforeAll(async () => {
  await ensureBucket()
})

/** A solid PNG of the given size. */
function png(width: number, height: number): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 4, background: '#c0392b' } })
    .png()
    .toBuffer()
}

/** Downloads `url` anonymously, as a browser would, and describes the image it got. */
async function download(url: string) {
  const response = await fetch(url)
  const body = Buffer.from(await response.arrayBuffer())
  const meta = response.ok ? await sharp(body).metadata() : undefined
  return {
    status: response.status,
    contentType: response.headers.get('content-type'),
    cacheControl: response.headers.get('cache-control'),
    format: meta?.format,
    width: meta?.width,
    height: meta?.height,
    exif: meta?.exif,
  }
}

/** The reason `saveImage(file)` was refused with. */
async function refusal(file: Blob | Uint8Array): Promise<ImageErrorReason | 'accepted'> {
  try {
    await saveImage(file)
    return 'accepted'
  } catch (error) {
    if (error instanceof ImageError) return error.reason
    throw error
  }
}

describe('saveImage', () => {
  it('stores the image and its thumbnail, both readable from the public URL', async () => {
    const saved = await saveImage(new Blob([new Uint8Array(await png(1600, 800))]))
    expect(saved).toMatchObject({ width: 1024, height: 512 })
    expect(saved.key).toMatch(/^images\/[0-9a-f-]{36}$/)

    const full = await download(imageUrl(saved.key, 'full'))
    expect(full).toMatchObject({
      status: 200,
      contentType: 'image/webp',
      format: 'webp',
      width: 1024,
      height: 512,
    })
    expect(full.cacheControl).toContain('immutable')

    const thumb = await download(imageUrl(saved.key, 'thumb'))
    expect(thumb).toMatchObject({ status: 200, format: 'webp', width: 256, height: 128 })
  })

  it('never enlarges a small image', async () => {
    const saved = await saveImage(await png(120, 60))
    expect(saved).toMatchObject({ width: 120, height: 60 })
    expect(await download(imageUrl(saved.key, 'thumb'))).toMatchObject({ width: 120, height: 60 })
  })

  it('removes EXIF data (a phone photo can carry its GPS position)', async () => {
    const jpeg = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#000' } })
      .jpeg()
      .withExif({ IFD0: { Copyright: 'someone', Artist: 'someone' } })
      .toBuffer()
    expect((await sharp(jpeg).metadata()).exif).toBeDefined()

    const saved = await saveImage(jpeg)
    expect((await download(imageUrl(saved.key, 'full'))).exif).toBeUndefined()
  })

  it('gives every upload its own key', async () => {
    const file = await png(10, 10)
    const [a, b] = await Promise.all([saveImage(file), saveImage(file)])
    expect(a.key).not.toBe(b.key)
  })

  it('refuses a file over the size limit before reading it', async () => {
    const big = new Blob([new Uint8Array(IMAGE_MAX_BYTES + 1)])
    expect(await refusal(big)).toBe('too_large')
  })

  it('refuses SVG, HTML and empty files', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    expect(await refusal(new Blob([svg], { type: 'image/png' }))).toBe('unsupported_type')
    expect(await refusal(new Blob(['<!doctype html><p>hi']))).toBe('unsupported_type')
    expect(await refusal(new Uint8Array())).toBe('unsupported_type')
  })

  it('refuses a broken image that only looks like a PNG', async () => {
    const broken = (await png(200, 200)).subarray(0, 60)
    expect(await refusal(broken)).toBe('invalid_image')
  })

  it('refuses a picture with more pixels than the limit', async () => {
    // 6000 x 5000 = 30 megapixels, a few KB as PNG.
    const huge = await sharp({
      create: { width: 6000, height: 5000, channels: 3, background: '#fff' },
    })
      .png({ compressionLevel: 9 })
      .toBuffer()
    expect(await refusal(huge)).toBe('invalid_image')
  })
})

describe('imageUrl', () => {
  it('builds the public URL of each size', () => {
    const key = 'images/123e4567-e89b-42d3-a456-426614174000'
    expect(imageUrl(key, 'thumb')).toBe(`${env.storage.publicUrl}/${key}/thumb.webp`)
    expect(imageUrl(key)).toBe(`${env.storage.publicUrl}/${key}/full.webp`)
  })

  it('refuses a key it did not make (no path traversal through a stored value)', () => {
    expect(() => imageUrl('../../secret', 'full')).toThrow(/Invalid image key/)
  })
})
