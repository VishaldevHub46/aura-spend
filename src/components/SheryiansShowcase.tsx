import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FileSpreadsheet,
  Info,
  Layers,
  Lock,
  PieChart,
  ShieldCheck,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Button } from "./ui/button";
import { PointerSpotlightSurface } from "./PointerSpotlightSurface";
import { Progress } from "./ui/progress";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

gsap.registerPlugin(ScrollTrigger);

interface CapabilityCell {
  statusLabel: string;
  badge: string;
  stamp: string;
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
  tooltip: string;
  icon: typeof Layers;
  secondaryIcon: typeof ShieldCheck;
}

const CAPABILITY_CELLS: readonly CapabilityCell[] = [
  {
    statusLabel: "Live",
    badge: "Daily Capture",
    stamp: "CAPTURE",
    title: "Fast Expense Logging",
    description:
      "Record card charges, recurring leases, and travel receipts in seconds using Zod-validated integer precision with zero spreadsheet friction.",
    metric: "< 3.0s",
    metricLabel: "Average entry time",
    tooltip: "Strict integer validation prevents floating-point rounding drift.",
    icon: Layers,
    secondaryIcon: Lock,
  },
  {
    statusLabel: "Active",
    badge: "Live Telemetry",
    stamp: "CEILINGS",
    title: "Category Budget Caps",
    description:
      "Track Housing, Dining, Cloud, and Concierge ceilings side-by-side with live Chart.js velocity curves that adapt as every transaction settles.",
    metric: "4 Buckets",
    metricLabel: "Configurable monthly caps",
    tooltip: "Adjust category ceilings and alert percentages directly in Preferences.",
    icon: PieChart,
    secondaryIcon: Layers,
  },
  {
    statusLabel: "Gated",
    badge: "Vault Security",
    stamp: "PRIVACY",
    title: "Protected Private Ledger",
    description:
      "Internal dashboards stay completely hidden until Firebase authentication succeeds, while signed-in sessions and custom caps persist cleanly.",
    metric: "100%",
    metricLabel: "UID-scoped isolation",
    tooltip: "Protected routes block unauthenticated dashboard access across reloads.",
    icon: ShieldCheck,
    secondaryIcon: Lock,
  },
  {
    statusLabel: "Ready",
    badge: "Audit Export",
    stamp: "LEDGER",
    title: "Instant CSV Ledger Export",
    description:
      "Slice expenses by Retainers or Living tabs, search merchants instantaneously, and export clean formula-safe CSV reports at cycle close.",
    metric: "1-Click",
    metricLabel: "Filtered CSV generation",
    tooltip: "Exports matched rows while sanitizing spreadsheet formula triggers.",
    icon: FileSpreadsheet,
    secondaryIcon: ShieldCheck,
  },
];

interface SpendBucketSlide {
  statusLabel: string;
  tag: string;
  stamp: string;
  title: string;
  caption: string;
  amount: string;
  cap: string;
  percent: number;
}

const CAROUSEL_SLIDES: readonly SpendBucketSlide[] = [
  {
    statusLabel: "Tracked",
    tag: "Fixed Commitments",
    stamp: "RETAINER",
    title: "Housing & Monthly Retainers",
    caption:
      "Separate rent, fiber, and scheduled obligations from daily discretionary spend so your net liquid balance always reflects true cash availability.",
    amount: "₹24,500",
    cap: "₹32,000",
    percent: 76,
  },
  {
    statusLabel: "Synced",
    tag: "Recurring Infrastructure",
    stamp: "INFRA",
    title: "Cloud & SaaS Subscriptions",
    caption:
      "Catch creeping seat renewals, compute bursts, and hosting invoices early before automated card billing cycles close the month.",
    amount: "₹4,290",
    cap: "₹12,000",
    percent: 36,
  },
  {
    statusLabel: "Live",
    tag: "Lifestyle Spend",
    stamp: "TRAVEL",
    title: "Private Dining & Travel",
    caption:
      "Monitor restaurant tabs, lounge passes, and airfare bookings against calm monthly limits with zero guesswork on runway.",
    amount: "₹6,450",
    cap: "₹18,000",
    percent: 36,
  },
  {
    statusLabel: "Active",
    tag: "Personal Care",
    stamp: "ERRANDS",
    title: "Concierge & Errands",
    caption:
      "Capture everyday tailoring, household logistics, and errand charges cleanly without cluttering core capital reserves.",
    amount: "₹2,180",
    cap: "₹14,000",
    percent: 16,
  },
  {
    statusLabel: "Audited",
    tag: "Quarterly Governance",
    stamp: "ARCHIVE",
    title: "Reconciled Audit Ledger",
    caption:
      "Search across merchants, filter by retainer or living groups, and download filtered ledger snapshots in one click.",
    amount: "Instant",
    cap: "Full Export",
    percent: 100,
  },
];

const FAQ_ITEMS = [
  {
    id: "faq-safe-spend",
    question: "How does Aura Spend calculate my Safe-to-Spend reserve?",
    answer:
      "Aura Spend subtracts your recorded monthly expenses from your configured monthly ceiling and tracks category utilization across Housing, Dining, Cloud, and Lifestyle caps in real time.",
  },
  {
    id: "faq-persistence",
    question:
      "Do my login session, preferences, and added expenses stay saved on refresh?",
    answer:
      "Yes. Your Firebase authenticated session, light/dark theme, custom dashboard ceilings, currency preference, and every logged transaction persist automatically across reloads.",
  },
  {
    id: "faq-vault",
    question: "Why is the internal dashboard hidden before signing in?",
    answer:
      "Public visitors only see the landing overview, interactive budget planner, and engineering architecture specification. Once authenticated, the white-surface admin dashboard unlocks exclusively for your session.",
  },
  {
    id: "faq-export",
    question: "Can I customize dashboard caps or export my expenses to CSV?",
    answer:
      "Yes. Inside the Dashboard Budgets and Settings panels you can adjust monthly limits, set alert thresholds, pick currency formatting, and export formula-safe CSV ledgers.",
  },
];

/**
 * ChaiCode Cohort-inspired Core Capabilities & Spend Governance showcase with 3D-tilt
 * interactive cards, distinct per-section typography, and hover-triggered FAQ accordion.
 */
export function SheryiansShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const carouselTrackRef = useRef<HTMLDivElement>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [strictGuardOn, setStrictGuardOn] = useState(true);
  const [capabilityTab, setCapabilityTab] = useState("capture");
  const [hoveredFaq, setHoveredFaq] = useState<string>("");
  const [pinnedFaq, setPinnedFaq] = useState<string>("");

  const activeFaqValue = hoveredFaq || pinnedFaq;
  const maxSlideIndex = CAROUSEL_SLIDES.length - 1;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.from(".shery-card", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".shery-cards-grid",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".shery-buckets-header", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".shery-buckets-section",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".shery-bucket-card", {
        y: 44,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".shery-buckets-section",
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".shery-faq-header", {
        y: 30,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".shery-faq-section",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".shery-faq-row", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".shery-faq-list",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const track = carouselTrackRef.current;
    if (!track) return;

    const getStepWidth = () => {
      const firstCard = track.firstElementChild as HTMLElement | null;
      return firstCard ? firstCard.getBoundingClientRect().width + 24 : 560;
    };

    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: () => -carouselIndex * getStepWidth(),
        duration: 0.65,
        ease: "power3.out",
        force3D: true,
      });
    });

    const handleResize = () => {
      gsap.set(track, { x: -carouselIndex * getStepWidth() });
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      ctx.revert();
    };
  }, [carouselIndex]);

  const handlePrev = () => {
    setCarouselIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCarouselIndex((prev) => (prev >= maxSlideIndex ? 0 : prev + 1));
  };

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="space-y-28 py-24 sm:py-32"
    >
      {/* 1. Core Capabilities — ChaiCode Cohort-Inspired 3D-Tilt Cards */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-8 border-b border-(--border-hairline) pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-zen text-[11px] font-normal uppercase tracking-[0.09em] text-(--accent)">
              Core Capabilities
            </p>
            <h2 className="mt-3 font-editorial text-4xl leading-[1.04] font-semibold tracking-tight text-(--text-primary) sm:text-5xl lg:text-[54px]">
              Built for disciplined daily capital decisions.
            </h2>
          </div>

          <div className="grid grid-cols-1 divide-y divide-(--border-hairline) rounded-xl border border-(--border-hairline) bg-(--bg-elevated)/92 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-5">
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                Latency
              </p>
              <p className="mt-1 font-editorial text-xl font-semibold tabular-nums text-(--text-primary)">
                &lt; 16ms
              </p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                Accuracy
              </p>
              <p className="mt-1 font-editorial text-xl font-semibold tabular-nums text-(--text-primary)">
                Integer
              </p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                Guard
              </p>
              <p className="mt-1 font-editorial text-xl font-semibold tabular-nums text-(--accent)">
                {strictGuardOn ? "Active" : "Paused"}
              </p>
            </div>
          </div>
        </div>

        {/* 2x2 Floating ChaiCode Cohort Interactive Tilt Cards */}
        <div className="shery-cards-grid mt-10 grid gap-6 md:grid-cols-2">
          {CAPABILITY_CELLS.map((cell) => {
            const Icon = cell.icon;
            const SecondaryIcon = cell.secondaryIcon;
            return (
              <PointerSpotlightSurface
                key={cell.title}
                hoverLift={-6}
                spotRadius={320}
                enableTilt
                className="shery-card group rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-7 shadow-xs transition-colors duration-200 hover:border-(--border-strong) hover:bg-(--bg-elevated) sm:p-9"
              >
                <div>
                  {/* Primary Heading Stamp at Top (RETAINER / Cohort style) + Live Status */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-hairline) pb-4">
                    <span className="font-zen text-[11.5px] leading-none font-normal tracking-[0.04em] text-(--accent) uppercase sm:text-[12.5px]">
                      {cell.stamp}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-hairline) bg-(--bg-canvas) px-2.5 py-1 font-mono text-[10.5px] font-medium text-(--text-primary)">
                        <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
                        <span>{cell.statusLabel}</span>
                      </span>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label={`${cell.title} details`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-(--border-hairline) bg-(--bg-canvas) text-(--text-muted) transition hover:border-(--border-strong) hover:text-(--text-primary)"
                          >
                            <Info className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>{cell.tooltip}</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Readable Title & Details Directly Below Heading */}
                  <h3 className="mt-5 font-machina text-2xl leading-[1.15] font-semibold tracking-tight text-(--text-primary) sm:text-[26px]">
                    {cell.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-(--text-secondary)">
                    {cell.description}
                  </p>

                  {/* Recessed Cohort Telemetry Block */}
                  <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-(--border-hairline) bg-(--bg-canvas)/88 p-4 transition-colors group-hover:border-(--border-strong)">
                    <div className="flex items-center -space-x-2.5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-(--border-strong) bg-(--bg-elevated) text-(--accent) transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-(--border-hairline) bg-(--bg-subtle) text-(--text-primary) transition-transform duration-300 group-hover:translate-x-1">
                        <SecondaryIcon className="h-4.5 w-4.5" />
                      </span>
                    </div>

                    <div className="text-right">
                      <p className="font-editorial text-2xl font-bold tracking-tight tabular-nums text-(--text-primary) sm:text-3xl">
                        {cell.metric}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-(--text-muted)">
                        {cell.metricLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Clean Context Category & Action Row */}
                <div className="mt-6 flex items-center justify-between pt-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-(--text-muted)">
                    {cell.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-wider text-(--text-muted) transition-colors group-hover:text-(--text-primary)">
                    <span>Inspect</span>
                    <ChevronRight className="h-4 w-4 text-(--accent) transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </PointerSpotlightSurface>
            );
          })}
        </div>

        {/* Interactive Radix UI Capability Inspector Band */}
        <div className="mt-6 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-6 shadow-xs sm:p-8">
          <Tabs
            value={capabilityTab}
            onValueChange={setCapabilityTab}
            className="w-full"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-hairline) pb-5">
              <div className="flex items-center gap-3">
                <Lock className="h-4 w-4 text-(--accent)" />
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-(--text-primary)">
                  Interactive Governance Preview
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <TabsList className="h-auto flex-wrap">
                  <TabsTrigger value="capture">Capture</TabsTrigger>
                  <TabsTrigger value="ceilings">Budget Guard</TabsTrigger>
                  <TabsTrigger value="audit">Vault Storage</TabsTrigger>
                </TabsList>

                <label className="flex cursor-pointer items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider text-(--text-secondary)">
                  <Switch
                    checked={strictGuardOn}
                    onCheckedChange={setStrictGuardOn}
                    aria-label="Toggle cap warning threshold preview"
                  />
                  <span>Cap Warning Alert</span>
                </label>
              </div>
            </div>

            <TabsContent value="capture" className="mt-6">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-7">
                  <p className="font-machina text-xl font-medium text-(--text-primary)">
                    Sub-second Zod validated entry stream
                  </p>
                  <p className="text-[15px] text-(--text-secondary)">
                    Every logged rupee runs through strict integer schema validation before touching dashboard analytics.
                  </p>
                </div>
                <div className="space-y-2 md:col-span-5">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-(--text-secondary)">
                      Validation Throughput
                    </span>
                    <span className="text-(--accent)">100% Verified</span>
                  </div>
                  <Progress value={100} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ceilings" className="mt-6">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-7">
                  <p className="font-machina text-xl font-medium text-(--text-primary)">
                    Proactive threshold enforcement (
                    {strictGuardOn ? "Enabled" : "Muted"})
                  </p>
                  <p className="text-[15px] text-(--text-secondary)">
                    Set custom alert thresholds per category inside Dashboard Settings to flag drift above{" "}
                    {strictGuardOn ? "80%" : "unlimited"}.
                  </p>
                </div>
                <div className="space-y-2 md:col-span-5">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-(--text-secondary)">
                      Alert Sensitivity
                    </span>
                    <span className="text-(--accent)">
                      {strictGuardOn ? "80% Ceiling" : "Off"}
                    </span>
                  </div>
                  <Progress value={strictGuardOn ? 80 : 12} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="audit" className="mt-6">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-7">
                  <p className="font-machina text-xl font-medium text-(--text-primary)">
                    UID-Scoped Firestore Vault & CSV Serialization
                  </p>
                  <p className="text-[15px] text-(--text-secondary)">
                    Cloud Firestore documents preserve login state, layout preferences, and custom caps cleanly across devices.
                  </p>
                </div>
                <div className="space-y-2 md:col-span-5">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-(--text-secondary)">
                      Schema Integrity
                    </span>
                    <span className="text-(--accent)">Zod v4 Active</span>
                  </div>
                  <Progress value={96} />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* 2. Large Readable Spend Governance Carousel (ChaiCode Tilt Cards + Circular Nav) */}
      <div className="shery-buckets-section mx-auto max-w-7xl px-5 sm:px-8">
        <div className="shery-buckets-header flex flex-wrap items-end justify-between gap-6 border-b border-(--border-hairline) pb-8">
          <div>
            <p className="font-zen text-[11px] font-normal uppercase tracking-[0.09em] text-(--accent)">
              Spend Governance
            </p>
            <h2 className="mt-3 font-editorial text-4xl leading-[1.04] font-semibold tracking-tight text-(--text-primary) sm:text-5xl">
              Every category clearly tracked in place.
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="mr-1 font-mono text-xs tabular-nums text-(--text-muted)">
              {carouselIndex + 1} / {CAROUSEL_SLIDES.length}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label="Previous bucket"
              disabled={carouselIndex === 0}
              onClick={handlePrev}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label="Next bucket"
              onClick={handleNext}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="shery-buckets-parallax -my-4 overflow-x-hidden py-8">
          <div
            ref={carouselTrackRef}
            className="flex gap-6 will-change-transform"
          >
            {CAROUSEL_SLIDES.map((item) => (
              <PointerSpotlightSurface
                key={item.title}
                hoverLift={-6}
                spotRadius={320}
                enableTilt
                className="shery-bucket-card min-h-[340px] w-full shrink-0 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-6 shadow-xs transition-colors hover:border-(--border-strong) hover:bg-(--bg-elevated) sm:min-h-[360px] sm:w-[480px] sm:p-9 lg:w-[520px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-hairline) bg-(--bg-canvas) px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-(--text-primary)">
                      <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
                      <span>{item.statusLabel}</span>
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-(--text-muted)">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="mt-6 font-machina text-2xl leading-tight font-semibold text-(--text-primary) sm:text-[28px]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-(--text-secondary)">
                    {item.caption}
                  </p>
                </div>

                <div className="mt-8 space-y-4 border-t border-(--border-hairline) pt-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-editorial text-3xl font-bold tracking-tight tabular-nums text-(--text-primary) sm:text-4xl">
                      {item.amount}
                    </span>
                    <span className="font-mono text-xs text-(--text-secondary)">
                      Cap · {item.cap}
                    </span>
                  </div>
                  <Progress value={item.percent} />
                  <p className="font-zen text-[11.5px] leading-none font-normal tracking-[0.04em] text-(--accent) uppercase sm:text-[12px]">
                    {item.stamp}
                  </p>
                </div>
              </PointerSpotlightSurface>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Signature FAQ Reflection Section (Manrope reserved for signature & FAQ clarity) */}
      <div className="shery-faq-section mx-auto max-w-5xl px-5 sm:px-8">
        <div className="shery-faq-header border-b border-(--border-hairline) pb-8">
          <p className="font-zen text-[11px] font-normal uppercase tracking-[0.09em] text-(--accent)">
            System FAQ
          </p>
          <h2 className="mt-3 font-manrope text-3xl font-normal tracking-tight text-(--text-primary) sm:text-5xl">
            System Questions & Architecture Notes
          </h2>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-(--text-muted)">
            Hover any question to reveal its answer immediately
          </p>
        </div>

        <Accordion
          type="single"
          collapsible
          value={activeFaqValue}
          onValueChange={(next) => {
            setPinnedFaq(next);
            if (!next) setHoveredFaq("");
          }}
          className="shery-faq-list mt-6 divide-y divide-(--border-hairline) rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/94 px-6 shadow-xs sm:px-8"
        >
          {FAQ_ITEMS.map((faq) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              onPointerLeave={(e) => {
                if (e.pointerType !== "touch") {
                  setHoveredFaq((curr) => (curr === faq.id ? "" : curr));
                }
              }}
              className="shery-faq-row"
            >
              <AccordionTrigger
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") {
                    setHoveredFaq(faq.id);
                  }
                }}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) {
                    setHoveredFaq(faq.id);
                  }
                }}
                className="-mx-2 rounded-lg px-2 transition-colors hover:bg-(--bg-subtle)/50"
              >
                {faq.question}
              </AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
