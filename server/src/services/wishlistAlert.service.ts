import { Wishlist } from "../models/Wishlist";
import { User } from "../models/User";
import { IProduct } from "../models/Product";
import { notifyUser } from "./notification.service";
import { notifyWishlistUpdate } from "./telegram.service";
import { formatUZS } from "../utils/format";

interface ProductSnapshot {
  price: number;
  discount: number;
  stock: number;
}

/**
 * Compares a product's price/discount/stock before and after an admin edit
 * and, if something wishlist-worthy changed, notifies every customer who
 * saved it (in-app notification + a Telegram message if they've linked the
 * bot). Called once, right after `product.save()` in the admin update flow.
 */
export async function checkWishlistAlerts(before: ProductSnapshot, after: IProduct): Promise<void> {
  const backInStock = before.stock <= 0 && after.stock > 0;
  const newDiscount = after.discount > 0 && before.discount <= 0;
  const priceDropped = !newDiscount && after.price < before.price;

  if (!backInStock && !newDiscount && !priceDropped) return;

  const wishlists = await Wishlist.find({ products: after._id }).select("user");
  if (wishlists.length === 0) return;

  const users = await User.find({ _id: { $in: wishlists.map((w) => w.user) } });
  const link = `/products/${after.slug}`;

  for (const user of users) {
    if (backInStock) {
      await notifyUser(user.id, "WISHLIST_BACK_IN_STOCK", "Mahsulot omborga qaytdi", `${after.name} yana sotuvda!`, link);
      notifyWishlistUpdate(user.telegramId, `🔔 Siz saqlagan *${after.name}* yana omborga tushdi!`);
    } else if (newDiscount) {
      await notifyUser(
        user.id,
        "WISHLIST_DISCOUNT",
        "Chegirma!",
        `${after.name} ${after.discount}% chegirmaga tushdi`,
        link
      );
      notifyWishlistUpdate(
        user.telegramId,
        `🔔 Siz saqlagan *${after.name}* ${after.discount}% chegirmaga tushdi!\n\nYangi narx: ${formatUZS(after.price)}`
      );
    } else if (priceDropped) {
      await notifyUser(
        user.id,
        "WISHLIST_PRICE_DROP",
        "Narx tushdi",
        `${after.name} narxi ${formatUZS(after.price)} ga tushdi`,
        link
      );
      notifyWishlistUpdate(user.telegramId, `🔔 Siz saqlagan *${after.name}* narxi tushdi!\n\nYangi narx: ${formatUZS(after.price)}`);
    }
  }
}
