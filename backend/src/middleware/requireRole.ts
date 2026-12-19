import type { OrgRole } from "../../generated/prisma/enums.js";
import type { NextFunction, Request, Response } from "express";

export function requireRole(...allowedRoles: OrgRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.membership) {
      return res.status(403).json({ error: "Organization membership context missing" });
    }

    if (!allowedRoles.includes(req.membership.role)) {
      return res.status(403).json({
        error: "Insufficient permissions",
        requiredRoles: allowedRoles,
        currentRole: req.membership.role,
      });
    }

    return next();
  };
}