import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Layers,
  PieChart,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { Button } from "./ui/button";

gsap.registerPlugin(ScrollTrigger);

const FEATURE_CARDS = [
  {
    badge: "Daily Capture",
    title: "Fast Expense Logging",
    description:
      "Log card charges, retainers, and travel expenses in seconds with clean category tagging and zero friction.",
    metric: "Under 3s entry",
    icon: Layers,
  },
  {
    badge: "Live Telemetry",
    title: "Category Budget Caps",
    description:
      "Track Housing, Dining, Cloud, and Concierge budgets side-by-side with live curves that update as you spend.",
    metric: "Real-time pacing",
    icon: PieChart,
  },
  {
    badge: "Vault Security",
    title: "Protected Ledger",
    description:
      "Internal dashboards stay hidden until signed in, and every recorded expense persists cleanly across refreshes.",
    metric: "Zero session loss",
    icon: ShieldCheck,
  },
];

const CAROUSEL_SLIDES = [
  {
    tag: "Fixed Commitments",
    title: "Housing & Monthly Retainers",
    caption:
      "Separate rent, fiber, and scheduled obligations from daily discretionary spend so your true balance stays honest.",
    amount: "₹24,500",
    share: "32% of cap",
  },
  {
    tag: "Recurring Tools",
    title: "Cloud & Subscriptions",
    caption:
      "Catch creeping SaaS renewals and infrastructure spend early before billing cycles close.",
    amount: "₹4,290",
    share: "36% of cap",
  },
  {
    tag: "Lifestyle Spend",
    title: "Private Dining & Travel",
    caption:
      "Monitor restaurant tabs, flights, and weekend lounges against clear monthly limits.",
    amount: "₹6,450",
    share: "36% of cap",
  },
  {
    tag: "Personal Care",
    title: "Concierge & Errands",
    caption:
      "Capture everyday errands cleanly without cluttering your core monthly reserve view.",
    amount: "₹2,180",
    share: "16% of cap",
  },
  {
    tag: "Audit Ready",
    title: "One-Click CSV Export",
    caption:
      "Export filtered ledger views straight to clean CSV whenever you review quarterly cashflow.",
    amount: "Instant",
    share: "Full history",
  },
];

const FAQ_ITEMS = [
  {
    question: "How does AuraSpend calculate my Safe-to-Spend reserve?",
    answer:
      "AuraSpend subtracts your recorded monthly expenses from your calibrated monthly ceiling and breaks spending down across Housing, Dining, Cloud, and Lifestyle caps in real time.",
  },
  {
    question: "Do my login session and added expenses stay saved on refresh?",
    answer:
      "Yes. Your signed-in session, theme preference, registered accounts, and every logged transaction persist automatically in browser storage so refreshing never resets your ledger.",
  },
  {
    question: "Why is the internal dashboard hidden before signing in?",
    answer:
      "Only the public landing showcase and Client Vault access pages are exposed to unauthenticated visitors. Once you sign in, your private executive dashboard unlocks.",
  },
  {
    question: "Can I export my expenses or filter by category?",
    answer:
      "Yes. Inside the dashboard you can filter by All, Retainers, or Living tabs, search by title or merchant, narrow by category, and export the filtered ledger directly as CSV.",
  },
];

/**
 * Sheryians-inspired Cards Grid, Horizontal Snap Carousel, and Interactive FAQ Accordion.
 */
export function SheryiansShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.from(".shery-card", {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".shery-cards-grid",
          start: "top 84%",
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const scrollCarousel = (direction: "prev" | "next") => {
    const track = carouselRef.current;
    if (!track) return;
    const distance = direction === "next" ? 360 : -360;
    track.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="space-y-24 py-20 sm:py-28"
    >
      {/* 1. Sheryians-Style Cards Section */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
              Core Capabilities
            </p>
            <h2 className="mt-2 font-machina text-3xl font-normal tracking-tight text-(--text-primary) sm:text-5xl">
              Built for clear daily money decisions
            </h2>
          </div>
          <p className="max-w-sm font-manrope text-sm font-light text-(--text-secondary)">
            Clean workflows designed to make tracking expenses effortless from
            the first entry.
          </p>
        </div>

        <div className="shery-cards-grid mt-10 grid gap-6 md:grid-cols-3">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="shery-card group flex flex-col justify-between rounded-2xl border border-(--border-hairline) bg-(--bg-elevated) p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-(--border-strong)"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-(--border-hairline) bg-(--bg-subtle) text-(--accent)">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="rounded-full border border-(--border-hairline) bg-(--bg-canvas) px-3 py-1 font-mono text-[10.5px] uppercase tracking-wider text-(--text-secondary)">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="mt-6 font-machina text-xl font-normal tracking-tight text-(--text-primary)">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 font-manrope text-sm leading-relaxed font-light text-(--text-secondary)">
                    {card.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-(--border-hairline) pt-4">
                  <span className="font-mono text-xs font-medium text-(--accent)">
                    {card.metric}
                  </span>
                  <ChevronRight className="h-4 w-4 text-(--text-muted) transition-transform duration-200 group-hover:translate-x-1 group-hover:text-(--text-primary)" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Sheryians-Style Horizontal Snap Carousel */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
              Spend Buckets
            </p>
            <h2 className="mt-2 font-machina text-3xl font-normal tracking-tight text-(--text-primary) sm:text-4xl">
              Every category tracked in place
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Scroll carousel left"
              onClick={() => scrollCarousel("prev")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Scroll carousel right"
              onClick={() => scrollCarousel("next")}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
        >
          {CAROUSEL_SLIDES.map((item) => (
            <div
              key={item.title}
              className="flex w-76 shrink-0 snap-start flex-col justify-between rounded-2xl border border-(--border-hairline) bg-(--bg-elevated) p-6 transition-colors hover:border-(--border-strong) sm:w-84"
            >
              <div>
                <span className="rounded-full bg-(--accent-soft) px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider text-(--accent)">
                  {item.tag}
                </span>
                <h3 className="mt-4 font-machina text-lg font-normal text-(--text-primary)">
                  {item.title}
                </h3>
                <p className="mt-2 font-manrope text-sm leading-relaxed font-light text-(--text-secondary)">
                  {item.caption}
                </p>
              </div>

              <div className="mt-6 flex items-baseline justify-between border-t border-(--border-hairline) pt-4">
                <span className="font-manrope text-2xl font-light tabular-nums text-(--text-primary)">
                  {item.amount}
                </span>
                <span className="font-mono text-[11px] text-(--text-muted)">
                  {item.share}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Sheryians-Style Interactive FAQ Accordion */}
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
            FAQ
          </p>
          <h2 className="mt-2 font-machina text-3xl font-normal tracking-tight text-(--text-primary) sm:text-5xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-xl border border-(--border-hairline) bg-(--bg-elevated) transition-colors hover:border-(--border-strong)"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-manrope text-sm font-medium text-(--text-primary) sm:text-base">
                    {faq.question}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-(--accent)"
                  >
                    <Plus className="h-4 w-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-(--border-hairline) px-5 pt-3 pb-4 font-manrope text-sm leading-relaxed font-light text-(--text-secondary)">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
