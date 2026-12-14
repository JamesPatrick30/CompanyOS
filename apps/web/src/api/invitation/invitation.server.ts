import "server-only";

import { InvitationResponse } from "@repo/types";
import { serverFetch } from "../server-fetch";

export function getInvitationByToken(
  token: string,
): Promise<InvitationResponse> {
  return serverFetch<InvitationResponse>(
    `/invitation/${encodeURIComponent(token)}`,
  );
}
