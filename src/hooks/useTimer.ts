"use client";

import { useEffect, useMemo, useState } from "react";

interface TimerState {
  secondsLeft: number;
  progress: number;
  isComplete: boolean;
}

export function useTimer(endsAt?: string | null, totalSeconds = 30): TimerState {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  return useMemo(() => {
    if (!endsAt) {
      return { secondsLeft: totalSeconds, progress: 1, isComplete: false };
    }

    const end = new Date(endsAt).getTime();
    const secondsLeft = Math.max(0, Math.ceil((end - now) / 1000));
    return {
      secondsLeft,
      progress: Math.max(0, Math.min(1, secondsLeft / totalSeconds)),
      isComplete: secondsLeft === 0,
    };
  }, [endsAt, now, totalSeconds]);
}
