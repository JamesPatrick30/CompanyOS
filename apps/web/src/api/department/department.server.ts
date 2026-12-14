// src/api/membership/membership.server.ts
import "server-only";
import { serverFetch } from "../server-fetch";
import type { MembershipsResponse } from "@repo/types";

export function getMyDepartment() {
  return serverFetch<MembershipsResponse>("/department/owner"); // use your real route
}
