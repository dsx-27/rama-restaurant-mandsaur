import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus, Sparkles } from "lucide-react";
import {
  RAMA_BEVERAGE_DESSERT_REEL,
  type HydratedDish,
  type BeverageDessertItem,
} from "@/data/ramaWebsiteData";
import { formatINR } from "./types";

gsap.registerPlugin(ScrollTrigger);

interface BeverageDessertReelProps {
  dishes: HydratedDish[];
  onQuickAdd: (dish: HydratedDish) => void;
}

export function BeverageDessertReel({ dishes, onQuickAdd }: BeverageDessertReelProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mobileReelRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [skewDeg, setSkewDeg] = useState(0);

  // Desktop GSAP pinned horizontal scroll + subtle velocity wobble (disabled on touch/mobile & reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;

    if (prefersReduced || !isDesktop || !sectionRef.current || !trackRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 96);

      gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${Math.max(900, track.scrollWidth - window.innerWidth + 160)}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              RAMA_BEVERAGE_DESSERT_REEL.length - 1,
              Math.floor(self.progress * RAMA_BEVERAGE_DESSERT_REEL.length)
            );
            setActiveIdx(idx);
            const velocity = gsap.utils.clamp(-5, 5, self.getVelocity() / 420);
            setSkewDeg(velocity);
          },
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const resolveDishForReel = (item: BeverageDessertItem): HydratedDish => {
    const exact = dishes.find(
      (d) =>
        d.name.toLowerCase() === item.name.toLowerCase() ||
        (item.matchProductName &&
          d.name.toLowerCase() === item.matchProductName.toLowerCase())
    );
    if (exact) return exact;
    return {
      _id: item.id,
      name: item.name,
      categoryName: "Beverages & Desserts",
      description: item.description,
      available: true,
      unit: "serving",
      sizes: { small: item.fallbackPrice },
      modifierGroups: [],
      imageUrl: item.imageUrl,
    };
  };

  const handleRibbonClick = (idx: number) => {
    setActiveIdx(idx);
    if (mobileReelRef.current && window.innerWidth < 1024) {
      const cardWidth = 300;
      mobileReelRef.current.scrollTo({ left: idx * cardWidth, behavior: "smooth" });
    }
  };

  return (
    <section
      id="beverages"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#1C120C] text-[#FAF5EB] py-16 sm:py-20 lg:min-h-screen lg:flex lg:flex-col lg:justify-center border-b border-[#FAF5EB]/10"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E5A93C] inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              04 · Coolers, Lassi &amp; Royal Mithai
            </p>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#FAF5EB]">
              POURED CHILLED. SERVED WARM.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#FAF5EB]/65 max-w-sm">
            Scroll through our chilled Punjabi lassi, roasted jeera chaas, kulhad chai, and warm
            khoya gulab jamuns.
          </p>
        </div>

        {/* Jelly Ribbon of Beverage & Dessert Names */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {RAMA_BEVERAGE_DESSERT_REEL.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleRibbonClick(idx)}
                className={`rama-ribbon-pill shrink-0 h-9 px-4 rounded-full text-xs font-bold tracking-wide cursor-pointer ${
                  isActive
                    ? "bg-[#E5A93C] text-[#1C120C] scale-105 shadow-md"
                    : "bg-white/8 text-[#FAF5EB]/75 hover:bg-white/15 border border-white/10"
                }`}
              >
                <span className="font-poster mr-1.5 opacity-75">{item.index}</span>
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Pinned Track / Mobile Native Horizontal Snap Reel */}
      <div
        ref={mobileReelRef}
        className="w-full overflow-x-auto lg:overflow-visible no-scrollbar px-4 sm:px-6 lg:px-12"
      >
        <div
          ref={trackRef}
          className="flex items-stretch gap-5 sm:gap-6 w-max pb-4 lg:pb-0"
        >
          {RAMA_BEVERAGE_DESSERT_REEL.map((item) => {
            const hydrated = resolveDishForReel(item);
            const livePrice =
              hydrated.name.toLowerCase() === item.name.toLowerCase()
                ? hydrated.sizes.small
                : item.fallbackPrice;

            return (
              <article
                key={item.id}
                className="w-[280px] sm:w-[320px] lg:w-[350px] shrink-0 rounded-3xl bg-[#261810] border border-[#FAF5EB]/12 overflow-hidden flex flex-col justify-between shadow-[0_18px_45px_rgba(0,0,0,0.35)] transition-transform duration-200"
                style={{
                  transform: `skewX(${skewDeg * 0.45}deg) rotate(${skewDeg * 0.25}deg)`,
                }}
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#261810] via-transparent to-black/25" />
                  <span className="absolute top-4 left-4 font-poster text-4xl text-[#E5A93C] leading-none drop-shadow">
                    {item.index}
                  </span>
                  <span
                    className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: item.accent }}
                  >
                    {item.category}
                  </span>
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="font-poster text-2xl text-[#FAF5EB] tracking-wide leading-tight">
                      {item.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#E5A93C]">{item.tagline}</p>
                    <p className="text-xs text-[#FAF5EB]/70 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#FAF5EB]/10">
                    <span className="font-poster text-3xl text-[#FAF5EB]">
                      {formatINR(livePrice)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(hydrated)}
                      className="h-10 px-4 rounded-full bg-[#E5A93C] hover:bg-[#D97706] text-[#1C120C] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Add to Table
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
