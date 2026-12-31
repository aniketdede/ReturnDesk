import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/http";
import { Ctx, findRequest } from "@/lib/requests";
import { noteSchema } from "@/lib/validation";

export const POST = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const row = await findRequest((await params).id);
    const { body } = noteSchema.parse(await req.json());
    const note = await prisma.note.create({ data: { requestId: row.id, body } });
    return Response.json({ data: note }, { status: 201 });
  });