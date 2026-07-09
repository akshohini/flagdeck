"use client";

import { useState } from "react";
import { RolloutMeter } from "./RolloutMeter";

interface RolloutSliderProps {
  value: number;
  onCommit: (value: number) => void;
  disabled?: boolean;
}

export function RolloutSlider({ value, onCommit, disabled }: RolloutSliderProps) {
  const [draft, setDraft] = useState(value);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase tracking-wide text-ink-500">Rollout</span>
        <span className="font-mono text-sm text-ink-100">{draft}%</span>
      </div>
      <RolloutMeter percentage={draft} size="lg" animate={false} />
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={draft}
        disabled={disabled}
        onChange={(e) => setDraft(Number(e.target.value))}
        onMouseUp={() => onCommit(draft)}
        onTouchEnd={() => onCommit(draft)}
        onKeyUp={() => onCommit(draft)}
        className="mt-3 w-full accent-accent disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        aria-label="Rollout percentage"
      />
    </div>
  );
}
