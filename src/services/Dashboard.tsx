import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import {
  Activity,
  Download,
  LayoutDashboard,
  Moon,
  Plus,
  Receipt,
  Search,
  Settings2,
  Shield,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  CeilingsSection,
  LedgerSection,
  OverviewSection,
  PreferencesSection,
  TelemetrySection,
  type CategorySummaryRow,
  type MerchantSummaryRow,
} from "../components/dashboard/DashboardSections";
import {
  CURRENCY_META,
  useAppSession,
  type DashboardSectionId,
  type ExpenseCategory,
} from "../context/sessionStore";
import { EXPENSE_CATEGORIES, expenseSchema } from "../lib/validation";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
);

const LIVE_FEED_SAMPLES: ReadonlyArray<{
  title: string;
  merchant: string;
  category: ExpenseCategory;
  amount: number;
}> = [
  {
    title: "Airport Executive Lounge",
    merchant: "Encalm Privé",
    category: "Private Dining & Travel",
    amount: 1850,
  },
  {
    title: "AI Compute & Vector DB",
    merchant: "Cloudflare + OpenAI",
    category: "Cloud & Subscriptions",
    amount: 2400,
  },
  {
    title: "Bespoke Floral & Concierge",
    merchant: "atelier flora",
    category: "Lifestyle & Concierge",
    amount: 1350,
  },
  {
    title: "Workspace Fiber Lease",
    merchant: "Airtel Black",
    category: "Housing & Retainers",
    amount: 1990,
  },
];

const WORKSPACE_SECTIONS: ReadonlyArray<{
  id: DashboardSectionId;
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: "overview",
    label: "Dashboard",
    subtitle: "Executive KPIs, cashflow trajectory, and recent transactions",
    icon: LayoutDashboard,
  },
  {
    id: "telemetry",
    label: "Analytics",
    subtitle: "Burn curves, category allocation mix, and 30-day cycle margin",
    icon: Activity,
  },
  {
    id: "ceilings",
    label: "Budgets",
    subtitle: "Calibrate monthly bucket limits and alert thresholds",
    icon: SlidersHorizontal,
  },
  {
    id: "ledger",
    label: "Transactions",
    subtitle: "Full searchable transaction ledger and CSV audit export",
    icon: Receipt,
  },
  {
    id: "preferences",
    label: "Settings",
    subtitle: "Display currency, density, and workspace visibility toggles",
    icon: Settings2,
  },
];

const DOUGHNUT_COLORS_LIGHT = [
  "#b83c0c",
  "#d97706",
  "#45454d",
  "#71717a",
] as const;

const DOUGHNUT_COLORS_DARK = [
  "#f97316",
  "#fbbf24",
  "#b5aca3",
  "#665c54",
] as const;

/** Neutralize spreadsheet formula triggers before CSV export (CWE-1236). */
function sanitizeCsvField(value: string): string {
  const singleLine = value.replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(singleLine)
    ? `'${singleLine}`
    : singleLine;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Clean white-surface SaaS Admin Dashboard adapted to AuraSpend's private ledger,
 * dual Light/Dark theme palette, Chart.js telemetry, and Firebase persistence.
 */
const Dashboard = () => {
  const {
    user,
    colorMode,
    toggleColorMode,
    monthlyBudget,
    expenses,
    totalSpent,
    remainingBudget,
    preferences,
    updatePreferences,
    updateCategoryCap,
    resetPreferences,
    formatCurrency,
    isQuickAddOpen,
    setQuickAddOpen,
    addExpense,
    removeExpense,
  } = useAppSession();

  const [activeSection, setActiveSection] = useState<DashboardSectionId>(
    () => preferences.defaultSection
  );
  const [liveFeedEnabled, setLiveFeedEnabled] = useState(false);
  const [chartView, setChartView] = useState<
    "cumulative" | "entries" | "comparison"
  >("cumulative");
  const [ledgerTab, setLedgerTab] = useState<"all" | "retainers" | "living">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Modal Form State
  const [title, setTitle] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>(
    "Private Dining & Travel"
  );
  const [amountInput, setAmountInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!liveFeedEnabled) return;

    const MAX_LIVE_SIM_TICKS = 6;
    let sampleIndex = 0;
    const interval = window.setInterval(() => {
      if (sampleIndex >= MAX_LIVE_SIM_TICKS) {
        window.clearInterval(interval);
        setLiveFeedEnabled(false);
        return;
      }
      const next = LIVE_FEED_SAMPLES[sampleIndex % LIVE_FEED_SAMPLES.length];
      sampleIndex += 1;
      if (next) {
        addExpense(next);
      }
    }, 5500);

    return () => window.clearInterval(interval);
  }, [liveFeedEnabled, addExpense]);

  const isLight = colorMode === "light";
  const currencySymbol = CURRENCY_META[preferences.currency].symbol;
  const usedPercent = Math.min(
    100,
    Math.round((totalSpent / Math.max(1, monthlyBudget)) * 100)
  );
  const dailyAverage = Math.round(totalSpent / 18);
  const projectedCycleSpend = dailyAverage * 30;
  const doughnutColors = isLight ? DOUGHNUT_COLORS_LIGHT : DOUGHNUT_COLORS_DARK;

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((item) => {
      if (ledgerTab === "retainers") {
        if (
          item.category !== "Housing & Retainers" &&
          item.category !== "Cloud & Subscriptions"
        ) {
          return false;
        }
      } else if (ledgerTab === "living") {
        if (
          item.category !== "Private Dining & Travel" &&
          item.category !== "Lifestyle & Concierge"
        ) {
          return false;
        }
      }

      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.merchant.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [expenses, ledgerTab, categoryFilter, searchQuery]);

  const recentExpenses = useMemo(
    () => filteredExpenses.slice(0, 6),
    [filteredExpenses]
  );

  const categorySummaries = useMemo<CategorySummaryRow[]>(() => {
    return EXPENSE_CATEGORIES.map((cat) => {
      const cap = preferences.categoryCaps[cat];
      const spent = expenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0);
      const utilizationPct = Math.min(
        100,
        Math.round((spent / Math.max(1, cap)) * 100)
      );
      const status: CategorySummaryRow["status"] =
        spent >= cap
          ? "exceeded"
          : utilizationPct >= preferences.alertThresholdPct
            ? "watch"
            : "nominal";

      return { category: cat, cap, spent, utilizationPct, status };
    });
  }, [expenses, preferences.categoryCaps, preferences.alertThresholdPct]);

  const topMerchants = useMemo<MerchantSummaryRow[]>(() => {
    const map = new Map<string, { count: number; spent: number }>();
    for (const item of expenses) {
      const existing = map.get(item.merchant);
      if (existing) {
        existing.count += 1;
        existing.spent += item.amount;
      } else {
        map.set(item.merchant, { count: 1, spent: item.amount });
      }
    }

    return [...map.entries()]
      .map(([merchantName, stats]) => ({
        merchant: merchantName,
        count: stats.count,
        spent: stats.spent,
        sharePct: Math.min(
          100,
          Math.round((stats.spent / Math.max(1, totalSpent)) * 100)
        ),
      }))
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 5);
  }, [expenses, totalSpent]);

  const watchAlertCount = useMemo(
    () => categorySummaries.filter((c) => c.status !== "nominal").length,
    [categorySummaries]
  );

  const lineChartData = useMemo<ChartData<"line">>(() => {
    const chronological = [...expenses].reverse();
    const labels = chronological.map((e) =>
      e.title.length > 14 ? `${e.title.slice(0, 14)}…` : e.title
    );

    const values =
      chartView === "entries"
        ? chronological.map((item) => item.amount)
        : chronological.reduce<number[]>((acc, item) => {
            const prev = acc[acc.length - 1] ?? 0;
            acc.push(prev + item.amount);
            return acc;
          }, []);

    return {
      labels,
      datasets: [
        {
          label:
            chartView === "entries" ? "Entry Amount" : "Cumulative Outflow",
          data: values,
          borderColor: isLight ? "#b83c0c" : "#fb923c",
          backgroundColor: isLight
            ? "rgba(184, 60, 12, 0.1)"
            : "rgba(251, 146, 60, 0.14)",
          borderWidth: 2.25,
          fill: true,
          tension: 0.34,
          pointRadius: 3.5,
          pointHoverRadius: 5.5,
          pointBackgroundColor: isLight ? "#fcfcfb" : "#120f0d",
          pointBorderColor: isLight ? "#b83c0c" : "#fb923c",
          pointBorderWidth: 2,
        },
      ],
    };
  }, [expenses, chartView, isLight]);

  const barChartData = useMemo<ChartData<"bar">>(
    () => ({
      labels: categorySummaries.map((c) => c.category.split(" ")[0] ?? c.category),
      datasets: [
        {
          label: "Spent",
          data: categorySummaries.map((c) => c.spent),
          backgroundColor: isLight ? "#b83c0c" : "#fb923c",
          borderRadius: 6,
          barPercentage: 0.56,
        },
        {
          label: "Configured Cap",
          data: categorySummaries.map((c) => c.cap),
          backgroundColor: isLight
            ? "rgba(148, 163, 184, 0.38)"
            : "rgba(161, 161, 170, 0.24)",
          borderRadius: 6,
          barPercentage: 0.56,
        },
      ],
    }),
    [categorySummaries, isLight]
  );

  const doughnutData = useMemo<ChartData<"doughnut">>(
    () => ({
      labels: categorySummaries.map((c) => c.category),
      datasets: [
        {
          data: categorySummaries.map((c) => Math.max(1, c.spent)),
          backgroundColor: [...doughnutColors],
          borderColor: isLight ? "#f8fafc" : "#111114",
          borderWidth: 3,
          hoverOffset: 4,
        },
      ],
    }),
    [categorySummaries, doughnutColors, isLight]
  );

  const lineChartOptions = useMemo<ChartOptions<"line">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#0f172a" : "#18181c",
          titleColor: "#f8fafc",
          bodyColor: "#e2e8f0",
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => formatCurrency(Number(ctx.parsed.y ?? 0)),
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: isLight ? "#64748b" : "#a1a1aa",
            font: { size: 11 },
            maxRotation: 0,
            autoSkip: true,
          },
        },
        y: {
          border: { display: false },
          grid: {
            color: isLight
              ? "rgba(15, 23, 42, 0.08)"
              : "rgba(255, 255, 255, 0.07)",
          },
          ticks: {
            color: isLight ? "#64748b" : "#a1a1aa",
            font: { size: 11 },
            callback: (val) => formatCurrency(Number(val)),
          },
        },
      },
    }),
    [isLight, formatCurrency]
  );

  const barChartOptions = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#0f172a" : "#18181c",
          titleColor: "#f8fafc",
          bodyColor: "#e2e8f0",
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) =>
              `${ctx.dataset.label ?? ""}: ${formatCurrency(Number(ctx.parsed.y ?? 0))}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: isLight ? "#64748b" : "#a1a1aa",
            font: { size: 11 },
          },
        },
        y: {
          border: { display: false },
          grid: {
            color: isLight
              ? "rgba(15, 23, 42, 0.08)"
              : "rgba(255, 255, 255, 0.07)",
          },
          ticks: {
            color: isLight ? "#64748b" : "#a1a1aa",
            font: { size: 11 },
            callback: (val) => formatCurrency(Number(val)),
          },
        },
      },
    }),
    [isLight, formatCurrency]
  );

  const doughnutOptions = useMemo<ChartOptions<"doughnut">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#0f172a" : "#18181c",
          titleColor: "#f8fafc",
          bodyColor: "#e2e8f0",
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => formatCurrency(Number(ctx.parsed ?? 0)),
          },
        },
      },
    }),
    [isLight, formatCurrency]
  );

  const handleAddExpense = (event: FormEvent) => {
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
        parsed.error.issues[0]?.message ?? "Check entry fields and try again."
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
    setQuickAddOpen(false);
  };

  const handleExportCsv = () => {
    const header = `Title,Merchant,Category,Date,Amount_${preferences.currency}\n`;
    const rows = filteredExpenses
      .map(
        (e) =>
          `${sanitizeCsvField(e.title)},${sanitizeCsvField(e.merchant)},${sanitizeCsvField(e.category)},${sanitizeCsvField(e.dateLabel)},${e.amount}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `auraspend-ledger-${preferences.currency.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const activeMeta =
    WORKSPACE_SECTIONS.find((s) => s.id === activeSection) ??
    WORKSPACE_SECTIONS[0];

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-5 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Left Persistent Admin Sidebar */}
        <aside className="w-full shrink-0 lg:sticky lg:top-22 lg:w-64">
          <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-4 shadow-xs">
            {/* Confidential Vault Profile Strip */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--accent)/12 text-(--accent)">
                  <Shield className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate whitespace-nowrap font-zen text-[13px] leading-tight font-normal tracking-[0.01em] text-(--text-primary)">
                    Aura Spend
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-wider text-(--accent)">
                    Vault {user.alias}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="shrink-0 font-mono text-[10px]">
                {preferences.currency}
              </Badge>
            </div>

            {/* Navigation Menu */}
            <nav
              aria-label="Dashboard sections"
              className="mt-4 grid grid-cols-1 gap-1.5 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-1"
            >
              {WORKSPACE_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left font-machina text-[12.5px] font-semibold transition-colors ${
                      isActive
                        ? "border border-(--accent)/25 bg-(--accent)/12 text-(--accent)"
                        : "border border-transparent text-(--text-secondary) hover:bg-(--bg-canvas) hover:text-(--text-primary)"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="whitespace-nowrap">{sec.label}</span>
                    </span>
                    {sec.id === "ceilings" && watchAlertCount > 0 && (
                      <span className="rounded-full bg-(--danger-soft) px-1.5 py-0.5 font-mono text-[10px] font-semibold text-(--danger)">
                        {watchAlertCount}
                      </span>
                    )}
                    {sec.id === "ledger" && (
                      <span className="rounded-full border border-(--border-hairline) px-1.5 py-0.5 font-mono text-[10px] text-(--text-muted)">
                        {expenses.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Sidebar Runway & Live Simulator Widget (visible across mobile & desktop) */}
            <div className="mt-4 space-y-3 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-3.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-sans font-semibold uppercase tracking-[0.06em] text-(--text-secondary)">
                  Cycle Runway
                </span>
                <span className="font-sans font-semibold tabular-nums text-(--accent)">
                  {usedPercent}%
                </span>
              </div>
              <Progress
                value={usedPercent}
                indicatorClassName={
                  usedPercent >= 95 ? "bg-(--danger)" : undefined
                }
              />
              <p className="font-sans text-xs font-medium tabular-nums text-(--text-primary)">
                {formatCurrency(remainingBudget)} remaining
              </p>

              {preferences.showLiveSimulator && (
                <button
                  type="button"
                  onClick={() => setLiveFeedEnabled((prev) => !prev)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] font-medium transition-colors ${
                    liveFeedEnabled
                      ? "border-(--accent)/30 bg-(--accent)/12 text-(--accent)"
                      : "border-(--border-hairline) bg-(--bg-card) text-(--text-secondary) hover:text-(--text-primary)"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5" />
                    {liveFeedEnabled ? "Live Feed Active" : "Simulate Live"}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      liveFeedEnabled
                        ? "animate-pulse bg-(--accent)"
                        : "bg-(--text-muted)/40"
                    }`}
                  />
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Right Main Admin Content Column */}
        <div className="min-w-0 flex-1 space-y-6">
          {/* Top White Admin Utility Header */}
          <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) px-5 py-4 shadow-xs">
            <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
              <div className="min-w-0 space-y-1">
                <p className="font-zen text-[10px] leading-none font-normal tracking-[0.09em] text-(--accent) uppercase">
                  Workspace Section
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-(--text-primary) sm:text-[26px]">
                    {activeMeta?.label}
                  </h1>
                  <Badge variant="outline">
                    {CURRENCY_META[preferences.currency].label}
                  </Badge>
                  {watchAlertCount > 0 && (
                    <Badge variant="destructive">
                      {watchAlertCount} Cap Alert
                      {watchAlertCount > 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-(--text-secondary)">
                  {activeMeta?.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Inline Quick Search */}
                <div className="relative w-full sm:w-56 sm:flex-none">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-muted)" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ledger..."
                    className="h-9 pr-7 pl-8 text-xs"
                    aria-label="Search dashboard transactions"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2 -translate-y-1/2 text-(--text-muted) hover:text-(--text-primary)"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {preferences.showLiveSimulator && (
                  <Button
                    type="button"
                    variant={liveFeedEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => setLiveFeedEnabled((prev) => !prev)}
                    className="lg:hidden"
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>{liveFeedEnabled ? "Live On" : "Simulate"}</span>
                  </Button>
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={toggleColorMode}
                  aria-label={
                    isLight ? "Switch to dark mode" : "Switch to light mode"
                  }
                >
                  {isLight ? (
                    <Moon className="h-3.5 w-3.5" />
                  ) : (
                    <Sun className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {isLight ? "Dark" : "Light"}
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExportCsv}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </Button>

                <Dialog open={isQuickAddOpen} onOpenChange={setQuickAddOpen}>
                  <DialogTrigger asChild>
                    <Button id="quick-add" type="button" size="sm">
                      <Plus className="h-3.5 w-3.5" />
                      <span>Record Expense</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Record an Expense</DialogTitle>
                      <DialogDescription>
                        Updates your live cashflow analytics and category ceilings immediately.
                      </DialogDescription>
                    </DialogHeader>

                    <form
                      onSubmit={handleAddExpense}
                      noValidate
                      className="mt-4 space-y-4"
                    >
                      <div className="space-y-1.5">
                        <Label htmlFor="dash-title">Title</Label>
                        <Input
                          id="dash-title"
                          placeholder="e.g. Executive lounge or Fiber bill"
                          value={title}
                          onChange={(e) => {
                            setTitle(e.target.value);
                            if (formError) setFormError(null);
                          }}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="dash-merchant">
                          Merchant (optional)
                        </Label>
                        <Input
                          id="dash-merchant"
                          placeholder="e.g. Taj, AWS, Uber"
                          value={merchant}
                          onChange={(e) => setMerchant(e.target.value)}
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label>Category</Label>
                          <Select
                            value={category}
                            onValueChange={(val) =>
                              setCategory(val as ExpenseCategory)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {EXPENSE_CATEGORIES.map((opt) => (
                                <SelectItem key={opt} value={opt}>
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="dash-amount">
                            Amount ({currencySymbol})
                          </Label>
                          <Input
                            id="dash-amount"
                            type="number"
                            min={1}
                            placeholder="1250"
                            className="font-mono"
                            value={amountInput}
                            onChange={(e) => {
                              setAmountInput(e.target.value);
                              if (formError) setFormError(null);
                            }}
                          />
                        </div>
                      </div>

                      {formError && (
                        <p
                          role="alert"
                          className="rounded-lg border border-(--danger)/30 bg-(--danger-soft) px-3 py-2 text-xs text-(--danger)"
                        >
                          {formError}
                        </p>
                      )}

                      <div className="flex justify-end gap-2 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setQuickAddOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit">Add to Ledger</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Active Workspace Route Content */}
          {activeSection === "overview" && (
            <OverviewSection
              preferences={preferences}
              totalSpent={totalSpent}
              remainingBudget={remainingBudget}
              monthlyBudget={monthlyBudget}
              usedPercent={usedPercent}
              dailyAverage={dailyAverage}
              projectedCycleSpend={projectedCycleSpend}
              watchAlertCount={watchAlertCount}
              expenses={expenses}
              recentExpenses={recentExpenses}
              categorySummaries={categorySummaries}
              topMerchants={topMerchants}
              doughnutColors={doughnutColors}
              chartView={chartView}
              onChartViewChange={setChartView}
              lineChartData={lineChartData}
              lineChartOptions={lineChartOptions}
              barChartData={barChartData}
              barChartOptions={barChartOptions}
              doughnutData={doughnutData}
              doughnutOptions={doughnutOptions}
              formatCurrency={formatCurrency}
              onNavigateSection={setActiveSection}
              onRemoveExpense={removeExpense}
            />
          )}

          {activeSection === "telemetry" && (
            <TelemetrySection
              chartView={chartView}
              onChartViewChange={setChartView}
              lineChartData={lineChartData}
              lineChartOptions={lineChartOptions}
              barChartData={barChartData}
              barChartOptions={barChartOptions}
              doughnutData={doughnutData}
              doughnutOptions={doughnutOptions}
              categorySummaries={categorySummaries}
              doughnutColors={doughnutColors}
              dailyAverage={dailyAverage}
              projectedCycleSpend={projectedCycleSpend}
              monthlyBudget={monthlyBudget}
              expenses={expenses}
              formatCurrency={formatCurrency}
            />
          )}

          {activeSection === "ceilings" && (
            <CeilingsSection
              categorySummaries={categorySummaries}
              alertThresholdPct={preferences.alertThresholdPct}
              onUpdateCategoryCap={updateCategoryCap}
              formatCurrency={formatCurrency}
            />
          )}

          {activeSection === "ledger" && (
            <LedgerSection
              filteredExpenses={filteredExpenses}
              ledgerTab={ledgerTab}
              onLedgerTabChange={setLedgerTab}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              density={preferences.density}
              onExportCsv={handleExportCsv}
              onRemoveExpense={removeExpense}
              formatCurrency={formatCurrency}
            />
          )}

          {activeSection === "preferences" && (
            <PreferencesSection
              preferences={preferences}
              onUpdatePreferences={updatePreferences}
              onResetPreferences={resetPreferences}
              formatCurrency={formatCurrency}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
