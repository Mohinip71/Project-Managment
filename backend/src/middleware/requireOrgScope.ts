import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function requireOrgScope(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const orgId =
      (req.params.orgId as string | undefined) ||
      (req.params.organizationId as string | undefined) ||
      (req.headers["x-organization-id"] as string | undefined);

    if (!orgId) {
      return res.status(400).json({ error: "Organization ID is required" });
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: req.user.id,
          organizationId: orgId,
        },
      },
      select: { organizationId: true, role: true },
    });

    if (!membership) {
      return res.status(403).json({ error: "Access denied for this organization" });
    }

    req.membership = {
      organizationId: membership.organizationId,
      role: membership.role,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}