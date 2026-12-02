import 'server-only'

// The S3-compatible storage behind item images. Only this feature talks to it: the rest of the
// code calls saveImage() and imageUrl() in ./images.ts. Locally it is the RustFS container of
// docker-compose.yml; on itodev and production, whatever S3_* points at.
import {
  CreateBucketCommand,
  GetObjectCommand,
  HeadBucketCommand,
  NoSuchKey,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { env } from '@/lib/env'

/** Keeps one client across dev hot reloads. */
const globalForStorage = globalThis as typeof globalThis & { lojinhaStorage?: S3Client }

/** The app's S3 client, configured from `env.storage`. */
const client: S3Client =
  globalForStorage.lojinhaStorage ??
  new S3Client({
    endpoint: env.storage.endpoint,
    region: env.storage.region,
    forcePathStyle: env.storage.forcePathStyle,
    credentials: {
      accessKeyId: env.storage.accessKeyId,
      secretAccessKey: env.storage.secretAccessKey,
    },
  })
globalForStorage.lojinhaStorage = client

/**
 * Writes one object. Objects are never overwritten (every image gets a new key), so browsers
 * and CDNs may cache them forever.
 */
export async function putObject(key: string, body: Buffer, contentType: string): Promise<void> {
  await client.send(
    new PutObjectCommand({
      Bucket: env.storage.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  )
}

/** One stored object, ready to stream to the browser. */
export type StoredObject = {
  body: ReadableStream<Uint8Array>
  contentType: string
  length?: number
}

/** Reads one object, or null when there is none under `key`. */
export async function getObject(key: string): Promise<StoredObject | null> {
  try {
    const result = await client.send(new GetObjectCommand({ Bucket: env.storage.bucket, Key: key }))
    if (!result.Body) return null
    return {
      body: result.Body.transformToWebStream(),
      contentType: result.ContentType ?? 'application/octet-stream',
      length: result.ContentLength,
    }
  } catch (error) {
    if (error instanceof NoSuchKey) return null
    throw error
  }
}

/**
 * Creates the bucket when missing and lets anyone read (never list or write) its objects. Since
 * task 1.5 the browser loads images through the site's own route (/imagens/...), so the public
 * read is no longer needed; it stays until S3_PUBLIC_URL is retired. Called by `pnpm db:up`, the
 * integration tests and the demo seed (through ensureImageBucket in ./images.ts), which is how the
 * itodev bucket is made; the storage there has no public address, so the read stays private.
 */
export async function ensureBucket(): Promise<void> {
  const Bucket = env.storage.bucket
  try {
    await client.send(new HeadBucketCommand({ Bucket }))
  } catch {
    await client.send(new CreateBucketCommand({ Bucket }))
  }
  const publicRead = {
    Version: '2012-10-17',
    Statement: [
      {
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: [`arn:aws:s3:::${Bucket}/*`],
      },
    ],
  }
  await client.send(new PutBucketPolicyCommand({ Bucket, Policy: JSON.stringify(publicRead) }))
}
