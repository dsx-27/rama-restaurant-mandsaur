import { useState, useMemo } from "react";
import {
  Plus,
  Minus,
  Trash2,
  SlidersHorizontal,
  ArrowRight,
  ShoppingBag,
  CalendarCheck,
  Utensils,
} from "lucide-react";
import type { HydratedDish } from "@/data/ramaWebsiteData";
import { type TableCartItem, computeItemTotal, formatINR } from "./types";

interface SetYourTableSectionProps {
  dishes: HydratedDish[];
  cart: TableCartItem[];
  taxRate: number;
  onQuickAdd: (dish: HydratedDish) => void;
  onCustomizeDish: (dish: HydratedDish) => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onOpenOnlineCheckout: () => void;
  onCarryToBooking: () => void;
}

const PLATE_SLOTS = [
  { x: 50, y: 50 },
  { x: 26, y: 30 },
  { x: 74, y: 30 },
  { x: 24, y: 68 },
  { x: 76, y: 68 },
  { x: 50, y: 20 },
  { x: 50, y: 80 },
  { x: 18, y: 49 },
  { x: 82, y: 49 },
];

export function SetYourTableSection({
  dishes,
  cart,
  taxRate,
  onQuickAdd,
  onCustomizeDish,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenOnlineCheckout,
  onCarryToBooking,
}: SetYourTableSectionProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(dishes.map((d) => d.categoryName)));
    return ["All", ...unique];
  }, [dishes]);

  const [activeCategory, setActiveCategory] = useState("All");

  const filteredDishes = useMemo(() => {
    if (activeCategory === "All") return dishes;
    return dishes.filter((d) => d.categoryName === activeCategory);
  }, [dishes, activeCategory]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + computeItemTotal(item), 0),
    [cart]
  );
  const taxAmount = Number(((subtotal * taxRate) / 100).toFixed(2));
  const grandTotal = subtotal + taxAmount;

  return (
    <section
      id="set-table"
      className="py-16 sm:py-24 bg-[#FDFBF7] border-b border-[#1C120C]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8B1E1E]">
              01 · Interactive Pre-Order Builder
            </p>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#1C120C]">
              SET YOUR OWN TABLE.
            </h2>
          </div>
          <p className="text-sm text-[#1C120C]/65 max-w-md">
            Tap any dish to place it onto your brass table. Order directly for takeaway or
            Mandsaur delivery, or carry your spread straight into your table reservation.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
          {categories.map((cat) => {
            const selected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 h-9 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selected
                    ? "bg-[#8B1E1E] text-white shadow-xs"
                    : "bg-white border border-[#1C120C]/12 text-[#1C120C]/75 hover:border-[#8B1E1E]/40"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3-Part Interactive Layout: Dish Picker | Visual Table Canvas | Live Ticket */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Tappable Dish Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
            {filteredDishes.map((dish) => {
              const inCartCount = cart
                .filter((c) => c.dish._id === dish._id)
                .reduce((s, c) => s + c.quantity, 0);

              return (
                <div
                  key={dish._id}
                  className={`group rounded-2xl p-3 bg-white border transition-all flex flex-col justify-between gap-2.5 ${
                    inCartCount > 0
                      ? "border-[#8B1E1E]/50 shadow-[0_6px_24px_rgba(139,30,30,0.08)]"
                      : "border-[#1C120C]/10 hover:border-[#E5A93C]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={dish.imageUrl}
                      alt={dish.name}
                      loading="lazy"
                      className="h-14 w-14 rounded-xl object-cover shrink-0 border border-[#1C120C]/10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex h-3 w-3 items-center justify-center rounded-[2px] border border-[#15803D] shrink-0">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-[#1C120C] leading-snug truncate">
                          {dish.name}
                        </h3>
                      </div>
                      <p className="text-[11px] text-[#1C120C]/55 line-clamp-2 mt-0.5 leading-snug">
                        {dish.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-[#1C120C]/6">
                    <div>
                      <span className="font-poster text-base text-[#8B1E1E]">
                        {formatINR(dish.sizes.small)}
                      </span>
                      {dish.sizes.large && (
                        <span className="text-[10px] text-[#1C120C]/50 ml-1.5">
                          / {formatINR(dish.sizes.large)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(dish.modifierGroups.length > 0 || dish.sizes.large) && (
                        <button
                          type="button"
                          onClick={() => onCustomizeDish(dish)}
                          className="h-8 w-8 rounded-full border border-[#1C120C]/15 hover:border-[#8B1E1E] text-[#1C120C]/70 hover:text-[#8B1E1E] flex items-center justify-center transition-colors cursor-pointer"
                          title="Choose size, spice level or Jain prep"
                          aria-label={`Customize ${dish.name}`}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onQuickAdd(dish)}
                        className="h-8 px-3 rounded-full bg-[#FAF5EB] hover:bg-[#8B1E1E] text-[#8B1E1E] hover:text-white border border-[#8B1E1E]/25 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {inCartCount > 0 ? `Added (${inCartCount})` : "Place"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Center: Interactive Visual Dining Table Canvas */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center py-2">
            <div className="relative w-[270px] h-[270px] sm:w-[300px] sm:h-[300px] rounded-full border-[6px] border-[#E5A93C]/55 shadow-[0_20px_55px_rgba(28,18,12,0.16)] flex items-center justify-center overflow-hidden"
              style={{
                background:
                  "radial-gradient(circle at 50% 45%, #3B1E13 0%, #23110A 68%, #160A06 100%)",
              }}
            >
              <div className="absolute inset-4 rounded-full border border-dashed border-[#E5A93C]/30 pointer-events-none" />

              {cart.length === 0 ? (
                <div className="text-center px-8 space-y-2 text-[#FAF5EB]/70">
                  <Utensils className="h-8 w-8 mx-auto text-[#E5A93C]/70" />
                  <p className="font-poster text-lg tracking-wide text-[#FAF5EB]">
                    YOUR TABLE IS READY
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Tap dishes on the left to watch your Rama spread come alive.
                  </p>
                </div>
              ) : (
                cart.slice(0, PLATE_SLOTS.length).map((item, idx) => {
                  const slot = PLATE_SLOTS[idx];
                  return (
                    <div
                      key={item.cartKey}
                      className="rama-plate-pop absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                      title={`${item.quantity}x ${item.dish.name}`}
                    >
                      <div className="relative h-16 w-16 sm:h-[70px] sm:w-[70px] rounded-full p-1 bg-[#FAF5EB] border-2 border-[#E5A93C] shadow-lg">
                        <img
                          src={item.dish.imageUrl}
                          alt={item.dish.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                        <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-[#8B1E1E] text-white text-[10px] font-bold flex items-center justify-center shadow">
                          {item.quantity}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <p className="text-[11px] font-medium text-[#1C120C]/55 mt-3 text-center">
              Live table preview · {cart.reduce((s, i) => s + i.quantity, 0)} plates placed
            </p>
          </div>

          {/* Right: Live "Your Table" Ticket */}
          <div className="lg:col-span-4 rounded-2xl bg-white border border-[#1C120C]/12 shadow-[0_14px_44px_rgba(28,18,12,0.07)] overflow-hidden">
            <div className="bg-[#1C120C] text-[#FAF5EB] px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A93C]">
                  Live Kitchen Ticket
                </p>
                <h3 className="font-poster text-xl tracking-wide mt-0.5">YOUR TABLE</h3>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-[11px] font-semibold text-[#FAF5EB]/65 hover:text-[#E5A93C] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div className="p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#1C120C]">No dishes placed yet</p>
                  <p className="text-xs text-[#1C120C]/55">
                    Add Paneer Tikka Angara, Malwa Sev Tamatar, or a Maharaja Thali to build your
                    live bill.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div
                        key={item.cartKey}
                        className="flex items-start justify-between gap-2 pb-3 border-b border-dashed border-[#1C120C]/12 last:border-b-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#1C120C] leading-snug">
                            {item.dish.name}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            <span className="text-[10px] font-semibold uppercase text-[#8B1E1E]">
                              {item.size === "large" ? "Full" : "Regular"}
                            </span>
                            {item.selectedModifiers.map((m) => (
                              <span
                                key={`${m.groupName}-${m.optionName}`}
                                className="text-[10px] text-[#1C120C]/60"
                              >
                                · {m.optionName}
                                {m.price > 0 ? ` (+₹${m.price})` : ""}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="inline-flex items-center rounded-full border border-[#1C120C]/15 bg-[#FAF5EB]">
                            <button
                              type="button"
                              onClick={() =>
                                item.quantity > 1
                                  ? onUpdateQty(item.cartKey, -1)
                                  : onRemoveItem(item.cartKey)
                              }
                              className="h-6 w-6 flex items-center justify-center text-[#1C120C] hover:text-[#8B1E1E] cursor-pointer"
                              aria-label={`Decrease quantity of ${item.dish.name}`}
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-1.5 text-xs font-bold font-tabular">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartKey, 1)}
                              className="h-6 w-6 flex items-center justify-center text-[#1C120C] hover:text-[#8B1E1E] cursor-pointer"
                              aria-label={`Increase quantity of ${item.dish.name}`}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-xs font-bold font-tabular text-[#1C120C] w-12 text-right">
                            {formatINR(computeItemTotal(item))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="pt-3 border-t border-[#1C120C]/10 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#1C120C]/65">
                      <span>Subtotal</span>
                      <span className="font-tabular font-semibold">{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#1C120C]/65">
                      <span>GST ({taxRate}%)</span>
                      <span className="font-tabular font-semibold">₹{taxAmount.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-[#1C120C]/15">
                      <span className="font-bold text-sm text-[#1C120C]">Estimated Total</span>
                      <span className="font-poster text-2xl text-[#8B1E1E] font-tabular">
                        {formatINR(grandTotal)}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Direct SaaS Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={onOpenOnlineCheckout}
                  className="w-full h-11 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Order Online (Takeaway / Delivery)
                </button>
                <button
                  type="button"
                  onClick={onCarryToBooking}
                  className="w-full h-11 rounded-full border border-[#1C120C]/20 hover:border-[#8B1E1E] text-[#1C120C] text-xs font-bold tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CalendarCheck className="h-4 w-4 text-[#8B1E1E]" />
                  {cart.length > 0
                    ? "Carry Pre-Order to Table Booking"
                    : "Skip to Table Reservation"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
