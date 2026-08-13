import "dotenv/config";
import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/password";

async function main() {
  console.log("Seeding database...");

  // Read credentials from environment variables
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@awaaz.gov.np";
  const adminLoginId = process.env.SEED_ADMIN_LOGIN_ID || "99999999";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "AdminPassword123";
  const authorityPassword = process.env.SEED_AUTHORITY_PASSWORD || "12345678";

  // Validate required env vars
  if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_LOGIN_ID || !process.env.SEED_ADMIN_PASSWORD) {
    console.warn(
      "Warning: Using default seed credentials. Set SEED_ADMIN_EMAIL, SEED_ADMIN_LOGIN_ID, and SEED_ADMIN_PASSWORD in .env"
    );
  }
  if (!process.env.SEED_AUTHORITY_PASSWORD) {
    console.warn("Warning: Using default authority password. Set SEED_AUTHORITY_PASSWORD in .env");
  }

  const passwordHash = await hashPassword(adminPassword);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      loginId: adminLoginId,
      passwordHash,
    },
    create: {
      role: "ADMIN",
      email: adminEmail,
      loginId: adminLoginId,
      displayName: "System Administrator",
      passwordHash,
    },
  });

  const authorityHash = await hashPassword(authorityPassword);
  const authorityAccounts: Array<{
    email: string
    displayName: string
    authorityType: "NEPAL_POLICE" | "TRAFFIC_POLICE" | "TOURISM_BOARD" | "HOTEL_ASSOCIATION"
  }> = [
    {
      email: "nepalpolice@gmail.com",
      displayName: "Nepal Police",
      authorityType: "NEPAL_POLICE",
    },
    {
      email: "trafficpolice@gmail.com",
      displayName: "Traffic Police",
      authorityType: "TRAFFIC_POLICE",
    },
    {
      email: "tourismboard@gmail.com",
      displayName: "Tourism Board",
      authorityType: "TOURISM_BOARD",
    },
    {
      email: "hotelassociation@gmail.com",
      displayName: "Hotel Association",
      authorityType: "HOTEL_ASSOCIATION",
    },
  ];

  const authorityUsers = [];
  for (const account of authorityAccounts) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        role: "AUTHORITY",
        passwordHash: authorityHash,
        displayName: account.displayName,
      },
      create: {
        role: "AUTHORITY",
        email: account.email,
        displayName: account.displayName,
        passwordHash: authorityHash,
      },
    });

    await prisma.authorityProfile.upsert({
      where: { userId: user.id },
      update: {
        authorityType: account.authorityType,
      },
      create: {
        userId: user.id,
        authorityType: account.authorityType,
      },
    });

    authorityUsers.push({ ...user, authorityType: account.authorityType });
  }

  console.log("\n==================================================");
  console.log("Seeding Completed Successfully!");
  console.log(`Admin User:`);
  console.log(`- Login ID: ${adminLoginId}`);
  console.log(`- Email:    ${adminEmail}`);
  console.log(`- Password: ${adminPassword}`);
  console.log("\nAuthority Users:");
  authorityUsers.forEach((user) => {
    console.log(`- ${user.displayName}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Password: ${authorityPassword}`);
  });
  console.log("==================================================\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
