import type { Status } from "@prisma/client";

export const NEXT: Record<Status, Status[]> = {
  OPEN: ["IN_REVIEW"],
  IN_REVIEW: ["APPROVED", "REJECTED"],
  APPROVED: ["COMPLETED"],
  REJECTED: [],
  COMPLETED: [],
};
export const EDITABLE: Status[] = ["OPEN", "IN_REVIEW"];
export const REMOVABLE: Status[] = ["OPEN", "REJECTED"];