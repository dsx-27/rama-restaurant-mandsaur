import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";

import { User } from "../models/User";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { ModifierGroup } from "../models/ModifierGroup";
import { Table } from "../models/Table";
import { Customer } from "../models/Customer";
import { SettingModel, defaultSettings } from "../models/Settings";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is missing in .env");
  process.exit(1);
}

export const seedDatabase = async () => {
  try {
    console.log("🔌 Connecting to MongoDB for Rama Restaurant Mandsaur seeding...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB.");

    // 1. Settings
    console.log("⚙️  Seeding Rama Restaurant Settings...");
    await SettingModel.deleteMany({});
    await SettingModel.create({
      ...defaultSettings,
      businessName: "Rama Restaurant",
      address: "Bolkheda, Near Karni International School, Arora Colony, Mandsaur - 458001, Madhya Pradesh",
      phone: "+91 7422-000000",
      email: "contact@ramarestaurantmandsaur.in",
      website: "https://ramarestaurantmandsaur.in",
      currency: "INR",
      taxRate: 5,
      openingTime: "11:30",
      closingTime: "23:00",
      salesTarget: 35000,
      receiptFooter: "Thank you for dining at Rama Restaurant, Mandsaur! Visit again.",
    });

    // 2. Users (Admin + Cashier + Kitchen)
    console.log("👥 Seeding Staff Accounts...");
    await User.deleteMany({});
    const defaultPasswordHash = await bcrypt.hash("12345", 10);

    await User.create([
      {
        name: "Rama Admin",
        email: "admin@ramarestaurant.in",
        role: "admin",
        passwordHash: defaultPasswordHash,
        active: true,
        permissions: defaultSettings.permissions?.admin || [],
      },
      {
        name: "Front Desk Cashier",
        email: "cashier@ramarestaurant.in",
        role: "cashier",
        passwordHash: defaultPasswordHash,
        active: true,
        permissions: defaultSettings.permissions?.cashier || [],
      },
      {
        name: "Head Chef (KDS)",
        email: "kitchen@ramarestaurant.in",
        role: "barista",
        passwordHash: defaultPasswordHash,
        active: true,
        permissions: defaultSettings.permissions?.barista || [],
      },
    ]);

    // 3. Modifier Groups
    console.log("🌶️  Seeding Restaurant Modifiers...");
    await ModifierGroup.deleteMany({});

    const spiceGroup = await ModifierGroup.create({
      name: "Spice Level",
      required: false,
      multiSelect: false,
      options: [
        { name: "Mild / Kids Friendly", price: 0 },
        { name: "Medium Spicy", price: 0 },
        { name: "Malwa Spicy (Teekha)", price: 0 },
        { name: "Jain (No Onion / No Garlic)", price: 0 },
      ],
    });

    const addonGroup = await ModifierGroup.create({
      name: "Add-ons & Extras",
      required: false,
      multiSelect: true,
      options: [
        { name: "Extra Desi Ghee Tadka", price: 30 },
        { name: "Extra Butter", price: 25 },
        { name: "Roasted Papad", price: 20 },
        { name: "Boondi Raita Bowl", price: 60 },
      ],
    });

    // 4. Categories
    console.log("📂 Seeding Menu Categories...");
    await Category.deleteMany({});

    const catStarters = await Category.create({ name: "Tandoori & Starters" });
    const catPaneer = await Category.create({ name: "Paneer & Veg Curries" });
    const catDalRice = await Category.create({ name: "Dal, Rice & Biryani" });
    const catBreads = await Category.create({ name: "Tandoori Breads" });
    const catThali = await Category.create({ name: "Rama Special Thalis" });
    const catChinese = await Category.create({ name: "Indo-Chinese" });
    const catBeverages = await Category.create({ name: "Beverages & Desserts" });

    // 5. Products (INR pricing)
    console.log("🍛 Seeding Rama Restaurant Menu Items...");
    await Product.deleteMany({});

    const products = [
      {
        name: "Paneer Tikka Angara",
        category: catStarters._id,
        description: "Char-grilled cottage cheese cubes marinated in hung curd, Kashmiri chilli, and tandoori spices.",
        available: true,
        stockQuantity: 60,
        minStockLevel: 10,
        trackInventory: true,
        unit: "plate",
        sizes: { small: 180, large: 280 },
        modifierGroups: [spiceGroup._id, addonGroup._id],
      },
      {
        name: "Hara Bhara Kabab",
        category: catStarters._id,
        description: "Crisp spinach, green pea, and spiced potato patties served with mint chutney.",
        available: true,
        stockQuantity: 50,
        minStockLevel: 10,
        trackInventory: true,
        unit: "plate",
        sizes: { small: 150, large: 240 },
        modifierGroups: [spiceGroup._id],
      },
      {
        name: "Crispy Veg Manchurian",
        category: catChinese._id,
        description: "Wok-tossed vegetable dumplings in garlic-soy chili sauce (Dry or Gravy).",
        available: true,
        stockQuantity: 65,
        minStockLevel: 10,
        trackInventory: true,
        unit: "plate",
        sizes: { small: 140, large: 220 },
        modifierGroups: [spiceGroup._id],
      },
      {
        name: "Chilli Paneer Dry",
        category: catChinese._id,
        description: "Cottage cheese tossed with bell peppers, spring onions, and house Indo-Chinese sauce.",
        available: true,
        stockQuantity: 55,
        minStockLevel: 10,
        trackInventory: true,
        unit: "plate",
        sizes: { small: 170, large: 260 },
        modifierGroups: [spiceGroup._id],
      },
      {
        name: "Paneer Butter Masala",
        category: catPaneer._id,
        description: "Soft paneer simmered in rich tomato-cashew makhani gravy finished with cream and butter.",
        available: true,
        stockQuantity: 90,
        minStockLevel: 15,
        trackInventory: true,
        unit: "bowl",
        sizes: { small: 180, large: 290 },
        modifierGroups: [spiceGroup._id, addonGroup._id],
      },
      {
        name: "Kadhai Paneer",
        category: catPaneer._id,
        description: "Paneer cooked with crushed coriander seeds, roasted capsicum, and spicy onion-tomato masala.",
        available: true,
        stockQuantity: 85,
        minStockLevel: 15,
        trackInventory: true,
        unit: "bowl",
        sizes: { small: 180, large: 290 },
        modifierGroups: [spiceGroup._id, addonGroup._id],
      },
      {
        name: "Malwa Sev Tamatar",
        category: catPaneer._id,
        description: "Mandsaur & Malwa signature tangy tomato curry topped with crisp Ratlami sev and fresh coriander.",
        available: true,
        stockQuantity: 100,
        minStockLevel: 15,
        trackInventory: true,
        unit: "bowl",
        sizes: { small: 120, large: 190 },
        modifierGroups: [spiceGroup._id, addonGroup._id],
      },
      {
        name: "Dal Tadka Desi Ghee",
        category: catDalRice._id,
        description: "Yellow toor & moong dal tempered with roasted cumin, garlic, and pure desi ghee.",
        available: true,
        stockQuantity: 120,
        minStockLevel: 20,
        trackInventory: true,
        unit: "bowl",
        sizes: { small: 110, large: 180 },
        modifierGroups: [spiceGroup._id, addonGroup._id],
      },
      {
        name: "Dal Makhani",
        category: catDalRice._id,
        description: "Slow-simmered black urad lentils enriched with butter and cream.",
        available: true,
        stockQuantity: 75,
        minStockLevel: 15,
        trackInventory: true,
        unit: "bowl",
        sizes: { small: 150, large: 240 },
        modifierGroups: [spiceGroup._id, addonGroup._id],
      },
      {
        name: "Jeera Rice",
        category: catDalRice._id,
        description: "Long-grain basmati rice tempered with aromatic cumin seeds and ghee.",
        available: true,
        stockQuantity: 110,
        minStockLevel: 20,
        trackInventory: true,
        unit: "plate",
        sizes: { small: 90, large: 150 },
      },
      {
        name: "Veg Dum Biryani",
        category: catDalRice._id,
        description: "Fragrant saffron basmati layered with spiced vegetables, mint, and served with raita.",
        available: true,
        stockQuantity: 60,
        minStockLevel: 10,
        trackInventory: true,
        unit: "handi",
        sizes: { small: 160, large: 250 },
        modifierGroups: [spiceGroup._id, addonGroup._id],
      },
      {
        name: "Butter Naan",
        category: catBreads._id,
        description: "Clay-oven baked leavened flatbread brushed with melted butter.",
        available: true,
        stockQuantity: 250,
        minStockLevel: 40,
        trackInventory: true,
        unit: "pcs",
        sizes: { small: 45 },
      },
      {
        name: "Tandoori Butter Roti",
        category: catBreads._id,
        description: "Whole-wheat tandoori roti finished with fresh butter.",
        available: true,
        stockQuantity: 300,
        minStockLevel: 50,
        trackInventory: true,
        unit: "pcs",
        sizes: { small: 22 },
      },
      {
        name: "Rama Maharaja Thali",
        category: catThali._id,
        description: "Paneer Sabzi, Seasonal Veg, Dal Tadka, Jeera Rice, 4 Butter Roti/2 Naan, Raita, Papad, Salad & Sweet.",
        available: true,
        stockQuantity: 70,
        minStockLevel: 10,
        trackInventory: true,
        unit: "thali",
        sizes: { small: 260, large: 340 },
        modifierGroups: [spiceGroup._id],
      },
      {
        name: "Punjabi Sweet Lassi",
        category: catBeverages._id,
        description: "Thick churned curd lassi topped with malai and crushed pistachios.",
        available: true,
        stockQuantity: 80,
        minStockLevel: 10,
        trackInventory: true,
        unit: "glass",
        sizes: { small: 80, large: 110 },
      },
      {
        name: "Hot Gulab Jamun (2 Pcs)",
        category: catBeverages._id,
        description: "Soft khoya dumplings soaked in warm cardamom-rose sugar syrup.",
        available: true,
        stockQuantity: 90,
        minStockLevel: 15,
        trackInventory: true,
        unit: "plate",
        sizes: { small: 70 },
      },
    ];

    for (const prod of products) {
      const created = await Product.create(prod);
      await Category.findByIdAndUpdate(prod.category, {
        $push: { items: created._id },
      });
    }

    // 6. Tables (Rama Restaurant Mandsaur Floor Plan)
    console.log("🪑 Seeding Tables & QR Tokens...");
    await Table.deleteMany({});

    const tableData = [
      { name: "Table 01", seats: 4, section: "AC Family Hall", shape: "square", posX: 80, posY: 80, qrToken: "rama_tbl_01" },
      { name: "Table 02", seats: 4, section: "AC Family Hall", shape: "square", posX: 240, posY: 80, qrToken: "rama_tbl_02" },
      { name: "Table 03", seats: 6, section: "AC Family Hall", shape: "rectangle", posX: 400, posY: 80, qrToken: "rama_tbl_03" },
      { name: "Table 04", seats: 4, section: "Main Dining", shape: "square", posX: 80, posY: 220, qrToken: "rama_tbl_04" },
      { name: "Table 05", seats: 4, section: "Main Dining", shape: "square", posX: 240, posY: 220, qrToken: "rama_tbl_05" },
      { name: "Table 06", seats: 8, section: "Garden Lawn", shape: "rectangle", posX: 400, posY: 220, qrToken: "rama_tbl_06" },
      { name: "Table 07", seats: 6, section: "Garden Lawn", shape: "round", posX: 80, posY: 360, qrToken: "rama_tbl_07" },
      { name: "VIP Cabin", seats: 10, section: "Private Dining", shape: "rectangle", posX: 280, posY: 360, qrToken: "rama_vip_01" },
    ];

    for (const tbl of tableData) {
      await Table.create(tbl);
    }

    // 7. Sample CRM Customers
    console.log("👤 Seeding Sample CRM Customers...");
    await Customer.deleteMany({});

    await Customer.create([
      { name: "Rajesh Patidar", phone: "9826011101", email: "rajesh.mandsaur@example.com", loyaltyPoints: 180, totalSpent: 4250 },
      { name: "Sunita Porwal", phone: "9826011102", email: "sunita.p@example.com", loyaltyPoints: 320, totalSpent: 7600 },
      { name: "Vikram Chouhan", phone: "9826011103", email: "vikram.c@example.com", loyaltyPoints: 95, totalSpent: 1950 },
    ]);

    console.log("✨ Rama Restaurant Mandsaur database seeded successfully!");
    console.log("🔐 Admin Login:   admin@ramarestaurant.in / 12345");
    console.log("🔐 Cashier Login: cashier@ramarestaurant.in / 12345");
    console.log("🔐 Kitchen Login: kitchen@ramarestaurant.in / 12345");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}
