import * as React from "react";
import { cn } from "@/lib/utils.js";

export function MicButton({ className, onClick, recording, "aria-label": ariaLabel, ...props }) {
  return (
    <button
      className={cn(
        "relative min-w-[72px] min-h-[72px] rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        recording
          ? "bg-destructive text-destructive-foreground shadow-[0_0_0_10px_rgba(239,68,68,0.25)]"
          : "bg-primary text-primary-foreground shadow-lg",
        className
      )}
      onClick={onClick}
      aria-label={ariaLabel}
      {...props}
    >
      <span className="absolute inset-0 flex items-center justify-center">
        {recording ? (
          <svg className="w-8 h-8 animate-pulse" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 18.5l-5-5-5 5" />
          </svg>
        ) : (
          <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-6m0 6v6m0-13.5V6m0 0c0-2.081 1.23-3.868 3-4.627m3 4.627c1.77.759 3 2.546 3 4.627m-3 4.627v10.5a3 3 0 11-6 0V6m0 0c0-2.081 1.23-3.868 3-4.627M9 18l3-3 3 3" />
          </svg>
        )}
      </span>
    </button>
  );
}
