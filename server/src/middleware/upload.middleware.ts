import multer from "multer";
import { ApiError } from "../utils/ApiError";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB per image

export const uploadProductImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(ApiError.unprocessable(`Unsupported file type: ${file.mimetype}. Use JPG, PNG or WEBP.`));
      return;
    }
    cb(null, true);
  },
});
