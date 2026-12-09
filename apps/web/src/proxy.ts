// src/proxy.ts
import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL!.replace(/\/$/, '');

export async function proxy(request: NextRequest) {
  const hasAccess = request.cookies.has('accessToken');   // match TOKEN_NAMES.ACCESS_TOKEN
  const hasRefresh = request.cookies.has('refreshToken'); // match TOKEN_NAMES.REFRESH_TOKEN

  if (hasAccess) return NextResponse.next();
  if (!hasRefresh) return NextResponse.redirect(new URL('/login', request.url));

  const res = await fetch(`${API_URL}/auth/refreshToken`, {
    method: 'POST',
    headers: { Cookie: request.headers.get('cookie') ?? '' },
  });

  if (!res.ok) return NextResponse.redirect(new URL('/login', request.url));

  const setCookies = res.headers.getSetCookie();

  // Make the new cookies visible to the page rendering in this same request
  const jar = new Map(request.cookies.getAll().map((c) => [c.name, c.value]));
  for (const c of setCookies) {
    const pair = c.split(';')[0];
    const i = pair.indexOf('=');
    jar.set(pair.slice(0, i), pair.slice(i + 1));
  }
  const headers = new Headers(request.headers);
  headers.set('cookie', [...jar].map(([k, v]) => `${k}=${v}`).join('; '));

  const response = NextResponse.next({ request: { headers } });

  // And send them to the browser
  for (const c of setCookies) response.headers.append('set-cookie', c);
  return response;
}

export const config = {
  matcher: ['/:slug/dashboard/:path*'], // add your other protected routes
};