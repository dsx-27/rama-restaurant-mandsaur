import { useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from "lucide-react";
import { RAMA_OFFERS, type EditorialOffer } from "@/data/ramaWebsiteData";

interface OffersSliderSectionProps {
  onOfferAction: (offer: EditorialOffer) => void;
}

export function OffersSliderSection({ onOfferAction }: OffersSliderSectionProps) {
  const [index, setIndex] = useState(0);
  const current = RAMA_OFFERS[index];

  const handlePrev = () =>
    setIndex((prev) => (prev - 1 + RAMA_OFFERS.length) % RAMA_OFFERS.length);
  const handleNext = () => setIndex((prev) => (prev + 1) % RAMA_OFFERS.length);

  return (
    <section
      id="offers"
      className="py-16 sm:py-24 bg-[#FAF5EB] border-b border-[#1C120C]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8B1E1E]">
              05 · House Specials &amp; Direct Perks
            </p>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#1C120C]">
              MANDSAUR TABLE PRIVILEGES.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="h-11 w-11 rounded-full border border-[#1C120C]/20 bg-white hover:border-[#8B1E1E] hover:text-[#8B1E1E] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Previous offer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="h-11 w-11 rounded-full border border-[#1C120C]/20 bg-white hover:border-[#8B1E1E] hover:text-[#8B1E1E] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Next offer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Active Promo Slide */}
        <div className="rounded-[28px] overflow-hidden bg-white border border-[#1C120C]/10 shadow-[0_18px_50px_rgba(28,18,12,0.08)] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px]">
            <img
              src={current.imageUrl}
              alt={current.title}
              className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#1C120C]/60 via-transparent to-transparent" />
            <span className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-[#FAF5EB] text-[#8B1E1E] text-[11px] font-bold uppercase tracking-[0.18em] shadow">
              {current.code}
            </span>
            <span className="absolute bottom-5 left-5 font-poster text-5xl text-[#FAF5EB]/90 leading-none">
              0{index + 1} / 0{RAMA_OFFERS.length}
            </span>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#D97706]">
                <Sparkles className="h-3.5 w-3.5" />
                {current.eyebrow}
              </span>
              <h3 className="font-poster text-3xl sm:text-4xl text-[#1C120C] leading-tight">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-[#1C120C]/70 leading-relaxed">
                {current.subtitle}
              </p>

              <div className="inline-flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF5EB] border border-[#E5A93C]/40 text-xs font-bold text-[#8B1E1E]">
                {current.highlight}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#1C120C]/10">
              <span className="text-xs font-medium text-[#1C120C]/55">{current.validity}</span>
              <button
                type="button"
                onClick={() => onOfferAction(current)}
                className="h-11 px-6 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {current.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Slide Indicator Pills */}
        <div className="flex items-center justify-center gap-2">
          {RAMA_OFFERS.map((offer, i) => (
            <button
              key={offer.id}
              type="button"
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === index
                  ? "w-10 bg-[#8B1E1E]"
                  : "w-2.5 bg-[#1C120C]/20 hover:bg-[#8B1E1E]/45"
              }`}
              aria-label={`View offer: ${offer.title}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
