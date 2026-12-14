import { CreateInvitationDto, Invitation } from "@repo/types";
import { apiFetch } from "@/api/fetcher";
export async function sendInvitation(invitation: CreateInvitationDto) {
  return apiFetch("/invitation/send", {
    method: "POST",
    body: invitation,
  });
}

export async function getInvitations(): Promise<Invitation[]> {
  return apiFetch("/invitation", {
    method: "GET",
  });
}

import type { InvitationResponse } from "@repo/types";

export async function acceptInvitation(
  token: string,
): Promise<InvitationResponse> {
  const response = (await apiFetch(
    `/invitation/accept/${encodeURIComponent(token)}`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    },
  )) as Response;

  if (!response.ok) {
    throw new Error("Failed to accept invitation");
  }

  return response.json();
}
