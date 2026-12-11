import { useState, useRef } from "react";
import { Flame, Wind, MoveHorizontal } from "lucide-react";

export function TandoorSteamWipe() {
  const [splitPercent, setSplitPercent] = useState(52);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(88, Math.max(12, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section className="py-16 sm:py-24 bg-[#FAF5EB] border-b border-[#1C120C]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8B1E1E]">
              07 · Two Kitchen Worlds, One Frame
            </p>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#1C120C]">
              TANDOOR FIRE &amp; DUM STEAM.
            </h2>
          </div>
          <p className="text-sm text-[#1C120C]/65 max-w-md">
            Drag the brass handle across the frame to compare our blistering charcoal tandoor
            against our slow-sealed saffron handi &amp; desi ghee tadka station.
          </p>
        </div>

        {/* Interactive Split-Frame Drag Wipe */}
        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-[340px] sm:h-[460px] lg:h-[520px] rounded-[28px] overflow-hidden select-none touch-none cursor-ew-resize shadow-[0_24px_65px_rgba(28,18,12,0.18)] border border-[#1C120C]/15 bg-[#1C120C]"
        >
          {/* Base Layer (Right Side): Dum Steam & Desi Ghee Tadka */}
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1600&q=85"
              alt="Slow-steamed saffron Veg Dum Biryani and overnight Dal Makhani"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C120C]/85 via-[#1C120C]/20 to-transparent" />
            <div className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 text-right max-w-xs space-y-1.5 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5EB]/95 text-[#1C120C] text-[10px] font-bold uppercase tracking-widest">
                <Wind className="h-3.5 w-3.5 text-[#D97706]" />
                Station 02 · Slow Dum
              </span>
              <h3 className="font-poster text-2xl sm:text-3xl text-[#FAF5EB] tracking-wide">
                SAFFRON STEAM &amp; DESI GHEE
              </h3>
              <p className="text-xs text-[#FAF5EB]/80 hidden sm:block">
                Sealed handi Veg Dum Biryani, overnight Dal Makhani &amp; aromatic Malwa tadkas.
              </p>
            </div>
          </div>

          {/* Clipped Top Layer (Left Side): Charcoal Clay Tandoor */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          >
            <img
              src="https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1600&q=85"
              alt="Char-grilled Paneer Tikka Angara and clay oven Butter Naan"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C120C]/85 via-[#8B1E1E]/15 to-transparent" />
            <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 max-w-xs space-y-1.5 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B1E1E] text-[#FAF5EB] text-[10px] font-bold uppercase tracking-widest">
                <Flame className="h-3.5 w-3.5 text-[#E5A93C]" />
                Station 01 · Clay Fire
              </span>
              <h3 className="font-poster text-2xl sm:text-3xl text-[#FAF5EB] tracking-wide">
                800°C CHARCOAL TANDOOR
              </h3>
              <p className="text-xs text-[#FAF5EB]/80 hidden sm:block">
                Smoky Paneer Tikka Angara, blistered Butter Naan &amp; crisp whole-wheat rotis.
              </p>
            </div>
          </div>

          {/* Vertical Divider Line & Brass Drag Handle */}
          <div
            className="absolute inset-y-0 w-0.5 bg-[#E5A93C] shadow-[0_0_16px_rgba(229,169,60,0.9)] pointer-events-none"
            style={{ left: `${splitPercent}%` }}
          >
            <button
              type="button"
              role="slider"
              aria-label="Compare Tandoor Fire and Dum Steam kitchen stations"
              aria-valuemin={12}
              aria-valuemax={88}
              aria-valuenow={Math.round(splitPercent)}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") setSplitPercent((p) => Math.max(12, p - 6));
                if (e.key === "ArrowRight") setSplitPercent((p) => Math.min(88, p + 6));
              }}
              className="pointer-events-auto absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-[#FAF5EB] border-2 border-[#E5A93C] text-[#8B1E1E] shadow-xl flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#E5A93C]"
            >
              <MoveHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
