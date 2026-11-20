import { HttpError } from "./http";
export async function checkSpam(token: string) {
  if (!process.env.TURNSTILE_SECRET_KEY) return;
  const result = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
      }),
      signal: AbortSignal.timeout(8000),
    },
  ).then((r) => r.json());
  if (!result.success)
    throw new HttpError(400, "Please complete the spam check.");
}
