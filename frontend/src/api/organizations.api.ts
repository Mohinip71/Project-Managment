import { apiFetch } from "./client";

export const organizationsApi = {
  list: () =>
    apiFetch<Array<{ id: string; name: string; slug: string; timezone: string; role: string }>>(
      "/organizations"
    ),
  create: (payload: { name: string; timezone?: string }) =>
    apiFetch("/organizations", { method: "POST", body: JSON.stringify(payload) }),
  listMembers: (orgId: string) => apiFetch(`/organizations/${orgId}/members`),
  addMember: (orgId: string, payload: { email: string; role: "OWNER" | "MANAGER" | "EMPLOYEE" }) =>
    apiFetch(`/organizations/${orgId}/members`, { method: "POST", body: JSON.stringify(payload) }),
  updateMemberRole: (orgId: string, memberId: string, role: "OWNER" | "MANAGER" | "EMPLOYEE") =>
    apiFetch(`/organizations/${orgId}/members/${memberId}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
};