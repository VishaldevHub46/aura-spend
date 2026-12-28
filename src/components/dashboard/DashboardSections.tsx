import {
  Bar,
  Doughnut,
  Line,
} from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import {
  CURRENCY_META,
  type CurrencyCode,
  type DashboardPreferences,
  type DashboardSectionId,
  type ExpenseCategory,
  type ExpenseEntry,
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

interface OverviewSectionProps {
  preferences: DashboardPreferences;
  totalSpent: number;
  remainingBudget: number;
  monthlyBudget: number;
  usedPercent: number;
  dailyAverage: number;
  projectedCycleSpend: number;
  expenses: ExpenseEntry[];
  categorySummaries: CategorySummaryRow[];
  chartView: "cumulative" | "entries";
  onChartViewChange: (v: "cumulative" | "entries") => void;
  lineChartData: ChartData<"line">;
  lineChartOptions: ChartOptions<"line">;
  formatCurrency: (val: number) => string;
  onNavigateSection: (section: DashboardSectionId) => void;
}

/**
 * Linear / Vercel minimalist Overview combining configurable KPI cards,
 * live velocity telemetry, category pace monitors, and latest transactions.
 */
export function OverviewSection({
  preferences,
  totalSpent,
  remainingBudget,
  monthlyBudget,
  usedPercent,
  dailyAverage,
  projectedCycleSpend,
  expenses,
  categorySummaries,
  chartView,
  onChartViewChange,
  lineChartData,
  lineChartOptions,
  formatCurrency,
  onNavigateSection,
}: OverviewSectionProps) {
  return (
    <div className="space-y-6">
      {preferences.showForecastCards && (
        <div className="grid gap-px overflow-hidden rounded-xl border border-(--border-hairline) bg-(--border-hairline) sm:grid-cols-2 xl:grid-cols-4">
          <div className="bg-(--bg-card) p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
                Safe-to-Spend
              </span>
              <Badge variant={remainingBudget >= 0 ? "default" : "destructive"}>
                {100 - usedPercent}% left
              </Badge>
            </div>
            <p className="mt-3 font-manrope text-3xl font-light tracking-tight tabular-nums text-(--text-primary)">
              {formatCurrency(remainingBudget)}
            </p>
            <p className="mt-2 font-mono text-[11px] text-(--text-secondary)">
              Out of {formatCurrency(monthlyBudget)} ceiling
            </p>
          </div>

          <div className="bg-(--bg-card) p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
                Total Outflow
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-(--text-muted)" />
            </div>
            <p className="mt-3 font-manrope text-3xl font-light tracking-tight tabular-nums text-(--text-primary)">
              {formatCurrency(totalSpent)}
            </p>
            <p className="mt-2 font-mono text-[11px] text-(--text-secondary)">
              {expenses.length} ledger records this cycle
            </p>
          </div>

          <div className="bg-(--bg-card) p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
                Daily Burn Rate
              </span>
              <ArrowDownRight className="h-3.5 w-3.5 text-(--accent)" />
            </div>
            <p className="mt-3 font-manrope text-3xl font-light tracking-tight tabular-nums text-(--accent)">
              {formatCurrency(dailyAverage)}
            </p>
            <p className="mt-2 font-mono text-[11px] text-(--text-secondary)">
              30d run-rate · {formatCurrency(projectedCycleSpend)}
            </p>
          </div>

          <div className="bg-(--bg-card) p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
                Ceiling Usage
              </span>
              <span className="font-mono text-[11px] text-(--accent)">
                {usedPercent}%
              </span>
            </div>
            <p className="mt-3 font-manrope text-3xl font-light tracking-tight tabular-nums text-(--text-primary)">
              {usedPercent}%{" "}
              <span className="text-sm font-normal text-(--text-muted)">
                / {preferences.alertThresholdPct}% alert
              </span>
            </p>
            <Progress value={usedPercent} className="mt-3" />
          </div>
        </div>
      )}

      {(preferences.showVelocityChart || preferences.showCategoryPanel) && (
        <div className="grid gap-6 lg:grid-cols-12">
          {preferences.showVelocityChart && (
            <Card
              className={
                preferences.showCategoryPanel ? "lg:col-span-7" : "lg:col-span-12"
              }
            >
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
                <div>
                  <CardTitle className="text-base">Cashflow Velocity</CardTitle>
                  <CardDescription>
                    Updated immediately as entries are added or trimmed
                  </CardDescription>
                </div>
                <Tabs
                  value={chartView}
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
                <div className="h-60 w-full">
                  <Line data={lineChartData} options={lineChartOptions} />
                </div>
              </CardContent>
            </Card>
          )}

          {preferences.showCategoryPanel && (
            <Card
              className={
                preferences.showVelocityChart ? "lg:col-span-5" : "lg:col-span-12"
              }
            >
              <CardHeader className="flex flex-row items-center justify-between border-b border-(--border-hairline) pb-4">
                <div>
                  <CardTitle className="text-base">Category Pace</CardTitle>
                  <CardDescription>
                    Threshold alert at {preferences.alertThresholdPct}% utilization
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigateSection("ceilings")}
                >
                  Tune caps
                </Button>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                {categorySummaries.map((item) => (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-(--text-primary)">
                        {item.category}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono tabular-nums text-(--text-secondary)">
                          {formatCurrency(item.spent)} /{" "}
                          {formatCurrency(item.cap)}
                        </span>
                        <span className="font-mono text-[10.5px] text-(--accent)">
                          {item.utilizationPct}%
                        </span>
                      </div>
                    </div>
                    <Progress
                      value={item.utilizationPct}
                      indicatorClassName={
                        item.status === "exceeded" ? "bg-(--danger)" : undefined
                      }
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Recent Ledger Preview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-(--border-hairline) pb-4">
          <div>
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <CardDescription>
              Showing latest {Math.min(5, expenses.length)} recorded outflows
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onNavigateSection("ledger")}
          >
            Open full ledger
          </Button>
        </CardHeader>
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entry</TableHead>
                <TableHead>Merchant</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Recorded</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.slice(0, 5).map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-(--text-primary)">
                    {item.title}
                  </TableCell>
                  <TableCell className="text-(--text-secondary)">
                    {item.merchant}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{item.category}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-(--text-muted)">
                    {item.dateLabel}
                  </TableCell>
                  <TableCell className="text-right font-mono font-medium tabular-nums text-(--text-primary)">
                    {formatCurrency(item.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

interface TelemetrySectionProps {
  chartView: "cumulative" | "entries";
  onChartViewChange: (v: "cumulative" | "entries") => void;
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
 * Dedicated multi-chart telemetry view for velocity curves, bar comparisons, and cycle projections.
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
      <div className="grid gap-px overflow-hidden rounded-xl border border-(--border-hairline) bg-(--border-hairline) sm:grid-cols-3">
        <div className="bg-(--bg-card) p-5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
            Average Ticket Size
          </p>
          <p className="mt-2 font-manrope text-3xl font-light tabular-nums text-(--text-primary)">
            {formatCurrency(averageTicket)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-(--text-secondary)">
            Mean across {expenses.length} entries
          </p>
        </div>

        <div className="bg-(--bg-card) p-5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
            Highest Spend Bucket
          </p>
          <p className="mt-2 truncate font-manrope text-2xl font-light text-(--text-primary)">
            {topCategory?.category ?? "None"}
          </p>
          <p className="mt-1 font-mono text-[11px] text-(--accent)">
            {topCategory ? formatCurrency(topCategory.spent) : formatCurrency(0)}{" "}
            ({topCategory?.utilizationPct ?? 0}% of cap)
          </p>
        </div>

        <div className="bg-(--bg-card) p-5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
            Projected Cycle Margin
          </p>
          <p className="mt-2 font-manrope text-3xl font-light tabular-nums text-(--text-primary)">
            {formatCurrency(variance)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-(--text-secondary)">
            At {formatCurrency(dailyAverage)}/day run-rate
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
            <div>
              <CardTitle className="text-base">Burn Velocity Trajectory</CardTitle>
              <CardDescription>
                Toggle cumulative trajectory vs individual charge magnitudes
              </CardDescription>
            </div>
            <Tabs
              value={chartView}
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

        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-(--border-hairline) pb-4">
            <CardTitle className="text-base">Allocation Share</CardTitle>
            <CardDescription>
              Proportional category mix across recorded outflow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-5">
            <div className="mx-auto h-40 w-40">
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
            <div className="space-y-2">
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

      <Card>
        <CardHeader className="border-b border-(--border-hairline) pb-4">
          <CardTitle className="text-base">Spend vs Configured Cap</CardTitle>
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
      <div className="rounded-xl border border-(--border-hairline) bg-(--bg-card) p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-hairline) pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-(--accent)">
              Budget Governance
            </p>
            <h2 className="mt-1 font-machina text-2xl font-normal text-(--text-primary)">
              Category Ceiling Controls
            </h2>
            <p className="mt-1 text-xs text-(--text-secondary)">
              Drag sliders to calibrate per-category monthly ceilings. Warnings trigger automatically at {alertThresholdPct}%.
            </p>
          </div>
          <Badge variant="outline">Auto-Saved to Vault</Badge>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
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
                    <span className="text-(--accent)">
                      {formatCurrency(item.cap)}
                    </span>
                  </div>
                  <Slider
                    min={4000}
                    max={80000}
                    step={1000}
                    value={[item.cap]}
                    onValueChange={(vals) => {
                      const nextCap = vals[0];
                      if (typeof nextCap === "number") {
                        onUpdateCategoryCap(item.category, nextCap);
                      }
                    }}
                    aria-label={`${item.category} ceiling slider`}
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
  density: DashboardPreferences["density"];
  onExportCsv: () => void;
  onRemoveExpense: (id: string) => void;
  formatCurrency: (val: number) => string;
}

/**
 * Full Linear-minimalist searchable/filterable ledger honoring user row density preference.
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
  const rowPadding = density === "compact" ? "py-2" : "py-3.5";
  const filteredTotal = filteredExpenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  return (
    <Card>
      <CardHeader className="flex flex-col justify-between gap-4 border-b border-(--border-hairline) pb-5 sm:flex-row sm:items-center">
        <div>
          <CardTitle className="text-base">Smart Transaction Ledger</CardTitle>
          <CardDescription>
            {filteredExpenses.length} matching entries · Density:{" "}
            <span className="font-mono uppercase">{density}</span>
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

          <div className="relative w-44 sm:w-52">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-muted)" />
            <Input
              placeholder="Search title or merchant…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-9 pl-8 text-xs"
            />
          </div>

          <div className="w-44">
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

          <Button type="button" variant="outline" size="sm" onClick={onExportCsv}>
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {filteredExpenses.length === 0 ? (
          <div className="rounded-lg border border-dashed border-(--border-hairline) py-12 text-center">
            <p className="text-sm text-(--text-secondary)">
              No transactions match your active filter.
            </p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entry</TableHead>
                  <TableHead>Merchant</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Recorded</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-12 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExpenses.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell
                      className={`${rowPadding} font-medium text-(--text-primary)`}
                    >
                      {item.title}
                    </TableCell>
                    <TableCell
                      className={`${rowPadding} text-(--text-secondary)`}
                    >
                      {item.merchant}
                    </TableCell>
                    <TableCell className={rowPadding}>
                      <Badge variant="secondary">{item.category}</Badge>
                    </TableCell>
                    <TableCell
                      className={`${rowPadding} font-mono text-xs text-(--text-muted)`}
                    >
                      {item.dateLabel}
                    </TableCell>
                    <TableCell
                      className={`${rowPadding} text-right font-mono font-medium tabular-nums text-(--text-primary)`}
                    >
                      {formatCurrency(item.amount)}
                    </TableCell>
                    <TableCell className={`${rowPadding} text-right`}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => onRemoveExpense(item.id)}
                        className="text-(--text-muted) hover:bg-(--danger-soft) hover:text-(--danger)"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="mt-4 flex items-center justify-between border-t border-(--border-hairline) pt-4 font-mono text-xs">
              <span className="uppercase tracking-wider text-(--text-muted)">
                Filtered Subtotal
              </span>
              <span className="text-sm font-medium tabular-nums text-(--accent)">
                {formatCurrency(filteredTotal)}
              </span>
            </div>
          </>
        )}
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
 * Linear / Vercel Minimalist User Preferences studio persisted automatically.
 */
export function PreferencesSection({
  preferences,
  onUpdatePreferences,
  onResetPreferences,
  formatCurrency,
}: PreferencesSectionProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-(--border-hairline) bg-(--bg-card)">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-hairline) p-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-(--accent)">
              User Preferences
            </p>
            <h2 className="mt-1 font-machina text-2xl font-normal text-(--text-primary)">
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
          {/* Currency */}
          <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-(--text-primary)">
                Display Currency
              </p>
              <p className="mt-0.5 text-xs text-(--text-secondary)">
                Applies across all KPI tiles, Chart.js tooltips, and CSV metadata.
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

          {/* Monthly Budget Ceiling */}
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

          {/* Alert Threshold */}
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

          {/* Default Dashboard View */}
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

          {/* Toggle Matrix */}
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-4">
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

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-4">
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

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-4">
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

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-4">
              <div>
                <p className="text-xs font-medium text-(--text-primary)">
                  Category Pace Panel
                </p>
                <p className="text-[11px] text-(--text-muted)">
                  Show utilization bars in Overview
                </p>
              </div>
              <Switch
                checked={preferences.showCategoryPanel}
                onCheckedChange={(checked) =>
                  onUpdatePreferences({ showCategoryPanel: checked })
                }
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-4 sm:col-span-2">
              <div>
                <p className="text-xs font-medium text-(--text-primary)">
                  Live Stream Simulator Control
                </p>
                <p className="text-[11px] text-(--text-muted)">
                  Display the Simulate Live feed trigger in the workspace toolbar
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
