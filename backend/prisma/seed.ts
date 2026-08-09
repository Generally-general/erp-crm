import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  await prisma.user.createMany({
    data: [
      {
        name: "Admin",
        email: "admin@test.com",
        password,
        role: Role.ADMIN,
      },
      {
        name: "Sales",
        email: "sales@test.com",
        password,
        role: Role.SALES,
      },
      {
        name: "Warehouse",
        email: "warehouse@test.com",
        password,
        role: Role.WAREHOUSE,
      },
      {
        name: "Accounts",
        email: "accounts@test.com",
        password,
        role: Role.ACCOUNTS,
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seed completed");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());