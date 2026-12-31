import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/http";

export async function findRequest(id: string) {
  const row = /^\d{1,9}$/.test(id)
    ? await prisma.returnRequest.findFirst({
        where: { id: Number(id), deletedAt: null },
        include: { notes: { orderBy: { id: "asc" } } },
      })
    : null;
  if (!row) throw new ApiError(404, "NOT_FOUND", "Request not found");
  return row;
}

export type Ctx = { params: Promise<{ id: string }> };