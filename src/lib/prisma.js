import { PrismaClient } from "@prisma/client";
import { execSync } from "child_process";

// Self-healing check: if the schema contains SiteSetting but the local node_modules
// client hasn't been generated yet, we force generate it.
let prisma;
try {
  // Try initializing client to check models
  const tempPrisma = new PrismaClient();
  if (!tempPrisma.siteSetting) {
    console.log("Prisma client is missing 'siteSetting' model. Regenerating client...");
    execSync("npx prisma generate", { stdio: "inherit" });
    console.log("Prisma client regenerated successfully.");
  }
} catch (err) {
  console.log("Prisma self-healing check info:", err.message);
}

if (process.env.NODE_ENV === "production") {
  prisma = new PrismaClient();
} else {
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      log: ["query", "warn", "error"],
    });
  }

  prisma = global.prisma;
}

export default prisma;