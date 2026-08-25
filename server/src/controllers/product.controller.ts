import { Request, Response } from "express";
import { FilterQuery } from "mongoose";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { Product, IProduct } from "../models/Product";
import { Category } from "../models/Category";
import { uniqueSlug } from "../utils/slug";
import { uploadProductImage, deleteProductImage } from "../services/cloudinary.service";
import { checkWishlistAlerts } from "../services/wishlistAlert.service";
import { nanoid } from "nanoid";

const SORT_MAP: Record<string, Record<string, 1 | -1>> = {
  popular: { popular: -1, reviewsCount: -1 },
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
};

export const listProducts = catchAsync(async (req: Request, res: Response) => {
  const q = req.query as Record<string, string | undefined>;
  const page = Number(q.page ?? 1);
  const limit = Number(q.limit ?? 20);

  const filter: FilterQuery<IProduct> = { isActive: true };

  if (q.category) {
    const category = await Category.findOne({ slug: q.category });
    if (!category) {
      return sendSuccess(res, [], "OK", 200, { page, limit, total: 0, totalPages: 1 });
    }
    filter.category = category._id;
  }
  if (q.brand) filter.brand = q.brand;
  if (q.minPrice || q.maxPrice) {
    filter.price = {};
    if (q.minPrice) filter.price.$gte = Number(q.minPrice);
    if (q.maxPrice) filter.price.$lte = Number(q.maxPrice);
  }
  if (q.minRating) filter.rating = { $gte: Number(q.minRating) };
  if (q.inStock === "true") filter.stock = { $gt: 0 };
  if (q.discount === "true") filter.discount = { $gt: 0 };
  if (q.featured === "true") filter.featured = true;
  if (q.popular === "true") filter.popular = true;
  if (q.search) filter.$text = { $search: q.search };

  const sort = SORT_MAP[q.sort ?? "newest"] ?? SORT_MAP.newest;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  sendSuccess(res, items, "OK", 200, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getProductBySlug = catchAsync(async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate(
    "category",
    "name slug"
  );
  if (!product) throw ApiError.notFound("Product not found");
  sendSuccess(res, product);
});

export const getRelatedProducts = catchAsync(async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) throw ApiError.notFound("Product not found");
  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .limit(8)
    .populate("category", "name slug");
  sendSuccess(res, related);
});

// ── Admin ──────────────────────────────────────────────────────────────

export const adminListProducts = catchAsync(async (req: Request, res: Response) => {
  const q = req.query as Record<string, string | undefined>;
  const page = Number(q.page ?? 1);
  const limit = Number(q.limit ?? 20);

  const filter: FilterQuery<IProduct> = {};
  if (q.search) filter.$text = { $search: q.search };
  if (q.category) filter.category = q.category;
  if (q.lowStock === "true") filter.stock = { $lte: 5 };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  sendSuccess(res, items, "OK", 200, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
});

export const adminGetProductById = catchAsync(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id).populate("category", "name slug");
  if (!product) throw ApiError.notFound("Product not found");
  sendSuccess(res, product);
});

export const createProduct = catchAsync(async (req: Request, res: Response) => {
  const body = req.body;

  const category = await Category.findById(body.category);
  if (!category) throw ApiError.badRequest("Category not found");

  const slug = await uniqueSlug(body.name, async (s) => !!(await Product.exists({ slug: s })));
  const sku = body.sku || `HV-${nanoid(8).toUpperCase()}`;

  const files = (req.files as Express.Multer.File[]) ?? [];
  const images = [];
  for (const file of files) {
    const uploaded = await uploadProductImage(file.buffer, slug, file.originalname);
    images.push({ ...uploaded, alt: body.name });
  }

  const product = await Product.create({
    ...body,
    slug,
    sku,
    images,
  });

  sendSuccess(res, product, "Product created", 201);
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound("Product not found");

  const before = { price: product.price, discount: product.discount, stock: product.stock };
  const body = req.body;

  if (body.category) {
    const category = await Category.findById(body.category);
    if (!category) throw ApiError.badRequest("Category not found");
  }

  if (body.name && body.name !== product.name) {
    product.slug = await uniqueSlug(body.name, async (s) => {
      if (s === product.slug) return false;
      return !!(await Product.exists({ slug: s }));
    });
  }

  const files = (req.files as Express.Multer.File[]) ?? [];
  if (files.length > 0) {
    for (const file of files) {
      const uploaded = await uploadProductImage(file.buffer, product.slug, file.originalname);
      product.images.push({ ...uploaded, alt: body.name ?? product.name });
    }
  }

  Object.assign(product, body);
  await product.save();

  checkWishlistAlerts(before, product).catch((err) => console.error("[wishlistAlert]", err));

  sendSuccess(res, product, "Product updated");
});

export const removeProductImage = catchAsync(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound("Product not found");

  const { key } = req.body as { key: string };
  const image = product.images.find((img) => img.key === key);
  if (!image) throw ApiError.notFound("Image not found on this product");

  const usedElsewhere = await Product.exists({ _id: { $ne: product._id }, "images.key": key });
  if (!usedElsewhere) {
    await deleteProductImage(key).catch((err) => console.error("[R2] delete failed", err));
  }

  product.images = product.images.filter((img) => img.key !== key);
  await product.save();

  sendSuccess(res, product, "Image removed");
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound("Product not found");

  for (const image of product.images) {
    const usedElsewhere = await Product.exists({
      _id: { $ne: product._id },
      "images.key": image.key,
    });
    if (!usedElsewhere) {
      await deleteProductImage(image.key).catch((err) => console.error("[R2] delete failed", err));
    }
  }

  await product.deleteOne();
  sendSuccess(res, null, "Product deleted");
});
