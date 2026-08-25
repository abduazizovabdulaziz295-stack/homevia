import { Request, Response } from "express";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { AuthSession } from "../models/AuthSession";
import { VerificationCode } from "../models/VerificationCode";
import { User } from "../models/User";
import { Admin } from "../models/Admin";
import { generateVerificationCode, hashToken } from "../utils/generateCode";
import { sendVerificationCodeMessage, sendLoginSuccessMessage, notifyAdminNewCustomer } from "../services/telegram.service";
import { notifyAdmin } from "../services/notification.service";
import { signToken, signProfileTicket, verifyProfileTicket } from "../services/token.service";
import { env } from "../config/env";

const SESSION_TTL_MS = 15 * 60 * 1000;
const CODE_TTL_MS = 5 * 60 * 1000;
const MAX_LOGIN_ID_ATTEMPTS = 5;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? ("none" as const) : ("lax" as const),
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };
}

/** STEP 1 — frontend requests a fresh session + Telegram deep link. */
export const startAuth = catchAsync(async (req: Request, res: Response) => {
  const sessionToken = nanoid(32);
  const session = await AuthSession.create({
    sessionToken,
    status: "AWAITING_TELEGRAM",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });

  const botUsername = env.telegramBotUsername;
  const telegramDeepLink = botUsername
    ? `https://t.me/${botUsername}?start=${sessionToken}`
    : null;

  sendSuccess(res, {
    sessionToken: session.sessionToken,
    telegramDeepLink,
    expiresAt: session.expiresAt,
  }, "Session created", 201);
});

/** Frontend polls this while waiting for the bot to deliver the login ID / result. */
export const getSessionStatus = catchAsync(async (req: Request, res: Response) => {
  const session = await AuthSession.findOne({ sessionToken: req.params.token });
  if (!session) throw ApiError.notFound("Session not found");
  if (session.expiresAt < new Date() && session.status !== "COMPLETED") {
    session.status = "EXPIRED";
    await session.save();
  }
  sendSuccess(res, { status: session.status });
});

/** STEP 3 — user types the login ID they received in Telegram. */
export const verifyLoginId = catchAsync(async (req: Request, res: Response) => {
  const { sessionToken, loginId } = req.body;

  const session = await AuthSession.findOne({ sessionToken });
  if (!session) throw ApiError.notFound("Session not found");
  if (session.status === "EXPIRED" || session.expiresAt < new Date()) {
    throw ApiError.badRequest("Session expired. Please restart the login process.");
  }
  if (session.status !== "LOGIN_ID_SENT") {
    throw ApiError.badRequest("Telegram bot has not sent a login ID for this session yet.");
  }
  if (!session.loginIdHash || !session.loginIdExpiresAt || session.loginIdExpiresAt < new Date()) {
    throw ApiError.badRequest("Login ID expired. Please restart the login process.");
  }
  if (session.loginIdAttempts >= MAX_LOGIN_ID_ATTEMPTS) {
    throw ApiError.tooMany("Too many attempts. Please restart the login process.");
  }

  const isMatch = hashToken(loginId.toUpperCase()) === session.loginIdHash;
  if (!isMatch) {
    session.loginIdAttempts += 1;
    await session.save();
    throw ApiError.badRequest("Invalid login ID");
  }

  // Login ID confirmed — issue the one-time verification code.
  const code = generateVerificationCode();
  await VerificationCode.create({
    session: session._id,
    codeHash: hashToken(code),
    expiresAt: new Date(Date.now() + CODE_TTL_MS),
  });

  session.status = "LOGIN_ID_VERIFIED";
  await session.save();

  if (session.chatId) sendVerificationCodeMessage(session.chatId, code);

  sendSuccess(res, { status: session.status }, "Verification code sent to Telegram");
});

/** STEP 4 — user types the 6-digit code they received in Telegram. */
export const verifyCode = catchAsync(async (req: Request, res: Response) => {
  const { sessionToken, code } = req.body;

  const session = await AuthSession.findOne({ sessionToken });
  if (!session) throw ApiError.notFound("Session not found");
  if (session.status !== "LOGIN_ID_VERIFIED") {
    throw ApiError.badRequest("No active verification code for this session.");
  }

  const verification = await VerificationCode.findOne({ session: session._id, used: false }).sort({
    createdAt: -1,
  });
  if (!verification) throw ApiError.badRequest("Verification code not found. Please restart.");
  if (verification.expiresAt < new Date()) throw ApiError.badRequest("Verification code expired.");
  if (verification.attempts >= verification.maxAttempts) {
    throw ApiError.tooMany("Too many incorrect attempts. Please restart the login process.");
  }

  const isMatch = hashToken(code) === verification.codeHash;
  if (!isMatch) {
    verification.attempts += 1;
    await verification.save();
    throw ApiError.badRequest("Invalid verification code");
  }

  verification.used = true;
  await verification.save();

  session.status = "VERIFIED";
  await session.save();

  const telegramId = session.telegramSnapshot?.id ?? session.chatId;
  if (!telegramId) throw ApiError.internal("Session is missing Telegram identity");

  const existingUser = await User.findOne({ telegramId });

  if (existingUser) {
    existingUser.lastLoginAt = new Date();
    if (session.telegramSnapshot?.username) {
      existingUser.telegramUsername = session.telegramSnapshot.username;
    }
    await existingUser.save();

    session.status = "COMPLETED";
    session.verifiedUser = existingUser._id;
    await session.save();

    const token = signToken({ sub: existingUser.id, type: "user" });
    res.cookie("token", token, cookieOptions());
    if (session.chatId) sendLoginSuccessMessage(session.chatId, existingUser.firstName);

    return sendSuccess(res, { isNewUser: false, token, user: existingUser }, "Login successful");
  }

  const profileTicket = signProfileTicket(session.id);
  sendSuccess(res, { isNewUser: true, profileTicket }, "Verified — please complete your profile");
});

/** STEP 5 — new users submit their profile to finish registration. */
export const completeProfile = catchAsync(async (req: Request, res: Response) => {
  const { profileTicket, firstName, lastName, phone, address, city } = req.body;

  let decoded;
  try {
    decoded = verifyProfileTicket(profileTicket);
  } catch {
    throw ApiError.unauthorized("Profile ticket is invalid or expired. Please log in again.");
  }

  const session = await AuthSession.findById(decoded.sub);
  if (!session || session.status !== "VERIFIED") {
    throw ApiError.unauthorized("Session is invalid. Please log in again.");
  }

  const telegramId = session.telegramSnapshot?.id ?? session.chatId;
  if (!telegramId) throw ApiError.internal("Session is missing Telegram identity");

  const alreadyExists = await User.findOne({ telegramId });
  if (alreadyExists) throw ApiError.conflict("Profile already exists for this Telegram account");

  const user = await User.create({
    telegramId,
    telegramUsername: session.telegramSnapshot?.username,
    firstName,
    lastName,
    phone,
    addresses: address
      ? [{ label: "Uy", city: city ?? "Toshkent", address, isDefault: true }]
      : [],
    lastLoginAt: new Date(),
  });

  session.status = "COMPLETED";
  session.verifiedUser = user._id;
  await session.save();

  const token = signToken({ sub: user.id, type: "user" });
  res.cookie("token", token, cookieOptions());
  if (session.chatId) sendLoginSuccessMessage(session.chatId, user.firstName);

  notifyAdminNewCustomer(`${user.firstName} ${user.lastName ?? ""}`.trim(), user.phone);
  notifyAdmin(
    "NEW_CUSTOMER",
    "Yangi mijoz",
    `${user.firstName} ${user.lastName ?? ""}`.trim(),
    `/admin/customers/${user.id}`
  ).catch((err) => console.error("[notification]", err));

  sendSuccess(res, { token, user }, "Profile created", 201);
});

export const logout = catchAsync(async (_req: Request, res: Response) => {
  res.clearCookie("token");
  sendSuccess(res, null, "Logged out");
});

export const getMe = catchAsync(async (req: Request, res: Response) => {
  sendSuccess(res, req.user);
});

// ── Admin login (separate credential-based flow — not Telegram) ──────────
export const adminLogin = catchAsync(async (req: Request, res: Response) => {
  const { phone, password } = req.body as { phone: string; password: string };

  const admin = await Admin.findOne({ phone }).select("+passwordHash");
  if (!admin || !admin.isActive) throw ApiError.unauthorized("Invalid credentials");

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) throw ApiError.unauthorized("Invalid credentials");

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signToken({ sub: admin.id, type: "admin", role: admin.role });
  res.cookie("adminToken", token, cookieOptions());
  sendSuccess(res, { token, admin }, "Login successful");
});

export const adminLogout = catchAsync(async (_req: Request, res: Response) => {
  res.clearCookie("adminToken");
  sendSuccess(res, null, "Logged out");
});

export const getMeAdmin = catchAsync(async (req: Request, res: Response) => {
  sendSuccess(res, req.admin);
});
