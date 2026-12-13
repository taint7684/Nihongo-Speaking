import * as React from "react";
import { cn } from "@/lib/utils.js";

const Badge = React.forwardRef(({ className, variant, ...props }, ref) => {
  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variant === "default"
          ? "border-transparent bg-primary text-primary-foreground hover:bg-primary/80"
          : variant === "secondary"
            ? "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80"
            : variant === "destructive"
              ? "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90"
              : variant === "outline"
                ? "border-input bg-background hover:bg-accent hover:text-accent-foreground"
                : "border-transparent bg-primary text-primary-foreground",
        className
      )}
      {...props}
    />
  );
});
Badge.displayName = "Badge";

export { Badge };
