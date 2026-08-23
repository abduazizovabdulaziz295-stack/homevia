import { Schema, model, Document, Types } from "mongoose";

export interface IProductImage {
  url: string;
  key: string;
  alt?: string;
}

export interface ISpecification {
  key: string;
  value: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  category: Types.ObjectId;
  brand: string;
  price: number;
  oldPrice?: number;
  discount: number;
  rating: number;
  reviewsCount: number;
  stock: number;
  images: IProductImage[];
  description: string;
  specifications: ISpecification[];
  colors: string[];
  warranty: string;
  featured: boolean;
  popular: boolean;
  isActive: boolean;
  sku: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true },
    key: { type: String, required: true },
    alt: { type: String, default: "" },
  },
  { _id: false }
);

const SpecificationSchema = new Schema<ISpecification>(
  {
    key: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    brand: { type: String, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
    images: { type: [ProductImageSchema], default: [] },
    description: { type: String, default: "" },
    specifications: { type: [SpecificationSchema], default: [] },
    colors: { type: [String], default: [] },
    warranty: { type: String, default: "12 oy" },
    featured: { type: Boolean, default: false },
    popular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sku: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", brand: "text", description: "text" });
ProductSchema.index({ price: 1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ featured: 1, popular: 1 });

ProductSchema.pre("save", function (next) {
  if (this.oldPrice && this.oldPrice > this.price) {
    this.discount = Math.round(((this.oldPrice - this.price) / this.oldPrice) * 100);
  } else {
    this.discount = 0;
  }
  next();
});

export const Product = model<IProduct>("Product", ProductSchema);
