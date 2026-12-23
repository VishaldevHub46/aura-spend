import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-(--accent-solid) text-(--accent-ink) hover:bg-(--accent-solid-hover)",
        destructive:
          "bg-(--danger-soft) text-(--danger) hover:bg-(--danger) hover:text-white",
        outline:
          "border border-(--border-hairline) bg-(--bg-elevated) text-(--text-primary) hover:border-(--border-strong) hover:bg-(--bg-subtle)",
        secondary:
          "bg-(--bg-subtle) text-(--text-primary) hover:bg-(--bg-subtle-hover)",
        ghost:
          "text-(--text-secondary) hover:bg-(--bg-subtle) hover:text-(--text-primary)",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-sm",
        icon: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Shadcn Button enhanced with crisp Framer Motion tactile spring motion (no glow overlay).
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          ref={ref}
          className={cn(buttonVariants({ variant, size, className }))}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <motion.button
        ref={ref}
        whileHover={{ y: -1.5 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 460, damping: 28 }}
        className={cn(buttonVariants({ variant, size, className }))}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
