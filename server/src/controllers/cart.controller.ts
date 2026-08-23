import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { Cart } from "../models/Cart";
import { Product } from "../models/Product";

async function getOrCreateCart(userId: string) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

async function populated(userId: string) {
  const cart = await getOrCreateCart(userId);
  await cart.populate({
    path: "items.product",
    select: "name slug price oldPrice images stock isActive",
  });
  return cart;
}

export const getCart = catchAsync(async (req: Request, res: Response) => {
  const cart = await populated(req.user!.id);
  sendSuccess(res, cart);
});

export const addToCart = catchAsync(async (req: Request, res: Response) => {
  const { productId, quantity, color } = req.body;
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw ApiError.notFound("Product not found");
  if (product.stock < quantity) throw ApiError.badRequest("Not enough stock");

  const cart = await getOrCreateCart(req.user!.id);
  const existing = cart.items.find(
    (i) => String(i.product) === productId && (i.color ?? null) === (color ?? null)
  );
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, 20);
  } else {
    cart.items.push({ product: product._id, quantity, color });
  }
  await cart.save();

  sendSuccess(res, await populated(req.user!.id), "Added to cart");
});

export const updateCartItem = catchAsync(async (req: Request, res: Response) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user!.id);
  const item = cart.items.find((i) => String(i.product) === req.params.productId);
  if (!item) throw ApiError.notFound("Item not in cart");
  item.quantity = quantity;
  await cart.save();
  sendSuccess(res, await populated(req.user!.id), "Cart updated");
});

export const removeCartItem = catchAsync(async (req: Request, res: Response) => {
  const cart = await getOrCreateCart(req.user!.id);
  cart.items = cart.items.filter((i) => String(i.product) !== req.params.productId);
  await cart.save();
  sendSuccess(res, await populated(req.user!.id), "Item removed");
});

export const clearCart = catchAsync(async (req: Request, res: Response) => {
  const cart = await getOrCreateCart(req.user!.id);
  cart.items = [];
  await cart.save();
  sendSuccess(res, cart, "Cart cleared");
});

/** Merges a guest (localStorage) cart into the user's DB cart right after login. */
export const mergeCart = catchAsync(async (req: Request, res: Response) => {
  const { items } = req.body as { items: { productId: string; quantity: number; color?: string }[] };
  const cart = await getOrCreateCart(req.user!.id);

  for (const incoming of items ?? []) {
    const existing = cart.items.find(
      (i) => String(i.product) === incoming.productId && (i.color ?? null) === (incoming.color ?? null)
    );
    if (existing) {
      existing.quantity = Math.min(existing.quantity + incoming.quantity, 20);
    } else {
      cart.items.push({
        product: incoming.productId as unknown as import("mongoose").Types.ObjectId,
        quantity: incoming.quantity,
        color: incoming.color,
      });
    }
  }
  await cart.save();
  sendSuccess(res, await populated(req.user!.id), "Cart merged");
});
