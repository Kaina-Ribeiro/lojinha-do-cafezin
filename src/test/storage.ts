// Test helper for integration tests outside features/media that store images: creates the test
// bucket (S3_BUCKET=lojinha-test, set by integration-setup.ts). Test infrastructure may reach the
// storage directly; app code goes through saveImage() and imageUrl().
export { ensureBucket as ensureTestBucket } from '@/features/media/server/storage'
