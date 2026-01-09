import prisma from "../config/prismaClient.js";
import bcrypt from "bcrypt";
import {
  MSG_ERROR_SEEDING_ADMIN_USER,
  MSG_ADMIN_USER_SEEDED_SUCCESSFULLY,
  MSG_ADMIN_USER_ALREADY_EXISTS,
  MSG_SEEDING_ADMIN_USER_DISABLED,
  MSG_ADMIN_EMAIL_OR_PASSWORD_NOT_SET
} from "../constants/message.constants.js";

export const seedAdminUser = async () => {
    if (process.env.ALLOW_FIRST_ADMIN !== 'true') {
        console.log(MSG_SEEDING_ADMIN_USER_DISABLED);
        return;
    }
    const adminEmail = process.env.FIRST_ADMIN_EMAIL;
    const adminPassword = process.env.FIRST_ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
        throw new Error(MSG_ADMIN_EMAIL_OR_PASSWORD_NOT_SET);
        
    }
    const existingAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (existingAdmin) {
        console.log(MSG_ADMIN_USER_ALREADY_EXISTS);
        return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
        data: {
            email: adminEmail,
            password_hash: hashedPassword,
            role: "ADMIN"
        }
    });
    console.log(MSG_ADMIN_USER_SEEDED_SUCCESSFULLY);
};

seedAdminUser().catch((e) => {
    console.error(MSG_ERROR_SEEDING_ADMIN_USER, e);
}).finally(async () => {
    await prisma.$disconnect();
});