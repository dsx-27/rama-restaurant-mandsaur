# Rama Restaurant, Mandsaur — Smart Dining, QR Ordering & POS System

Customized full-stack restaurant management system based on `cafe-sync` (MERN + TypeScript + Socket.io + Tailwind CSS), pre-configured for **Rama Restaurant**, Bolkheda, Near Karni International School, Arora Colony, Mandsaur - 458001, Madhya Pradesh.

## Modules Included
- **Staff POS Register (`/dashboard`)**: INR (₹) pricing, 5% GST calculation, Spice/Jain modifiers, multi-tender split payments (Cash, UPI PhonePe/GPay, Card, Loyalty), and 80mm thermal receipt printing.
- **Kitchen Display System (`/dashboard/kitchen`)**: Real-time Socket.io KOT Kanban board (`New Ticket` → `Preparing` → `Ready` → `Completed`) with elapsed timers.
- **Floor Plan & Smart Table QR (`/dashboard/tables`, `/order/:qrToken`)**: 8 pre-seeded tables across AC Family Hall, Main Dining, Garden Lawn, and VIP Cabin with unique QR ordering links.
- **Live TV Status Display (`/display`)**: Real-time `Now Preparing` and `Ready for Pickup` monitor board.
- **Inventory, CRM, Shifts & Reports**: Auto stock deduction, loyalty ledger, cash drawer balancing, and PDF sales reports.

## Quick Start
1. **Configure environment files**:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
   Set your `MONGO_URI` (local MongoDB or MongoDB Atlas) in `server/.env`.
2. **Install dependencies**:
   ```bash
   npm run install:all
   ```
3. **Seed Rama Restaurant Mandsaur menu, tables & staff**:
   ```bash
   npm run seed
   ```
4. **Run in development**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

## Default Seed Logins
- **Admin**: `admin@ramarestaurant.in` / `12345`
- **Cashier**: `cashier@ramarestaurant.in` / `12345`
- **Kitchen (KDS)**: `kitchen@ramarestaurant.in` / `12345`
