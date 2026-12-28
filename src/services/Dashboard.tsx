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
  Plus,
  Receipt,
  Settings2,
  SlidersHorizontal,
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
    amount: 2450,
  },
  {
    title: "Bespoke Tailoring Press",
    merchant: "Savile Atelier",
    category: "Lifestyle & Concierge",
    amount: 1490,
  },
];

const DOUGHNUT_COLORS_DARK = ["#6ea0ff", "#e4e4e7", "#71717a", "#3f3f46"];
const DOUGHNUT_COLORS_LIGHT = ["#09090b", "#1d4ed8", "#52525b", "#cbd5e1"];

const WORKSPACE_SECTIONS: ReadonlyArray<{
  id: DashboardSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "telemetry", label: "Telemetry", icon: Activity },
  { id: "ceilings", label: "Ceilings", icon: SlidersHorizontal },
  { id: "ledger", label: "Ledger & Audit", icon: Receipt },
  { id: "preferences", label: "Preferences", icon: Settings2 },
];

const CSV_FORMULA_PREFIX = /^[=+\-@\t\r]/;

function sanitizeCsvField(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return CSV_FORMULA_PREFIX.test(escaped) ? `"'${escaped}"` : `"${escaped}"`;
}

/**
 * Linear / Vercel Minimalist multi-section executive dashboard with user preference studio.
 */
const Dashboard = () => {
  const {
    user,
    colorMode,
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
  const [chartView, setChartView] = useState<"cumulative" | "entries">(
    "cumulative"
  );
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

    let sampleIndex = 0;
    const interval = window.setInterval(() => {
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
      chartView === "cumulative"
        ? chronological.reduce<number[]>((acc, item) => {
            const prev = acc[acc.length - 1] ?? 0;
            acc.push(prev + item.amount);
            return acc;
          }, [])
        : chronological.map((item) => item.amount);

    return {
      labels: labels.length > 0 ? labels : ["Empty"],
      datasets: [
        {
          label:
            chartView === "cumulative" ? "Cumulative Spend" : "Entry Amount",
          data: values.length > 0 ? values : [0],
          borderColor: isLight ? "#1d4ed8" : "#6ea0ff",
          backgroundColor: isLight
            ? "rgba(29, 78, 216, 0.085)"
            : "rgba(110, 160, 255, 0.12)",
          borderWidth: 1.8,
          tension: 0.3,
          fill: true,
          pointRadius: 3.5,
          pointHoverRadius: 5.5,
          pointBackgroundColor: isLight ? "#09090b" : "#6ea0ff",
          pointBorderColor: isLight ? "#ffffff" : "#09090b",
          pointBorderWidth: 1.5,
        },
      ],
    };
  }, [expenses, chartView, isLight]);

  const lineChartOptions = useMemo<ChartOptions<"line">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#09090b" : "#111114",
          titleColor: "#d4d4d8",
          bodyColor: "#ffffff",
          borderColor: isLight ? "#27272a" : "#27272a",
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: (ctx) => {
              const val = typeof ctx.parsed.y === "number" ? ctx.parsed.y : 0;
              return formatCurrency(val);
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: isLight ? "#52525b" : "#8b8b96",
            font: { family: "JetBrains Mono", size: 10 },
          },
        },
        y: {
          grid: {
            color: isLight
              ? "rgba(9, 9, 11, 0.08)"
              : "rgba(255, 255, 255, 0.07)",
          },
          border: { display: false },
          ticks: {
            color: isLight ? "#52525b" : "#8b8b96",
            maxTicksLimit: 5,
            font: { family: "JetBrains Mono", size: 10 },
            callback: (val) => `${currencySymbol}${Math.round(Number(val) / 1000)}k`,
          },
        },
      },
    }),
    [formatCurrency, currencySymbol, isLight]
  );

  const barChartData = useMemo<ChartData<"bar">>(
    () => ({
      labels: categorySummaries.map((c) => c.category.split(" ")[0] ?? c.category),
      datasets: [
        {
          label: "Spent",
          data: categorySummaries.map((c) => c.spent),
          backgroundColor: isLight ? "#09090b" : "#6ea0ff",
          borderRadius: 4,
          barPercentage: 0.48,
        },
        {
          label: "Cap",
          data: categorySummaries.map((c) => c.cap),
          backgroundColor: isLight
            ? "rgba(9, 9, 11, 0.14)"
            : "rgba(161, 161, 170, 0.22)",
          borderRadius: 4,
          barPercentage: 0.48,
        },
      ],
    }),
    [categorySummaries, isLight]
  );

  const barChartOptions = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: isLight ? "#3f3f46" : "#a1a1aa",
            font: { family: "JetBrains Mono", size: 11 },
          },
        },
        tooltip: {
          backgroundColor: isLight ? "#09090b" : "#111114",
          titleColor: "#d4d4d8",
          bodyColor: "#ffffff",
          borderColor: "#27272a",
          borderWidth: 1,
          callbacks: {
            label: (ctx) => {
              const val = typeof ctx.parsed.y === "number" ? ctx.parsed.y : 0;
              return ` ${ctx.dataset.label}: ${formatCurrency(val)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: isLight ? "#52525b" : "#8b8b96",
            font: { family: "JetBrains Mono", size: 10 },
          },
        },
        y: {
          grid: {
            color: isLight
              ? "rgba(9, 9, 11, 0.08)"
              : "rgba(255, 255, 255, 0.07)",
          },
          border: { display: false },
          ticks: {
            color: isLight ? "#52525b" : "#8b8b96",
            font: { family: "JetBrains Mono", size: 10 },
            callback: (val) => `${currencySymbol}${Math.round(Number(val) / 1000)}k`,
          },
        },
      },
    }),
    [formatCurrency, currencySymbol, isLight]
  );

  const doughnutData = useMemo<ChartData<"doughnut">>(
    () => ({
      labels: categorySummaries.map((c) => c.category),
      datasets: [
        {
          data: categorySummaries.map((c) => c.spent),
          backgroundColor: isLight
            ? DOUGHNUT_COLORS_LIGHT
            : DOUGHNUT_COLORS_DARK,
          borderColor: isLight ? "#ffffff" : "#111114",
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    }),
    [categorySummaries, isLight]
  );

  const doughnutOptions = useMemo<ChartOptions<"doughnut">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#09090b" : "#111114",
          titleColor: "#d4d4d8",
          bodyColor: "#ffffff",
          borderColor: "#27272a",
          borderWidth: 1,
          callbacks: {
            label: (ctx) => {
              const val = typeof ctx.parsed === "number" ? ctx.parsed : 0;
              return ` ${formatCurrency(val)}`;
            },
          },
        },
      },
    }),
    [formatCurrency, isLight]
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
    <section className="mx-auto max-w-7xl px-5 pt-6 pb-20 sm:px-8">
      {/* Linear / Vercel Command Topbar */}
      <div className="flex flex-col justify-between gap-4 border-b border-(--border-hairline) pb-5 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-(--text-muted)">
            <span>auraspend</span>
            <span>/</span>
            <span className="text-(--text-secondary)">{user.alias}</span>
            <span>/</span>
            <span className="text-(--accent)">{activeMeta?.label}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary) sm:text-3xl">
              {activeMeta?.label}
            </h1>
            <Badge variant="outline">
              {CURRENCY_META[preferences.currency].label}
            </Badge>
            {watchAlertCount > 0 && (
              <Badge variant="destructive">
                {watchAlertCount} Cap Alert{watchAlertCount > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {preferences.showLiveSimulator && (
            <Button
              type="button"
              variant={liveFeedEnabled ? "default" : "outline"}
              size="sm"
              onClick={() => setLiveFeedEnabled((prev) => !prev)}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{liveFeedEnabled ? "Live Feed On" : "Simulate Live"}</span>
            </Button>
          )}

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
                  <Label htmlFor="dash-merchant">Merchant (optional)</Label>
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

      {/* Linear Two-Pane Workspace Grid */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Navigation Rail */}
        <aside
          aria-label="Dashboard sections"
          className="lg:col-span-3 xl:col-span-2"
        >
          <nav className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:flex-col lg:pb-0">
            {WORKSPACE_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isActive
                      ? "border-(--border-strong) bg-(--bg-subtle) text-(--text-primary)"
                      : "border-transparent text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isActive ? "text-(--accent)" : "text-(--text-muted)"
                      }`}
                    />
                    <span>{sec.label}</span>
                  </span>
                  {sec.id === "ceilings" && watchAlertCount > 0 && (
                    <span className="h-1.5 w-1.5 rounded-full bg-(--danger)" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Linear Summary Card inside Sidebar */}
          <div className="mt-5 hidden rounded-xl border border-(--border-hairline) bg-(--bg-card) p-4 lg:block">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
              Reserve Pulse
            </p>
            <p className="mt-1.5 font-mono text-base font-medium tabular-nums text-(--text-primary)">
              {formatCurrency(remainingBudget)}
            </p>
            <p className="mt-1 text-[11px] text-(--text-secondary)">
              {usedPercent}% of monthly ceiling allocated
            </p>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="min-w-0 lg:col-span-9 xl:col-span-10">
          {activeSection === "overview" && (
            <OverviewSection
              preferences={preferences}
              totalSpent={totalSpent}
              remainingBudget={remainingBudget}
              monthlyBudget={monthlyBudget}
              usedPercent={usedPercent}
              dailyAverage={dailyAverage}
              projectedCycleSpend={projectedCycleSpend}
              expenses={expenses}
              categorySummaries={categorySummaries}
              chartView={chartView}
              onChartViewChange={setChartView}
              lineChartData={lineChartData}
              lineChartOptions={lineChartOptions}
              formatCurrency={formatCurrency}
              onNavigateSection={setActiveSection}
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
              doughnutColors={isLight ? DOUGHNUT_COLORS_LIGHT : DOUGHNUT_COLORS_DARK}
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
