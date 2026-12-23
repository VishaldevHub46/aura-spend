import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "relative overflow-hidden inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-(--accent-solid) text-(--accent-ink) shadow-[0_8px_24px_-8px_rgba(212,175,106,0.45)] hover:bg-(--accent-solid-hover)",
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
 * Shadcn Button enhanced with Framer Motion tactile spring press and subtle sheen.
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
        whileHover={{ y: -1, scale: 1.01 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 450, damping: 28 }}
        className={cn(
          "group",
          buttonVariants({ variant, size, className })
        )}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {(variant === "default" || variant === undefined) && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
      </motion.button>
    );
  }
);
Button.displayName = "Button";
