import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

interface ReleaseEntry {
  version: string;
  date: string;
  channel: "ui" | "platform" | "security";
  status: string;
  title: string;
  highlights: readonly string[];
}

const RELEASES: readonly ReleaseEntry[] = [
  {
    version: "v2.4",
    date: "Dec 2026",
    channel: "ui",
    status: "Live",
    title: "ChaiCode Cohort Cards, Multi-Font System & Expanded Routes",
    highlights: [
      "Added dedicated public /planner, /architecture, and /releases routes with lazy route code-splitting.",
      "Upgraded Core Capabilities and Spend Governance cards with 3D perspective tilt, warm amber spotlight rims, and compact Zen Dots section stamps.",
      "Assigned Zen Dots to the brand name, section headers, GitHub developer credits, and Dashboard workspace sections alongside Bricolage Grotesque, Space Grotesk, Plus Jakarta Sans, and Manrope.",
    ],
  },
  {
    version: "v2.3",
    date: "Dec 2026",
    channel: "ui",
    status: "Verified",
    title: "White-Surface Admin Dashboard & Sculptural 3D WebGL Scene",
    highlights: [
      "Built the collapsible SaaS Admin Dashboard sidebar with global search, top merchants analytics, and interactive ceiling sliders.",
      "Replaced flat pointer grids with an interactive Three.js TorusKnot sculpture, satin orbital rings, and flowing silk horizon surface.",
      "Implemented GSAP 360-degree kinetic Aura Spend wheeler in the loader and hover-triggered FAQ expansion.",
    ],
  },
  {
    version: "v2.2",
    date: "Dec 2026",
    channel: "security",
    status: "Shipped",
    title: "Firebase Google Sign-In, Firestore Isolation & Privacy Masking",
    highlights: [
      "Migrated authentication and persistence to Firebase Authentication and Cloud Firestore scoped strictly by user UID.",
      "Added masked 4-character confidential session handles to keep personal email and profile names out of header and dashboard DOM.",
      "Hardened CSV exports against formula injection (CWE-1236) and added domain typo guards on account signup.",
    ],
  },
];

/**
 * Product changelog & architectural roadmap ledger.
 */
const Releases = () => {
  const [channel, setChannel] = useState<"all" | "ui" | "security">("all");

  const visibleReleases =
    channel === "all"
      ? RELEASES
      : RELEASES.filter((r) => r.channel === channel);

  return (
    <section className="mx-auto max-w-5xl px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-(--border-hairline) pb-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3 py-1 font-zen text-[10px] font-normal uppercase tracking-[0.08em] text-(--accent)">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Engineering Changelog</span>
          </div>
          <h1 className="font-editorial text-4xl leading-[1.05] font-semibold tracking-tight text-(--text-primary) sm:text-5xl">
            System releases & architecture milestones.
          </h1>
        </div>

        <Tabs
          value={channel}
          onValueChange={(v) => setChannel(v as "all" | "ui" | "security")}
        >
          <TabsList>
            <TabsTrigger value="all">All Releases</TabsTrigger>
            <TabsTrigger value="ui">Design & UI</TabsTrigger>
            <TabsTrigger value="security">Auth & Security</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="mt-10 space-y-6">
        {visibleReleases.map((item) => (
          <article
            key={item.version}
            className="rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-6 shadow-xs transition-colors hover:border-(--border-strong) sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-zen text-[13.5px] font-normal tracking-[0.02em] text-(--accent)">
                  {item.version}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-hairline) bg-(--bg-canvas) px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-(--text-primary)">
                  <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
                  {item.status}
                </span>
              </div>
              <Badge variant="outline">{item.date}</Badge>
            </div>

            <h2 className="mt-4 font-machina text-2xl font-semibold tracking-tight text-(--text-primary)">
              {item.title}
            </h2>

            <ul className="mt-4 space-y-2.5 border-t border-(--border-hairline) pt-4">
              {item.highlights.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-(--text-secondary)"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-(--accent)" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-6">
        <div>
          <p className="font-machina text-base font-semibold text-(--text-primary)">
            Ready to inspect your live ledger workspace?
          </p>
          <p className="text-xs text-(--text-secondary)">
            Sign in with Google or create your private vault account.
          </p>
        </div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-2.5 font-machina text-xs font-bold text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover)"
        >
          <span>Open Client Vault</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
};

export default Releases;
