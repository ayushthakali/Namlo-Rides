import type { RideStatus } from "../types";

const VALID_TRANSITIONS: Record<RideStatus, RideStatus[]> = {
  idle: ["requested"],
  requested: ["accepted", "rejected", "cancelled"],
  accepted: ["driver_arriving", "cancelled"],
  rejected: ["idle"],
  cancelled: ["idle"],
  driver_arriving: ["in_progress", "cancelled"],
  in_progress: ["completed"],
  completed: ["idle"],
};

export function canTransition(from: RideStatus, to: RideStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: RideStatus, to: RideStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(
      `Invalid transition: "${from}" → "${to}". ` +
        `Allowed from "${from}": [${VALID_TRANSITIONS[from]?.join(", ") ?? "none"}]`,
    );
  }
}
