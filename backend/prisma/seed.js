"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    const password = await bcrypt_1.default.hash("password123", 10);
    await prisma.user.createMany({
        data: [
            {
                name: "Admin",
                email: "admin@test.com",
                password,
                role: client_1.Role.ADMIN,
            },
            {
                name: "Sales",
                email: "sales@test.com",
                password,
                role: client_1.Role.SALES,
            },
            {
                name: "Warehouse",
                email: "warehouse@test.com",
                password,
                role: client_1.Role.WAREHOUSE,
            },
            {
                name: "Accounts",
                email: "accounts@test.com",
                password,
                role: client_1.Role.ACCOUNTS,
            },
        ],
        skipDuplicates: true,
    });
    console.log("Seed completed");
}
main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
