import { ApiError } from "./api-error";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

const base = () => API_URL!.replace(/\/$/, "");

let refreshPromise: Promise<boolean> | null = null;

// Shared promise so concurrent 401s (and Strict Mode double calls) trigger one refresh
function refreshSession(): Promise<boolean> {
  refreshPromise ??= fetch(`${base()}/auth/refreshToken`, {
    method: "POST",
    credentials: "include",
  })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

async function send(
  endpoint: string,
  options: RequestOptions,
): Promise<Response> {
  const { headers: customHeaders, body, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (body !== undefined && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${base()}/${endpoint.replace(/^\//, "")}`, {
    ...rest,
    headers,
    credentials: "include",
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  let response = await send(endpoint, options);

  const isAuthRoute = endpoint.replace(/^\//, "").startsWith("auth/");

  if (response.status === 401 && !isAuthRoute) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await send(endpoint, options); // retry once
    } else if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }

  const data: unknown =
    response.status === 204
      ? null
      : response.headers.get("content-type")?.includes("application/json")
        ? await response.json()
        : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? String(data.message)
        : response.statusText || "Something went wrong";

    throw new ApiError(response.status, message, data);
  }

  return data as T;
}
