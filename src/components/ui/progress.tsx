import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  indicatorClassName?: string;
  indicatorStyle?: React.CSSProperties;
  markerPct?: number;
}

function Progress({
  value,
  max = 100,
  className,
  indicatorClassName,
  indicatorStyle,
  markerPct,
  ...props
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
      className={cn(
        "relative h-2.5 w-full overflow-hidden rounded-full bg-muted",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "h-full rounded-full bg-accent transition-all duration-300 ease-out",
          indicatorClassName
        )}
        style={{ width: `${pct}%`, ...indicatorStyle }}
      />
      {typeof markerPct === "number" && (
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-[2px] -translate-x-1/2 bg-foreground/75 rounded-full"
          style={{ left: `${Math.max(0, Math.min(100, markerPct))}%` }}
        />
      )}
    </div>
  );
}

export { Progress };
