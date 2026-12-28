import type { CookieOptions } from 'express';
import { env } from '../config/env.js';

export const ACCESS_TOKEN_COOKIE = 'apon_access_token';
export const REFRESH_TOKEN_COOKIE = 'apon_refresh_token';

export function buildAuthCookieOptions(maxAgeMs: number): CookieOptions {
  const isProduction = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction || env.COOKIE_SECURE,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
    maxAge: maxAgeMs,
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

export function buildClearCookieOptions(): CookieOptions {
  const isProduction = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction || env.COOKIE_SECURE,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}
