import { prisma } from "../src/index.js";

async function main() {
  await prisma.healthCheck.upsert({
    where: { id: "seed-health-check" },
    create: { id: "seed-health-check", status: "ok" },
    update: { status: "ok", checkedAt: new Date() },
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
