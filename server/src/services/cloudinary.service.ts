import sharp from "sharp";
import slugify from "slugify";
import { nanoid } from "nanoid";
import { cloudinary } from "../config/cloudinary";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

export interface UploadedImage {
  url: string;
  key: string;
  alt: string;
}

/**
 * Resizes + re-encodes an uploaded image to WebP, then uploads it to
 * Cloudinary under the `products/<slug>/` folder. Returns the public CDN
 * URL and the `public_id` (stored as `key` — needed later for deletion).
 */
export async function uploadProductImage(
  buffer: Buffer,
  productSlug: string,
  originalName: string
): Promise<UploadedImage> {
  if (!env.cloudinary.cloudName) {
    throw ApiError.internal(
      "Cloudinary is not configured — set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in .env"
    );
  }

  const optimized = await sharp(buffer)
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const baseName = slugify(originalName.replace(/\.[^.]+$/, ""), { lower: true, strict: true });
  const publicId = `products/${productSlug}/${baseName || "image"}-${nanoid(8)}`;

  const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { public_id: publicId, resource_type: "image", format: "webp", overwrite: false },
      (err, res) => {
        if (err || !res) return reject(err ?? new Error("Cloudinary upload failed"));
        resolve(res);
      }
    );
    stream.end(optimized);
  });

  return {
    url: result.secure_url,
    key: result.public_id,
    alt: productSlug,
  };
}

export async function deleteProductImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}
