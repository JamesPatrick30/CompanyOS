import { apiFetch } from "@/api/fetcher";

export async function logout() {
  return apiFetch("/auth/logout", {
    method: "POST",
  });
}