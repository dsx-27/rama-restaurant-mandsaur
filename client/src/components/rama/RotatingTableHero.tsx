import { useState, useMemo, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  SlidersHorizontal,
  MapPin,
  Clock,
  Sparkles,
  ArrowDown,
} from "lucide-react";
import type { BusinessInfo } from "@/services/publicMenuApi";
import type { HydratedDish } from "@/data/ramaWebsiteData";
import { formatINR, isKitchenOpenNow } from "./types";

interface RotatingTableHeroProps {
  business: BusinessInfo;
  dishes: HydratedDish[];
  onQuickAdd: (dish: HydratedDish) => void;
  onCustomizeDish: (dish: HydratedDish) => void;
  onScrollTo: (sectionId: string) => void;
}

export function RotatingTableHero({
  business,
  dishes,
  onQuickAdd,
  onCustomizeDish,
  onScrollTo,
}: RotatingTableHeroProps) {
  const heroDishes = useMemo(() => {
    const signatures = dishes.filter((d) => d.isHeroSignature);
    if (signatures.length >= 6) return signatures.slice(0, 6);
    const merged = [...signatures];
    for (const d of dishes) {
      if (merged.length >= 6) break;
      if (!merged.some((m) => m._id === d._id)) merged.push(d);
    }
    return merged.slice(0, 6);
  }, [dishes]);

  const [activeIndex, setActiveIndex] = useState(0);
  const dragStartX = useRef<number | null>(null);

  const count = Math.max(1, heroDishes.length);
  const stepAngle = 360 / count;
  // Rotate so active dish sits cleanly at top-right / 12 o'clock spotlight (-90deg offset)
  const tableRotation = -(activeIndex * stepAngle);
  const activeDish = heroDishes[activeIndex] || heroDishes[0];

  const isOpen = isKitchenOpenNow(business.openingTime, business.closingTime);

  const handleNext = () => setActiveIndex((prev) => (prev + 1) % count);
  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    if (Math.abs(delta) > 36) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
    dragStartX.current = null;
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF5EB] pt-6 pb-16 sm:pt-10 sm:pb-24 border-b border-[#1C120C]/10">
      {/* Subtle warm radial glow */}
      <div
        className="pointer-events-none absolute -top-24 right-0 h-[520px] w-[520px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(229,169,60,0.45) 0%, rgba(139,30,30,0.12) 55%, transparent 75%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 sm:pb-10 text-xs font-medium text-[#1C120C]/70">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#1C120C]/10 shadow-2xs">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-[#15803D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
            </span>
            <span className="font-semibold text-[#15803D]">100% Pure Vegetarian</span>
            <span className="text-[#1C120C]/30">•</span>
            <span>Jain Kitchen Available</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#8B1E1E]" />
              <span className={isOpen ? "text-[#15803D] font-semibold" : "text-[#8B1E1E] font-semibold"}>
                {isOpen ? "Kitchen Open" : "Opens Soon"}
              </span>
              <span>
                · {business.openingTime || "11:30"} – {business.closingTime || "23:00"}
              </span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#8B1E1E]" />
              Arora Colony, Mandsaur
            </span>
          </div>
        </div>

        {/* Main Hero Split: Editorial Copy + Rotating Overhead Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Editorial Headline + Active Dish Spotlight */}
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8B1E1E]">
                Malwa Heritage &amp; Clay Tandoor · Est. Mandsaur
              </p>
              <h1 className="font-display font-black text-4xl sm:text-5xl xl:text-[56px] leading-[1.04] text-[#1C120C]">
                THE ROYAL{" "}
                <span className="text-[#8B1E1E]">MALWA</span>{" "}
                TABLE.
              </h1>
              <p className="text-sm sm:text-base text-[#1C120C]/70 leading-relaxed max-w-md">
                Spin our signature dining table to explore live dishes straight from Rama
                Restaurant&apos;s kitchen — build your table pre-order or reserve a family booth
                in real time.
              </p>
            </div>

            {/* Active Dish Editorial Spotlight Card */}
            {activeDish && (
              <div className="rounded-2xl bg-white border border-[#1C120C]/10 p-5 sm:p-6 shadow-[0_12px_40px_rgba(28,18,12,0.06)] space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-poster text-2xl sm:text-3xl text-[#E5A93C] leading-none">
                        {String(activeIndex + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B1E1E] bg-[#8B1E1E]/8 px-2.5 py-0.5 rounded-full">
                        {activeDish.badge || activeDish.categoryName}
                      </span>
                    </div>
                    <h2 className="font-poster text-2xl sm:text-3xl tracking-wide text-[#1C120C] leading-tight">
                      {activeDish.name}
                    </h2>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-poster text-2xl sm:text-3xl text-[#8B1E1E] leading-none">
                      {formatINR(activeDish.sizes.small)}
                    </div>
                    {activeDish.sizes.large && (
                      <div className="text-[11px] font-medium text-[#1C120C]/55 mt-1">
                        Full {formatINR(activeDish.sizes.large)}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#1C120C]/70 leading-relaxed">
                  {activeDish.description}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onQuickAdd(activeDish)}
                    className="flex-1 min-w-[150px] h-11 px-5 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white text-xs sm:text-sm font-bold tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add to My Table
                  </button>
                  <button
                    type="button"
                    onClick={() => onCustomizeDish(activeDish)}
                    className="h-11 px-4 rounded-full border border-[#1C120C]/20 hover:border-[#8B1E1E] text-[#1C120C] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#8B1E1E]" />
                    Customize
                  </button>
                </div>
              </div>
            )}

            {/* Table Spin Controls + Quick Jump */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="h-11 w-11 rounded-full border border-[#1C120C]/20 bg-white hover:border-[#8B1E1E] hover:text-[#8B1E1E] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Spin table to previous signature dish"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="h-11 w-11 rounded-full border border-[#1C120C]/20 bg-white hover:border-[#8B1E1E] hover:text-[#8B1E1E] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Spin table to next signature dish"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="text-xs font-semibold text-[#1C120C]/55 ml-2">
                  Spin or tap any plate
                </span>
              </div>

              <button
                type="button"
                onClick={() => onScrollTo("set-table")}
                className="text-xs font-bold uppercase tracking-wider text-[#8B1E1E] hover:text-[#6E1414] inline-flex items-center gap-1.5 cursor-pointer"
              >
                Build Table
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Rotating Top-Down Round Dinner Table */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center order-1 lg:order-2">
            <div
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              className="relative w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] xl:w-[500px] xl:h-[500px] select-none touch-pan-y cursor-grab active:cursor-grabbing"
              role="region"
              aria-label="Interactive rotating signature dinner table"
            >
              {/* Outer Brass Halo Ring */}
              <div className="absolute inset-0 rounded-full border border-dashed border-[#E5A93C]/60" />

              {/* Top Spotlight Pointer */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 px-3 py-1 rounded-full bg-[#8B1E1E] text-[#FAF5EB] text-[10px] font-bold uppercase tracking-[0.18em] shadow-md">
                <Sparkles className="h-3 w-3 text-[#E5A93C]" />
                Featured Dish
              </div>

              {/* Rotating Wooden & Linen Table Disc */}
              <div
                className="absolute inset-3 sm:inset-4 rounded-full shadow-[0_24px_65px_rgba(28,18,12,0.18)] border-4 border-[#E5A93C]/50"
                style={{
                  background:
                    "radial-gradient(circle at 50% 50%, #3A1D12 0%, #24110A 62%, #170B06 100%)",
                  transform: `rotate(${tableRotation}deg)`,
                  transition: "transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {/* Inner decorative brass ring */}
                <div className="absolute inset-6 sm:inset-8 rounded-full border border-[#E5A93C]/25 pointer-events-none" />

                {/* Center Brass Medallion (counter-rotated so text stays upright) */}
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-24 w-24 sm:h-32 sm:w-32 rounded-full bg-[#FAF5EB] border-2 border-[#E5A93C] shadow-inner flex flex-col items-center justify-center text-center p-2 z-10"
                  style={{
                    transform: `translate(-50%, -50%) rotate(${-tableRotation}deg)`,
                    transition: "transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <span className="font-poster text-lg sm:text-2xl text-[#8B1E1E] leading-none">
                    RAMA
                  </span>
                  <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#1C120C]/65 mt-1">
                    Mandsaur
                  </span>
                  <span className="mt-1.5 h-0.5 w-8 bg-[#E5A93C]" />
                </div>

                {/* Radially Positioned Dish Plates */}
                {heroDishes.map((dish, idx) => {
                  const angleDeg = idx * stepAngle - 90;
                  const angleRad = (angleDeg * Math.PI) / 180;
                  const radiusPct = 36;
                  const leftPct = 50 + radiusPct * Math.cos(angleRad);
                  const topPct = 50 + radiusPct * Math.sin(angleRad);
                  const isActive = idx === activeIndex;

                  return (
                    <button
                      key={dish._id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none cursor-pointer ${
                        isActive ? "z-20 scale-115" : "z-10 opacity-85 hover:opacity-100"
                      }`}
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        width: isActive ? "31%" : "25%",
                        height: isActive ? "31%" : "25%",
                        transform: `translate(-50%, -50%) rotate(${-tableRotation}deg) ${
                          isActive ? "scale(1.12)" : "scale(1)"
                        }`,
                      }}
                      aria-label={`Inspect ${dish.name}`}
                    >
                      <div
                        className={`w-full h-full rounded-full p-1 sm:p-1.5 shadow-xl transition-all ${
                          isActive
                            ? "bg-gradient-to-tr from-[#E5A93C] via-[#FAF5EB] to-[#E5A93C] ring-4 ring-[#8B1E1E]/70"
                            : "bg-[#FAF5EB]/90 ring-2 ring-[#E5A93C]/40"
                        }`}
                      >
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          loading={idx < 2 ? "eager" : "lazy"}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                      <span
                        className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold whitespace-nowrap shadow-sm ${
                          isActive
                            ? "bg-[#8B1E1E] text-white"
                            : "bg-[#1C120C]/85 text-[#FAF5EB]"
                        }`}
                      >
                        {formatINR(dish.sizes.small)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dish Dots Selector */}
            <div className="flex items-center gap-2 mt-6">
              {heroDishes.map((dish, idx) => (
                <button
                  key={dish._id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "w-8 bg-[#8B1E1E]"
                      : "w-2 bg-[#1C120C]/20 hover:bg-[#8B1E1E]/50"
                  }`}
                  aria-label={`Select ${dish.name}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
