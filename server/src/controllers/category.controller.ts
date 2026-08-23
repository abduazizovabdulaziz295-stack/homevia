import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { uniqueSlug } from "../utils/slug";
import { uploadProductImage, deleteProductImage } from "../services/cloudinary.service";

export const listCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const result = categories.map((c) => ({
    ...c.toObject(),
    productCount: countMap.get(String(c._id)) ?? 0,
  }));

  sendSuccess(res, result);
});

export const getCategoryBySlug = catchAsync(async (req: Request, res: Response) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw ApiError.notFound("Category not found");
  const productCount = await Product.countDocuments({ category: category._id, isActive: true });
  sendSuccess(res, { ...category.toObject(), productCount });
});

// ── Admin ──────────────────────────────────────────────────────────────

export const adminListCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  sendSuccess(res, categories);
});

export const createCategory = catchAsync(async (req: Request, res: Response) => {
  const body = req.body;
  const slug = await uniqueSlug(body.name, async (s) => !!(await Category.exists({ slug: s })));

  let image;
  const file = req.file as Express.Multer.File | undefined;
  if (file) {
    image = await uploadProductImage(file.buffer, `categories/${slug}`, file.originalname);
  }

  const category = await Category.create({ ...body, slug, image });
  sendSuccess(res, category, "Category created", 201);
});

export const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound("Category not found");

  const body = req.body;
  if (body.name && body.name !== category.name) {
    category.slug = await uniqueSlug(body.name, async (s) => {
      if (s === category.slug) return false;
      return !!(await Category.exists({ slug: s }));
    });
  }

  const file = req.file as Express.Multer.File | undefined;
  if (file) {
    if (category.image?.key) {
      await deleteProductImage(category.image.key).catch(() => undefined);
    }
    category.image = await uploadProductImage(file.buffer, `categories/${category.slug}`, file.originalname);
  }

  Object.assign(category, body);
  await category.save();

  sendSuccess(res, category, "Category updated");
});

export const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound("Category not found");

  const inUse = await Product.exists({ category: category._id });
  if (inUse) throw ApiError.conflict("Cannot delete a category that still has products");

  if (category.image?.key) {
    await deleteProductImage(category.image.key).catch(() => undefined);
  }
  await category.deleteOne();
  sendSuccess(res, null, "Category deleted");
});
