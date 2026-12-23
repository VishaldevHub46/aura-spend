import { z } from "zod";

export const EXPENSE_CATEGORIES = [
  "Housing & Retainers",
  "Private Dining & Travel",
  "Cloud & Subscriptions",
  "Lifestyle & Concierge",
] as const;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters."),
});

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters)."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters."),
});

export const expenseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter a descriptive entry title."),
  merchant: z.string().trim().optional(),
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
