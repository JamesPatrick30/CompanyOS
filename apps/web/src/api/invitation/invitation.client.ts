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
