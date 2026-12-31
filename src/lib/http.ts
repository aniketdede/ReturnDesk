import { Prisma, ReturnRequest } from "@prisma/client";
import { ZodError } from "zod";

export class ApiError extends Error {
    constructor(public status: number, public code: string, message: string) {
        super(message);
    }
}

const fail = (status: number, code: string, message: string) =>
    Response.json({ error: { code, message } }, { status });

export async function handle(fn: () => Promise<Response>) {
    try {
        return await fn();
    } catch (e) {
        if (e instanceof ApiError) return fail(e.status, e.code, e.message);
        if (e instanceof ZodError)
            return fail(400, "VALIDATION_ERROR",
                e.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; "));
        if (e instanceof SyntaxError) return fail(400, "INVALID_JSON", "Body is not valid JSON");
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
            return fail(409, "DUPLICATE_REQUEST", "A live request already exists for this order and item");
        console.error(e);
        return fail(500, "INTERNAL_ERROR", "Something went wrong");
    }
}

export const toDto = (r: ReturnRequest) => ({
    ...r,
    reference: `RD-${String(r.id).padStart(6, "0")}`,
});

export const methodNotAllowed = () => fail(405, "METHOD_NOT_ALLOWED", "Method not allowed");
export const notFound = () => fail(404, "NOT_FOUND", "No such endpoint");