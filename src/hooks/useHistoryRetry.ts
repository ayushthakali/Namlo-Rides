import { useEffect } from "react";
import { useSaveRideHistoryMutation } from "../store/historyApi";
import { getQueue, removeFromQueue } from "../lib/historyQueue";

export function useHistoryRetry() {
  const [saveRideHistory] = useSaveRideHistoryMutation();

  useEffect(() => {
    const flushQueue = async () => {
      const queue = getQueue();
      if (queue.length === 0) return;

      for (const record of queue) {
        try {
          await saveRideHistory(record).unwrap();
          removeFromQueue(record.rideId);
        } catch (err) {
          console.error(err);
        }
      }
    };
    flushQueue();

    window.addEventListener("online", flushQueue);
    const interval = setInterval(flushQueue, 30000);
  });
}
