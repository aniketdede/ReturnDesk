import { prisma } from "@/lib/prisma";
import { ApiError, handle, toDto } from "@/lib/http";
import { Ctx, findRequest } from "@/lib/requests";
import { EDITABLE, REMOVABLE } from "@/lib/rules";
import { editSchema } from "@/lib/validation";

export const GET = (_req: Request, { params }: Ctx) =>
  handle(async () => Response.json({ data: toDto(await findRequest((await params).id)) }));

export const PATCH = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const row = await findRequest(id);
    const data = editSchema.parse(await req.json());
    const { count } = await prisma.returnRequest.updateMany({
      where: { id: row.id, status: { in: EDITABLE }, deletedAt: null },
      data,
    });
    if (!count) throw new ApiError(409, "REQUEST_LOCKED", "A decided request cannot be edited");
    return Response.json({ data: toDto(await findRequest(id)) });
  });

export const DELETE = (_req: Request, { params }: Ctx) =>
  handle(async () => {
    const row = await findRequest((await params).id);
    const { count } = await prisma.returnRequest.updateMany({
      where: { id: row.id, status: { in: REMOVABLE }, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    if (!count) throw new ApiError(409, "CANNOT_REMOVE", "Only Open or Rejected requests can be removed");
    return new Response(null, { status: 204 });
  });


export { methodNotAllowed as PUT, methodNotAllowed as POST } from "@/lib/http";  