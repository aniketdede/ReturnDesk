import type { Status } from "@prisma/client";

export const STATUSES = ["OPEN", "IN_REVIEW", "APPROVED", "REJECTED", "COMPLETED"];
export const REASONS = ["DAMAGED", "WRONG_ITEM", "SIZE_ISSUE", "NOT_AS_DESCRIBED", "CHANGED_MIND"];
export const RESOLUTIONS = ["REFUND", "REPLACEMENT", "STORE_CREDIT"];
export const COLORS: Record<Status, string> = {
    OPEN: "bg-blue-100", IN_REVIEW: "bg-yellow-100", APPROVED: "bg-green-100",
    REJECTED: "bg-red-100", COMPLETED: "bg-gray-200",
};
export const label = (v: string) => v.replaceAll("_", " ");
export const input = "w-full rounded-lg border border-gray-500/40 p-2.5 focus:outline-2 focus:outline-blue-500";
export const button = "rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50";

export type Req = {
    id: number; reference: string; customerName: string; customerEmail: string;
    customerPhone: string | null; orderNo: string; itemName: string; quantity: number;
    reason: string; status: Status; resolution: string | null; refundAmount: string | null;
    updatedAt: string; notes?: { id: number; body: string; createdAt: string }[];
};

export async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
    const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 204) return undefined as T;
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message ?? `Request failed (${res.status})`);
    return json as T;
}