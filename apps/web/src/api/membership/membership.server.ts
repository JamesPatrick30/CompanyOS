// src/api/membership/membership.server.ts
import "server-only";
import { serverFetch } from "../server-fetch";
import type { MembershipsResponse } from "@repo/types";

export function getMyMembership() {
  return serverFetch<MembershipsResponse>("/memberships/me"); // use your real route
}
