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
    title: "UID-Scoped Firestore Subcollections",
    body: "Every ledger entry and preference document resolves exclusively under users/{uid}/expenses and users/{uid}/meta/preferences enforced by deployed Firebase security rules.",
    icon: Database,
    metric: "100% Isolated",
  },
  {
    status: "Verified",
    stamp: "MASKING",
    title: "Confidential Session Aliases",
    body: "Signed-in headers and workspace badges derive a deterministic 4-character opaque alias (for example V-4A) without exposing personal Gmail addresses or profile names in the UI.",
    icon: KeyRound,
    metric: "Zero PII Leak",
  },
  {
    status: "Hardened",
    stamp: "VALIDATION",
    title: "Zod Integer Schema & CSV Guards",
    body: "All transaction submissions enforce strict positive integer validation via Zod v4, while CSV exports sanitize formula prefixes (=, +, -, @) against CWE-1236 injection.",
    icon: ShieldAlert,
    metric: "CWE-1236 Safe",
  },
  {
    status: "Modular",
    stamp: "LAZY SPLIT",
    title: "Code-Split React Router Boundaries",
    body: "Public editorial pages, calculators, auth portals, and protected Chart.js admin bundles load asynchronously across dedicated chunk boundaries for crisp first paint.",
    icon: Layers,
    metric: "Route-Split",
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
          Frontend boundaries built like private banking infrastructure.
        </h1>
        <p className="text-base leading-relaxed text-(--text-secondary) sm:text-lg">
          How Aura Spend separates public discovery, interactive modeling, authentication, and UID-isolated Firestore persistence.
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
              <TabsTrigger value="auth">Auth Gate</TabsTrigger>
              <TabsTrigger value="schema">Firestore Rules</TabsTrigger>
              <TabsTrigger value="rendering">WebGL & Charts</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="auth" className="mt-6 space-y-3">
            <h3 className="font-machina text-lg font-semibold text-(--text-primary)">
              ProtectedRoute + Firebase Auth Guard
            </h3>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              Visiting /dashboard without an active Firebase ID session waits for onAuthStateChanged verification and redirects unauthenticated visitors to /login. New sign-ups register with Firebase Email/Password or Google Sign-In and unlock persisted Cloud Firestore preferences immediately after sign-in.
            </p>
          </TabsContent>

          <TabsContent value="schema" className="mt-6 space-y-3">
            <h3 className="font-machina text-lg font-semibold text-(--text-primary)">
              User-Scoped Document Hierarchy
            </h3>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              Reads and writes require request.auth != null and request.auth.uid == uid. Expense documents validate required title, merchant, category enum membership, positive finite integer amounts, and createdAt timestamps before committing.
            </p>
          </TabsContent>

          <TabsContent value="rendering" className="mt-6 space-y-3">
            <h3 className="font-machina text-lg font-semibold text-(--text-primary)">
              Non-Blocking Three.js Canvas & Chart.js Sync
            </h3>
            <p className="text-sm leading-relaxed text-(--text-secondary)">
              ThreeBackgroundLayer maintains a single WebGLRenderer across routes, dynamically swaps lighting palettes during Light/Dark transitions without context teardown, caps software rendering frame cadence (~30 FPS), and disposes every GPU buffer cleanly on unmount.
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
