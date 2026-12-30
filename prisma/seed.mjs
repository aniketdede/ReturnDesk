import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const statuses = ["OPEN", "IN_REVIEW", "APPROVED", "REJECTED", "COMPLETED"];
const reasons = ["DAMAGED", "WRONG_ITEM", "SIZE_ISSUE", "NOT_AS_DESCRIBED", "CHANGED_MIND"];
const resolutions = ["REFUND", "REPLACEMENT", "STORE_CREDIT"];
const names = ["Asha Patil", "Rohan Mehta", "Neha Iyer", "Imran Shaikh", "Priya Nair", "Karan Joshi", "Meera Das"];
const items = ["Seat Cushion", "Neck Pillow", "Insoles", "Back Support", "Knee Brace"];

async function main() {
  // Start clean so the script can be run again
  await prisma.$executeRawUnsafe('TRUNCATE "Note", "ReturnRequest" RESTART IDENTITY');

  for (let i = 0; i < 35; i++) {
    const round = Math.floor(i / 5);
    const status = statuses[i % 5];
    const decided = status === "APPROVED" || status === "COMPLETED";
    const resolution = decided ? resolutions[round % 3] : null;
    const name = names[i % names.length];

    await prisma.returnRequest.create({
      data: {
        customerName: name,
        customerEmail: name.toLowerCase().replace(" ", ".") + "@example.com",
        orderNo: `ORD-${1001 + i}`,
        itemName: items[i % items.length],
        quantity: (i % 3) + 1,
        reason: reasons[(i + round) % 5],
        status,
        resolution,
        refundAmount: resolution === "REFUND" ? 499 + i * 10 : null,
        createdAt: new Date(Date.now() - (35 - i) * 86400000),
        notes: i % 3 === 0 ? { create: [{ body: "Customer contacted support." }] } : undefined,
      },
    });
  }
  console.log("Seeded 35 requests");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());