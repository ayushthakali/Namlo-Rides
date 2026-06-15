import { useCallback } from "react";
import { useAppSelector } from "../store";
import { useSaveRideHistoryMutation } from "../store/historyApi";
import type { ActiveRide } from "../types";
import {
  DESTINATIONS,
  DRIVER_START,
  FIREBASE_PATHS,
  RIDER_START,
  SIM_FARE,
} from "../lib/constants";
import { onDisconnect, ref, remove, set, update } from "firebase/database";
import { db } from "../lib/firebase";
import { assertTransition } from "../lib/stateMachine";

export function useRideActions() {
  const user = useAppSelector((s) => s.auth.user);
  const activeRide = useAppSelector((s) => s.ride.activeRide);
  const [saveRideHistory] = useSaveRideHistoryMutation();

  const saveAndClear = useCallback(
    async (
      ride: ActiveRide,
      finalStatus: "completed" | "cancelled" | "rejected",
    ) => {
      try {
        await saveRideHistory({
          rideId: ride.rideId,
          status: finalStatus,
          riderName: ride.riderName,
          driverName: ride.driverName ?? "N/A",
          pickupAddress: ride.pickupAddress,
          destAddress: ride.destAddress,
          fare: finalStatus === "completed" ? ride.fare : 0,
          requestedAt: new Date(ride.requestedAt).toISOString(),
          completedAt: new Date().toISOString(),
        });
        await update(ref(db, FIREBASE_PATHS.ACTIVE_RIDE), {
          status: finalStatus,
        });
      } catch (error) {
        console.error("[saveAndClear] MockAPI save failed:", error);
      } finally {
        await new Promise((res) => setTimeout(res, 2000));
        await remove(ref(db, FIREBASE_PATHS.ACTIVE_RIDE));
      }
    },
    [saveRideHistory],
  );

  // Rider actions
  const requestRide = useCallback(
    async (destIndex: number) => {
      try {
        const currentStatus = activeRide?.status ?? "idle";
        assertTransition(currentStatus, "requested");
        const dest = DESTINATIONS[destIndex];
        const ride: ActiveRide = {
          rideId: `ride_${Date.now()}`,
          status: "requested",
          requestedAt: Date.now(),
          updatedAt: Date.now(),
          riderName: user?.email ?? "Rider",
          driverName: null,
          pickupLat: RIDER_START[0],
          pickupLng: RIDER_START[1],
          pickupAddress: "Kathmandu Center",
          destLat: dest.lat,
          destLng: dest.lng,
          destAddress: dest.address,
          driverLat: null,
          driverLng: null,
          fare: SIM_FARE,
        };
        await set(ref(db, FIREBASE_PATHS.ACTIVE_RIDE), ride);
        return { success: true };
      } catch (err) {
        return { success: false, error: (err as Error).message };
      }
    },
    [user, activeRide],
  );

  const cancelRide = useCallback(async () => {
    try {
      if (!activeRide) throw new Error("No active ride to cancel.");
      assertTransition(activeRide.status, "cancelled");
      await saveAndClear(activeRide, "cancelled");
      return { sucess: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, [activeRide, saveAndClear]);

  //Driver Actions
  const goOnline = useCallback(async () => {
    try {
      const driverPresenceRef = ref(db, FIREBASE_PATHS.DRIVER_PRESENCE);
      //Cleanup for previous disconnect listeners
      await onDisconnect(driverPresenceRef).cancel();
      await onDisconnect(driverPresenceRef).update({
        isOnline: false,
        lastSeen: Date.now(),
      });

      await set(driverPresenceRef, {
        isOnline: true,
        lat: DRIVER_START[0],
        lng: DRIVER_START[1],
        lastSeen: Date.now(),
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, []);

  const goOffline = useCallback(async () => {
    try {
      await onDisconnect(ref(db, FIREBASE_PATHS.DRIVER_PRESENCE)).cancel();
      await set(ref(db, FIREBASE_PATHS.DRIVER_PRESENCE), {
        isOnline: false,
        lat: DRIVER_START[0],
        lng: DRIVER_START[1],
        lastSeen: Date.now(),
      });
      return { sucess: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, []);

  const acceptRide = useCallback(async () => {
    try {
      if (!activeRide) throw new Error("No active ride to accept.");
      assertTransition(activeRide.status, "accepted");
      await update(ref(db, FIREBASE_PATHS.ACTIVE_RIDE), {
        status: "accepted",
        driverName: user?.email ?? "Driver",
        driverLat: DRIVER_START[0],
        driverLng: DRIVER_START[1],
        updatedAt: Date.now(),
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, [user, activeRide]);

  const rejectRide = useCallback(async () => {
    try {
      if (!activeRide) throw new Error("No active ride to reject.");
      assertTransition(activeRide.status, "rejected");
      await saveAndClear(activeRide, "rejected");
      return { success: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, [activeRide, saveAndClear]);

  const setArriving = useCallback(async () => {
    try {
      if (!activeRide) throw new Error("No active ride.");
      assertTransition(activeRide.status, "driver_arriving");
      await update(ref(db, FIREBASE_PATHS.ACTIVE_RIDE), {
        status: "driver_arriving",
        updatedAt: Date.now(),
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, [activeRide]);

  const startRide = useCallback(async () => {
    try {
      if (!activeRide) throw new Error("No active ride.");
      assertTransition(activeRide.status, "in_progress");
      await update(ref(db, FIREBASE_PATHS.ACTIVE_RIDE), {
        status: "in_progress",
        updatedAt: Date.now(),
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, [activeRide]);

  const completeRide = useCallback(async () => {
    try {
      if (!activeRide) throw new Error("No active ride.");
      assertTransition(activeRide.status, "completed");
      await saveAndClear(activeRide, "completed");
      return { success: true };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }, [activeRide, saveAndClear]);

  return {
    requestRide,
    cancelRide,
    goOnline,
    goOffline,
    acceptRide,
    rejectRide,
    setArriving,
    startRide,
    completeRide,
  };
}
