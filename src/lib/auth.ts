import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { db } from "./db";
import { consume } from "./rate-limit";
import { HttpError, siteUrl } from "./http";
function createAuth() {
  return betterAuth({
    appName: "Orbital Studio",
    baseURL: process.env.BETTER_AUTH_URL || siteUrl(),
    secret: process.env.BETTER_AUTH_SECRET,
    database: prismaAdapter(db, { provider: "mongodb" }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 8,
      updateAge: 60 * 30,
      cookieCache: { enabled: false },
    },
    trustedOrigins: [siteUrl()],
    advanced: {
      database: { generateId: false },
      useSecureCookies: siteUrl().startsWith("https:"),
      ipAddress: {
        ipAddressHeaders: process.env.TRUSTED_IP_HEADER
          ? [process.env.TRUSTED_IP_HEADER]
          : [],
      },
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 60,
      customRules: { "/sign-in/email": false },
      customStorage: {
        consume: async (key, rule) => ({
          allowed: await consume(`auth:${key}`, rule.max, rule.window),
          retryAfter: rule.window,
        }),
      },
    },
  });
}
let instance: ReturnType<typeof createAuth> | undefined;
export function getAuth() {
  if (!process.env.BETTER_AUTH_SECRET || !process.env.DATABASE_URL)
    throw new HttpError(503, "Authentication is not configured.");
  return (instance ??= createAuth());
}
export async function session() {
  if (!process.env.DATABASE_URL || !process.env.BETTER_AUTH_SECRET) return null;
  return getAuth().api.getSession({ headers: await headers() });
}
export async function requireAdmin() {
  const s = await session();
  if (!s) throw new HttpError(401, "Please sign in.");
  const user = await db.user.findUnique({
    where: { id: s.user.id },
    select: { id: true, role: true },
  });
  if (user?.role !== "admin")
    throw new HttpError(403, "Administrator access required.");
  return user;
}
