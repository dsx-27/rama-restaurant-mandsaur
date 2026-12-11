import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Menu, X, ShoppingBag, UtensilsCrossed, Monitor } from "lucide-react";
import type { BusinessInfo } from "@/services/publicMenuApi";

interface RamaNavbarProps {
  business: BusinessInfo;
  cartCount: number;
  cartTotal: number;
  onOpenCheckout: () => void;
  onScrollTo: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: "set-table", label: "Set Table" },
  { id: "kitchen", label: "Feasts" },
  { id: "spaces", label: "Dining" },
  { id: "beverages", label: "Drinks" },
  { id: "menu-book", label: "Menu Book" },
  { id: "reserve", label: "Reserve" },
];

export function RamaNavbar({
  business,
  cartCount,
  cartTotal,
  onOpenCheckout,
  onScrollTo,
}: RamaNavbarProps) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onScrollTo(id);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-[#FAF5EB]/95 backdrop-blur-md border-b border-[#1C120C]/10 shadow-[0_4px_24px_rgba(28,18,12,0.06)] py-2.5"
          : "bg-[#FAF5EB]/90 backdrop-blur-xs border-b border-transparent py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand Monogram & Wordmark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 text-left group shrink-0 cursor-pointer"
          aria-label="Rama Restaurant Home"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#8B1E1E] text-[#FAF5EB] font-poster text-xl tracking-wide shadow-sm group-hover:bg-[#6E1414] transition-colors">
            R
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#15803D] ring-2 ring-[#FAF5EB]"
              title="100% Pure Vegetarian"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display font-black text-base sm:text-lg tracking-tight text-[#1C120C] whitespace-nowrap">
              {business.name || "Rama Restaurant"}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B1E1E] mt-1 whitespace-nowrap">
              Mandsaur · Pure Veg
            </span>
          </span>
        </button>

        {/* Single-line Desktop Navigation */}
        <nav
          className="hidden lg:flex items-center gap-7 text-[13px] font-semibold tracking-wide text-[#1C120C]/75"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNav(link.id)}
              className="whitespace-nowrap hover:text-[#8B1E1E] transition-colors cursor-pointer py-1"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="h-10 px-3.5 rounded-full border border-[#1C120C]/15 text-xs font-semibold text-[#1C120C]/75 hover:text-[#8B1E1E] hover:border-[#8B1E1E]/40 transition-colors whitespace-nowrap cursor-pointer"
          >
            Staff POS
          </button>

          <button
            type="button"
            onClick={onOpenCheckout}
            className="relative h-10 px-4 rounded-full border border-[#8B1E1E]/25 bg-white text-xs font-bold text-[#1C120C] hover:border-[#8B1E1E] transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            aria-label="Open online order bag"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#8B1E1E]" />
            <span>{cartCount > 0 ? `₹${Math.round(cartTotal)}` : "Order"}</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-[#8B1E1E] text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav("reserve")}
            className="h-10 px-5 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white text-xs font-bold tracking-wide transition-colors whitespace-nowrap cursor-pointer"
          >
            Book a Table
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCheckout}
            className="relative h-10 px-3 rounded-full bg-white border border-[#1C120C]/15 text-xs font-bold text-[#1C120C] flex items-center gap-1.5 cursor-pointer"
            aria-label="View order"
          >
            <ShoppingBag className="h-4 w-4 text-[#8B1E1E]" />
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-[#8B1E1E] text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="h-10 w-10 flex items-center justify-center rounded-full border border-[#1C120C]/15 bg-white text-[#1C120C] cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#1C120C]/10 bg-[#FAF5EB] px-4 py-5 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className="min-h-[44px] px-4 rounded-xl bg-white/80 border border-[#1C120C]/10 text-left text-sm font-semibold text-[#1C120C] hover:border-[#8B1E1E]/40 transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-[#1C120C]/10 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate("/menu");
              }}
              className="min-h-[44px] px-3 rounded-xl border border-[#1C120C]/15 bg-white text-xs font-semibold text-[#1C120C] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <UtensilsCrossed className="h-3.5 w-3.5 text-[#8B1E1E]" />
              QR Menu
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate("/login");
              }}
              className="min-h-[44px] px-3 rounded-xl border border-[#1C120C]/15 bg-white text-xs font-semibold text-[#1C120C] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Monitor className="h-3.5 w-3.5 text-[#8B1E1E]" />
              Staff POS
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
