import React, { useEffect, useRef, useState } from 'react';

interface CountUpNumberProps {
  value: number;
  durationMs?: number;
  className?: string;
}

export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  durationMs = 700,
  className = '',
}) => {
  const [displayVal, setDisplayVal] = useState<number>(0);
  const prevRef = useRef<number>(0);

  useEffect(() => {
    const startVal = prevRef.current;
    const targetVal = Number.isFinite(value) ? value : 0;
    if (startVal === targetVal) {
      setDisplayVal(targetVal);
      return;
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (targetVal - startVal) * eased;
      const rounded = Number.isInteger(targetVal)
        ? Math.round(current)
        : Number(current.toFixed(2));
      setDisplayVal(rounded);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = targetVal;
        setDisplayVal(targetVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  return <span className={className}>{displayVal.toLocaleString('id-ID')}</span>;
};
