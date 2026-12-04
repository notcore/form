import { createHmac, timingSafeEqual } from "node:crypto";

export const DASHBOARD_SESSION_COOKIE = "dashboard_session";
export const DASHBOARD_SESSION_MAX_AGE = 60 * 60 * 8;

export function createDashboardSession(password: string): string {
  const expiresAt = Math.floor(Date.now() / 1000) + DASHBOARD_SESSION_MAX_AGE;
  const signature = createHmac("sha256", password)
    .update(String(expiresAt))
    .digest("hex");

  return `${expiresAt}.${signature}`;
}

export function isDashboardSessionValid(
  token: string | undefined,
  password: string | undefined,
): boolean {
  if (!token || !password) return false;

  const [expiryText, signature] = token.split(".");
  if (!expiryText || !signature || !/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }
  const expiresAt = Number(expiryText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expected = createHmac("sha256", password)
    .update(String(expiresAt))
    .digest();
  let actual: Buffer;

  try {
    actual = Buffer.from(signature, "hex");
  } catch {
    return false;
  }

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
