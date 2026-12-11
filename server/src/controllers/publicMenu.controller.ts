import { Request, Response } from "express";
import mongoose from "mongoose";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { Table } from "../models/Table";
import { Order } from "../models/Order";
import { Reservation } from "../models/Reservation";
import { SettingModel, defaultSettings } from "../models/Settings";
import { ActivityLog } from "../models/ActivityLog";
import { io } from "../index";
import { broadcastStats } from "../utils/broadcastStats";

interface ZoneSummary {
  section: string;
  totalTables: number;
  availableTables: number;
  maxSeats: number;
}

const buildZoneSummary = (tables: any[]): ZoneSummary[] => {
  const zoneMap = new Map<string, ZoneSummary>();

  for (const tbl of tables) {
    const section = (tbl.section || "Main Dining").trim();
    const existing = zoneMap.get(section);
    const isFree = tbl.status === "free";
    const seats = Number(tbl.seats) || 4;

    if (!existing) {
      zoneMap.set(section, {
        section,
        totalTables: 1,
        availableTables: isFree ? 1 : 0,
        maxSeats: seats,
      });
    } else {
      existing.totalTables += 1;
      if (isFree) existing.availableTables += 1;
      if (seats > existing.maxSeats) existing.maxSeats = seats;
    }
  }

  return Array.from(zoneMap.values());
};

const resolveOrderItems = async (items: any[]) => {
  let subtotal = 0;
  let inventoryChanged = false;
  const orderItems: any[] = [];

  for (const item of items) {
    let product = null;
    if (item.productId && mongoose.isValidObjectId(item.productId)) {
      product = await Product.findById(item.productId);
    }
    if (!product && item.name) {
      product = await Product.findOne({
        name: { $regex: new RegExp(`^${String(item.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      });
    }

    if (!product) {
      throw new Error(`Product not found: ${item.name || item.productId}`);
    }

    if (!product.available) {
      throw new Error(`Sorry, ${product.name} is currently out of stock.`);
    }

    const quantity = Math.max(1, Number(item.quantity) || 1);

    let unitPrice = 0;
    if (item.size === "large" && product.sizes?.large) {
      unitPrice = product.sizes.large;
    } else if (item.size === "extraLarge" && product.sizes?.extraLarge) {
      unitPrice = product.sizes.extraLarge;
    } else {
      unitPrice = product.sizes?.small || product.sizes?.large || 0;
    }

    let modifiersPrice = 0;
    const selectedMods = Array.isArray(item.selectedModifiers) ? item.selectedModifiers : [];
    for (const mod of selectedMods) {
      modifiersPrice += Number(mod.price) || 0;
    }

    const itemTotal = (unitPrice + modifiersPrice) * quantity;
    subtotal += itemTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      quantity,
      size: item.size || "small",
      price: unitPrice,
      modifiersPrice,
      selectedModifiers: selectedMods,
      itemNote: item.itemNote || "",
    });

    if (product.trackInventory) {
      const newStock = Math.max(0, product.stockQuantity - quantity);
      await Product.findByIdAndUpdate(product._id, { stockQuantity: newStock });
      inventoryChanged = true;
    }
  }

  return { subtotal, orderItems, inventoryChanged };
};

// Get general public menu, business info, and live seating zones
export const getPublicMenu = async (req: Request, res: Response) => {
  try {
    const settings = (await SettingModel.findOne()) || defaultSettings;
    const [categories, products, tables] = await Promise.all([
      Category.find().sort({ name: 1 }),
      Product.find({ available: true })
        .populate("category", "name")
        .populate("modifierGroups")
        .sort({ name: 1 }),
      Table.find().sort({ section: 1, name: 1 }),
    ]);

    const zones = buildZoneSummary(tables);

    return res.json({
      success: true,
      data: {
        business: {
          name: settings.businessName || "Rama Restaurant",
          address:
            settings.address ||
            "Bolkheda, Near Karni International School, Arora Colony, Mandsaur - 458001, Madhya Pradesh",
          phone: settings.phone || "+91 7422-000000",
          website: settings.website || "",
          currency: settings.currency || "INR",
          openingTime: settings.openingTime || "11:30",
          closingTime: settings.closingTime || "23:00",
          offDays: settings.offDays || [],
          taxRate: settings.taxRate ?? 5,
          serviceCharge: settings.serviceCharge ?? 0,
          enableCustomerSelfOrdering: settings.enableCustomerSelfOrdering !== false,
        },
        categories,
        products,
        zones,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Validate QR Token and get table information + menu
export const getTableByQrToken = async (req: Request, res: Response) => {
  try {
    const { qrToken, tableId } = req.params;
    const targetToken = qrToken || tableId;

    if (!targetToken) {
      return res.status(400).json({ success: false, message: "QR Token or Table ID is required" });
    }

    let table = await Table.findOne({ qrToken: targetToken });
    if (!table && mongoose.isValidObjectId(targetToken)) {
      table = await Table.findById(targetToken);
    }
    if (!table) {
      table = await Table.findOne({ name: targetToken });
    }

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "This table QR code is invalid or inactive. Please ask a staff member for assistance.",
      });
    }

    const settings = (await SettingModel.findOne()) || defaultSettings;
    const categories = await Category.find().sort({ name: 1 });
    const products = await Product.find({ available: true })
      .populate("category", "name")
      .populate("modifierGroups")
      .sort({ name: 1 });

    return res.json({
      success: true,
      data: {
        table: {
          _id: table._id,
          name: table.name,
          section: table.section,
          seats: table.seats,
          status: table.status,
          qrToken: table.qrToken,
        },
        business: {
          name: settings.businessName || "Rama Restaurant",
          address: settings.address || "",
          phone: settings.phone || "",
          website: settings.website || "",
          currency: settings.currency || "INR",
          taxRate: settings.taxRate ?? 5,
          serviceCharge: settings.serviceCharge ?? 0,
          enableCustomerSelfOrdering: settings.enableCustomerSelfOrdering !== false,
        },
        categories,
        products,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Submit a new Smart QR Order
export const createQrOrder = async (req: Request, res: Response) => {
  try {
    const { qrToken, tableId, items, guestName, guestPhone, orderNote } = req.body;
    const targetToken = qrToken || tableId;

    if (!targetToken) {
      return res.status(400).json({ success: false, message: "QR Token or Table ID is required" });
    }

    const settings = (await SettingModel.findOne()) || defaultSettings;

    // Server-side verification that Customer Self-Ordering is active
    if (settings.enableCustomerSelfOrdering === false) {
      return res.status(403).json({
        success: false,
        message: "Customer self-ordering is currently unavailable. Please place your order directly at the cashier counter.",
      });
    }

    let table = null;
    if (targetToken && targetToken !== "counter" && targetToken !== "takeaway") {
      table = await Table.findOne({ qrToken: targetToken });
      if (!table && mongoose.isValidObjectId(targetToken)) {
        table = await Table.findById(targetToken);
      }
      if (!table) {
        table = await Table.findOne({ name: targetToken });
      }
    }

    if (targetToken && !table && targetToken !== "counter" && targetToken !== "takeaway") {
      return res.status(404).json({
        success: false,
        message: "Invalid table QR code. Please scan the QR code at your table again.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart cannot be empty" });
    }

    const taxRate = settings.taxRate ?? 5;
    const serviceChargeRate = settings.serviceCharge ?? 0;

    let resolved;
    try {
      resolved = await resolveOrderItems(items);
    } catch (itemErr: any) {
      return res.status(400).json({ success: false, message: itemErr.message });
    }

    const { subtotal, orderItems, inventoryChanged } = resolved;
    const taxAmount = Number(((subtotal * taxRate) / 100).toFixed(2));
    const serviceChargeAmount = table
      ? Number(((subtotal * serviceChargeRate) / 100).toFixed(2))
      : 0;
    const totalPrice = Number((subtotal + taxAmount + serviceChargeAmount).toFixed(2));

    const order = new Order({
      source: "qr",
      guestName: guestName || (table ? `Guest at ${table.name}` : "Guest Customer"),
      guestPhone: guestPhone || "",
      orderType: table ? "dine_in" : req.body.orderType || "takeaway",
      items: orderItems,
      subtotal,
      taxRate,
      taxAmount,
      serviceChargeRate: table ? serviceChargeRate : 0,
      serviceChargeAmount,
      totalPrice,
      status: "pending",
      paymentStatus: "unpaid",
      paymentMethod: "cash",
      table: table ? table._id : undefined,
      orderNote: orderNote || "",
    });

    await order.save();

    // Mark table as occupied if free
    if (table && table.status === "free") {
      table.status = "occupied";
      table.activeOrder = order._id as any;
      await table.save();
      io.emit("tableStatusUpdated", { id: table._id, status: "occupied" });
    }

    // Populate for broadcasts
    const populatedOrder = await Order.findById(order._id)
      .populate("table", "name section seats")
      .populate("items.product", "name imageUrl category");

    const tableName = table ? table.name : "Customer Mobile";

    // Realtime Broadcast to KDS, POS, Display & Stats
    io.emit("newOrder", populatedOrder);
    io.emit("newCustomerSelfOrder", {
      order: populatedOrder,
      orderId: order._id,
      customOrderID: order.customOrderID,
      orderToken: order.orderToken,
      table: tableName,
      tableName,
      totalPrice: order.totalPrice,
      itemsSummary: orderItems.map((i) => `${i.quantity} × ${i.name}`).join(", "),
      itemsCount: orderItems.length,
      guestName: order.guestName,
      createdAt: order.createdAt,
    });
    io.emit("orderStatusUpdated", {
      orderId: order._id,
      customOrderID: order.customOrderID,
      orderToken: order.orderToken,
      status: order.status,
      table: tableName,
    });
    io.emit("displayUpdate");
    if (inventoryChanged) io.emit("stockUpdated");
    await broadcastStats();

    await ActivityLog.create({
      action: `Created Customer Self-Order #${order.customOrderID || order.orderToken} (${tableName})`,
      category: "order",
      details: {
        orderId: order._id,
        orderToken: order.orderToken,
        customOrderID: order.customOrderID,
        table: tableName,
        totalPrice: order.totalPrice,
        itemsCount: orderItems.length,
        source: "qr",
      },
    });

    return res.status(201).json({
      success: true,
      data: populatedOrder,
      message: "Order placed successfully! Keep your tracking screen open.",
    });
  } catch (error: any) {
    console.error("Self-order creation error:", error);
    return res.status(500).json({
      success: false,
      message:
        error?.message?.includes("validation failed")
          ? "Failed to process order. Please try again."
          : error?.message || "Failed to place order.",
    });
  }
};

// Submit a Public Website Online Order (Takeaway / Delivery / Dine-in Pre-order)
export const createOnlineOrder = async (req: Request, res: Response) => {
  try {
    const {
      orderType = "takeaway",
      guestName,
      guestPhone,
      deliveryAddress,
      paymentMethod = "upi",
      orderNote,
      items,
    } = req.body;

    if (!guestName || !String(guestName).trim()) {
      return res.status(400).json({ success: false, message: "Guest name is required." });
    }
    if (!guestPhone || !String(guestPhone).trim()) {
      return res.status(400).json({ success: false, message: "Phone number is required." });
    }
    if (orderType === "delivery" && (!deliveryAddress || !String(deliveryAddress).trim())) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required for delivery orders.",
      });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Order items cannot be empty." });
    }

    const validOrderTypes = ["takeaway", "delivery", "dine_in"];
    const normalizedOrderType = validOrderTypes.includes(orderType) ? orderType : "takeaway";

    const validPaymentMethods = ["cash", "upi", "online", "card"];
    const normalizedPaymentMethod = validPaymentMethods.includes(paymentMethod)
      ? paymentMethod
      : "upi";

    const settings = (await SettingModel.findOne()) || defaultSettings;
    if (settings.enableCustomerSelfOrdering === false) {
      return res.status(403).json({
        success: false,
        message: "Online ordering is currently paused. Please call the restaurant directly.",
      });
    }

    let resolved;
    try {
      resolved = await resolveOrderItems(items);
    } catch (itemErr: any) {
      return res.status(400).json({ success: false, message: itemErr.message });
    }

    const { subtotal, orderItems, inventoryChanged } = resolved;
    const taxRate = settings.taxRate ?? 5;
    const serviceChargeRate =
      normalizedOrderType === "dine_in" ? settings.serviceCharge ?? 0 : 0;

    const taxAmount = Number(((subtotal * taxRate) / 100).toFixed(2));
    const serviceChargeAmount = Number(((subtotal * serviceChargeRate) / 100).toFixed(2));
    const totalPrice = Number((subtotal + taxAmount + serviceChargeAmount).toFixed(2));

    const noteParts: string[] = [];
    if (normalizedOrderType === "delivery" && deliveryAddress) {
      noteParts.push(`Delivery Address: ${String(deliveryAddress).trim()}`);
    }
    if (orderNote && String(orderNote).trim()) {
      noteParts.push(String(orderNote).trim());
    }

    const order = new Order({
      source: "online",
      guestName: String(guestName).trim(),
      guestPhone: String(guestPhone).trim(),
      orderType: normalizedOrderType,
      items: orderItems,
      subtotal,
      taxRate,
      taxAmount,
      serviceChargeRate,
      serviceChargeAmount,
      totalPrice,
      status: "pending",
      paymentStatus: "unpaid",
      paymentMethod: normalizedPaymentMethod,
      orderNote: noteParts.join(" | "),
    });

    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate("table", "name section seats")
      .populate("items.product", "name imageUrl category");

    const sourceLabel =
      normalizedOrderType === "delivery"
        ? "Online Delivery"
        : normalizedOrderType === "dine_in"
        ? "Website Pre-Order"
        : "Online Takeaway";

    io.emit("newOrder", populatedOrder);
    io.emit("newCustomerSelfOrder", {
      order: populatedOrder,
      orderId: order._id,
      customOrderID: order.customOrderID,
      orderToken: order.orderToken,
      table: sourceLabel,
      tableName: sourceLabel,
      totalPrice: order.totalPrice,
      itemsSummary: orderItems.map((i) => `${i.quantity} × ${i.name}`).join(", "),
      itemsCount: orderItems.length,
      guestName: order.guestName,
      createdAt: order.createdAt,
    });
    io.emit("orderStatusUpdated", {
      orderId: order._id,
      customOrderID: order.customOrderID,
      orderToken: order.orderToken,
      status: order.status,
      table: sourceLabel,
    });
    io.emit("displayUpdate");
    if (inventoryChanged) io.emit("stockUpdated");
    await broadcastStats();

    await ActivityLog.create({
      action: `Created Website ${sourceLabel} #${order.customOrderID || order.orderToken}`,
      category: "order",
      details: {
        orderId: order._id,
        orderToken: order.orderToken,
        customOrderID: order.customOrderID,
        orderType: normalizedOrderType,
        guestName: order.guestName,
        totalPrice: order.totalPrice,
        itemsCount: orderItems.length,
        source: "online",
      },
    });

    return res.status(201).json({
      success: true,
      data: populatedOrder,
      message: "Your online order has been sent to our kitchen!",
    });
  } catch (error: any) {
    console.error("Online order creation error:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to submit online order.",
    });
  }
};

// Submit a Public Website Table Reservation (with optional Table Pre-Order)
export const createPublicReservation = async (req: Request, res: Response) => {
  try {
    const {
      customerName,
      phone,
      email,
      date,
      time,
      guests,
      section,
      specialRequests,
      preOrderItems,
    } = req.body;

    if (!customerName || !String(customerName).trim() || !phone || !String(phone).trim() || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "Name, phone number, date, and time are required to book a table.",
      });
    }

    const guestCount = Math.max(1, Number(guests) || 2);

    // Match best available table in preferred section (or fallback to any free table)
    let assignedTable = null;
    if (section) {
      assignedTable = await Table.findOne({
        section,
        status: "free",
        seats: { $gte: guestCount },
      }).sort({ seats: 1 });
    }
    if (!assignedTable) {
      assignedTable = await Table.findOne({
        status: "free",
        seats: { $gte: guestCount },
      }).sort({ seats: 1 });
    }
    if (!assignedTable && section) {
      assignedTable = await Table.findOne({ section, status: "free" }).sort({ seats: -1 });
    }

    let createdPreOrder: any = null;
    const requestNotes: string[] = [];
    if (section) requestNotes.push(`Zone: ${section}`);
    if (specialRequests && String(specialRequests).trim()) {
      requestNotes.push(String(specialRequests).trim());
    }

    // If guest attached pre-order dishes from "Set Your Own Table", save & broadcast to KDS/POS
    if (Array.isArray(preOrderItems) && preOrderItems.length > 0) {
      const settings = (await SettingModel.findOne()) || defaultSettings;
      try {
        const { subtotal, orderItems, inventoryChanged } = await resolveOrderItems(preOrderItems);
        const taxRate = settings.taxRate ?? 5;
        const serviceChargeRate = settings.serviceCharge ?? 0;
        const taxAmount = Number(((subtotal * taxRate) / 100).toFixed(2));
        const serviceChargeAmount = Number(((subtotal * serviceChargeRate) / 100).toFixed(2));
        const totalPrice = Number((subtotal + taxAmount + serviceChargeAmount).toFixed(2));

        const preOrderSummary = orderItems
          .map((i) => `${i.quantity}x ${i.name}`)
          .join(", ");
        requestNotes.push(`Pre-Order: ${preOrderSummary} (₹${totalPrice})`);

        const order = new Order({
          source: "online",
          guestName: String(customerName).trim(),
          guestPhone: String(phone).trim(),
          orderType: "dine_in",
          items: orderItems,
          subtotal,
          taxRate,
          taxAmount,
          serviceChargeRate,
          serviceChargeAmount,
          totalPrice,
          status: "pending",
          paymentStatus: "unpaid",
          paymentMethod: "cash",
          table: assignedTable ? assignedTable._id : undefined,
          orderNote: `Table Reservation Pre-Order (${date} at ${time}${section ? ` · ${section}` : ""})`,
        });

        await order.save();
        createdPreOrder = await Order.findById(order._id)
          .populate("table", "name section seats")
          .populate("items.product", "name imageUrl category");

        const tableLabel = assignedTable ? assignedTable.name : section || "Reserved Table";

        io.emit("newOrder", createdPreOrder);
        io.emit("newCustomerSelfOrder", {
          order: createdPreOrder,
          orderId: order._id,
          customOrderID: order.customOrderID,
          orderToken: order.orderToken,
          table: tableLabel,
          tableName: tableLabel,
          totalPrice: order.totalPrice,
          itemsSummary: preOrderSummary,
          itemsCount: orderItems.length,
          guestName: order.guestName,
          createdAt: order.createdAt,
        });
        io.emit("orderStatusUpdated", {
          orderId: order._id,
          customOrderID: order.customOrderID,
          orderToken: order.orderToken,
          status: order.status,
          table: tableLabel,
        });
        io.emit("displayUpdate");
        if (inventoryChanged) io.emit("stockUpdated");
      } catch (preOrderErr) {
        console.warn("Pre-order items skipped during reservation:", preOrderErr);
      }
    }

    const reservation = await Reservation.create({
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : undefined,
      date: String(date),
      time: String(time),
      guests: guestCount,
      table: assignedTable ? assignedTable._id : undefined,
      specialRequests: requestNotes.join(" | "),
      status: "upcoming",
    });

    // If booking is for today and a table was auto-assigned, mark it reserved
    const todayStr = new Date().toISOString().slice(0, 10);
    if (assignedTable && String(date) === todayStr && assignedTable.status === "free") {
      assignedTable.status = "reserved";
      await assignedTable.save();
      io.emit("tableStatusUpdated", { id: assignedTable._id, status: "reserved" });
    }

    const populatedReservation = await Reservation.findById(reservation._id).populate(
      "table",
      "name seats section"
    );

    io.emit("reservationUpdated", populatedReservation);
    await broadcastStats();

    await ActivityLog.create({
      action: `New Website Reservation for ${reservation.customerName} (${guestCount} guests on ${date} at ${time})`,
      category: "reservation",
      details: {
        reservationId: reservation._id,
        customerName: reservation.customerName,
        guests: guestCount,
        date,
        time,
        section: section || assignedTable?.section || "Any",
        hasPreOrder: Boolean(createdPreOrder),
      },
    });

    return res.status(201).json({
      success: true,
      data: {
        reservation: populatedReservation,
        preOrder: createdPreOrder,
      },
      message: "Your table reservation at Rama Restaurant is confirmed!",
    });
  } catch (error: any) {
    console.error("Public reservation error:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to create table reservation.",
    });
  }
};

// Track customer order status in real time
export const trackOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    let order;

    if (orderId.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(orderId)
        .populate("table", "name section seats")
        .populate("items.product", "name imageUrl");
    } else {
      order = await Order.findOne({
        $or: [{ customOrderID: orderId }, { orderToken: orderId.toUpperCase() }],
      })
        .populate("table", "name section seats")
        .populate("items.product", "name imageUrl");
    }

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const settings = (await SettingModel.findOne()) || defaultSettings;

    return res.json({
      success: true,
      data: {
        order,
        business: {
          name: settings.businessName || "Rama Restaurant",
          phone: settings.phone || "",
          currency: settings.currency || "INR",
        },
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get live orders for Customer Display screen (/display)
export const getDisplayOrders = async (req: Request, res: Response) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const activeOrders = await Order.find({
      createdAt: { $gte: startOfToday },
      status: { $in: ["pending", "confirmed", "preparing", "ready", "completed"] },
    })
      .select("orderToken customOrderID status orderType table createdAt updatedAt")
      .populate("table", "name")
      .sort({ updatedAt: -1 });

    const preparing = activeOrders
      .filter((o) => ["pending", "confirmed", "preparing"].includes(o.status))
      .map((o) => ({
        _id: o._id,
        orderToken: o.orderToken || o.customOrderID?.slice(-4),
        customOrderID: o.customOrderID,
        status: o.status,
        table: (o.table as any)?.name || (o.orderType === "delivery" ? "Delivery" : "Takeaway"),
        updatedAt: o.updatedAt,
      }));

    const ready = activeOrders
      .filter((o) => o.status === "ready")
      .map((o) => ({
        _id: o._id,
        orderToken: o.orderToken || o.customOrderID?.slice(-4),
        customOrderID: o.customOrderID,
        status: o.status,
        table: (o.table as any)?.name || (o.orderType === "delivery" ? "Delivery" : "Takeaway"),
        updatedAt: o.updatedAt,
      }));

    // Completed within last 10 minutes
    const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentCompleted = activeOrders
      .filter((o) => o.status === "completed" && new Date(o.updatedAt) >= tenMinsAgo)
      .map((o) => ({
        _id: o._id,
        orderToken: o.orderToken || o.customOrderID?.slice(-4),
        customOrderID: o.customOrderID,
        status: o.status,
        table: (o.table as any)?.name || (o.orderType === "delivery" ? "Delivery" : "Takeaway"),
        updatedAt: o.updatedAt,
      }));

    return res.json({
      success: true,
      data: {
        preparing,
        ready,
        recentCompleted,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
