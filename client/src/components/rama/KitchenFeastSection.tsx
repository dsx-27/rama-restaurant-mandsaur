import { Flame, ShieldCheck, Leaf, Plus, Users } from "lucide-react";
import { RAMA_FEAST_COMBOS, type HydratedDish, type FeastComboCard } from "@/data/ramaWebsiteData";
import { formatINR } from "./types";

interface KitchenFeastSectionProps {
  dishes: HydratedDish[];
  onAddCombo: (combo: FeastComboCard) => void;
}

export function KitchenFeastSection({ dishes, onAddCombo }: KitchenFeastSectionProps) {
  const computeComboPrice = (combo: FeastComboCard) => {
    let total = 0;
    let matched = 0;
    for (const name of combo.dishNames) {
      const found = dishes.find((d) => d.name.toLowerCase() === name.toLowerCase());
      if (found) {
        total += found.sizes.small;
        matched += 1;
      }
    }
    return matched > 0 ? total : combo.fallbackPrice;
  };

  return (
    <section
      id="kitchen"
      className="py-16 sm:py-24 bg-[#FAF5EB] border-b border-[#1C120C]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Full-width Kitchen Editorial Banner */}
        <div className="relative rounded-[28px] overflow-hidden bg-[#1C120C] text-[#FAF5EB] min-h-[340px] sm:min-h-[420px] flex items-end shadow-[0_24px_60px_rgba(28,18,12,0.16)]">
          <img
            src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1600&q=85"
            alt="Rama Restaurant Mandsaur traditional clay tandoor and slow-simmered curries"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(28,18,12,0.92) 0%, rgba(28,18,12,0.68) 48%, rgba(139,30,30,0.35) 100%)",
            }}
          />

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E5A93C]">
                02 · The Kitchen at Bolkheda, Arora Colony
              </p>
              <h2 className="font-display font-black text-3xl sm:text-5xl lg:text-[54px] leading-[1.03] tracking-tight">
                PURE VEGETARIAN.
                <br />
                ROOTED IN MALWA.
                <br />
                <span className="text-[#E5A93C]">FIRED IN CLAY.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#FAF5EB]/80 max-w-xl leading-relaxed">
                Every gravy is hand-ground each morning, every roti is slapped onto glowing
                charcoal clay walls, and every Jain preparation is cooked in dedicated utensils.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3.5 text-center">
                <Leaf className="h-5 w-5 text-[#4ADE80] mx-auto mb-1.5" />
                <p className="font-poster text-lg tracking-wide">100%</p>
                <p className="text-[10px] uppercase tracking-wider text-[#FAF5EB]/70">Pure Veg</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3.5 text-center">
                <Flame className="h-5 w-5 text-[#E5A93C] mx-auto mb-1.5" />
                <p className="font-poster text-lg tracking-wide">800°C</p>
                <p className="text-[10px] uppercase tracking-wider text-[#FAF5EB]/70">Tandoor</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3.5 text-center">
                <ShieldCheck className="h-5 w-5 text-[#FAF5EB] mx-auto mb-1.5" />
                <p className="font-poster text-lg tracking-wide">JAIN</p>
                <p className="text-[10px] uppercase tracking-wider text-[#FAF5EB]/70">Dedicated</p>
              </div>
            </div>
          </div>
        </div>

        {/* Curated Feast Combo Cards */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B1E1E]">
                Curated Table Spreads
              </p>
              <h3 className="font-display font-black text-2xl sm:text-3xl text-[#1C120C] mt-1">
                FEASTS BUILT FOR SHARING.
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#1C120C]/60">
              One tap places every dish of the feast directly onto your live table ticket.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RAMA_FEAST_COMBOS.map((combo) => {
              const livePrice = computeComboPrice(combo);
              return (
                <article
                  key={combo.id}
                  className="group rounded-2xl bg-white border border-[#1C120C]/10 overflow-hidden shadow-[0_8px_28px_rgba(28,18,12,0.05)] hover:shadow-[0_16px_42px_rgba(28,18,12,0.11)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={combo.imageUrl}
                      alt={combo.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C120C]/70 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 font-poster text-2xl text-[#FAF5EB] drop-shadow">
                      {combo.index}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FAF5EB]/95 text-[#8B1E1E] text-[10px] font-bold uppercase tracking-wider">
                      {combo.tag}
                    </span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#FAF5EB]">
                      <Users className="h-3.5 w-3.5 text-[#E5A93C]" />
                      {combo.serves}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h4 className="font-poster text-xl text-[#1C120C] leading-snug">
                        {combo.title}
                      </h4>
                      <p className="text-xs text-[#1C120C]/65 leading-relaxed">{combo.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#1C120C]/8">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#1C120C]/50 block">
                          Live Bundle
                        </span>
                        <span className="font-poster text-2xl text-[#8B1E1E] leading-none">
                          {formatINR(livePrice)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddCombo(combo)}
                        className="h-10 px-4 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Feast
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
