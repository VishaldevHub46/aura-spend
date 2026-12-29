import { Bar, Doughnut, Line } from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Receipt,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  CURRENCY_META,
  type CurrencyCode,
  type DashboardPreferences,
  type DashboardSectionId,
  type ExpenseCategory,
  type ExpenseEntry,
  type LedgerDensity,
} from "../../context/sessionStore";
import { EXPENSE_CATEGORIES } from "../../lib/validation";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Progress } from "../ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Slider } from "../ui/slider";
import { Switch } from "../ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";

export interface CategorySummaryRow {
  category: ExpenseCategory;
  cap: number;
  spent: number;
  utilizationPct: number;
  status: "nominal" | "watch" | "exceeded";
}

export interface MerchantSummaryRow {
  merchant: string;
  count: number;
  spent: number;
  sharePct: number;
}

function getCategoryBadge(status: CategorySummaryRow["status"]) {
  if (status === "exceeded") {
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertTriangle className="h-3 w-3" />
        Exceeded
      </Badge>
    );
  }
  if (status === "watch") {
    return <Badge variant="default">Near Cap</Badge>;
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <CheckCircle2 className="h-3 w-3 text-(--accent)" />
      Nominal
    </Badge>
  );
}

interface AuditEntryCardListProps {
  entries: ExpenseEntry[];
  emptyMessage: string;
  formatCurrency: (val: number) => string;
  onRemoveExpense: (id: string) => void;
  wrapperClassName: string;
}

/**
 * Shared responsive mobile stacked Audit Trail / Ledger entry list rendered on narrow viewports
 * so title, billing amount, merchant, date, category, and delete control fit without scrolling sideways.
 */
function AuditEntryCardList({
  entries,
  emptyMessage,
  formatCurrency,
  onRemoveExpense,
  wrapperClassName,
}: AuditEntryCardListProps) {
  return (
    <div className={wrapperClassName}>
      {entries.length === 0 ? (
        <p className="px-4 py-10 text-center font-sans text-xs font-medium uppercase tracking-[0.04em] text-(--text-secondary)">
          {emptyMessage}
        </p>
      ) : (
        entries.map((entry) => (
          <div
            key={entry.id}
            className="space-y-2 px-4 py-3.5 transition-colors hover:bg-(--bg-subtle-hover)"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="font-sans text-[12.5px] leading-snug font-semibold uppercase tracking-[0.03em] text-(--text-primary)">
                {entry.title}
              </span>
              <span className="shrink-0 font-sans text-[13px] font-semibold uppercase tabular-nums tracking-[0.02em] text-(--text-primary)">
                {formatCurrency(entry.amount)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="font-sans text-[10px] font-semibold uppercase tracking-[0.04em]"
                >
                  {entry.category}
                </Badge>
                <span className="font-sans text-[11px] font-medium uppercase tracking-[0.03em] text-(--text-secondary)">
                  {entry.merchant} · {entry.dateLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRemoveExpense(entry.id)}
                aria-label={`Remove ${entry.title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-(--text-secondary) transition-colors hover:bg-(--danger-soft) hover:text-(--danger)"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

interface OverviewSectionProps {
  preferences: DashboardPreferences;
  totalSpent: number;
  remainingBudget: number;
  monthlyBudget: number;
  usedPercent: number;
  dailyAverage: number;
  projectedCycleSpend: number;
  watchAlertCount: number;
  expenses: ExpenseEntry[];
  recentExpenses: ExpenseEntry[];
  categorySummaries: CategorySummaryRow[];
  topMerchants: MerchantSummaryRow[];
  doughnutColors: readonly string[];
  chartView: "cumulative" | "entries" | "comparison";
  onChartViewChange: (v: "cumulative" | "entries" | "comparison") => void;
  lineChartData: ChartData<"line">;
  lineChartOptions: ChartOptions<"line">;
  barChartData: ChartData<"bar">;
  barChartOptions: ChartOptions<"bar">;
  doughnutData: ChartData<"doughnut">;
  doughnutOptions: ChartOptions<"doughnut">;
  formatCurrency: (val: number) => string;
  onNavigateSection: (section: DashboardSectionId) => void;
  onRemoveExpense: (id: string) => void;
}

/**
 * White-surface SaaS Admin Overview view adapted to AuraSpend ledger metrics:
 * 4 KPI cards, primary cashflow curve/comparison + category allocation mix,
 * recent transactions data table, and top merchant breakdown.
 */
export function OverviewSection({
  preferences,
  totalSpent,
  remainingBudget,
  monthlyBudget,
  usedPercent,
  dailyAverage,
  projectedCycleSpend,
  watchAlertCount,
  expenses,
  recentExpenses,
  categorySummaries,
  topMerchants,
  doughnutColors,
  chartView,
  onChartViewChange,
  lineChartData,
  lineChartOptions,
  barChartData,
  barChartOptions,
  doughnutData,
  doughnutOptions,
  formatCurrency,
  onNavigateSection,
  onRemoveExpense,
}: OverviewSectionProps) {
  const showChartsRow =
    preferences.showVelocityChart || preferences.showCategoryPanel;
  const reserveHealthy = remainingBudget >= 0;

  return (
    <div className="space-y-6">
      {/* Row 1: 4 Admin KPI Cards */}
      {preferences.showForecastCards && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-5 shadow-xs transition-colors hover:border-(--border-strong)">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-zen text-[10px] leading-none font-normal tracking-[0.06em] text-(--accent) uppercase">
                  Outflow
                </p>
                <p className="mt-0.5 font-machina text-xs font-medium text-(--text-secondary)">
                  Total Spent
                </p>
                <p className="mt-2 font-editorial text-2xl font-bold tabular-nums tracking-tight text-(--text-primary) sm:text-[28px]">
                  {formatCurrency(totalSpent)}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--border-hairline) bg-(--accent)/10 text-(--accent)">
                <Wallet className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-(--border-hairline) pt-3 text-xs">
              <span className="inline-flex items-center gap-1 font-sans font-semibold text-(--accent)">
                <ArrowUpRight className="h-3.5 w-3.5" />
                {usedPercent}% used
              </span>
              <span className="font-sans text-[11.5px] font-medium tabular-nums text-(--text-secondary)">
                of {formatCurrency(monthlyBudget)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-5 shadow-xs transition-colors hover:border-(--border-strong)">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-zen text-[10px] leading-none font-normal tracking-[0.06em] text-(--accent) uppercase">
                  Reserve
                </p>
                <p className="mt-0.5 font-machina text-xs font-medium text-(--text-secondary)">
                  Safe-to-Spend
                </p>
                <p className="mt-2 font-editorial text-2xl font-bold tabular-nums tracking-tight text-(--text-primary) sm:text-[28px]">
                  {formatCurrency(remainingBudget)}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--border-hairline) ${
                  reserveHealthy
                    ? "bg-(--accent)/10 text-(--accent)"
                    : "bg-(--danger-soft) text-(--danger)"
                }`}
              >
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-(--border-hairline) pt-3 text-xs">
              <span
                className={`inline-flex items-center gap-1 font-sans font-semibold ${
                  reserveHealthy ? "text-(--accent)" : "text-(--danger)"
                }`}
              >
                {reserveHealthy ? (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                {reserveHealthy ? "Protected" : "Over Cap"}
              </span>
              <span className="font-sans text-[11.5px] font-medium tabular-nums text-(--text-secondary)">
                {Math.max(0, 100 - usedPercent)}% runway
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-5 shadow-xs transition-colors hover:border-(--border-strong)">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-zen text-[10px] leading-none font-normal tracking-[0.06em] text-(--accent) uppercase">
                  Velocity
                </p>
                <p className="mt-0.5 font-machina text-xs font-medium text-(--text-secondary)">
                  Daily Burn Rate
                </p>
                <p className="mt-2 font-editorial text-2xl font-bold tabular-nums tracking-tight text-(--text-primary) sm:text-[28px]">
                  {formatCurrency(dailyAverage)}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--border-hairline) bg-(--bg-canvas) text-(--text-primary)">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-(--border-hairline) pt-3 text-xs">
              <span className="font-sans font-medium text-(--text-secondary)">
                30d pace
              </span>
              <span className="font-sans text-[11.5px] font-medium tabular-nums text-(--text-secondary)">
                {formatCurrency(projectedCycleSpend)} proj.
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-5 shadow-xs transition-colors hover:border-(--border-strong)">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-zen text-[10px] leading-none font-normal tracking-[0.06em] text-(--accent) uppercase">
                  Ledger
                </p>
                <p className="mt-0.5 font-machina text-xs font-medium text-(--text-secondary)">
                  Recorded Entries
                </p>
                <p className="mt-2 font-editorial text-2xl font-bold tabular-nums tracking-tight text-(--text-primary) sm:text-[28px]">
                  {expenses.length}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--border-hairline) ${
                  watchAlertCount > 0
                    ? "bg-(--danger-soft) text-(--danger)"
                    : "bg-(--bg-canvas) text-(--text-primary)"
                }`}
              >
                <Receipt className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-(--border-hairline) pt-3 text-xs">
              <span
                className={`font-sans font-semibold ${
                  watchAlertCount > 0
                    ? "text-(--danger)"
                    : "text-(--text-secondary)"
                }`}
              >
                {watchAlertCount > 0
                  ? `${watchAlertCount} Cap Alert${watchAlertCount > 1 ? "s" : ""}`
                  : "Ceilings Healthy"}
              </span>
              <button
                type="button"
                onClick={() => onNavigateSection("ceilings")}
                className="font-sans font-semibold text-(--accent) hover:underline"
              >
                Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Row 2: Main Cashflow Analytics + Category Allocation Mix */}
      {showChartsRow && (
        <div className="grid gap-6 xl:grid-cols-12">
          {preferences.showVelocityChart && (
            <Card
              className={`rounded-2xl shadow-xs ${
                preferences.showCategoryPanel
                  ? "xl:col-span-8"
                  : "xl:col-span-12"
              }`}
            >
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
                <div className="space-y-1">
                  <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
                    Telemetry
                  </p>
                  <CardTitle className="font-machina text-[15px] font-semibold">
                    Cashflow Overview
                  </CardTitle>
                  <CardDescription>
                    Live ledger curve and spend-vs-cap telemetry
                  </CardDescription>
                </div>
                <Tabs
                  value={chartView}
                  onValueChange={(v) =>
                    onChartViewChange(
                      v as "cumulative" | "entries" | "comparison"
                    )
                  }
                >
                  <TabsList className="h-8">
                    <TabsTrigger value="cumulative">Cumulative</TabsTrigger>
                    <TabsTrigger value="entries">Per Entry</TabsTrigger>
                    <TabsTrigger value="comparison">Caps vs Spend</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent className="pt-5">
                <div className="h-72 w-full">
                  {chartView === "comparison" ? (
                    <Bar data={barChartData} options={barChartOptions} />
                  ) : (
                    <Line data={lineChartData} options={lineChartOptions} />
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {preferences.showCategoryPanel && (
            <Card
              className={`flex flex-col rounded-2xl shadow-xs ${
                preferences.showVelocityChart
                  ? "xl:col-span-4"
                  : "xl:col-span-12"
              }`}
            >
              <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
                <div className="space-y-1">
                  <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
                    Allocation
                  </p>
                  <CardTitle className="font-machina text-[15px] font-semibold">
                    Category Allocation
                  </CardTitle>
                  <CardDescription>
                    Threshold alert at {preferences.alertThresholdPct}%
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigateSection("ceilings")}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Caps</span>
                </Button>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-5 pt-5">
                <div className="relative mx-auto h-40 w-40">
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-editorial text-xl font-semibold tabular-nums text-(--text-primary)">
                      {usedPercent}%
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-(--text-muted)">
                      Allocated
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {categorySummaries.map((row, idx) => (
                    <div key={row.category} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                doughnutColors[idx % doughnutColors.length],
                            }}
                          />
                          <span className="truncate font-medium text-(--text-primary)">
                            {row.category}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-(--text-secondary)">
                          {formatCurrency(row.spent)}
                        </span>
                      </div>
                      <Progress
                        value={row.utilizationPct}
                        indicatorClassName={
                          row.status === "exceeded" ? "bg-(--danger)" : undefined
                        }
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Row 3: Recent Transactions Data Table + Top Merchants Breakdown */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="rounded-2xl shadow-xs xl:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
            <div className="space-y-1">
              <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
                Audit Trail
              </p>
              <CardTitle className="font-machina text-[15px] font-semibold">
                Recent Transactions
              </CardTitle>
              <CardDescription>
                Latest entries synced with your active filter
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigateSection("ledger")}
            >
              <span>Full Ledger</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>

          <CardContent className="p-0">
            {/* Mobile Stacked Audit Trail List (shows full details & billing without horizontal scroll) */}
            <AuditEntryCardList
              entries={recentExpenses}
              emptyMessage="No transactions match your current filter."
              formatCurrency={formatCurrency}
              onRemoveExpense={onRemoveExpense}
              wrapperClassName="divide-y divide-(--border-hairline) sm:hidden"
            />

            {/* Desktop Structured Audit Trail Table (Simple Capital Sans) */}
            <div className="hidden overflow-x-auto sm:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entry & Merchant</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="w-10 text-right">
                      <span className="sr-only">Delete</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentExpenses.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-10 text-center font-sans text-xs font-medium uppercase tracking-[0.04em] text-(--text-secondary)"
                      >
                        No transactions match your current filter.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentExpenses.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>
                          <div className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.03em] text-(--text-primary)">
                            {entry.title}
                          </div>
                          <div className="mt-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.04em] text-(--text-secondary)">
                            {entry.merchant} · {entry.dateLabel}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.04em]"
                          >
                            {entry.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-sans text-[13px] font-semibold uppercase tabular-nums tracking-[0.02em] text-(--text-primary)">
                          {formatCurrency(entry.amount)}
                        </TableCell>
                        <TableCell className="text-right">
                          <button
                            type="button"
                            onClick={() => onRemoveExpense(entry.id)}
                            aria-label={`Remove ${entry.title}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-(--text-secondary) transition-colors hover:bg-(--danger-soft) hover:text-(--danger)"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col rounded-2xl shadow-xs xl:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
            <div className="space-y-1">
              <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
                Top Payees
              </p>
              <CardTitle className="font-machina text-[15px] font-semibold">
                Top Merchants
              </CardTitle>
              <CardDescription>
                Highest cumulative outflow by payee
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onNavigateSection("preferences")}
            >
              <span>Preferences</span>
            </Button>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-5 pt-5">
            {topMerchants.length === 0 ? (
              <p className="py-6 text-center text-xs text-(--text-muted)">
                Record expenses to populate top merchant velocity.
              </p>
            ) : (
              <div className="space-y-4">
                {topMerchants.map((item) => (
                  <div key={item.merchant} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-(--text-primary)">
                          {item.merchant}
                        </p>
                        <p className="font-mono text-[10.5px] text-(--text-muted)">
                          {item.count} {item.count === 1 ? "charge" : "charges"} ·{" "}
                          {item.sharePct}% share
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-(--text-primary)">
                        {formatCurrency(item.spent)}
                      </span>
                    </div>
                    <Progress value={item.sharePct} />
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-zen text-[10px] font-normal tracking-[0.06em] text-(--text-muted) uppercase">
                  Active Governance
                </span>
                <Badge variant="outline">{preferences.currency}</Badge>
              </div>
              <p className="mt-2 text-xs text-(--text-secondary)">
                Monthly ceiling set to{" "}
                <span className="font-mono font-medium text-(--text-primary)">
                  {formatCurrency(monthlyBudget)}
                </span>{" "}
                with warnings at{" "}
                <span className="font-mono font-medium text-(--accent)">
                  {preferences.alertThresholdPct}%
                </span>
                .
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface TelemetrySectionProps {
  chartView: "cumulative" | "entries" | "comparison";
  onChartViewChange: (v: "cumulative" | "entries" | "comparison") => void;
  lineChartData: ChartData<"line">;
  lineChartOptions: ChartOptions<"line">;
  barChartData: ChartData<"bar">;
  barChartOptions: ChartOptions<"bar">;
  doughnutData: ChartData<"doughnut">;
  doughnutOptions: ChartOptions<"doughnut">;
  categorySummaries: CategorySummaryRow[];
  doughnutColors: readonly string[];
  dailyAverage: number;
  projectedCycleSpend: number;
  monthlyBudget: number;
  expenses: ExpenseEntry[];
  formatCurrency: (val: number) => string;
}

/**
 * Dedicated multi-chart analytics view for burn velocity curves, bar comparisons, and cycle projections.
 */
export function TelemetrySection({
  chartView,
  onChartViewChange,
  lineChartData,
  lineChartOptions,
  barChartData,
  barChartOptions,
  doughnutData,
  doughnutOptions,
  categorySummaries,
  doughnutColors,
  dailyAverage,
  projectedCycleSpend,
  monthlyBudget,
  expenses,
  formatCurrency,
}: TelemetrySectionProps) {
  const averageTicket =
    expenses.length > 0
      ? Math.round(
          expenses.reduce((sum, item) => sum + item.amount, 0) / expenses.length
        )
      : 0;
  const topCategory = [...categorySummaries].sort(
    (a, b) => b.spent - a.spent
  )[0];
  const variance = monthlyBudget - projectedCycleSpend;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-5 shadow-xs">
          <p className="font-zen text-[10px] leading-none font-normal tracking-[0.06em] text-(--accent) uppercase">
            Ticket
          </p>
          <p className="mt-1 font-machina text-xs font-medium text-(--text-secondary)">
            Average Ticket Size
          </p>
          <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums text-(--text-primary)">
            {formatCurrency(averageTicket)}
          </p>
          <p className="mt-2 font-mono text-[11px] text-(--text-muted)">
            Mean across {expenses.length} recorded entries
          </p>
        </div>

        <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-5 shadow-xs">
          <p className="font-zen text-[10px] leading-none font-normal tracking-[0.06em] text-(--accent) uppercase">
            Top Bucket
          </p>
          <p className="mt-1 font-machina text-xs font-medium text-(--text-secondary)">
            Highest Spend Bucket
          </p>
          <p className="mt-2 truncate font-editorial text-2xl font-semibold text-(--text-primary)">
            {topCategory?.category ?? "None"}
          </p>
          <p className="mt-2 font-mono text-[11px] text-(--accent)">
            {topCategory ? formatCurrency(topCategory.spent) : formatCurrency(0)}{" "}
            ({topCategory?.utilizationPct ?? 0}% of cap)
          </p>
        </div>

        <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-5 shadow-xs">
          <p className="font-zen text-[10px] leading-none font-normal tracking-[0.06em] text-(--accent) uppercase">
            Cycle Margin
          </p>
          <p className="mt-1 font-machina text-xs font-medium text-(--text-secondary)">
            Projected Cycle Margin
          </p>
          <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums text-(--text-primary)">
            {formatCurrency(variance)}
          </p>
          <p className="mt-2 font-mono text-[11px] text-(--text-muted)">
            At {formatCurrency(dailyAverage)}/day run-rate
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl shadow-xs lg:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
            <div className="space-y-1">
              <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
                Trajectory
              </p>
              <CardTitle className="font-machina text-[15px] font-semibold">
                Burn Velocity Trajectory
              </CardTitle>
              <CardDescription>
                Toggle cumulative trajectory vs individual charge magnitudes
              </CardDescription>
            </div>
            <Tabs
              value={chartView === "comparison" ? "cumulative" : chartView}
              onValueChange={(v) =>
                onChartViewChange(v as "cumulative" | "entries")
              }
            >
              <TabsList className="h-8">
                <TabsTrigger value="cumulative">Cumulative</TabsTrigger>
                <TabsTrigger value="entries">Per Entry</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="h-64 w-full">
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-xs lg:col-span-5">
          <CardHeader className="space-y-1 border-b border-(--border-hairline) pb-4">
            <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
              Mix Ratio
            </p>
            <CardTitle className="font-machina text-[15px] font-semibold">
              Allocation Share
            </CardTitle>
            <CardDescription>
              Proportional category mix across recorded outflow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-5">
            <div className="mx-auto h-40 w-40">
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
            <div className="space-y-2.5">
              {categorySummaries.map((row, idx) => (
                <div
                  key={row.category}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          doughnutColors[idx % doughnutColors.length],
                      }}
                    />
                    <span className="text-(--text-secondary)">
                      {row.category}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-(--text-primary)">
                    {formatCurrency(row.spent)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl shadow-xs">
        <CardHeader className="space-y-1 border-b border-(--border-hairline) pb-4">
          <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
            Cap Variance
          </p>
          <CardTitle className="font-machina text-[15px] font-semibold">
            Spend vs Configured Cap
          </CardTitle>
          <CardDescription>
            Direct visual comparison against your customized bucket ceilings
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <div className="h-64 w-full">
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface CeilingsSectionProps {
  categorySummaries: CategorySummaryRow[];
  alertThresholdPct: number;
  onUpdateCategoryCap: (category: ExpenseCategory, cap: number) => void;
  formatCurrency: (val: number) => string;
}

/**
 * Interactive category ceiling editor using Radix UI Slider + Progress governance meters.
 */
export function CeilingsSection({
  categorySummaries,
  alertThresholdPct,
  onUpdateCategoryCap,
  formatCurrency,
}: CeilingsSectionProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-hairline) pb-5">
          <div>
            <p className="font-zen text-[10.5px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
              Budget Governance
            </p>
            <h2 className="mt-2 font-machina text-xl font-semibold text-(--text-primary) sm:text-2xl">
              Category Ceiling Controls
            </h2>
            <p className="mt-1 text-xs text-(--text-secondary)">
              Drag sliders to calibrate per-category monthly ceilings. Warnings trigger automatically at {alertThresholdPct}%.
            </p>
          </div>
          <Badge variant="outline">Auto-Saved to Vault</Badge>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {categorySummaries.map((item) => {
            const remaining = item.cap - item.spent;
            return (
              <div
                key={item.category}
                className="space-y-4 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-medium text-(--text-primary)">
                      {item.category}
                    </h3>
                    <p className="mt-1 font-mono text-xs tabular-nums text-(--text-muted)">
                      {formatCurrency(item.spent)} spent ·{" "}
                      {remaining >= 0
                        ? `${formatCurrency(remaining)} remaining`
                        : `${formatCurrency(Math.abs(remaining))} over limit`}
                    </p>
                  </div>
                  {getCategoryBadge(item.status)}
                </div>

                <Progress
                  value={item.utilizationPct}
                  indicatorClassName={
                    item.status === "exceeded" ? "bg-(--danger)" : undefined
                  }
                />

                <div className="space-y-2 border-t border-(--border-hairline) pt-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="uppercase tracking-wider text-(--text-muted)">
                      Monthly Cap
                    </span>
                    <span className="font-medium text-(--accent)">
                      {formatCurrency(item.cap)}
                    </span>
                  </div>
                  <Slider
                    min={2000}
                    max={Math.max(150000, item.cap)}
                    step={1000}
                    value={[item.cap]}
                    onValueChange={(vals) => {
                      if (typeof vals[0] === "number") {
                        onUpdateCategoryCap(item.category, vals[0]);
                      }
                    }}
                    aria-label={`${item.category} monthly cap`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface LedgerSectionProps {
  filteredExpenses: ExpenseEntry[];
  ledgerTab: "all" | "retainers" | "living";
  onLedgerTabChange: (tab: "all" | "retainers" | "living") => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  density: LedgerDensity;
  onExportCsv: () => void;
  onRemoveExpense: (id: string) => void;
  formatCurrency: (val: number) => string;
}

/**
 * Searchable full-width admin transactions ledger table with CSV export and category filtering.
 */
export function LedgerSection({
  filteredExpenses,
  ledgerTab,
  onLedgerTabChange,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  density,
  onExportCsv,
  onRemoveExpense,
  formatCurrency,
}: LedgerSectionProps) {
  const cellPad = density === "compact" ? "py-2" : "py-3.5";

  return (
    <Card className="rounded-2xl shadow-xs">
      <CardHeader className="flex flex-col gap-4 border-b border-(--border-hairline) pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <p className="font-zen text-[10px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
            Full Ledger
          </p>
          <CardTitle className="font-machina text-[15px] font-semibold">
            Transactions & Audit Ledger
          </CardTitle>
          <CardDescription>
            Showing {filteredExpenses.length}{" "}
            {filteredExpenses.length === 1 ? "entry" : "entries"} matching filters
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Tabs
            value={ledgerTab}
            onValueChange={(v) =>
              onLedgerTabChange(v as "all" | "retainers" | "living")
            }
          >
            <TabsList className="h-9">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="retainers">Retainers</TabsTrigger>
              <TabsTrigger value="living">Living</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-48">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-muted)" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter merchant or title..."
              className="h-9 pl-8 text-xs"
              aria-label="Filter transactions"
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              value={categoryFilter}
              onValueChange={onCategoryFilterChange}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExportCsv}
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Mobile Full Ledger Cards (100% readable in both Light & Dark without horizontal table clipping) */}
        <AuditEntryCardList
          entries={filteredExpenses}
          emptyMessage="No transactions match your search or category filter."
          formatCurrency={formatCurrency}
          onRemoveExpense={onRemoveExpense}
          wrapperClassName="divide-y divide-(--border-hairline) md:hidden"
        />

        {/* Desktop Full Ledger Table (Simple Capital Sans) */}
        <div className="hidden overflow-x-auto md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Merchant</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-12 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-12 text-center font-sans text-xs font-medium uppercase tracking-[0.04em] text-(--text-secondary)"
                  >
                    No transactions match your search or category filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredExpenses.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className={cellPad}>
                      <span className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.03em] text-(--text-primary)">
                        {entry.title}
                      </span>
                    </TableCell>
                    <TableCell
                      className={`${cellPad} font-sans text-[11.5px] font-medium uppercase tracking-[0.03em] text-(--text-secondary)`}
                    >
                      {entry.merchant}
                    </TableCell>
                    <TableCell className={cellPad}>
                      <Badge
                        variant="outline"
                        className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.04em]"
                      >
                        {entry.category}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={`${cellPad} font-sans text-[11.5px] font-medium uppercase tracking-[0.03em] text-(--text-secondary)`}
                    >
                      {entry.dateLabel}
                    </TableCell>
                    <TableCell
                      className={`${cellPad} text-right font-sans text-[13px] font-semibold uppercase tabular-nums tracking-[0.02em] text-(--text-primary)`}
                    >
                      {formatCurrency(entry.amount)}
                    </TableCell>
                    <TableCell className={`${cellPad} text-right`}>
                      <button
                        type="button"
                        onClick={() => onRemoveExpense(entry.id)}
                        aria-label={`Remove ${entry.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-(--text-secondary) transition-colors hover:bg-(--danger-soft) hover:text-(--danger)"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

interface PreferencesSectionProps {
  preferences: DashboardPreferences;
  onUpdatePreferences: (patch: Partial<DashboardPreferences>) => void;
  onResetPreferences: () => void;
  formatCurrency: (val: number) => string;
}

/**
 * User Preferences studio persisted automatically to the user's vault profile.
 */
export function PreferencesSection({
  preferences,
  onUpdatePreferences,
  onResetPreferences,
  formatCurrency,
}: PreferencesSectionProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-hairline) p-6">
          <div>
            <p className="font-zen text-[10.5px] leading-none font-normal tracking-[0.08em] text-(--accent) uppercase">
              User Preferences
            </p>
            <h2 className="mt-2 font-machina text-xl font-semibold text-(--text-primary) sm:text-2xl">
              Workspace Customization & Section Visibility
            </h2>
            <p className="mt-1 text-xs text-(--text-secondary)">
              Configure currency formatting, ceilings, alert thresholds, and visible overview sections.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetPreferences}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </Button>
        </div>

        <div className="divide-y divide-(--border-hairline)">
          <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-(--text-primary)">
                Display Currency
              </p>
              <p className="mt-0.5 text-xs text-(--text-secondary)">
                Applies across all KPI tiles, analytics tooltips, and statement exports.
              </p>
            </div>
            <div className="w-44">
              <Select
                value={preferences.currency}
                onValueChange={(val) =>
                  onUpdatePreferences({ currency: val as CurrencyCode })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                    <SelectItem key={code} value={code}>
                      {CURRENCY_META[code].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-(--text-primary)">
                  Monthly Budget Ceiling
                </p>
                <p className="mt-0.5 text-xs text-(--text-secondary)">
                  Adjust your overall monthly reserve limit across all buckets.
                </p>
              </div>
              <span className="font-mono text-sm font-medium tabular-nums text-(--accent)">
                {formatCurrency(preferences.monthlyBudget)}
              </span>
            </div>
            <Slider
              min={20000}
              max={250000}
              step={2000}
              value={[preferences.monthlyBudget]}
              onValueChange={(vals) => {
                if (typeof vals[0] === "number") {
                  onUpdatePreferences({ monthlyBudget: vals[0] });
                }
              }}
              aria-label="Monthly budget ceiling"
            />
          </div>

          <div className="space-y-3 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-(--text-primary)">
                  Category Alert Threshold
                </p>
                <p className="mt-0.5 text-xs text-(--text-secondary)">
                  Flag category utilization in the workspace once spend reaches this percentage.
                </p>
              </div>
              <span className="font-mono text-sm font-medium tabular-nums text-(--accent)">
                {preferences.alertThresholdPct}%
              </span>
            </div>
            <Slider
              min={50}
              max={95}
              step={5}
              value={[preferences.alertThresholdPct]}
              onValueChange={(vals) => {
                if (typeof vals[0] === "number") {
                  onUpdatePreferences({ alertThresholdPct: vals[0] });
                }
              }}
              aria-label="Category warning alert percentage"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-(--text-primary)">
                Default Opening Section
              </p>
              <p className="mt-0.5 text-xs text-(--text-secondary)">
                Select which dashboard view loads first when unlocking the ledger.
              </p>
            </div>
            <div className="w-52">
              <Select
                value={preferences.defaultSection}
                onValueChange={(val) =>
                  onUpdatePreferences({
                    defaultSection: val as DashboardSectionId,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overview">Overview</SelectItem>
                  <SelectItem value="telemetry">Telemetry & Velocity</SelectItem>
                  <SelectItem value="ceilings">Category Ceilings</SelectItem>
                  <SelectItem value="ledger">Ledger & Audit</SelectItem>
                  <SelectItem value="preferences">Preferences</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-4">
              <div>
                <p className="text-xs font-medium text-(--text-primary)">
                  Compact Ledger Rows
                </p>
                <p className="text-[11px] text-(--text-muted)">
                  Higher density row spacing
                </p>
              </div>
              <Switch
                checked={preferences.density === "compact"}
                onCheckedChange={(checked) =>
                  onUpdatePreferences({
                    density: checked ? "compact" : "comfortable",
                  })
                }
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-4">
              <div>
                <p className="text-xs font-medium text-(--text-primary)">
                  Forecast KPI Strip
                </p>
                <p className="text-[11px] text-(--text-muted)">
                  Show 4-tile summary in Overview
                </p>
              </div>
              <Switch
                checked={preferences.showForecastCards}
                onCheckedChange={(checked) =>
                  onUpdatePreferences({ showForecastCards: checked })
                }
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-4">
              <div>
                <p className="text-xs font-medium text-(--text-primary)">
                  Cashflow Velocity Chart
                </p>
                <p className="text-[11px] text-(--text-muted)">
                  Show live line chart in Overview
                </p>
              </div>
              <Switch
                checked={preferences.showVelocityChart}
                onCheckedChange={(checked) =>
                  onUpdatePreferences({ showVelocityChart: checked })
                }
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-4">
              <div>
                <p className="text-xs font-medium text-(--text-primary)">
                  Category Pace Panel
                </p>
                <p className="text-[11px] text-(--text-muted)">
                  Show allocation chart in Overview
                </p>
              </div>
              <Switch
                checked={preferences.showCategoryPanel}
                onCheckedChange={(checked) =>
                  onUpdatePreferences({ showCategoryPanel: checked })
                }
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-4 sm:col-span-2">
              <div>
                <p className="text-xs font-medium text-(--text-primary)">
                  Live Stream Simulator Control
                </p>
                <p className="text-[11px] text-(--text-muted)">
                  Display the Simulate Live feed trigger in the workspace sidebar & toolbar
                </p>
              </div>
              <Switch
                checked={preferences.showLiveSimulator}
                onCheckedChange={(checked) =>
                  onUpdatePreferences({ showLiveSimulator: checked })
                }
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
