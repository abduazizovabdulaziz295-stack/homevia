import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type TokenPayload = {
  sub: string;
  type: "user" | "admin";
  role?: string;
};

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"] });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtSecret) as TokenPayload;
}

/** Short-lived ticket used only between "code verified" and "profile completed". */
export function signProfileTicket(sessionId: string): string {
  return jwt.sign({ sub: sessionId, type: "profile-ticket" }, env.jwtSecret, {
    expiresIn: "10m",
  });
}

export function verifyProfileTicket(token: string): { sub: string } {
  const decoded = jwt.verify(token, env.jwtSecret) as { sub: string; type: string };
  if (decoded.type !== "profile-ticket") throw new Error("Invalid ticket type");
  return decoded;
}
