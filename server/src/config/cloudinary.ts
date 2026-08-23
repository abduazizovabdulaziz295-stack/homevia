import { v2 as cloudinary } from "cloudinary";
import { env } from "./env";

/**
 * Product image storage. Cloudflare R2 was the original plan, but it
 * requires a billing card on file even to stay within the free tier —
 * Cloudinary's free tier (25GB storage, 25 monthly credits) needs no card,
 * so it's used instead. Swapping back to R2 later only means rewriting
 * services/cloudinary.service.ts; nothing else in the app depends on which
 * provider is behind it.
 */
cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

export { cloudinary };
