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
  index: string;
  badge: string;
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
  tooltip: string;
  icon: typeof Layers;
}

const CAPABILITY_CELLS: readonly CapabilityCell[] = [
  {
    index: "01",
    badge: "Daily Capture",
    title: "Fast Expense Logging",
    description:
      "Record card charges, recurring leases, and travel receipts in seconds using Zod-validated integer precision with zero spreadsheet friction.",
    metric: "< 3.0s",
    metricLabel: "Average entry time",
    tooltip: "Strict integer validation prevents floating-point rounding drift.",
    icon: Layers,
  },
  {
    index: "02",
    badge: "Live Telemetry",
    title: "Category Budget Caps",
    description:
      "Track Housing, Dining, Cloud, and Concierge ceilings side-by-side with live Chart.js velocity curves that adapt as every transaction settles.",
    metric: "4 Buckets",
    metricLabel: "Configurable monthly caps",
    tooltip: "Adjust category ceilings and alert percentages directly in Preferences.",
    icon: PieChart,
  },
  {
    index: "03",
    badge: "Vault Security",
    title: "Protected Private Ledger",
    description:
      "Internal dashboards stay completely hidden until authentication succeeds, while signed-in sessions and user preferences persist automatically.",
    metric: "100%",
    metricLabel: "Session & state retention",
    tooltip: "Protected routes block unauthenticated dashboard access across reloads.",
    icon: ShieldCheck,
  },
  {
    index: "04",
    badge: "Audit Ready",
    title: "Instant CSV Ledger Export",
    description:
      "Slice expenses by Retainers or Living tabs, search merchants instantaneously, and export clean reconciled CSV reports at cycle close.",
    metric: "1-Click",
    metricLabel: "Filtered CSV generation",
    tooltip: "Exports only currently matched rows while escaping quotes safely.",
    icon: FileSpreadsheet,
  },
];

interface SpendBucketSlide {
  index: string;
  tag: string;
  title: string;
  caption: string;
  amount: string;
  cap: string;
  percent: number;
}

const CAROUSEL_SLIDES: readonly SpendBucketSlide[] = [
  {
    index: "01 / 05",
    tag: "Fixed Commitments",
    title: "Housing & Monthly Retainers",
    caption:
      "Separate rent, fiber, and scheduled obligations from daily discretionary spend so your net liquid balance always reflects true cash availability.",
    amount: "₹24,500",
    cap: "₹32,000",
    percent: 76,
  },
  {
    index: "02 / 05",
    tag: "Recurring Infrastructure",
    title: "Cloud & SaaS Subscriptions",
    caption:
      "Catch creeping seat renewals, compute bursts, and hosting invoices early before automated card billing cycles close the month.",
    amount: "₹4,290",
    cap: "₹12,000",
    percent: 36,
  },
  {
    index: "03 / 05",
    tag: "Lifestyle Spend",
    title: "Private Dining & Travel",
    caption:
      "Monitor restaurant tabs, lounge passes, and airfare bookings against calm monthly limits with zero guesswork on runway.",
    amount: "₹6,450",
    cap: "₹18,000",
    percent: 36,
  },
  {
    index: "04 / 05",
    tag: "Personal Care",
    title: "Concierge & Errands",
    caption:
      "Capture everyday tailoring, household logistics, and errand charges cleanly without cluttering core capital reserves.",
    amount: "₹2,180",
    cap: "₹14,000",
    percent: 16,
  },
  {
    index: "05 / 05",
    tag: "Quarterly Governance",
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
    question: "How does AuraSpend calculate my Safe-to-Spend reserve?",
    answer:
      "AuraSpend subtracts your recorded monthly expenses from your configured monthly ceiling and tracks category utilization across Housing, Dining, Cloud, and Lifestyle caps in real time.",
  },
  {
    id: "faq-persistence",
    question: "Do my login session, preferences, and added expenses stay saved on refresh?",
    answer:
      "Yes. Your signed-in session, light/dark theme, custom dashboard ceilings, currency preference, and every logged transaction persist automatically in browser storage across reloads.",
  },
  {
    id: "faq-vault",
    question: "Why is the internal dashboard hidden before signing in?",
    answer:
      "Only the public Swiss grid overview and Client Vault access pages are exposed to visitors. Once signed in, the multi-section Linear/Vercel dashboard unlocks exclusively for your session.",
  },
  {
    id: "faq-export",
    question: "Can I customize dashboard caps or export my expenses to CSV?",
    answer:
      "Yes. Inside the Dashboard Preferences and Category Ceilings panels you can adjust monthly limits, set alert thresholds, pick preferred currency formatting, and export filtered CSV tables.",
  },
];

/**
 * Floating Core Capabilities cards (with Radix UI primitives), large non-clipping Spend
 * Governance carousel, and collapsed-by-default Hover/Click Radix UI FAQ accordion.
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

    const firstCard = track.firstElementChild as HTMLElement | null;
    const stepWidth = firstCard ? firstCard.getBoundingClientRect().width + 24 : 560;

    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: -carouselIndex * stepWidth,
        duration: 0.65,
        ease: "power3.out",
        force3D: true,
      });
    });

    return () => ctx.revert();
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
      {/* 1. Core Capabilities: Swiss / International Grid + Radix UI Add-ons */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-8 border-b border-(--border-hairline) pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
              Core Capabilities
            </p>
            <h2 className="mt-3 font-machina text-4xl leading-[1.04] font-normal tracking-tight text-(--text-primary) sm:text-5xl lg:text-[56px]">
              Built for disciplined daily capital decisions.
            </h2>
          </div>

          <div className="grid grid-cols-1 divide-y divide-(--border-hairline) border border-(--border-hairline) bg-(--bg-elevated) sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-5">
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                Latency
              </p>
              <p className="mt-1 font-manrope text-xl font-normal tabular-nums text-(--text-primary)">
                &lt; 16ms
              </p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                Accuracy
              </p>
              <p className="mt-1 font-manrope text-xl font-normal tabular-nums text-(--text-primary)">
                Integer
              </p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                Guard
              </p>
              <p className="mt-1 font-manrope text-xl font-normal tabular-nums text-(--accent)">
                {strictGuardOn ? "Active" : "Paused"}
              </p>
            </div>
          </div>
        </div>

        {/* Floating Architectural Capability Cards over live 3D background */}
        <div className="shery-cards-grid mt-10 grid gap-6 md:grid-cols-2">
          {CAPABILITY_CELLS.map((cell) => {
            const Icon = cell.icon;
            return (
              <PointerSpotlightSurface
                key={cell.title}
                spotRadius={280}
                className="shery-card group rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-8 shadow-xs transition-colors duration-200 hover:border-(--border-strong) hover:bg-(--bg-elevated) sm:p-10"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-(--text-secondary)">
                        {cell.badge}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label={`${cell.title} details`}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-(--border-hairline) bg-(--bg-canvas) text-(--text-muted) transition hover:border-(--border-strong) hover:text-(--text-primary)"
                          >
                            <Info className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>{cell.tooltip}</TooltipContent>
                      </Tooltip>

                      <span className="flex h-8 w-8 items-center justify-center rounded-md border border-(--border-hairline) bg-(--bg-canvas) text-(--accent) transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-8 font-machina text-2xl leading-[1.15] font-normal tracking-tight text-(--text-primary) sm:text-[30px]">
                    {cell.title}
                  </h3>
                  <p className="mt-4 font-manrope text-base leading-relaxed font-light text-(--text-secondary) sm:text-[17px]">
                    {cell.description}
                  </p>
                </div>

                <div className="mt-10 flex items-end justify-between border-t border-(--border-hairline) pt-5">
                  <div>
                    <p className="font-manrope text-3xl font-light tracking-tight tabular-nums text-(--text-primary) sm:text-4xl">
                      {cell.metric}
                    </p>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-(--text-muted)">
                      {cell.metricLabel}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-(--text-muted) transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-(--accent)" />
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
                  <p className="font-machina text-xl text-(--text-primary)">
                    Sub-second Zod validated entry stream
                  </p>
                  <p className="font-manrope text-[15px] font-light text-(--text-secondary)">
                    Every logged rupee runs through strict integer schema validation before touching dashboard analytics.
                  </p>
                </div>
                <div className="space-y-2 md:col-span-5">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-(--text-secondary)">Validation Throughput</span>
                    <span className="text-(--accent)">100% Verified</span>
                  </div>
                  <Progress value={100} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ceilings" className="mt-6">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-7">
                  <p className="font-machina text-xl text-(--text-primary)">
                    Proactive threshold enforcement ({strictGuardOn ? "Enabled" : "Muted"})
                  </p>
                  <p className="font-manrope text-[15px] font-light text-(--text-secondary)">
                    Set custom alert thresholds per category inside Dashboard Preferences to flag drift above {strictGuardOn ? "80%" : "unlimited"}.
                  </p>
                </div>
                <div className="space-y-2 md:col-span-5">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-(--text-secondary)">Alert Sensitivity</span>
                    <span className="text-(--accent)">{strictGuardOn ? "80% Ceiling" : "Off"}</span>
                  </div>
                  <Progress value={strictGuardOn ? 80 : 12} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="audit" className="mt-6">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-7">
                  <p className="font-machina text-xl text-(--text-primary)">
                    Persistent Client Vault & CSV Serialization
                  </p>
                  <p className="font-manrope text-[15px] font-light text-(--text-secondary)">
                    Browser storage schemas preserve login state, layout preferences, and custom caps cleanly across hard reloads.
                  </p>
                </div>
                <div className="space-y-2 md:col-span-5">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-(--text-secondary)">Schema Integrity</span>
                    <span className="text-(--accent)">Zod v4 Active</span>
                  </div>
                  <Progress value={96} />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* 2. Large Readable Spend Buckets Carousel */}
      <div className="shery-buckets-section mx-auto max-w-7xl px-5 sm:px-8">
        <div className="shery-buckets-header flex flex-wrap items-end justify-between gap-6 border-b border-(--border-hairline) pb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
              Spend Governance
            </p>
            <h2 className="mt-3 font-machina text-4xl leading-[1.04] font-normal tracking-tight text-(--text-primary) sm:text-5xl">
              Every category clearly tracked in place.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tabular-nums text-(--text-muted)">
              {carouselIndex + 1} / {CAROUSEL_SLIDES.length}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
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
              aria-label="Next bucket"
              onClick={handleNext}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Generous py-8 buffer guarantees hover motion never clips at top/bottom edge */}
        <div className="shery-buckets-parallax -my-4 overflow-x-hidden py-8">
          <div
            ref={carouselTrackRef}
            className="flex gap-6 will-change-transform"
          >
            {CAROUSEL_SLIDES.map((item) => (
              <PointerSpotlightSurface
                key={item.title}
                hoverLift={-5}
                spotRadius={320}
                className="shery-bucket-card min-h-[320px] w-[calc(100vw-2.5rem)] max-w-[540px] shrink-0 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-6 shadow-xs transition-colors hover:border-(--border-strong) hover:bg-(--bg-elevated) sm:min-h-[340px] sm:w-[490px] sm:p-10 lg:w-[540px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-md border border-(--border-hairline) bg-(--accent-soft) px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-(--accent)">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="mt-6 font-machina text-2xl leading-tight font-normal text-(--text-primary) sm:text-[30px]">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-manrope text-base leading-relaxed font-light text-(--text-secondary) sm:text-[17px]">
                    {item.caption}
                  </p>
                </div>

                <div className="mt-8 space-y-3 border-t border-(--border-hairline) pt-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-manrope text-4xl font-light tracking-tight tabular-nums text-(--text-primary) sm:text-[42px]">
                      {item.amount}
                    </span>
                    <span className="font-mono text-xs text-(--text-secondary)">
                      Cap · {item.cap}
                    </span>
                  </div>
                  <Progress value={item.percent} />
                </div>
              </PointerSpotlightSurface>
            ))}
          </div>
        </div>
      </div>

      {/* 3. FAQ Section Built on Radix UI Accordion (hover header pops up answer; collapsed on load) */}
      <div className="shery-faq-section mx-auto max-w-5xl px-5 sm:px-8">
        <div className="shery-faq-header border-b border-(--border-hairline) pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
            System FAQ
          </p>
          <h2 className="mt-3 font-machina text-3xl font-normal tracking-tight text-(--text-primary) sm:text-5xl">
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
                onFocus={() => setHoveredFaq(faq.id)}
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
