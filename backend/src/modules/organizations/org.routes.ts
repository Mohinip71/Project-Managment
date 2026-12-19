import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { authenticate } from "../../middleware/authenticate.js";
import { requireOrgScope } from "../../middleware/requireOrgScope.js";
import { requireRole } from "../../middleware/requireRole.js";
import { validateRequest } from "../../middleware/validateRequest.js";

const router = Router();

const createOrgSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    timezone: z.string().min(1).default("UTC"),
  }),
});

const addMemberSchema = z.object({
  body: z.object({
    email: z.string().email(),
    role: z.enum(["OWNER", "MANAGER", "EMPLOYEE"]).default("EMPLOYEE"),
  }),
});

const updateRoleSchema = z.object({
  body: z.object({
    role: z.enum(["OWNER", "MANAGER", "EMPLOYEE"]),
  }),
});

router.use(authenticate);

// List only organizations the authenticated user belongs to
router.get("/", async (req, res, next) => {
  try {
    const memberships = await prisma.membership.findMany({
      where: { userId: req.user!.id },
      include: { organization: true },
    });
    return res.json(
      memberships.map((m) => ({
        ...m.organization,
        role: m.role,
      }))
    );
  } catch (err) {
    return next(err);
  }
});

// Create organization and make creator OWNER
router.post("/", validateRequest(createOrgSchema), async (req, res, next) => {
  try {
    const slugBase = req.body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const org = await prisma.organization.create({
      data: {
        name: req.body.name.trim(),
        slug: `${slugBase || "org"}-${Date.now().toString(36)}`,
        timezone: req.body.timezone,
        memberships: {
          create: { userId: req.user!.id, role: "OWNER" },
        },
      },
    });
    return res.status(201).json(org);
  } catch (err) {
    return next(err);
  }
});

// Org-scoped member management
router.get("/:orgId/members", requireOrgScope, async (req, res, next) => {
  try {
    const members = await prisma.membership.findMany({
      where: { organizationId: req.membership!.organizationId },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    return res.json(members);
  } catch (err) {
    return next(err);
  }
});

router.post(
  "/:orgId/members",
  requireOrgScope,
  requireRole("OWNER", "MANAGER"),
  validateRequest(addMemberSchema),
  async (req, res, next) => {
    try {
      const targetUser = await prisma.user.findUnique({
        where: { email: req.body.email.toLowerCase().trim() },
      });
      if (!targetUser) {
        return res.status(404).json({ error: "User not found; ask them to register first" });
      }

      const membership = await prisma.membership.upsert({
        where: {
          userId_organizationId: {
            userId: targetUser.id,
            organizationId: req.membership!.organizationId,
          },
        },
        update: { role: req.body.role },
        create: {
          userId: targetUser.id,
          organizationId: req.membership!.organizationId,
          role: req.body.role,
        },
        include: { user: { select: { id: true, name: true, email: true } } },
      });

      return res.status(201).json(membership);
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  "/:orgId/members/:memberId",
  requireOrgScope,
  requireRole("OWNER"),
  validateRequest(updateRoleSchema),
  async (req, res, next) => {
    try {
      const existing = await prisma.membership.findFirst({
        where: {
          id: req.params.memberId as string,
          organizationId: req.membership!.organizationId,
        },
      });
      if (!existing) {
        return res.status(404).json({ error: "Membership not found in this organization" });
      }

      const updated = await prisma.membership.update({
        where: { id: existing.id },
        data: { role: req.body.role },
      });
      return res.json(updated);
    } catch (err) {
      return next(err);
    }
  }
);

export default router;