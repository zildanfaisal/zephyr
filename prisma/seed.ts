import { hash } from "bcrypt";
import { prisma } from "../src/lib/db";

async function main(): Promise<void> {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be set before seeding.",
      );
    }

    const passwordHash = await hash(password, 12);

    await prisma.user.upsert({
      where: { email },
      update: { name: "Admin", passwordHash },
      create: { name: "Admin", email, passwordHash },
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Failed to seed admin account:", error);
  process.exitCode = 1;
});
