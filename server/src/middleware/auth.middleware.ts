import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { verifyToken } from "../services/token.service";
import { User } from "../models/User";
import { Admin } from "../models/Admin";

function extractBearer(req: Request, cookieName: "token" | "adminToken" = "token"): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  if (req.cookies?.[cookieName]) return req.cookies[cookieName];
  return null;
}

export const requireAuth = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractBearer(req);
  if (!token) throw ApiError.unauthorized("Authentication required");

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw ApiError.unauthorized("Invalid or expired session");
  }

  if (payload.type !== "user") throw ApiError.unauthorized("Invalid session type");

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw ApiError.unauthorized("Account not found or disabled");

  req.user = user;
  next();
});

/** Attaches req.user if a valid token is present, but never blocks the request. */
export const optionalAuth = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractBearer(req);
  if (!token) return next();
  try {
    const payload = verifyToken(token);
    if (payload.type === "user") {
      const user = await User.findById(payload.sub);
      if (user?.isActive) req.user = user;
    }
  } catch {
    // ignore invalid token for optional auth
  }
  next();
});

export const requireAdmin = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractBearer(req, "adminToken");
  if (!token) throw ApiError.unauthorized("Admin authentication required");

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw ApiError.unauthorized("Invalid or expired admin session");
  }

  if (payload.type !== "admin") throw ApiError.forbidden("Admin access required");

  const admin = await Admin.findById(payload.sub);
  if (!admin || !admin.isActive) throw ApiError.unauthorized("Admin account not found or disabled");

  req.admin = admin;
  next();
});

export const requireSuperAdmin = catchAsync(
  async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.admin) throw ApiError.unauthorized("Admin authentication required");
    if (req.admin.role !== "SUPER_ADMIN") throw ApiError.forbidden("Super admin access required");
    next();
  }
);
