import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handle, toDto } from "@/lib/http";
import { createSchema, listSchema } from "@/lib/validation";


export const GET = (req: Request) =>
  handle(async () => {
    const params = [...new URL(req.url).searchParams].filter(([, v]) => v !== "");
    const { q, status, reason, sort, order, page, pageSize } =
      listSchema.parse(Object.fromEntries(params));

    const where: Prisma.ReturnRequestWhereInput = { deletedAt: null, status, reason };
    if (q) {
      const contains = q.replace(/[\\%_]/g, "\\$&");
      where.OR = [
        { customerName: { contains, mode: "insensitive" } },
        { customerEmail: { contains, mode: "insensitive" } },
        { orderNo: { contains, mode: "insensitive" } },
      ];
      const ref = q.match(/^(?:RD-)?(\d{1,9})$/i);
      if (ref) where.OR.push({ id: Number(ref[1]) });
    }

    const [rows, total] = await prisma.$transaction([
      prisma.returnRequest.findMany({
        where,
        orderBy: [{ [sort]: order }, { id: order }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.returnRequest.count({ where }),
    ]);

    return Response.json({ data: rows.map(toDto), page, pageSize, total });
  });

export const POST = (req: Request) =>
  handle(async () => {
    const data = createSchema.parse(await req.json());
    const created = await prisma.returnRequest.create({ data });
    return Response.json({ data: toDto(created) }, { status: 201 });
  });

export { methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE } from "@/lib/http";  