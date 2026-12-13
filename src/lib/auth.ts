import { SignJWT, jwtVerify } from "jose";

export const SESSION = "session";
export const GATE = "gate";

const key = () => new TextEncoder().encode(process.env.JWT_SECRET ?? "");

export async function signToken(sub: string, ttl: string) {
  return new SignJWT({}).setSubject(sub).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(ttl)
    .sign(key());
}

export async function verifyToken(token?: string) {
  if (!token || (process.env.JWT_SECRET ?? "").length < 32) return null;
  try {
    return (await jwtVerify(token, key())).payload;
  } catch {
    return null;
  }
}

export const cookieOpts = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge,
});