import type { HydratedDish } from "@/data/ramaWebsiteData";

export interface SelectedModifier {
  groupName: string;
  optionName: string;
  price: number;
}

export interface TableCartItem {
  cartKey: string;
  dish: HydratedDish;
  size: "small" | "large";
  unitPrice: number;
  quantity: number;
  selectedModifiers: SelectedModifier[];
  itemNote?: string;
}

export const formatINR = (amount: number) =>
  `₹${Math.round(Number(amount) || 0).toLocaleString("en-IN")}`;

export const computeItemTotal = (item: TableCartItem) => {
  const modsTotal = item.selectedModifiers.reduce((acc, m) => acc + (Number(m.price) || 0), 0);
  return (item.unitPrice + modsTotal) * item.quantity;
};

export const isKitchenOpenNow = (openingTime = "11:30", closingTime = "23:00") => {
  try {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const [oH, oM] = openingTime.split(":").map(Number);
    const [cH, cM] = closingTime.split(":").map(Number);
    if (isNaN(oH) || isNaN(cH)) return true;
    const openMins = oH * 60 + (oM || 0);
    const closeMins = cH * 60 + (cM || 0);
    return currentMins >= openMins && currentMins <= closeMins;
  } catch {
    return true;
  }
};
