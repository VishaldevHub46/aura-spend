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
import { Doughnut, Line } from "react-chartjs-2";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Plus,
  Search,
  Trash2,
  Wallet,
} from "lucide-react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  CATEGORY_BUDGETS,
  useAppSession,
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

const DOUGHNUT_COLORS = ["#d4af6a", "#a1a1aa", "#e5c486", "#52525b"];

/**
 * Shadcn UI + Chart.js Executive Expense Dashboard.
 * Supports live data telemetry, search/filter tabs, CSV export, and Zod modal entry.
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

  const [isDialogOpen, setIsDialogOpen] = useState(false);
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

  const usedPercent = Math.min(
    100,
    Math.round((totalSpent / monthlyBudget) * 100)
  );
  const savingsVelocity = Math.max(0, 100 - usedPercent);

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

  // Live Chart.js Line Dataset derived directly from expenses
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
          borderColor: "#d4af6a",
          backgroundColor: "rgba(212, 175, 106, 0.14)",
          borderWidth: 2,
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: "#d4af6a",
          pointBorderColor: "#0c0c0c",
          pointBorderWidth: 2,
        },
      ],
    };
  }, [expenses, chartView]);

  const lineChartOptions = useMemo<ChartOptions<"line">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#141414",
          titleColor: "#a1a1aa",
          bodyColor: "#ffffff",
          borderColor: "#27272a",
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: (ctx) => {
              const val = typeof ctx.parsed.y === "number" ? ctx.parsed.y : 0;
              return `₹${val.toLocaleString("en-IN")}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: "#71717a",
            font: { family: "JetBrains Mono", size: 10 },
          },
        },
        y: {
          grid: { color: "rgba(255,255,255,0.06)" },
          border: { display: false },
          ticks: {
            color: "#71717a",
            maxTicksLimit: 5,
            font: { family: "JetBrains Mono", size: 10 },
            callback: (val) => `₹${Math.round(Number(val) / 1000)}k`,
          },
        },
      },
    }),
    []
  );

  // Live Chart.js Doughnut Dataset derived from category totals
  const categoryTotals = useMemo(
    () =>
      CATEGORY_BUDGETS.map((budget) => {
        const spent = expenses
          .filter((e) => e.category === budget.category)
          .reduce((sum, e) => sum + e.amount, 0);
        return {
          category: budget.category,
          cap: budget.cap,
          spent,
        };
      }),
    [expenses]
  );

  const doughnutData = useMemo<ChartData<"doughnut">>(
    () => ({
      labels: categoryTotals.map((c) => c.category),
      datasets: [
        {
          data: categoryTotals.map((c) => c.spent),
          backgroundColor: DOUGHNUT_COLORS,
          borderColor: "#161618",
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    }),
    [categoryTotals]
  );

  const doughnutOptions = useMemo<ChartOptions<"doughnut">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#141414",
          titleColor: "#a1a1aa",
          bodyColor: "#ffffff",
          borderColor: "#27272a",
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: (ctx) => {
              const val = typeof ctx.parsed === "number" ? ctx.parsed : 0;
              return ` ₹${val.toLocaleString("en-IN")}`;
            },
          },
        },
      },
    }),
    []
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
    setIsDialogOpen(false);
  };

  const handleExportCsv = () => {
    const header = "Title,Merchant,Category,Date,Amount_INR\n";
    const rows = filteredExpenses
      .map(
        (e) =>
          `"${e.title.replace(/"/g, '""')}","${e.merchant.replace(/"/g, '""')}","${e.category}","${e.dateLabel}",${e.amount}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "auraspend-ledger.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-5 pt-8 pb-20 sm:px-8">
      {/* Shadcn Workspace Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
            Executive Workspace · {user.name}
          </p>
          <h1 className="mt-1.5 font-machina text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Private Cashflow Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant={liveFeedEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => setLiveFeedEnabled((prev) => !prev)}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{liveFeedEnabled ? "Live Feed On" : "Simulate Live"}</span>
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

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
                  Validated via Zod. Updates Chart.js analytics and category
                  caps immediately.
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
                    <Label htmlFor="dash-amount">Amount (₹)</Label>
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
                    className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]"
                  >
                    {formError}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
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

      {/* 4 Shadcn Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-mono uppercase tracking-wider">
              Safe-to-Spend
            </CardDescription>
            <Wallet className="h-4 w-4 text-[var(--accent)]" />
          </CardHeader>
          <CardContent>
            <p className="font-manrope text-3xl font-light tracking-tight tabular-nums">
              ₹{remainingBudget.toLocaleString("en-IN")}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={remainingBudget >= 0 ? "default" : "destructive"}>
                <ArrowDownRight className="mr-1 h-3 w-3" />
                {savingsVelocity}% reserve
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-mono uppercase tracking-wider">
              Total Outflow
            </CardDescription>
            <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
          </CardHeader>
          <CardContent>
            <p className="font-manrope text-3xl font-light tracking-tight tabular-nums">
              ₹{totalSpent.toLocaleString("en-IN")}
            </p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Across {expenses.length} recorded entries
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-mono uppercase tracking-wider">
              Savings Velocity
            </CardDescription>
            <Badge variant="secondary">{usedPercent}% used</Badge>
          </CardHeader>
          <CardContent>
            <p className="font-manrope text-3xl font-light tracking-tight tabular-nums text-[var(--accent)]">
              {savingsVelocity}.0%
            </p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Monthly target pace on track
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-mono uppercase tracking-wider">
              Monthly Ceiling
            </CardDescription>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              INR
            </span>
          </CardHeader>
          <CardContent>
            <p className="font-manrope text-3xl font-light tracking-tight tabular-nums">
              ₹{monthlyBudget.toLocaleString("en-IN")}
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${usedPercent}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Chart.js Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Cashflow Velocity</CardTitle>
              <CardDescription>
                Live Chart.js series reacting to every recorded entry
              </CardDescription>
            </div>
            <Tabs
              value={chartView}
              onValueChange={(v) =>
                setChartView(v as "cumulative" | "entries")
              }
            >
              <TabsList>
                <TabsTrigger value="cumulative">Cumulative</TabsTrigger>
                <TabsTrigger value="entries">Per Entry</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Category Allocation</CardTitle>
            <CardDescription>
              Real-time split against monthly category ceilings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="mx-auto h-40 w-40">
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>

            <div className="space-y-2.5">
              {categoryTotals.map((item, idx) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          DOUGHNUT_COLORS[idx % DOUGHNUT_COLORS.length],
                      }}
                    />
                    <span className="text-[var(--text-primary)]">
                      {item.category}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                    ₹{item.spent.toLocaleString("en-IN")}{" "}
                    <span className="text-[var(--text-muted)]">
                      / ₹{item.cap.toLocaleString("en-IN")}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Shadcn Transactions Table Card */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Smart Transaction Ledger</CardTitle>
            <CardDescription>
              Filter by category, search merchants, or delete entries cleanly
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Tabs
              value={ledgerTab}
              onValueChange={(v) =>
                setLedgerTab(v as "all" | "retainers" | "living")
              }
            >
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="retainers">Retainers</TabsTrigger>
                <TabsTrigger value="living">Living</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-48 sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                placeholder="Search title or merchant…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-8 text-xs"
              />
            </div>

            <div className="w-48">
              <Select
                value={categoryFilter}
                onValueChange={setCategoryFilter}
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
          </div>
        </CardHeader>

        <CardContent>
          {filteredExpenses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-hairline)] py-12 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                No transactions match your current filter.
              </p>
            </div>
          ) : (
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
                    <TableCell className="font-medium text-[var(--text-primary)]">
                      {item.title}
                    </TableCell>
                    <TableCell className="text-[var(--text-secondary)]">
                      {item.merchant}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{item.category}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[var(--text-muted)]">
                      {item.dateLabel}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium tabular-nums text-[var(--text-primary)]">
                      ₹{item.amount.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => removeExpense(item.id)}
                        className="text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default Dashboard;
