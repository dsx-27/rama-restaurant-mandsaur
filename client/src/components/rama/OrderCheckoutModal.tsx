import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  Store,
  Utensils,
  CheckCircle2,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { useCreateOnlineOrderMutation } from "@/services/publicMenuApi";
import type { HydratedDish } from "@/data/ramaWebsiteData";
import {
  type TableCartItem,
  type SelectedModifier,
  computeItemTotal,
  formatINR,
} from "./types";

interface DishCustomizeModalProps {
  dish: HydratedDish | null;
  onClose: () => void;
  onConfirmAdd: (
    dish: HydratedDish,
    size: "small" | "large",
    modifiers: SelectedModifier[],
    itemNote: string,
    quantity: number
  ) => void;
}

export function DishCustomizeModal({
  dish,
  onClose,
  onConfirmAdd,
}: DishCustomizeModalProps) {
  const [size, setSize] = useState<"small" | "large">("small");
  const [selectedMods, setSelectedMods] = useState<SelectedModifier[]>([]);
  const [itemNote, setItemNote] = useState("");
  const [quantity, setQuantity] = useState(1);

  if (!dish) return null;

  const basePrice =
    size === "large" && dish.sizes.large ? dish.sizes.large : dish.sizes.small;
  const modsPrice = selectedMods.reduce((sum, m) => sum + m.price, 0);
  const total = (basePrice + modsPrice) * quantity;

  const toggleModifier = (
    groupName: string,
    optionName: string,
    price: number,
    multiSelect?: boolean
  ) => {
    setSelectedMods((prev) => {
      const exists = prev.some(
        (m) => m.groupName === groupName && m.optionName === optionName
      );
      if (exists) {
        return prev.filter(
          (m) => !(m.groupName === groupName && m.optionName === optionName)
        );
      }
      if (!multiSelect) {
        return [
          ...prev.filter((m) => m.groupName !== groupName),
          { groupName, optionName, price },
        ];
      }
      return [...prev, { groupName, optionName, price }];
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C120C]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${dish.name}`}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FAF5EB] text-[#1C120C] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-[#1C120C]/15">
        {/* Header */}
        <div className="p-5 bg-white border-b border-[#1C120C]/10 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={dish.imageUrl}
              alt={dish.name}
              className="h-14 w-14 rounded-2xl object-cover border border-[#1C120C]/10 shrink-0"
            />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#15803D]">
                ● Pure Veg · {dish.categoryName}
              </span>
              <h3 className="font-poster text-2xl text-[#1C120C] leading-tight">
                {dish.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-full border border-[#1C120C]/15 flex items-center justify-center hover:bg-[#FAF5EB] cursor-pointer"
            aria-label="Close customization modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Size Selector */}
          {dish.sizes.large && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70">
                Portion Size
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSize("small")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    size === "small"
                      ? "border-[#8B1E1E] bg-[#8B1E1E]/6 ring-1 ring-[#8B1E1E]"
                      : "border-[#1C120C]/12 bg-white"
                  }`}
                >
                  <span className="text-xs font-bold block">Half / Regular</span>
                  <span className="font-poster text-lg text-[#8B1E1E]">
                    {formatINR(dish.sizes.small)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSize("large")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    size === "large"
                      ? "border-[#8B1E1E] bg-[#8B1E1E]/6 ring-1 ring-[#8B1E1E]"
                      : "border-[#1C120C]/12 bg-white"
                  }`}
                >
                  <span className="text-xs font-bold block">Full / Family</span>
                  <span className="font-poster text-lg text-[#8B1E1E]">
                    {formatINR(dish.sizes.large)}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Live Modifier Groups */}
          {dish.modifierGroups.map((group) => (
            <div key={group._id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70">
                  {group.name}
                </p>
                <span className="text-[10px] font-semibold text-[#1C120C]/50">
                  {group.multiSelect ? "Select multiple" : "Choose one"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.options.map((opt) => {
                  const checked = selectedMods.some(
                    (m) => m.groupName === group.name && m.optionName === opt.name
                  );
                  return (
                    <button
                      key={opt.name}
                      type="button"
                      onClick={() =>
                        toggleModifier(group.name, opt.name, opt.price, group.multiSelect)
                      }
                      className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        checked
                          ? "border-[#8B1E1E] bg-[#8B1E1E] text-white"
                          : "border-[#1C120C]/12 bg-white text-[#1C120C] hover:border-[#E5A93C]"
                      }`}
                    >
                      <span className="truncate">{opt.name}</span>
                      {opt.price > 0 && (
                        <span className={checked ? "text-[#E5A93C]" : "text-[#8B1E1E]"}>
                          +₹{opt.price}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Kitchen Note */}
          <div className="space-y-1.5">
            <label
              htmlFor="rama-item-note"
              className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70"
            >
              Kitchen Instruction (Optional)
            </label>
            <input
              id="rama-item-note"
              type="text"
              value={itemNote}
              onChange={(e) => setItemNote(e.target.value)}
              placeholder="e.g. Less oil, extra crispy, no coriander"
              className="w-full h-10 px-3.5 rounded-xl border border-[#1C120C]/15 bg-white text-xs text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#1C120C]/10 flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-full border border-[#1C120C]/15 bg-[#FAF5EB]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="h-10 w-10 flex items-center justify-center hover:text-[#8B1E1E] cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="px-2 font-bold text-sm font-tabular">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="h-10 w-10 flex items-center justify-center hover:text-[#8B1E1E] cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onConfirmAdd(dish, size, selectedMods, itemNote.trim(), quantity);
              onClose();
            }}
            className="flex-1 h-11 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Add to Table · {formatINR(total)}
          </button>
        </div>
      </div>
    </div>
  );
}

interface OnlineOrderModalProps {
  open: boolean;
  cart: TableCartItem[];
  taxRate: number;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

export function OnlineOrderModal({
  open,
  cart,
  taxRate,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: OnlineOrderModalProps) {
  const navigate = useNavigate();
  const [createOnlineOrder, { isLoading }] = useCreateOnlineOrderMutation();

  const [orderType, setOrderType] = useState<"takeaway" | "delivery" | "dine_in">("takeaway");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "cash" | "card" | "online">("upi");
  const [orderNote, setOrderNote] = useState("");
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + computeItemTotal(item), 0),
    [cart]
  );
  const taxAmount = Number(((subtotal * taxRate) / 100).toFixed(2));
  const grandTotal = subtotal + taxAmount;

  if (!open) return null;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("Add at least one dish to place an order.");
      return;
    }
    if (!guestName.trim() || !guestPhone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    if (orderType === "delivery" && !deliveryAddress.trim()) {
      toast.error("Please enter your Mandsaur delivery address.");
      return;
    }

    try {
      const res = await createOnlineOrder({
        orderType,
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        deliveryAddress: orderType === "delivery" ? deliveryAddress.trim() : undefined,
        paymentMethod,
        orderNote: orderNote.trim() || undefined,
        items: cart.map((c) => ({
          productId: c.dish._id,
          name: c.dish.name,
          quantity: c.quantity,
          size: c.size,
          selectedModifiers: c.selectedModifiers,
          itemNote: c.itemNote,
        })),
      }).unwrap();

      setPlacedOrder(res.data);
      onClearCart();
      toast.success("Order sent directly to Rama Restaurant Kitchen!");
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          "Could not place order right now. Please make sure the SaaS server is running."
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C120C]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Online Order Checkout"
    >
      <div className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl bg-[#FAF5EB] text-[#1C120C] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-[#1C120C]/15">
        <div className="p-5 bg-[#1C120C] text-[#FAF5EB] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#E5A93C]" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A93C]">
                Direct Kitchen Sync
              </p>
              <h3 className="font-poster text-xl tracking-wide">
                {placedOrder ? "ORDER SENT TO KITCHEN" : "ONLINE ORDER CHECKOUT"}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setPlacedOrder(null);
              onClose();
            }}
            className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            aria-label="Close checkout"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {placedOrder ? (
            <div className="text-center py-4 space-y-4">
              <div className="h-14 w-14 rounded-full bg-[#15803D]/15 text-[#15803D] mx-auto flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B1E1E]">
                  Live Kitchen Token
                </p>
                <p className="font-poster text-5xl text-[#1C120C]">
                  #{placedOrder.orderToken || placedOrder.customOrderID}
                </p>
                <p className="text-xs text-[#1C120C]/65">
                  Order ID: {placedOrder.customOrderID} · Total:{" "}
                  {formatINR(placedOrder.totalPrice)}
                </p>
              </div>
              <p className="text-xs sm:text-sm text-[#1C120C]/70 max-w-md mx-auto">
                Your order is now live on Rama Restaurant&apos;s POS, Kitchen Display System, and
                Token Screen.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = placedOrder._id || placedOrder.customOrderID;
                    setPlacedOrder(null);
                    onClose();
                    navigate(`/track/${id}`);
                  }}
                  className="flex-1 h-11 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Track Order Live
                  <ExternalLink className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlacedOrder(null);
                    onClose();
                  }}
                  className="h-11 px-6 rounded-full border border-[#1C120C]/20 text-xs font-bold text-[#1C120C] cursor-pointer"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="font-poster text-2xl text-[#1C120C]">YOUR BAG IS EMPTY</p>
              <p className="text-xs text-[#1C120C]/60">
                Add dishes from the rotating table, Set Your Table, or Menu Book to order online.
              </p>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="space-y-5">
              {/* Order Type Pills */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "takeaway" as const, label: "Takeaway", icon: Store },
                  { id: "delivery" as const, label: "Delivery", icon: Truck },
                  { id: "dine_in" as const, label: "Dine-In", icon: Utensils },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = orderType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOrderType(opt.id)}
                      className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? "border-[#8B1E1E] bg-[#8B1E1E] text-white"
                          : "border-[#1C120C]/12 bg-white text-[#1C120C]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Cart Items Summary */}
              <div className="rounded-2xl bg-white border border-[#1C120C]/10 p-4 space-y-2.5 max-h-44 overflow-y-auto">
                {cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#1C120C] truncate">{item.dish.name}</p>
                      {item.selectedModifiers.length > 0 && (
                        <p className="text-[10px] text-[#1C120C]/55 truncate">
                          {item.selectedModifiers.map((m) => m.optionName).join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1
                            ? onUpdateQty(item.cartKey, -1)
                            : onRemoveItem(item.cartKey)
                        }
                        className="h-6 w-6 rounded-full border border-[#1C120C]/15 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-bold font-tabular">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, 1)}
                        className="h-6 w-6 rounded-full border border-[#1C120C]/15 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <span className="font-bold font-tabular w-12 text-right">
                        {formatINR(computeItemTotal(item))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Guest Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="h-11 px-4 rounded-xl border border-[#1C120C]/15 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#8B1E1E]"
                />
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="Mobile Number (+91) *"
                  className="h-11 px-4 rounded-xl border border-[#1C120C]/15 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#8B1E1E]"
                />
              </div>

              {orderType === "delivery" && (
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Complete Mandsaur Delivery Address (House No, Colony, Landmark) *"
                  className="w-full h-11 px-4 rounded-xl border border-[#1C120C]/15 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#8B1E1E]"
                />
              )}

              {/* Payment Method */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1C120C]/65">
                  Payment Preference
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {(["upi", "cash", "card", "online"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`h-9 rounded-lg border text-xs font-bold uppercase cursor-pointer ${
                        paymentMethod === method
                          ? "border-[#8B1E1E] bg-[#8B1E1E]/10 text-[#8B1E1E]"
                          : "border-[#1C120C]/12 bg-white text-[#1C120C]/70"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Order note (e.g. Pack chutney separately, strictly Jain)"
                className="w-full h-10 px-4 rounded-xl border border-[#1C120C]/15 bg-white text-xs focus:outline-none focus:border-[#8B1E1E]"
              />

              {/* Total + Submit */}
              <div className="pt-3 border-t border-[#1C120C]/10 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#1C120C]/55 block">
                    Total incl. {taxRate}% GST
                  </span>
                  <span className="font-poster text-3xl text-[#8B1E1E] leading-none">
                    {formatINR(grandTotal)}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="h-12 px-7 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] disabled:opacity-50 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Place Live Order"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
