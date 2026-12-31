import { prisma } from "@/lib/prisma";
import { ApiError, handle, toDto } from "@/lib/http";
import { Ctx, findRequest } from "@/lib/requests";
import { NEXT } from "@/lib/rules";
import { statusSchema } from "@/lib/validation";

export const POST = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const row = await findRequest(id);
    const { status, resolution, refundAmount } = statusSchema.parse(await req.json());

    if (!NEXT[row.status].includes(status))
      throw new ApiError(409, "ILLEGAL_TRANSITION", `Cannot move from ${row.status} to ${status}`);

    if (status === "APPROVED") {
      if (!resolution) throw new ApiError(422, "RESOLUTION_REQUIRED", "Choose a resolution");
      if (resolution === "REFUND" && refundAmount === undefined)
        throw new ApiError(422, "REFUND_AMOUNT_REQUIRED", "Enter a refund amount");
      if (resolution !== "REFUND" && refundAmount !== undefined)
        throw new ApiError(422, "REFUND_AMOUNT_NOT_ALLOWED", "Only refunds take an amount");
    } else if (resolution || refundAmount !== undefined) {
      throw new ApiError(422, "RESOLUTION_NOT_ALLOWED", "Resolution is set only on approval");
    }

    // Matching the old status stops two agents overwriting each other
    const { count } = await prisma.returnRequest.updateMany({
      where: { id: row.id, status: row.status, deletedAt: null },
      data: { status, resolution, refundAmount },
    });
    if (!count) throw new ApiError(409, "CONFLICT", "Request changed, please reload");
    return Response.json({ data: toDto(await findRequest(id)) });
  });


export { methodNotAllowed as GET, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE } from "@/lib/http";  