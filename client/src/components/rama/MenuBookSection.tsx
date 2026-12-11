import { useMemo, useState, useRef, useEffect } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Plus, SlidersHorizontal } from "lucide-react";
import type { HydratedDish } from "@/data/ramaWebsiteData";
import { formatINR } from "./types";

interface MenuBookSectionProps {
  dishes: HydratedDish[];
  onQuickAdd: (dish: HydratedDish) => void;
  onCustomizeDish: (dish: HydratedDish) => void;
}

interface BookChapter {
  id: string;
  label: string;
  chapterNum: string;
  subtitle: string;
  quote: string;
  isCover?: boolean;
  items: HydratedDish[];
}

export function MenuBookSection({
  dishes,
  onQuickAdd,
  onCustomizeDish,
}: MenuBookSectionProps) {
  const chapters = useMemo<BookChapter[]>(() => {
    const byCat = (matchers: string[]) =>
      dishes.filter((d) =>
        matchers.some((m) => d.categoryName.toLowerCase().includes(m.toLowerCase()))
      );

    const starters = byCat(["tandoori & starters", "starter"]);
    const paneer = byCat(["paneer", "curries", "veg"]);
    const dalRice = byCat(["dal", "rice", "biryani"]);
    const breadsThali = byCat(["bread", "thali"]);
    const chinese = byCat(["chinese", "indo"]);
    const beverages = byCat(["beverage", "dessert"]);

    return [
      {
        id: "cover",
        label: "Cover",
        chapterNum: "00",
        subtitle: "Pure Vegetarian North Indian, Malwa Heritage & Tandoori Kitchen",
        quote: "Arora Colony, Mandsaur · Live Menu Hydrated from Kitchen",
        isCover: true,
        items: [],
      },
      {
        id: "starters",
        label: "Tandoori & Starters",
        chapterNum: "01",
        subtitle: "Char-grilled over glowing embers & crisp evening plates",
        quote: "Served with fresh mint chutney & pickled onions",
        items: starters.length ? starters : dishes.slice(0, 3),
      },
      {
        id: "paneer",
        label: "Paneer & Malwa",
        chapterNum: "02",
        subtitle: "Heirloom Mandsaur curries & velvety makhani classics",
        quote: "Jain (No Onion / No Garlic) preparation available on request",
        items: paneer.length ? paneer : dishes.slice(2, 6),
      },
      {
        id: "dal-rice",
        label: "Dal, Rice & Biryani",
        chapterNum: "03",
        subtitle: "Desi ghee tadkas, overnight lentils & saffron handis",
        quote: "Aged long-grain basmati & slow-simmered lentils",
        items: dalRice.length ? dalRice : dishes.slice(6, 10),
      },
      {
        id: "breads-thali",
        label: "Breads & Thalis",
        chapterNum: "04",
        subtitle: "Clay-oven butter naan, rotis & the iconic Maharaja Thali",
        quote: "Slapped fresh to order against 800°C clay walls",
        items: breadsThali.length ? breadsThali : dishes.slice(10, 14),
      },
      {
        id: "chinese",
        label: "Indo-Chinese",
        chapterNum: "05",
        subtitle: "High-flame wok tosses for lively Mandsaur evenings",
        quote: "Crisp batters & house-crafted garlic-chilli glazes",
        items: chinese.length ? chinese : dishes.slice(12, 14),
      },
      {
        id: "drinks-sweets",
        label: "Drinks & Sweets",
        chapterNum: "06",
        subtitle: "Churned Punjabi lassi & warm cardamom khoya sweets",
        quote: "The sweet finale to every family feast",
        items: beverages.length ? beverages : dishes.slice(-2),
      },
    ];
  }, [dishes]);

  const [currentSpread, setCurrentSpread] = useState(0);
  const [scrollDriven, setScrollDriven] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  // Subtle scroll-driven page turning on desktop when user hasn't manually clicked a chapter
  useEffect(() => {
    if (!scrollDriven || typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || window.innerWidth < 1024) return;

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight * 0.65;
      if (totalScrollable <= 0) return;
      const progress = Math.min(1, Math.max(0, (-rect.top + 140) / totalScrollable));
      if (rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.25) {
        const target = Math.min(chapters.length - 1, Math.floor(progress * chapters.length));
        setCurrentSpread(target);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollDriven, chapters.length]);

  const goToSpread = (idx: number) => {
    setScrollDriven(false);
    setCurrentSpread(Math.max(0, Math.min(chapters.length - 1, idx)));
  };

  const activeChapter = chapters[currentSpread];

  return (
    <section
      id="menu-book"
      ref={sectionRef}
      className="py-16 sm:py-24 bg-[#FDFBF7] border-b border-[#1C120C]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8B1E1E] inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              06 · Open The Book
            </p>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#1C120C]">
              THE RAMA MENU BOOK.
            </h2>
          </div>
          <p className="text-sm text-[#1C120C]/65 max-w-md">
            Flip through every chapter — every dish price and modifier updates live from our
            restaurant POS. Tap <span className="font-bold text-[#8B1E1E]">+</span> to place any
            item onto your table.
          </p>
        </div>

        {/* Chapter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {chapters.map((ch, idx) => {
            const active = idx === currentSpread;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => goToSpread(idx)}
                className={`shrink-0 h-9 px-4 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#8B1E1E] text-white shadow-sm"
                    : "bg-white border border-[#1C120C]/12 text-[#1C120C]/75 hover:border-[#8B1E1E]/45"
                }`}
              >
                <span className="font-poster mr-1.5 opacity-70">{ch.chapterNum}</span>
                {ch.label}
              </button>
            );
          })}
        </div>

        {/* 3D Perspective Book Spread */}
        <div className="rama-book-stage relative max-w-5xl mx-auto">
          <div className="relative rounded-[26px] bg-[#24130D] p-2 sm:p-3.5 shadow-[0_28px_70px_rgba(28,18,12,0.22)] border border-[#E5A93C]/35">
            <div className="grid grid-cols-1 lg:grid-cols-2 rounded-[20px] overflow-hidden bg-[#FAF5EB] min-h-[460px] sm:min-h-[500px] relative">
              {/* Center Spine Shadow (Desktop) */}
              <div
                className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(28,18,12,0) 0%, rgba(28,18,12,0.14) 50%, rgba(28,18,12,0) 100%)",
                }}
              />

              {/* Left Page: Editorial Chapter Cover / Visual Plate */}
              <div
                key={`left-${activeChapter.id}`}
                className={`p-6 sm:p-10 flex flex-col justify-between transition-all duration-500 ${
                  activeChapter.isCover
                    ? "bg-[#8B1E1E] text-[#FAF5EB]"
                    : "bg-[#F5ECD9] text-[#1C120C] border-b lg:border-b-0 lg:border-r border-[#1C120C]/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-[0.26em] ${
                      activeChapter.isCover ? "text-[#E5A93C]" : "text-[#8B1E1E]"
                    }`}
                  >
                    Rama Restaurant · Mandsaur
                  </span>
                  <span
                    className={`font-poster text-4xl leading-none ${
                      activeChapter.isCover ? "text-[#E5A93C]" : "text-[#8B1E1E]/25"
                    }`}
                  >
                    {activeChapter.chapterNum}
                  </span>
                </div>

                {activeChapter.isCover ? (
                  <div className="py-10 space-y-5 text-center">
                    <div className="mx-auto h-20 w-20 rounded-full border-2 border-[#E5A93C] flex items-center justify-center font-poster text-4xl text-[#FAF5EB]">
                      R
                    </div>
                    <h3 className="font-poster text-4xl sm:text-5xl tracking-wide leading-none">
                      THE MALWA
                      <br />
                      KITCHEN BOOK
                    </h3>
                    <p className="text-xs sm:text-sm text-[#FAF5EB]/80 max-w-xs mx-auto leading-relaxed">
                      {activeChapter.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => goToSpread(1)}
                      className="mt-2 h-11 px-6 rounded-full bg-[#E5A93C] hover:bg-[#D97706] text-[#1C120C] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      Open Chapter 01
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="my-auto py-6 space-y-5">
                    <div className="space-y-2">
                      <h3 className="font-poster text-3xl sm:text-4xl text-[#1C120C] leading-none">
                        {activeChapter.label}
                      </h3>
                      <p className="text-sm text-[#1C120C]/70 leading-relaxed">
                        {activeChapter.subtitle}
                      </p>
                    </div>

                    {activeChapter.items[0] && (
                      <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden border border-[#1C120C]/10 shadow-md">
                        <img
                          src={activeChapter.items[0].imageUrl}
                          alt={activeChapter.items[0].name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1C120C]/75 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-[#FAF5EB]">
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-[#E5A93C] font-bold">
                              Chapter Highlight
                            </p>
                            <p className="font-poster text-xl leading-tight">
                              {activeChapter.items[0].name}
                            </p>
                          </div>
                          <span className="font-poster text-xl text-[#E5A93C]">
                            {formatINR(activeChapter.items[0].sizes.small)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <p
                  className={`text-[11px] font-medium italic ${
                    activeChapter.isCover ? "text-[#FAF5EB]/65 text-center" : "text-[#1C120C]/55"
                  }`}
                >
                  {activeChapter.quote}
                </p>
              </div>

              {/* Right Page: Live Dish Index or Cover Table of Contents */}
              <div
                key={`right-${activeChapter.id}`}
                className="p-6 sm:p-10 bg-[#FAF5EB] flex flex-col justify-between"
              >
                {activeChapter.isCover ? (
                  <div className="space-y-4 my-auto">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B1E1E]">
                      Contents · 100% Pure Vegetarian
                    </p>
                    <div className="divide-y divide-[#1C120C]/10">
                      {chapters.slice(1).map((ch, idx) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => goToSpread(idx + 1)}
                          className="w-full py-3.5 flex items-center justify-between text-left group cursor-pointer"
                        >
                          <div className="flex items-baseline gap-3">
                            <span className="font-poster text-lg text-[#E5A93C]">
                              {ch.chapterNum}
                            </span>
                            <span className="font-display font-bold text-base text-[#1C120C] group-hover:text-[#8B1E1E] transition-colors">
                              {ch.label}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-[#1C120C]/50 group-hover:text-[#8B1E1E]">
                            {ch.items.length} dishes →
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-[#1C120C]/12">
                      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B1E1E]">
                        Live Kitchen Pricing (INR)
                      </span>
                      <span className="text-[11px] font-semibold text-[#15803D]">
                        ● Pure Veg
                      </span>
                    </div>

                    <div className="divide-y divide-dashed divide-[#1C120C]/15">
                      {activeChapter.items.map((dish) => (
                        <div
                          key={dish._id}
                          className="py-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex h-3 w-3 items-center justify-center rounded-[2px] border border-[#15803D] shrink-0">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                              </span>
                              <h4 className="font-display font-bold text-sm sm:text-base text-[#1C120C]">
                                {dish.name}
                              </h4>
                              {dish.jainFriendly && (
                                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#15803D]/10 text-[#15803D]">
                                  Jain Option
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#1C120C]/60 leading-relaxed">
                              {dish.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="text-right">
                              <p className="font-poster text-lg text-[#8B1E1E] leading-none">
                                {formatINR(dish.sizes.small)}
                              </p>
                              {dish.sizes.large && (
                                <p className="text-[10px] text-[#1C120C]/50 mt-0.5">
                                  Full {formatINR(dish.sizes.large)}
                                </p>
                              )}
                            </div>
                            {(dish.modifierGroups.length > 0 || dish.sizes.large) && (
                              <button
                                type="button"
                                onClick={() => onCustomizeDish(dish)}
                                className="h-8 w-8 rounded-full border border-[#1C120C]/15 bg-white hover:border-[#8B1E1E] text-[#1C120C]/70 hover:text-[#8B1E1E] flex items-center justify-center transition-colors cursor-pointer"
                                aria-label={`Customize ${dish.name}`}
                              >
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onQuickAdd(dish)}
                              className="h-8 w-8 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white flex items-center justify-center transition-colors cursor-pointer"
                              aria-label={`Add ${dish.name} to table`}
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Book Page Navigation Footer */}
                <div className="pt-5 mt-5 border-t border-[#1C120C]/10 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={currentSpread === 0}
                    onClick={() => goToSpread(currentSpread - 1)}
                    className="h-9 px-3.5 rounded-full border border-[#1C120C]/15 bg-white disabled:opacity-35 text-xs font-bold text-[#1C120C] hover:border-[#8B1E1E] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev Page
                  </button>
                  <span className="text-xs font-bold text-[#1C120C]/50 font-tabular">
                    Page {currentSpread + 1} / {chapters.length}
                  </span>
                  <button
                    type="button"
                    disabled={currentSpread === chapters.length - 1}
                    onClick={() => goToSpread(currentSpread + 1)}
                    className="h-9 px-3.5 rounded-full border border-[#1C120C]/15 bg-white disabled:opacity-35 text-xs font-bold text-[#1C120C] hover:border-[#8B1E1E] inline-flex items-center gap-1 cursor-pointer"
                  >
                    Next Page
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
