"use client";

import clsx from "clsx";

const TICKS = 20; // each tick = 5%

interface RolloutMeterProps {
  percentage: number;
  size?: "sm" | "md" | "lg";
  markerBucket?: number; // 0-99, draws a marker for a simulated user's bucket
  animate?: boolean;
}

const heightBySize = { sm: "h-3", md: "h-5", lg: "h-8" };
const widthBySize = { sm: "w-[3px]", md: "w-1", lg: "w-1.5" };

export function RolloutMeter({
  percentage,
  size = "md",
  markerBucket,
  animate = true,
}: RolloutMeterProps) {
  const filledTicks = Math.round((percentage / 100) * TICKS);
  const markerTick =
    markerBucket !== undefined ? Math.floor(markerBucket / 5) : undefined;

  return (
    <div className="flex items-end gap-[3px]" role="img" aria-label={`${percentage}% rollout`}>
      {Array.from({ length: TICKS }).map((_, i) => {
        const filled = i < filledTicks;
        const isMarker = markerTick === i;
        return (
          <div key={i} className="relative flex flex-col items-center">
            {isMarker && (
              <span className="absolute -top-2 h-1.5 w-1.5 rounded-full bg-ink-100 ring-2 ring-base-950" />
            )}
            <div
              className={clsx(
                heightBySize[size],
                widthBySize[size],
                "rounded-full origin-bottom transition-colors duration-300",
                filled
                  ? "bg-gradient-to-t from-accent to-accent-bright"
                  : "bg-base-700",
                animate && "animate-tick-fill"
              )}
              style={animate ? { animationDelay: `${i * 12}ms` } : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}
