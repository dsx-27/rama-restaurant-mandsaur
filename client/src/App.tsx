import { useMemo, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { useGetPublicMenuQuery } from "@/services/publicMenuApi";
import {
  RAMA_DEFAULT_BUSINESS,
  hydrateProductsFromApi,
  hydrateZonesFromApi,
  type HydratedDish,
  type FeastComboCard,
  type EditorialOffer,
  type EveningMood,
} from "@/data/ramaWebsiteData";
import { RamaNavbar } from "@/components/rama/RamaNavbar";
import { RotatingTableHero } from "@/components/rama/RotatingTableHero";
import { SetYourTableSection } from "@/components/rama/SetYourTableSection";
import { KitchenFeastSection } from "@/components/rama/KitchenFeastSection";
import { DiningStripsSection } from "@/components/rama/DiningStripsSection";
import { BeverageDessertReel } from "@/components/rama/BeverageDessertReel";
import { OffersSliderSection } from "@/components/rama/OffersSliderSection";
import { MenuBookSection } from "@/components/rama/MenuBookSection";
import { TandoorSteamWipe } from "@/components/rama/TandoorSteamWipe";
import { EveningMoodsMarquee } from "@/components/rama/EveningMoodsMarquee";
import { ReservationBookingSection } from "@/components/rama/ReservationBookingSection";
import {
  DishCustomizeModal,
  OnlineOrderModal,
} from "@/components/rama/OrderCheckoutModal";
import {
  type TableCartItem,
  type SelectedModifier,
  computeItemTotal,
} from "@/components/rama/types";

export function App() {
  const { data: menuResponse } = useGetPublicMenuQuery();

  const business = useMemo(
    () => ({
      ...RAMA_DEFAULT_BUSINESS,
      ...(menuResponse?.data?.business || {}),
    }),
    [menuResponse]
  );

  const dishes = useMemo(
    () => hydrateProductsFromApi(menuResponse?.data?.products),
    [menuResponse]
  );

  const zones = useMemo(
    () => hydrateZonesFromApi(menuResponse?.data?.zones),
    [menuResponse]
  );

  const taxRate = business.taxRate ?? 5;

  const [cart, setCart] = useState<TableCartItem[]>([]);
  const [customizingDish, setCustomizingDish] = useState<HydratedDish | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [preferredZone, setPreferredZone] = useState("AC Family Hall");

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const addItemToCart = useCallback(
    (
      dish: HydratedDish,
      size: "small" | "large" = "small",
      selectedModifiers: SelectedModifier[] = [],
      itemNote = "",
      quantity = 1
    ) => {
      const unitPrice =
        size === "large" && dish.sizes.large ? dish.sizes.large : dish.sizes.small;
      const modSig = selectedModifiers
        .map((m) => `${m.groupName}:${m.optionName}`)
        .sort()
        .join("|");
      const cartKey = `${dish._id}__${size}__${modSig}__${itemNote}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.cartKey === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          {
            cartKey,
            dish,
            size,
            unitPrice,
            quantity,
            selectedModifiers,
            itemNote,
          },
        ];
      });

      toast.success(`Placed ${dish.name} on your table`, { duration: 1800 });
    },
    []
  );

  const handleQuickAdd = useCallback(
    (dish: HydratedDish) => {
      addItemToCart(dish, "small", [], "", 1);
    },
    [addItemToCart]
  );

  const handleAddCombo = useCallback(
    (combo: FeastComboCard) => {
      let addedCount = 0;
      for (const dishName of combo.dishNames) {
        const match = dishes.find(
          (d) => d.name.toLowerCase() === dishName.toLowerCase()
        );
        if (match) {
          addItemToCart(match, "small", [], `Part of ${combo.title}`, 1);
          addedCount += 1;
        }
      }
      if (addedCount > 0) {
        scrollToSection("set-table");
      }
    },
    [dishes, addItemToCart, scrollToSection]
  );

  const handleUpdateQty = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handleReserveZone = useCallback(
    (section: string) => {
      setPreferredZone(section);
      scrollToSection("reserve");
    },
    [scrollToSection]
  );

  const handleOfferAction = useCallback(
    (offer: EditorialOffer) => {
      if (offer.presetDishName) {
        const found = dishes.find(
          (d) => d.name.toLowerCase() === offer.presetDishName!.toLowerCase()
        );
        if (found) addItemToCart(found, "small", [], "", 1);
      }
      scrollToSection(offer.ctaTarget);
    },
    [dishes, addItemToCart, scrollToSection]
  );

  const handleBookMood = useCallback(
    (mood: EveningMood) => {
      setPreferredZone(mood.zone);
      scrollToSection("reserve");
    },
    [scrollToSection]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + computeItemTotal(item), 0),
    [cart]
  );
  const cartGrandTotal =
    cartSubtotal + Number(((cartSubtotal * taxRate) / 100).toFixed(2));

  return (
    <div className="min-h-screen bg-[#FAF5EB] text-[#1C120C] font-editorial selection:bg-[#8B1E1E]/15 selection:text-[#8B1E1E] overflow-x-hidden">
      <RamaNavbar
        business={business}
        cartCount={cartCount}
        cartTotal={cartGrandTotal}
        onOpenCheckout={() => setCheckoutOpen(true)}
        onScrollTo={scrollToSection}
      />

      <main>
        <RotatingTableHero
          business={business}
          dishes={dishes}
          onQuickAdd={handleQuickAdd}
          onCustomizeDish={(dish) => setCustomizingDish(dish)}
          onScrollTo={scrollToSection}
        />

        <SetYourTableSection
          dishes={dishes}
          cart={cart}
          taxRate={taxRate}
          onQuickAdd={handleQuickAdd}
          onCustomizeDish={(dish) => setCustomizingDish(dish)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onOpenOnlineCheckout={() => setCheckoutOpen(true)}
          onCarryToBooking={() => scrollToSection("reserve")}
        />

        <KitchenFeastSection dishes={dishes} onAddCombo={handleAddCombo} />

        <DiningStripsSection zones={zones} onReserveZone={handleReserveZone} />

        <BeverageDessertReel dishes={dishes} onQuickAdd={handleQuickAdd} />

        <OffersSliderSection onOfferAction={handleOfferAction} />

        <MenuBookSection
          dishes={dishes}
          onQuickAdd={handleQuickAdd}
          onCustomizeDish={(dish) => setCustomizingDish(dish)}
        />

        <TandoorSteamWipe />

        <EveningMoodsMarquee onBookMood={handleBookMood} />

        <ReservationBookingSection
          business={business}
          zones={zones}
          cart={cart}
          taxRate={taxRate}
          preferredZone={preferredZone}
          onClearCart={handleClearCart}
        />
      </main>

      {/* Modals */}
      <DishCustomizeModal
        dish={customizingDish}
        onClose={() => setCustomizingDish(null)}
        onConfirmAdd={addItemToCart}
      />

      <OnlineOrderModal
        open={checkoutOpen}
        cart={cart}
        taxRate={taxRate}
        onClose={() => setCheckoutOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}

export default App;
