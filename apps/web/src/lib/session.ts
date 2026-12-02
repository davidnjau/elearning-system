import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

const SESSION_COOKIE = "centop_session";
const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

/**
 * The browser only ever talks to this web app, never the API directly — so
 * the session cookie lives on this app's own origin. Server fns that need
 * the current user read this and forward the raw token to the API as an
 * `Authorization: Bearer` header (see api-client.ts).
 */
export function getSessionToken(): string | undefined {
  return getCookie(SESSION_COOKIE);
}

export function setSessionCookie(token: string): void {
  setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: THIRTY_DAYS_SECONDS,
  });
}

export function clearSessionCookie(): void {
  deleteCookie(SESSION_COOKIE);
}
