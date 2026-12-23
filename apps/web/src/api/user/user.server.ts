// src/api/membership/membership.server.ts
import "server-only";
import { serverFetch } from "../server-fetch";
import type { GetUserInfo } from "@repo/types";

export function getMyInfo() {
  return serverFetch<GetUserInfo>("/users/me"); // use your real route
}
