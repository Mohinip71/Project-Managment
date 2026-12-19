import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const mohini = await prisma.user.upsert({
    where: { email: "mohini@alpha.test" },
    update: {},
    create: { email: "mohini@alpha.test", name: "Mohini", passwordHash },
  });

  const prince = await prisma.user.upsert({
    where: { email: "prince@alpha.test" },
    update: {},
    create: { email: "prince@alpha.test", name: "Prince", passwordHash },
  });

  const kundan = await prisma.user.upsert({
    where: { email: "kundan@beta.test" },
    update: {},
    create: { email: "kundan@beta.test", name: "Kundan", passwordHash },
  });

  const orgAlpha = await prisma.organization.upsert({
    where: { slug: "org-alpha" },
    update: {},
    create: { name: "Org Alpha", slug: "org-alpha", timezone: "Asia/Kolkata" },
  });

  const orgBeta = await prisma.organization.upsert({
    where: { slug: "org-beta" },
    update: {},
    create: { name: "Org Beta", slug: "org-beta", timezone: "UTC" },
  });

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: mohini.id, organizationId: orgAlpha.id } },
    update: { role: "OWNER" },
    create: { userId: mohini.id, organizationId: orgAlpha.id, role: "OWNER" },
  });

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: prince.id, organizationId: orgAlpha.id } },
    update: { role: "MANAGER" },
    create: { userId: prince.id, organizationId: orgAlpha.id, role: "MANAGER" },
  });

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: kundan.id, organizationId: orgBeta.id } },
    update: { role: "OWNER" },
    create: { userId: kundan.id, organizationId: orgBeta.id, role: "OWNER" },
  });

  console.log("Seeded:", { orgAlpha: orgAlpha.id, orgBeta: orgBeta.id });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });