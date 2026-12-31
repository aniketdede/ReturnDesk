import { Reason, Status } from "@prisma/client";
import { z } from "zod";
import { Resolution } from "@prisma/client";


const text = z.string().trim().min(1).max(200);

export const createSchema = z.strictObject({
  customerName: text,
  customerEmail: z.email(),
  customerPhone: text.nullable().optional(),
  orderNo: text,
  itemName: text,
  quantity: z.number().int().min(1).max(1000),
  reason: z.enum(Reason),
});

export const listSchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(Status).optional(),
  reason: z.enum(Reason).optional(),
  sort: z.enum(["createdAt", "customerName", "orderNo", "status"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});



export const editSchema = createSchema.partial();
export const noteSchema = z.strictObject({ body: z.string().trim().min(1).max(2000) });
export const statusSchema = z.strictObject({
  status: z.enum(Status),
  resolution: z.enum(Resolution).optional(),
  refundAmount: z.number().positive().max(99999999).multipleOf(0.01).optional(),
});