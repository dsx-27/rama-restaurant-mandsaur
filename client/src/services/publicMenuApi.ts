import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getBaseApiUrl } from "./apiConfig";

export interface BusinessInfo {
  name: string;
  address?: string;
  phone?: string;
  website?: string;
  currency?: string;
  openingTime?: string;
  closingTime?: string;
  offDays?: string[];
  taxRate?: number;
  serviceCharge?: number;
  enableCustomerSelfOrdering?: boolean;
}

export interface ZoneSummary {
  section: string;
  totalTables: number;
  availableTables: number;
  maxSeats: number;
}

export interface PublicMenuResponse {
  business: BusinessInfo;
  categories: { _id: string; name: string }[];
  products: any[];
  zones?: ZoneSummary[];
}

export interface TableQrResponse {
  table: {
    _id: string;
    name: string;
    section: string;
    seats: number;
    status: string;
    qrToken: string;
  };
  business: BusinessInfo;
  categories: { _id: string; name: string }[];
  products: any[];
}

export interface OrderItemPayload {
  productId: string;
  name?: string;
  quantity: number;
  size?: "small" | "large" | "extraLarge" | string;
  selectedModifiers?: {
    groupName: string;
    optionName: string;
    price: number;
  }[];
  itemNote?: string;
}

export interface CreateQrOrderPayload {
  qrToken: string;
  items: OrderItemPayload[];
  guestName?: string;
  guestPhone?: string;
  orderNote?: string;
}

export interface CreateOnlineOrderPayload {
  orderType: "takeaway" | "delivery" | "dine_in";
  guestName: string;
  guestPhone: string;
  deliveryAddress?: string;
  paymentMethod?: "cash" | "upi" | "online" | "card";
  orderNote?: string;
  items: OrderItemPayload[];
}

export interface CreatePublicReservationPayload {
  customerName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: number;
  section?: string;
  specialRequests?: string;
  preOrderItems?: OrderItemPayload[];
}

export interface PublicReservationResponse {
  reservation: {
    _id: string;
    customerName: string;
    phone: string;
    email?: string;
    date: string;
    time: string;
    guests: number;
    status: string;
    specialRequests?: string;
    table?: { _id: string; name: string; seats: number; section: string };
  };
  preOrder: {
    _id: string;
    customOrderID: string;
    orderToken: string;
    totalPrice: number;
    status: string;
  } | null;
}

export interface TrackOrderResponse {
  order: {
    _id: string;
    customOrderID: string;
    orderToken: string;
    source: "pos" | "qr" | "online";
    guestName?: string;
    guestPhone?: string;
    orderType: string;
    items: {
      product: { _id: string; name: string; imageUrl?: string };
      name?: string;
      quantity: number;
      size: string;
      price: number;
      modifiersPrice?: number;
      selectedModifiers?: { groupName: string; optionName: string; price: number }[];
      itemNote?: string;
    }[];
    subtotal: number;
    taxRate: number;
    taxAmount: number;
    serviceChargeRate: number;
    serviceChargeAmount: number;
    totalPrice: number;
    status: "pending" | "confirmed" | "preparing" | "ready" | "served" | "completed" | "cancelled";
    paymentStatus: "unpaid" | "paid" | "partial" | "refunded" | "partially_refunded";
    table?: { _id: string; name: string; section?: string; seats?: number };
    orderNote?: string;
    createdAt: string;
    updatedAt: string;
  };
  business: {
    name: string;
    phone?: string;
    currency?: string;
  };
}

export interface DisplayOrderToken {
  _id: string;
  orderToken: string;
  customOrderID: string;
  status: string;
  table: string;
  updatedAt: string;
}

export interface DisplayOrdersResponse {
  preparing: DisplayOrderToken[];
  ready: DisplayOrderToken[];
  recentCompleted: DisplayOrderToken[];
}

export const publicMenuApi = createApi({
  reducerPath: "publicMenuApi",
  baseQuery: fetchBaseQuery({ baseUrl: `${getBaseApiUrl()}/api/public` }),
  tagTypes: ["PublicMenu", "TableQr", "TrackOrder", "DisplayOrders"],
  endpoints: (builder) => ({
    getPublicMenu: builder.query<{ success: boolean; data: PublicMenuResponse }, void>({
      query: () => "/menu",
      providesTags: ["PublicMenu"],
    }),

    getTableByQrToken: builder.query<{ success: boolean; data: TableQrResponse }, string>({
      query: (qrToken: string) => `/tables/qr/${qrToken}`,
      providesTags: ["TableQr"],
    }),

    createQrOrder: builder.mutation<
      { success: boolean; data: any; message: string },
      CreateQrOrderPayload
    >({
      query: (body) => ({
        url: "/orders/qr",
        method: "POST",
        body,
      }),
      invalidatesTags: ["DisplayOrders"],
    }),

    createOnlineOrder: builder.mutation<
      { success: boolean; data: any; message: string },
      CreateOnlineOrderPayload
    >({
      query: (body) => ({
        url: "/orders/online",
        method: "POST",
        body,
      }),
      invalidatesTags: ["DisplayOrders"],
    }),

    createPublicReservation: builder.mutation<
      { success: boolean; data: PublicReservationResponse; message: string },
      CreatePublicReservationPayload
    >({
      query: (body) => ({
        url: "/reservations",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PublicMenu", "DisplayOrders"],
    }),

    trackOrder: builder.query<{ success: boolean; data: TrackOrderResponse }, string>({
      query: (orderId: string) => `/orders/track/${orderId}`,
      providesTags: ["TrackOrder"],
    }),

    getDisplayOrders: builder.query<{ success: boolean; data: DisplayOrdersResponse }, void>({
      query: () => "/orders/display",
      providesTags: ["DisplayOrders"],
    }),
  }),
});

export const {
  useGetPublicMenuQuery,
  useGetTableByQrTokenQuery,
  useCreateQrOrderMutation,
  useCreateOnlineOrderMutation,
  useCreatePublicReservationMutation,
  useTrackOrderQuery,
  useGetDisplayOrdersQuery,
} = publicMenuApi;
