import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  Phone,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  UtensilsCrossed,
  Loader2,
  Monitor,
  QrCode,
} from "lucide-react";
import {
  useCreatePublicReservationMutation,
  type BusinessInfo,
  type PublicReservationResponse,
} from "@/services/publicMenuApi";
import type { HydratedDiningZone } from "./DiningStripsSection";
import { type TableCartItem, computeItemTotal, formatINR } from "./types";

interface ReservationBookingSectionProps {
  business: BusinessInfo;
  zones: HydratedDiningZone[];
  cart: TableCartItem[];
  taxRate: number;
  preferredZone: string;
  onClearCart: () => void;
}

const generateTimeSlots = (openStr = "11:30", closeStr = "23:00") => {
  const slots: string[] = [];
  const [oH, oM] = openStr.split(":").map(Number);
  const [cH, cM] = closeStr.split(":").map(Number);
  const startMins = (isNaN(oH) ? 11 : oH) * 60 + (isNaN(oM) ? 30 : oM);
  const endMins = (isNaN(cH) ? 23 : cH) * 60 + (isNaN(cM) ? 0 : cM) - 30;

  for (let m = startMins; m <= endMins; m += 30) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`);
  }
  return slots.length ? slots : ["12:30", "13:30", "19:30", "20:30", "21:30"];
};

export function ReservationBookingSection({
  business,
  zones,
  cart,
  taxRate,
  preferredZone,
  onClearCart,
}: ReservationBookingSectionProps) {
  const navigate = useNavigate();
  const [createReservation, { isLoading }] = useCreatePublicReservationMutation();

  const todayStr = new Date().toISOString().slice(0, 10);
  const timeSlots = useMemo(
    () => generateTimeSlots(business.openingTime, business.closingTime),
    [business.openingTime, business.closingTime]
  );

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState(
    timeSlots.includes("20:00") ? "20:00" : timeSlots[Math.floor(timeSlots.length / 2)] || "19:30"
  );
  const [guests, setGuests] = useState(4);
  const [section, setSection] = useState(preferredZone || zones[0]?.section || "AC Family Hall");
  const [specialRequests, setSpecialRequests] = useState("");
  const [attachPreOrder, setAttachPreOrder] = useState(true);
  const [confirmation, setConfirmation] = useState<PublicReservationResponse | null>(null);

  useEffect(() => {
    if (preferredZone) setSection(preferredZone);
  }, [preferredZone]);

  const preOrderSubtotal = useMemo(
    () => cart.reduce((s, item) => s + computeItemTotal(item), 0),
    [cart]
  );
  const preOrderTotal = preOrderSubtotal + Number(((preOrderSubtotal * taxRate) / 100).toFixed(2));

  const isOffDay = useMemo(() => {
    if (!business.offDays || business.offDays.length === 0 || !date) return false;
    const dayName = new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
    });
    return business.offDays.some((d) => d.toLowerCase() === dayName.toLowerCase());
  }, [business.offDays, date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    if (isOffDay) {
      toast.error("Selected date falls on our weekly off-day. Please pick another day.");
      return;
    }

    try {
      const preOrderItems =
        attachPreOrder && cart.length > 0
          ? cart.map((c) => ({
              productId: c.dish._id,
              name: c.dish.name,
              quantity: c.quantity,
              size: c.size,
              selectedModifiers: c.selectedModifiers,
              itemNote: c.itemNote,
            }))
          : undefined;

      const res = await createReservation({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        date,
        time,
        guests,
        section,
        specialRequests: specialRequests.trim() || undefined,
        preOrderItems,
      }).unwrap();

      setConfirmation(res.data);
      toast.success("Table reserved! Broadcasted to Rama Restaurant POS.");
      if (preOrderItems && preOrderItems.length > 0) {
        onClearCart();
      }
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          "Could not reach the live reservation server. Please verify the backend is running."
      );
    }
  };

  return (
    <>
      <section id="reserve" className="py-16 sm:py-24 bg-[#FAF5EB] border-b border-[#1C120C]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#8B1E1E]">
                09 · Instant SaaS Table Booking
              </p>
              <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#1C120C]">
                RESERVE YOUR TABLE.
              </h2>
            </div>
            <p className="text-sm text-[#1C120C]/65 max-w-md">
              One screen, live floor-plan sync. Every booking appears instantly on our front desk
              Reservation Manager and Table Manager.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: One-Screen Booking Form */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-3xl bg-white border border-[#1C120C]/10 p-6 sm:p-8 shadow-[0_14px_44px_rgba(28,18,12,0.06)] space-y-6"
            >
              {/* Guest Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="rama-res-name"
                    className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70"
                  >
                    Guest Name *
                  </label>
                  <input
                    id="rama-res-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rajesh Patidar"
                    className="w-full h-11 px-4 rounded-xl border border-[#1C120C]/15 bg-[#FDFBF7] text-sm text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="rama-res-phone"
                    className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="rama-res-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98260 XXXXX"
                    className="w-full h-11 px-4 rounded-xl border border-[#1C120C]/15 bg-[#FDFBF7] text-sm text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
                  />
                </div>
              </div>

              {/* Date, Time & Party Size */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="rama-res-date"
                    className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70 flex items-center gap-1"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#8B1E1E]" />
                    Date *
                  </label>
                  <input
                    id="rama-res-date"
                    type="date"
                    required
                    min={todayStr}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#1C120C]/15 bg-[#FDFBF7] text-sm text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="rama-res-time"
                    className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70 flex items-center gap-1"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#8B1E1E]" />
                    Time *
                  </label>
                  <select
                    id="rama-res-time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#1C120C]/15 bg-[#FDFBF7] text-sm text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="rama-res-guests"
                    className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70 flex items-center gap-1"
                  >
                    <Users className="h-3.5 w-3.5 text-[#8B1E1E]" />
                    Guests
                  </label>
                  <select
                    id="rama-res-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#1C120C]/15 bg-[#FDFBF7] text-sm text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isOffDay && (
                <p className="text-xs font-semibold text-[#8B1E1E] bg-[#8B1E1E]/8 px-4 py-2.5 rounded-xl">
                  Note: Rama Restaurant observes a weekly off-day on that date. Please choose
                  another day.
                </p>
              )}

              {/* Live Seating Zone Selector */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70 block">
                  Preferred Dining Zone (Live Floor Plan)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {zones.map((z) => {
                    const selected = section === z.section;
                    return (
                      <button
                        key={z.section}
                        type="button"
                        onClick={() => setSection(z.section)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? "border-[#8B1E1E] bg-[#8B1E1E]/5 ring-1 ring-[#8B1E1E]"
                            : "border-[#1C120C]/12 bg-[#FDFBF7] hover:border-[#E5A93C]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-[#1C120C]">
                            {z.section}
                          </span>
                          <span className="text-[10px] font-bold text-[#15803D]">
                            {z.availableTables}/{z.totalTables} free
                          </span>
                        </div>
                        <p className="text-[11px] text-[#1C120C]/55 mt-0.5">
                          Up to {z.maxSeats} seats · {z.ambience}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Email + Special Requests */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="rama-res-email"
                    className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70"
                  >
                    Email (Optional)
                  </label>
                  <input
                    id="rama-res-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full h-11 px-4 rounded-xl border border-[#1C120C]/15 bg-[#FDFBF7] text-sm text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="rama-res-notes"
                    className="text-xs font-bold uppercase tracking-wider text-[#1C120C]/70"
                  >
                    Dietary / Occasion Note
                  </label>
                  <input
                    id="rama-res-notes"
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Strictly Jain food, Birthday cake"
                    className="w-full h-11 px-4 rounded-xl border border-[#1C120C]/15 bg-[#FDFBF7] text-sm text-[#1C120C] focus:outline-none focus:border-[#8B1E1E]"
                  />
                </div>
              </div>

              {/* Optional Pre-Order Toggle */}
              {cart.length > 0 && (
                <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF5EB] border border-[#E5A93C]/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={attachPreOrder}
                    onChange={(e) => setAttachPreOrder(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#8B1E1E]"
                  />
                  <div className="text-xs space-y-0.5">
                    <p className="font-bold text-[#1C120C]">
                      Attach my {cart.reduce((s, i) => s + i.quantity, 0)}-item Table Pre-Order (
                      {formatINR(preOrderTotal)})
                    </p>
                    <p className="text-[#1C120C]/65">
                      Sends your dishes directly to our Kitchen Display System so starters fire
                      right on schedule.
                    </p>
                  </div>
                </label>
              )}

              <button
                type="submit"
                disabled={isLoading || isOffDay}
                className="w-full h-12 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] disabled:opacity-50 text-white text-sm font-bold tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirming with Front Desk...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#E5A93C]" />
                    Confirm Table Reservation
                  </>
                )}
              </button>
            </form>

            {/* Right: Live Editorial Dining Ticket */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white border border-[#1C120C]/12 shadow-[0_20px_55px_rgba(28,18,12,0.1)] overflow-hidden">
                {/* Ticket Header */}
                <div className="bg-[#8B1E1E] text-[#FAF5EB] px-6 py-5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#E5A93C]">
                      Rama Restaurant · Mandsaur
                    </p>
                    <h3 className="font-poster text-2xl tracking-wide mt-0.5">
                      {confirmation ? "CONFIRMED DINING PASS" : "LIVE TABLE TICKET"}
                    </h3>
                  </div>
                  <span className="h-11 w-11 rounded-full bg-[#FAF5EB]/15 border border-[#E5A93C]/60 flex items-center justify-center font-poster text-xl text-[#E5A93C]">
                    R
                  </span>
                </div>

                {/* Perforated Divider */}
                <div className="h-4 bg-[#FAF5EB] border-y border-dashed border-[#1C120C]/20" />

                {/* Ticket Body */}
                <div className="p-6 space-y-5">
                  {confirmation ? (
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/25 text-[#15803D]">
                        <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                        <div className="text-xs space-y-1">
                          <p className="font-bold text-sm">Your table is booked!</p>
                          <p className="text-[#1C120C]/75">
                            Saved live to Rama Restaurant&apos;s Reservation Manager.
                            {confirmation.reservation.table
                              ? ` Auto-assigned: ${confirmation.reservation.table.name} (${confirmation.reservation.table.section}).`
                              : " Our host will confirm your table on arrival."}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-[#FAF5EB]">
                          <span className="text-[#1C120C]/55 block">Guest</span>
                          <span className="font-bold text-[#1C120C]">
                            {confirmation.reservation.customerName}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#FAF5EB]">
                          <span className="text-[#1C120C]/55 block">Party</span>
                          <span className="font-bold text-[#1C120C]">
                            {confirmation.reservation.guests} Guests ·{" "}
                            {confirmation.reservation.time}
                          </span>
                        </div>
                      </div>

                      {confirmation.preOrder && (
                        <div className="p-4 rounded-2xl bg-[#1C120C] text-[#FAF5EB] space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#E5A93C]">
                              Pre-Order Kitchen Token
                            </span>
                            <span className="font-poster text-xl text-[#E5A93C]">
                              #{confirmation.preOrder.orderToken}
                            </span>
                          </div>
                          <p className="text-xs text-[#FAF5EB]/75">
                            Total: {formatINR(confirmation.preOrder.totalPrice)} · Sent live to KDS
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate(`/track/${confirmation.preOrder!._id}`)}
                            className="w-full h-10 rounded-full bg-[#E5A93C] hover:bg-[#D97706] text-[#1C120C] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            Track Pre-Order Live
                            <ExternalLink className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setConfirmation(null)}
                        className="w-full h-10 rounded-full border border-[#1C120C]/20 text-xs font-bold text-[#1C120C] hover:border-[#8B1E1E] cursor-pointer"
                      >
                        Make Another Reservation
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#1C120C]/50 block">
                            Guest Name
                          </span>
                          <span className="font-bold text-sm text-[#1C120C]">
                            {customerName.trim() || "Your Name"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#1C120C]/50 block">
                            Contact
                          </span>
                          <span className="font-bold text-sm text-[#1C120C]">
                            {phone.trim() || "+91 —"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#1C120C]/50 block">
                            Date &amp; Time
                          </span>
                          <span className="font-bold text-sm text-[#1C120C]">
                            {date} · {time}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#1C120C]/50 block">
                            Party &amp; Wing
                          </span>
                          <span className="font-bold text-sm text-[#8B1E1E]">
                            {guests} Guests · {section}
                          </span>
                        </div>
                      </div>

                      {cart.length > 0 && attachPreOrder && (
                        <div className="pt-4 border-t border-dashed border-[#1C120C]/15 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold uppercase tracking-wider text-[#8B1E1E]">
                              Attached Table Pre-Order
                            </span>
                            <span className="font-poster text-lg text-[#8B1E1E]">
                              {formatINR(preOrderTotal)}
                            </span>
                          </div>
                          <ul className="space-y-1 text-xs text-[#1C120C]/70">
                            {cart.slice(0, 4).map((item) => (
                              <li key={item.cartKey} className="flex justify-between">
                                <span>
                                  {item.quantity} × {item.dish.name}
                                </span>
                                <span className="font-tabular font-semibold">
                                  {formatINR(computeItemTotal(item))}
                                </span>
                              </li>
                            ))}
                            {cart.length > 4 && (
                              <li className="text-[11px] italic text-[#1C120C]/50">
                                + {cart.length - 4} more dishes
                              </li>
                            )}
                          </ul>
                        </div>
                      )}

                      <div className="pt-4 border-t border-[#1C120C]/10 text-[11px] text-[#1C120C]/60 space-y-1">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#8B1E1E] shrink-0 mt-0.5" />
                          <span>{business.address}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#8B1E1E] shrink-0" />
                          <span>
                            {business.phone || "+91 7422-000000"} · Daily{" "}
                            {business.openingTime || "11:30"} – {business.closingTime || "23:00"}
                          </span>
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="bg-[#1C120C] text-[#FAF5EB] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#FAF5EB]/12">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="h-10 w-10 rounded-full bg-[#8B1E1E] text-[#FAF5EB] font-poster text-xl flex items-center justify-center">
                  R
                </span>
                <div>
                  <p className="font-display font-black text-lg leading-none">
                    {business.name || "Rama Restaurant"}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#E5A93C] mt-1">
                    Pure Vegetarian · Malwa Heritage &amp; Tandoor
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#FAF5EB]/65 max-w-sm leading-relaxed">
                {business.address ||
                  "Bolkheda, Near Karni International School, Arora Colony, Mandsaur – 458001, Madhya Pradesh"}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <p className="font-bold uppercase tracking-[0.2em] text-[#E5A93C]">Hours &amp; Desk</p>
              <p className="text-[#FAF5EB]/80">
                Daily: {business.openingTime || "11:30"} – {business.closingTime || "23:00"}
              </p>
              <p className="text-[#FAF5EB]/80">{business.phone || "+91 7422-000000"}</p>
              <p className="text-[#4ADE80] font-semibold">100% Pure Veg · Jain Kitchen</p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5A93C]">
                Live Restaurant SaaS Portals
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/menu")}
                  className="h-9 px-3.5 rounded-full bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#E5A93C]" />
                  QR Menu
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/display")}
                  className="h-9 px-3.5 rounded-full bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Monitor className="h-3.5 w-3.5 text-[#E5A93C]" />
                  Live Token Display
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="h-9 px-3.5 rounded-full bg-[#8B1E1E] hover:bg-[#6E1414] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UtensilsCrossed className="h-3.5 w-3.5" />
                  Staff POS &amp; KDS
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#FAF5EB]/50">
            <span>
              © {new Date().getFullYear()} {business.name || "Rama Restaurant"}, Mandsaur. All
              rights reserved.
            </span>
            <span>Real-time POS, KDS &amp; Table Sync Powered by Rama SaaS</span>
          </div>
        </div>
      </footer>
    </>
  );
}
