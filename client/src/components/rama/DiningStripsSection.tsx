import { useState } from "react";
import { Users, ArrowUpRight, Sparkles } from "lucide-react";

export interface HydratedDiningZone {
  section: string;
  tagline: string;
  description: string;
  ambience: string;
  imageUrl: string;
  totalTables: number;
  availableTables: number;
  maxSeats: number;
}

interface DiningStripsSectionProps {
  zones: HydratedDiningZone[];
  onReserveZone: (section: string) => void;
}

export function DiningStripsSection({ zones, onReserveZone }: DiningStripsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="spaces"
      className="py-16 sm:py-24 bg-[#FDFBF7] border-b border-[#1C120C]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8B1E1E]">
              03 · Live Floor Plan &amp; Ambience
            </p>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#1C120C]">
              DINING AT RAMA.
            </h2>
          </div>
          <p className="text-sm text-[#1C120C]/65 max-w-md">
            Hover or tap any dining wing to inspect live table availability synced directly from
            our front-desk POS floor plan.
          </p>
        </div>

        {/* Expanding Photo Strips (Desktop horizontal flex-grow, Mobile clean vertical accordion) */}
        <div className="flex flex-col lg:flex-row gap-3 lg:h-[480px]">
          {zones.map((zone, idx) => {
            const isActive = idx === activeIndex;
            const hasAvailable = zone.availableTables > 0;

            return (
              <div
                key={zone.section}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                aria-expanded={isActive}
                className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 ease-out border border-[#1C120C]/12 ${
                  isActive
                    ? "lg:flex-[3.2] min-h-[340px] lg:min-h-0"
                    : "lg:flex-[1] min-h-[110px] lg:min-h-0"
                }`}
              >
                <img
                  src={zone.imageUrl}
                  alt={zone.section}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                    isActive ? "scale-105" : "scale-100 brightness-75"
                  }`}
                />
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: isActive
                      ? "linear-gradient(180deg, rgba(28,18,12,0.18) 0%, rgba(28,18,12,0.88) 100%)"
                      : "linear-gradient(180deg, rgba(28,18,12,0.45) 0%, rgba(28,18,12,0.82) 100%)",
                  }}
                />

                {/* Top Index + Live Availability Pill */}
                <div className="relative z-10 p-5 flex items-center justify-between gap-2">
                  <span className="font-poster text-2xl sm:text-3xl text-[#E5A93C] leading-none">
                    0{idx + 1}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                      hasAvailable
                        ? "bg-[#15803D]/90 text-white"
                        : "bg-[#8B1E1E]/90 text-white"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                    {zone.availableTables}/{zone.totalTables} Free
                  </span>
                </div>

                {/* Bottom Content */}
                <div className="relative z-10 p-5 sm:p-6 mt-auto flex flex-col justify-end h-[calc(100%-72px)]">
                  {!isActive ? (
                    <div className="lg:mt-auto">
                      <h3 className="font-poster text-xl sm:text-2xl text-[#FAF5EB] tracking-wide leading-tight">
                        {zone.section}
                      </h3>
                      <p className="text-[11px] text-[#FAF5EB]/70 mt-1">
                        Up to {zone.maxSeats} guests
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 mt-auto max-w-lg">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5A93C]">
                        <Sparkles className="h-3.5 w-3.5" />
                        {zone.ambience}
                      </span>
                      <h3 className="font-poster text-3xl sm:text-4xl text-[#FAF5EB] tracking-wide leading-none">
                        {zone.section}
                      </h3>
                      <p className="text-sm font-semibold text-[#FAF5EB]/95">{zone.tagline}</p>
                      <p className="text-xs sm:text-sm text-[#FAF5EB]/75 leading-relaxed">
                        {zone.description}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF5EB]/90">
                          <Users className="h-4 w-4 text-[#E5A93C]" />
                          Max {zone.maxSeats} guests / table · {zone.totalTables} tables
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onReserveZone(zone.section);
                          }}
                          className="h-10 px-5 rounded-full bg-[#E5A93C] hover:bg-[#D97706] text-[#1C120C] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          Reserve {zone.section}
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
