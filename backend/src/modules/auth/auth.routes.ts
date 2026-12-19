import { Router, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../../config/env.js";
import { prisma } from "../../lib/prisma.js";
import { authenticate } from "../../middleware/authenticate.js";
import { validateRequest } from "../../middleware/validateRequest.js";

const router = Router();

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8).max(128),
    organizationName: z.string().min(2).max(100).optional(),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

function setAuthCookie(res: Response, token: string) {
  res.cookie(env.COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

router.post("/register", validateRequest(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, organizationName } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name: name.trim(), email: normalizedEmail, passwordHash },
        select: { id: true, email: true, name: true },
      });

      let org = null;
      if (organizationName) {
        const baseSlug = organizationName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        org = await tx.organization.create({
          data: {
            name: organizationName.trim(),
            slug: `${baseSlug || "org"}-${user.id.slice(-4)}`,
            memberships: {
              create: { userId: user.id, role: "OWNER" },
            },
          },
        });
      }

      return { user, org };
    });

    const token = jwt.sign(
      { sub: result.user.id, email: result.user.email },
      env.JWT_SECRET as jwt.Secret,
      { expiresIn: env.JWT_EXPIRES_IN} as jwt.SignOptions
    );
    setAuthCookie(res, token);

    return res.status(201).json({
      user: result.user,
      organization: result.org,
      token,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/login", validateRequest(loginSchema), async (req, res, next) => {
  try {
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        memberships: {
          include: {
            organization: { select: { id: true, name: true, slug: true, timezone: true } },
          },
        },
      },
    });

    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const expiresIn = (env.JWT_EXPIRES_IN ?? "7d") as NonNullable<jwt.SignOptions["expiresIn"]>;
const token = jwt.sign(
  { sub: user.id, email: user.email },
  env.JWT_SECRET as jwt.Secret,
  { expiresIn }
);
    setAuthCookie(res, token);

    return res.json({
      user: { id: user.id, email: user.email, name: user.name },
      organizations: user.memberships.map((m) => ({
        organizationId: m.organizationId,
        role: m.role,
        organization: m.organization,
      })),
      token,
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(env.COOKIE_NAME, { path: "/" });
  return res.json({ ok: true });
});

router.get("/me", authenticate, async (req, res, next) => {
  try {
    const memberships = await prisma.membership.findMany({
      where: { userId: req.user!.id },
      include: {
        organization: { select: { id: true, name: true, slug: true, timezone: true } },
      },
    });

    return res.json({
      user: req.user,
      organizations: memberships.map((m) => ({
        organizationId: m.organizationId,
        role: m.role,
        organization: m.organization,
      })),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;