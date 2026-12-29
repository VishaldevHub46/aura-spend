import { Link } from "react-router";
import {
  ArrowRight,
  Database,
  FileCode2,
  KeyRound,
  Layers,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { PointerSpotlightSurface } from "../components/PointerSpotlightSurface";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

const ARCH_CARDS = [
  {
    status: "Strict",
    stamp: "ISOLATION",
    title: "Account-Isolated Private Ledgers",
    body: "Every transaction entry and budget preference is strictly scoped to your authenticated personal vault under server-enforced ownership policies.",
    icon: Database,
    metric: "100% Isolated",
  },
  {
    status: "Verified",
    stamp: "MASKING",
    title: "Confidential Session Aliases",
    body: "Signed-in headers and workspace badges derive a compact 4-character masked handle (for example V-4A) without exposing personal emails or profile names.",
    icon: KeyRound,
    metric: "Zero PII Leak",
  },
  {
    status: "Hardened",
    stamp: "VALIDATION",
    title: "Strict Integer Checks & Safe Exports",
    body: "All transaction submissions enforce positive whole-number bounds before committing, while statement exports sanitize spreadsheet formula triggers automatically.",
    icon: ShieldAlert,
    metric: "Audit Safe",
  },
  {
    status: "Modular",
    stamp: "ISOLATED FLOW",
    title: "Dedicated Workspace Boundaries",
    body: "Public modeling calculators, account authentication, and protected financial analytics load across isolated views for crisp first impression and responsiveness.",
    icon: Layers,
    metric: "Modular Access",
  },
] as const;

/**
 * Technical system design and security architecture specification page.
 */
const Architecture = () => {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
      <div className="max-w-3xl space-y-4 border-b border-(--border-hairline) pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3 py-1 font-zen text-[10px] font-normal uppercase tracking-[0.08em] text-(--accent)">
          <Lock className="h-3.5 w-3.5" />
          <span>System Design Specification</span>
        </div>
        <h1 className="font-editorial text-[32px] leading-[1.08] font-semibold tracking-tight text-(--text-primary) sm:text-5xl lg:text-[56px]">
          Ledger security built like private banking infrastructure.
        </h1>
        <p className="text-base leading-relaxed text-(--text-secondary) sm:text-lg">
          How Aura Spend separates public planning tools, authentication gates, and account-isolated financial records.
        </p>
      </div>

      {/* Cohort Tilt Architecture Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {ARCH_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <PointerSpotlightSurface
              key={card.title}
              hoverLift={-6}
              spotRadius={310}
              className="group rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-7 shadow-xs transition-colors hover:border-(--border-strong) sm:p-9"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-hairline) bg-(--bg-canvas) px-2.5 py-1 font-mono text-[10.5px] font-medium text-(--text-primary)">
                    <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
                    {card.status}
                  </span>
                  <Badge variant="outline">{card.metric}</Badge>
                </div>

                <h2 className="mt-6 font-machina text-2xl font-semibold tracking-tight text-(--text-primary)">
                  {card.title}
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-(--text-secondary)">
                  {card.body}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-(--border-hairline) pt-4">
                <span className="font-zen text-[11.5px] leading-none font-normal tracking-[0.04em] text-(--accent) uppercase sm:text-[12px]">
                  {card.stamp}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-(--border-hairline) bg-(--bg-canvas) text-(--accent)">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
            </PointerSpotlightSurface>
          );
        })}
      </div>

      {/* Deep Inspection Tabs */}
      <div className="mt-10 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/94 p-6 shadow-xs sm:p-8">
        <Tabs defaultValue="auth" className="w-full">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-hairline) pb-5">
            <div className="flex items-center gap-2.5">
              <FileCode2 className="h-4 w-4 text-(--accent)" />
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-(--text-primary)">
                Pipeline Inspection
              </span>
            </div>
            <TabsList>
              <TabsTrigger value="auth">Access Gate</TabsTrigger>
              <TabsTrigger value="schema">Data Safeguards</TabsTrigger>
              <TabsTrigger value="rendering">Live Workspace</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="auth" className="mt-6 space-y-3">
            <h3 className="font-machina text-lg font-semibold text-(--text-primary)">
              Verified Session Gate & Protected Routes
            </h3>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              Visiting /dashboard without an active verified session awaits session confirmation and redirects visitors to /login. Registered accounts unlock saved ceilings, custom alert rules, and synced preferences right after signing in.
            </p>
          </TabsContent>

          <TabsContent value="schema" className="mt-6 space-y-3">
            <h3 className="font-machina text-lg font-semibold text-(--text-primary)">
              Owner-Enforced Ledger Rules
            </h3>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              All reads and writes verify strict account ownership on the server. Expense entries enforce required titles, valid spending buckets, positive whole-number caps, and immutable timestamps before saving.
            </p>
          </TabsContent>

          <TabsContent value="rendering" className="mt-6 space-y-3">
            <h3 className="font-machina text-lg font-semibold text-(--text-primary)">
              Fluid Ambient Scene & Instant Analytics Sync
            </h3>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              Aura Spend preserves smooth background motion across routes, seamlessly adjusts palette luminance between Light and Dark modes without flashing, and updates category utilization meters in real time as entries settle.
            </p>
          </TabsContent>
        </Tabs>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-(--border-hairline) pt-5">
          <span className="font-mono text-xs text-(--text-muted)">
            Want to test monthly limits before signing up?
          </span>
          <Link
            to="/planner"
            className="inline-flex items-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-2.5 font-machina text-xs font-bold text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover)"
          >
            <span>Open Budget Planner</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Architecture;
