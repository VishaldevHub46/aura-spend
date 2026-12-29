import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-machina font-bold tracking-[0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-(--accent-solid) text-(--accent-ink) hover:bg-(--accent-solid-hover)",
        destructive:
          "bg-(--danger-soft) text-(--danger) hover:bg-(--danger) hover:text-white",
        outline:
          "border border-(--border-strong) bg-(--bg-elevated) text-(--text-primary) hover:bg-(--bg-subtle)",
        secondary:
          "border border-(--border-hairline) bg-(--bg-subtle) text-(--text-primary) hover:bg-(--bg-subtle-hover)",
        ghost:
          "text-(--text-primary) hover:bg-(--bg-subtle) hover:text-(--accent)",
      },
      size: {
        default: "h-10 px-4 py-2 text-[14.5px]",
        sm: "h-8.5 rounded-md px-3.5 text-[13px]",
        lg: "h-11 rounded-xl px-6 text-[15px]",
        icon: "h-9 w-9",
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
 * High-contrast Shadcn + Radix Button with tactile Framer Motion feedback (zero glow overlay).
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
