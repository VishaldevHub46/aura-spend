import { z } from "zod";

export const EXPENSE_CATEGORIES = [
  "Housing & Retainers",
  "Private Dining & Travel",
  "Cloud & Subscriptions",
  "Lifestyle & Concierge",
] as const;

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password cannot exceed 128 characters.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.");

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password cannot exceed 128 characters."),
});

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter an account label (at least 2 characters).")
    .max(48, "Keep label under 48 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  password: strongPasswordSchema,
});

export const expenseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter a descriptive entry title (min 2 chars).")
    .max(80, "Keep entry title under 80 characters."),
  merchant: z
    .string()
    .trim()
    .max(60, "Keep merchant name under 60 characters.")
    .refine(
      (val) => val.length === 0 || val.length >= 2,
      "Merchant must be at least 2 characters when provided."
    )
    .optional(),
  category: z.enum(EXPENSE_CATEGORIES),
  amount: z
    .number({ error: "Enter a valid numeric amount." })
    .finite("Amount must be finite.")
    .positive("Amount must be greater than zero.")
    .max(10_000_000, "Amount exceeds single-entry limit."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ExpenseFormInput = z.infer<typeof expenseSchema>;
