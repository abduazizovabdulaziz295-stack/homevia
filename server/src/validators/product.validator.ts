import { z } from "zod";

const specSchema = z.object({ key: z.string().min(1), value: z.string().min(1) });

/**
 * Multer (multipart/form-data) does not parse bracket-notation fields into
 * nested arrays the way express.urlencoded({extended:true}) does — repeated
 * `colors[]` fields or `specifications[0][key]` keys arrive as flat strings.
 * The frontend instead sends these as JSON-encoded strings, so we parse them
 * here before validating shape. A parse failure just falls through to the
 * array validator below, which reports a proper 422 instead of throwing.
 */
function parseJsonIfString(val: unknown) {
  if (typeof val !== "string") return val;
  try {
    return JSON.parse(val);
  } catch {
    return val;
  }
}

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(200),
    category: z.string().min(1),
    brand: z.string().trim().min(1).max(80),
    price: z.coerce.number().min(0),
    oldPrice: z.coerce.number().min(0).optional(),
    stock: z.coerce.number().int().min(0).default(0),
    description: z.string().max(5000).optional().default(""),
    specifications: z.preprocess(parseJsonIfString, z.array(specSchema).optional().default([])),
    colors: z.preprocess(parseJsonIfString, z.array(z.string()).optional().default([])),
    warranty: z.string().optional().default("12 oy"),
    featured: z.coerce.boolean().optional().default(false),
    popular: z.coerce.boolean().optional().default(false),
    sku: z.string().optional(),
  }),
});

export const updateProductSchema = z.object({
  body: createProductSchema.shape.body.partial(),
});

export const listProductsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    category: z.string().optional(),
    brand: z.string().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    inStock: z.coerce.boolean().optional(),
    discount: z.coerce.boolean().optional(),
    search: z.string().optional(),
    sort: z
      .enum(["popular", "newest", "price_asc", "price_desc", "rating"])
      .optional()
      .default("newest"),
    featured: z.coerce.boolean().optional(),
    popular: z.coerce.boolean().optional(),
  }),
});
