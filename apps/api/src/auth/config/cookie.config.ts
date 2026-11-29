import { CookieOptions } from 'express';

export const getAuthCookieOptions = (
  maxAge: number,
): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge,
});