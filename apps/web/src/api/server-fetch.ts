// src/api/server-fetch.ts
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ApiError } from "./api-error";

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("API_URL is not configured");
}

const ACCESS_TOKEN = "access_token";
const REFRESH_TOKEN = "refresh_token";

async function refreshSession(cookieHeader: string): Promise<string | null> {
  try {
    const response = await fetch(`${API_URL}/auth/refreshToken`, {
      method: "POST",
      headers: {
        Cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    // Read updated cookies returned by the backend.
    const setCookies = response.headers.getSetCookie();

    return setCookies.length > 0 ? setCookies.join("; ") : null;
  } catch {
    return null;
  }
}

async function send<T>(
  path: string,
  init: RequestInit,
  cookieHeader: string,
): Promise<Response> {
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...init.headers,
      Cookie: cookieHeader,
    },
    cache: "no-store",
  });
}

export async function serverFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const cookieStore = await cookies();

  const cookieHeader = cookieStore.toString();

  let response = await send(path, init, cookieHeader);

  // Only attempt refresh once.
  if (response.status === 401) {
    const refreshedCookies = await refreshSession(cookieHeader);

    if (!refreshedCookies) {
      // redirect("/login");
      return response.json() as Promise<T>;
    }

    // Retry using the newly issued cookies.
    response = await send(path, init, refreshedCookies);
  }

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ?? response.statusText,
      data,
    );
  }

  return data as T;
}
