import type { RideHistoryRecord } from "../types";

const QUEUE_KEY = "namlo-pending-history";
export const QUEUE_UPDATED_EVENT = "namlo:queue-updated";

type QueuedRecord = Omit<RideHistoryRecord, "id" | "createdAt">;

export function getQueue() {
  try {
    const queue = localStorage.getItem(QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  } catch {
    return [];
  }
}

export function addToQueue(record: QueuedRecord) {
  const queue = getQueue();
  queue.push(record);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  window.dispatchEvent(new Event(QUEUE_UPDATED_EVENT));
}

export function removeFromQueue(rideId: string) {
  const queue = getQueue().filter((r: QueuedRecord) => r.rideId !== rideId);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  window.dispatchEvent(new Event(QUEUE_UPDATED_EVENT));
}

export function getQueueCount() {
  return getQueue().length();
}
