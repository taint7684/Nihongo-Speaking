import { Slot } from "@radix-ui/react-slot";
import * as React from "react";
import { cn } from "@/lib/utils.js";

const Button = React.forwardRef(
  ({ asChild, className, variant, size, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-normal rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          variant === "default"
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : variant === "destructive"
              ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              : variant === "outline"
                ? "border border-input bg-background hover:bg-accent hover:text-accent-foreground"
                : variant === "secondary"
                  ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  : variant === "ghost"
                    ? "hover:bg-accent hover:text-accent-foreground"
                    : "bg-primary text-primary-foreground",
          size === "default"
            ? "min-h-11 px-4 py-2"
            : size === "sm"
              ? "min-h-11 rounded-md px-3"
              : size === "lg"
                ? "min-h-11 px-8"
                : "min-h-11 px-4 py-2",
          className,
        )}
        disabled={disabled}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button };
