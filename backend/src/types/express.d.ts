import type { OrgRole } from "../../generated/prisma/enums.js";

export interface AuthUserPayload {
  id: string;
  email: string;
  name: string;
}

export interface OrgMembershipContext {
  organizationId: string;
  role: OrgRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
      membership?: OrgMembershipContext;
    }
  }
}