import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { Wishlist } from "../models/Wishlist";
import { Product } from "../models/Product";

async function getOrCreate(userId: string) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
}

export const getWishlist = catchAsync(async (req: Request, res: Response) => {
  const wishlist = await getOrCreate(req.user!.id);
  await wishlist.populate({
    path: "products",
    select: "name slug price oldPrice images rating stock",
  });
  sendSuccess(res, wishlist);
});

export const addToWishlist = catchAsync(async (req: Request, res: Response) => {
  const { productId } = req.body as { productId: string };
  const product = await Product.findById(productId);
  if (!product) throw ApiError.notFound("Product not found");

  const wishlist = await getOrCreate(req.user!.id);
  if (!wishlist.products.some((p) => String(p) === productId)) {
    wishlist.products.push(product._id);
    await wishlist.save();
  }
  await wishlist.populate({ path: "products", select: "name slug price oldPrice images rating stock" });
  sendSuccess(res, wishlist, "Added to wishlist");
});

export const removeFromWishlist = catchAsync(async (req: Request, res: Response) => {
  const wishlist = await getOrCreate(req.user!.id);
  wishlist.products = wishlist.products.filter((p) => String(p) !== req.params.productId);
  await wishlist.save();
  await wishlist.populate({ path: "products", select: "name slug price oldPrice images rating stock" });
  sendSuccess(res, wishlist, "Removed from wishlist");
});
