// Test helpers for integration tests that store images: create the test bucket
// (S3_BUCKET=lojinha-test, set by integration-setup.ts) and say what is in it. Test infrastructure may reach the
// storage directly; app code goes through saveImage() and imageUrl().
import { ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3'
import { env } from '@/lib/env'

export { ensureBucket as ensureTestBucket } from '@/features/media/server/storage'

const storage = new S3Client({
  endpoint: env.storage.endpoint,
  region: env.storage.region,
  forcePathStyle: env.storage.forcePathStyle,
  credentials: {
    accessKeyId: env.storage.accessKeyId,
    secretAccessKey: env.storage.secretAccessKey,
  },
})

/** Every object of the test bucket under this prefix. */
export async function storedObjects(prefix: string): Promise<string[]> {
  const keys: string[] = []
  let ContinuationToken: string | undefined
  do {
    const page = await storage.send(
      new ListObjectsV2Command({ Bucket: env.storage.bucket, Prefix: prefix, ContinuationToken }),
    )
    keys.push(...(page.Contents ?? []).map((object) => object.Key!))
    ContinuationToken = page.NextContinuationToken
  } while (ContinuationToken)
  return keys
}
