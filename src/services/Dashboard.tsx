import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Plus, Receipt, Trash2 } from "lucide-react";
import {
  CATEGORY_BUDGETS,
  useAppSession,
  type ExpenseCategory,
} from "../context/sessionStore";
import { EXPENSE_CATEGORIES, expenseSchema } from "../lib/validation";

/**
 * Authenticated Executive Expense Dashboard (protected behind authentication).
 * Uses Zod schema validation on new entries and integer-rupee currency math.
 */
const Dashboard = () => {
  const {
    user,
    monthlyBudget,
    expenses,
    totalSpent,
    remainingBudget,
    addExpense,
    removeExpense,
  } = useAppSession();

  const [title, setTitle] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>(
    "Private Dining & Travel"
  );
  const [amountInput, setAmountInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const usedPercent = Math.min(
    100,
    Math.round((totalSpent / monthlyBudget) * 100)
  );

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    const numericAmount = Number(amountInput);
    const parsed = expenseSchema.safeParse({
      title,
      merchant,
      category,
      amount: numericAmount,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Check the entry fields and try again."
      );
      return;
    }

    setFormError(null);
    addExpense({
      title: parsed.data.title,
      merchant: parsed.data.merchant || "Private Card",
      category: parsed.data.category,
      amount: Math.round(parsed.data.amount),
    });
    setTitle("");
    setMerchant("");
    setAmountInput("");
  };

  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-8 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
            Active Cycle · {user.name}
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
            Executive{" "}
            <span className="font-serif italic font-normal text-[var(--accent)]">
              Ledger
            </span>
          </h1>
        </div>
        <div className="font-mono text-xs text-[var(--text-secondary)]">
          {expenses.length} recorded entries
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6"
        >
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Safe-to-Spend Reserve
          </p>
          <p className="mt-3 font-serif text-4xl font-medium tabular-nums text-[var(--text-primary)]">
            ₹{remainingBudget.toLocaleString("en-IN")}
          </p>
          <p className="mt-1.5 text-xs text-[var(--accent)]">
            {100 - usedPercent}% of monthly ceiling remaining
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6"
        >
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Total Outflow
          </p>
          <p className="mt-3 font-serif text-4xl font-medium tabular-nums text-[var(--text-primary)]">
            ₹{totalSpent.toLocaleString("en-IN")}
          </p>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            Across {expenses.length} verified entries
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6"
        >
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Monthly Ceiling
            </p>
            <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
              {usedPercent}%
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-medium tabular-nums text-[var(--text-primary)]">
            ₹{monthlyBudget.toLocaleString("en-IN")}
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle-hover)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent-solid)] to-[var(--accent-bright)] transition-all duration-300"
              style={{ width: `${usedPercent}%` }}
            />
          </div>
        </motion.div>
      </div>

      {/* Main Split */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
              <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                Transaction Ledger
              </h2>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                INR (₹)
              </span>
            </div>

            {expenses.length === 0 ? (
              <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
                No entries logged for this cycle yet. Record your first expense
                using the panel on the right.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {expenses.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--accent)]">
                        <Receipt className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[var(--text-secondary)]">
                          {item.merchant} · {item.category} · {item.dateLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                        ₹{item.amount.toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeExpense(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
            <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              Category Ceilings
            </h2>
            <div className="mt-5 space-y-4">
              {CATEGORY_BUDGETS.map((budget) => {
                const spent = expenses
                  .filter((e) => e.category === budget.category)
                  .reduce((sum, e) => sum + e.amount, 0);
                const ratio = Math.min(
                  100,
                  Math.round((spent / budget.cap) * 100)
                );
                return (
                  <div key={budget.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-primary)]">
                        {budget.category}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                        ₹{spent.toLocaleString("en-IN")}{" "}
                        <span className="text-[var(--text-muted)]">
                          / ₹{budget.cap.toLocaleString("en-IN")}
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle-hover)]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          ratio > 90
                            ? "bg-[var(--danger)]"
                            : ratio > 70
                              ? "bg-[var(--warning)]"
                              : "bg-gradient-to-r from-[var(--accent-solid)] to-[var(--accent-bright)]"
                        }`}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Zod-Validated Expense Entry */}
        <div
          id="quick-add"
          className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 shadow-[inset_0_1px_0_rgba(212,175,106,0.14)] lg:col-span-5 lg:sticky lg:top-24"
        >
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--accent)]">
            New Entry
          </p>
          <h2 className="mt-1 text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Record an expense
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Updates safe-to-spend reserve and category caps immediately.
          </p>

          <form onSubmit={handleAdd} noValidate className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="exp-title"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Title
              </label>
              <input
                id="exp-title"
                type="text"
                placeholder="e.g. Private lounge or Fiber bill"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-elevated)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="exp-merchant"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Merchant (optional)
              </label>
              <input
                id="exp-merchant"
                type="text"
                placeholder="e.g. Taj, AWS, Uber"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-elevated)] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="exp-category"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Category
                </label>
                <select
                  id="exp-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ExpenseCategory)
                  }
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {EXPENSE_CATEGORIES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="exp-amount"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Amount (₹)
                </label>
                <input
                  id="exp-amount"
                  type="number"
                  min={1}
                  placeholder="1250"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-elevated)] focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-2 text-xs text-[var(--danger)]"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-solid)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-solid-hover)] active:scale-[0.99]"
            >
              <Plus className="h-4 w-4 stroke-[2.25]" />
              <span>Add to ledger</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
