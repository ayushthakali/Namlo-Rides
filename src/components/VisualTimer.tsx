import { AlarmClock } from "lucide-react";
import React, { useState, useEffect, useRef, useCallback } from "react";

interface VisualTimerProps {
  staleTime: number;
  requestedAt: number;
  onTimeout: () => void;
}

const VisualTimer: React.FC<VisualTimerProps> = ({
  staleTime,
  onTimeout,
  requestedAt,
}: VisualTimerProps) => {
  const getElapsed = useCallback(
    () => Math.floor((Date.now() - requestedAt) / 1000),
    [requestedAt],
  );

  const [displayCount, setDisplayCount] = useState(() => getElapsed());
  const timerRef = useRef<null | ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      const currentElapsed = getElapsed();
      setDisplayCount(currentElapsed);

      if (currentElapsed >= staleTime) {
        setDisplayCount(0);
        clearInterval(timerRef.current!);
        onTimeout();
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [staleTime, onTimeout, getElapsed]);

  return (
    <p className="flex text-xs gap-0.5 text-slate-500">
      <AlarmClock className="size-4" />
      {displayCount}s
    </p>
  );
};

export default VisualTimer;
