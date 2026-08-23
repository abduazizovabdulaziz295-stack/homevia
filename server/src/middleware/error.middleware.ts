import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError";
import { env } from "../config/env";

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  let statusCode = 500;
  let message = "Internal server error";
  let details: unknown;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = 422;
    message = "Validation error";
    details = err.flatten();
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    message = "Validation error";
    details = err.errors;
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Invalid identifier";
  } else if (typeof err === "object" && err !== null && "code" in err && (err as { code: number }).code === 11000) {
    statusCode = 409;
    message = "Duplicate value — resource already exists";
  } else if (err instanceof Error) {
    message = env.isProd ? message : err.message;
  }

  if (statusCode >= 500) {
    console.error("[error]", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.isProd ? {} : { stack: err instanceof Error ? err.stack : undefined }),
  });
}
