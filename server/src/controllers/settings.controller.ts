import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { sendSuccess } from "../utils/ApiResponse";
import { getSingletonSettings } from "../models/Settings";
import { Admin } from "../models/Admin";

export const getPublicSettings = catchAsync(async (_req: Request, res: Response) => {
  const settings = await getSingletonSettings();
  sendSuccess(res, settings);
});

export const updateSettings = catchAsync(async (req: Request, res: Response) => {
  const settings = await getSingletonSettings();
  Object.assign(settings, req.body);
  await settings.save();
  sendSuccess(res, settings, "Settings updated");
});

export const listAdmins = catchAsync(async (_req: Request, res: Response) => {
  const admins = await Admin.find().select("-passwordHash").sort({ createdAt: -1 });
  sendSuccess(res, admins);
});
