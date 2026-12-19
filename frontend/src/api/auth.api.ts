import { apiFetch } from "./client";

export interface UserSummary {
  id: string;
  email: string;
  name: string;
}

export interface OrgMembershipDTO {
  organizationId: string;
  role: "OWNER" | "MANAGER" | "EMPLOYEE";
  organization: { id: string; name: string; slug: string; timezone: string };
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string; organizationName?: string }) =>
    apiFetch<{ user: UserSummary; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    apiFetch<{ user: UserSummary; organizations: OrgMembershipDTO[]; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () => apiFetch<{ ok: boolean }>("/auth/logout", { method: "POST" }),
  me: () => apiFetch<{ user: UserSummary; organizations: OrgMembershipDTO[] }>("/auth/me"),
};