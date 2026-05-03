import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding...");

  const password = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@prayers.app" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@prayers.app",
      password,
    },
  });

  const person = await prisma.personToPrayerTo.upsert({
    where: { id: "seed-person-1" },
    update: {},
    create: {
      id: "seed-person-1",
      name: "Maria Silva",
      description: "Amiga de longa data passando por dificuldades",
      avatarColor: "#f59e0b",
      userId: user.id,
    },
  });

  await prisma.reasonsToPray.createMany({
    data: [
      {
        title: "Saúde",
        description: "Recuperação da cirurgia",
        personId: person.id,
      },
      {
        title: "Família",
        description: "Reconciliação com filhos",
        personId: person.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Seed complete. Login: demo@prayers.app / password123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
