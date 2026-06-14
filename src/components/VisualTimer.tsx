import { AlarmClock } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";

interface VisualTimerProps {
  staleTime: number;
  onTimeout: () => void;
}

const VisualTimer: React.FC<VisualTimerProps> = ({
  staleTime,
  onTimeout,
}: VisualTimerProps) => {
  const [displayCount, setDisplayCount] = useState(0);
  const countRef = useRef(0);
  const timerRef = useRef<null | ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      countRef.current += 1;
      setDisplayCount(countRef.current);

      if (countRef.current >= staleTime) {
        clearInterval(timerRef.current!);
        onTimeout();
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [staleTime, onTimeout]);

  return (
    <p className="flex text-xs gap-0.5 text-slate-500">
      <AlarmClock className="size-4" />
      {displayCount}s
    </p>
  );
};

export default VisualTimer;
