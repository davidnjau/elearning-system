import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { BadRequestException, Injectable } from "@nestjs/common";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

/// Thin wrapper over the self-hosted S3-compatible object store (SeaweedFS in
/// production, per CLAUDE.md's StoragePort interface) — public-bucket image
/// uploads only (profile pictures, course thumbnails, platform logo).
/// Private-bucket streaming (course video/documents) is separate, larger
/// scope (the planned apps/file-gateway) and isn't built here.
@Injectable()
export class StorageService {
  private readonly client = new S3Client({
    endpoint: process.env.STORAGE_ENDPOINT,
    region: process.env.STORAGE_REGION,
    forcePathStyle: process.env.STORAGE_FORCE_PATH_STYLE !== "false",
    credentials: {
      accessKeyId: process.env.STORAGE_ACCESS_KEY_ID_API ?? "",
      secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY_API ?? "",
    },
  });

  private readonly bucket = process.env.STORAGE_BUCKET_PUBLIC ?? "";
  private readonly publicBaseUrl = process.env.PUBLIC_MEDIA_BASE_URL ?? "";

  async uploadPublicImage(buffer: Buffer, contentType: string, keyPrefix: string): Promise<string> {
    const extension = ALLOWED_IMAGE_TYPES[contentType];
    if (!extension) {
      throw new BadRequestException(
        "Only PNG, JPEG, WEBP or GIF images are accepted for this upload.",
      );
    }

    const key = `${keyPrefix}/${crypto.randomUUID()}.${extension}`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }),
    );

    return `${this.publicBaseUrl}/${this.bucket}/${key}`;
  }
}
