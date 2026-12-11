import { useState } from "react";
import { CalendarHeart, Clock, Sparkles, ArrowRight } from "lucide-react";
import { RAMA_EVENING_MOODS, type EveningMood } from "@/data/ramaWebsiteData";

interface EveningMoodsMarqueeProps {
  onBookMood: (mood: EveningMood) => void;
}

export function EveningMoodsMarquee({ onBookMood }: EveningMoodsMarqueeProps) {
  const [selectedMood, setSelectedMood] = useState<EveningMood>(RAMA_EVENING_MOODS[0]);
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate list for seamless infinite loop
  const trackItems = [...RAMA_EVENING_MOODS, ...RAMA_EVENING_MOODS];

  return (
    <section
      id="moods"
      className="py-16 sm:py-24 bg-[#1C120C] text-[#FAF5EB] overflow-hidden border-b border-[#FAF5EB]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E5A93C]">
            08 · Seven Nights in Mandsaur
          </p>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#FAF5EB]">
            EVERY EVENING HAS A MOOD.
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#FAF5EB]/65 max-w-sm">
          Hover or tap any evening card to pause the strip and reveal its featured Malwa pairing.
        </p>
      </div>

      {/* Infinite Horizontal Marquee */}
      <div
        className="w-full overflow-hidden py-3"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className={`rama-marquee-track gap-4 px-4 ${isPaused ? "is-paused" : ""}`}>
          {trackItems.map((mood, idx) => {
            const isSelected = selectedMood.id === mood.id;
            return (
              <button
                key={`${mood.id}-${idx}`}
                type="button"
                onMouseEnter={() => setSelectedMood(mood)}
                onClick={() => setSelectedMood(mood)}
                className={`group text-left w-[250px] sm:w-[275px] shrink-0 rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "bg-[#2C1A12] border-[#E5A93C] -translate-y-2 shadow-[0_18px_40px_rgba(229,169,60,0.16)]"
                    : "bg-[#251710] border-[#FAF5EB]/12 hover:border-[#E5A93C]/50"
                }`}
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={mood.imageUrl}
                    alt={mood.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#251710] via-transparent to-black/30" />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#8B1E1E] text-[#FAF5EB] text-[10px] font-bold tracking-widest">
                    {mood.day}
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-poster text-xl text-[#FAF5EB] tracking-wide">
                    {mood.title}
                  </h3>
                  <p className="text-xs text-[#FAF5EB]/65 line-clamp-1">{mood.vibe}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Evening Details Drawer Underneath */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="rounded-2xl bg-[#271811] border border-[#E5A93C]/30 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-widest text-[#E5A93C]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                {selectedMood.day} · {selectedMood.zone}
              </span>
              <span className="text-[#FAF5EB]/30">•</span>
              <span className="inline-flex items-center gap-1 text-[#FAF5EB]/75">
                <Clock className="h-3.5 w-3.5" />
                {selectedMood.timeWindow}
              </span>
            </div>
            <h3 className="font-poster text-2xl sm:text-3xl text-[#FAF5EB] tracking-wide">
              {selectedMood.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#FAF5EB]/75 leading-relaxed">
              {selectedMood.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <span className="px-3 py-1 rounded-full bg-white/8 border border-white/10 text-[#FAF5EB]">
                <strong className="text-[#E5A93C]">Highlight:</strong> {selectedMood.featuredDish}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/8 border border-white/10 text-[#FAF5EB]">
                <strong className="text-[#E5A93C]">Pairing:</strong> {selectedMood.pairing}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBookMood(selectedMood)}
            className="shrink-0 h-12 px-6 rounded-full bg-[#E5A93C] hover:bg-[#D97706] text-[#1C120C] text-xs sm:text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <CalendarHeart className="h-4 w-4" />
            Book {selectedMood.zone}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
