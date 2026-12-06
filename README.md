# NovaMart — Next.js Full-Stack E-Commerce Web App

A full-stack e-commerce platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

## Features

### Storefront (User Side)
- **Catalog & Discovery**: Home page with hero, categories, featured items, and new arrivals; `/products` with server-side pagination, search, sort, category/subcategory, brand, and price range filters; nested `/categories/[...slug]` routes.
- **Product Details**: Variant selector, quantity selector (capped by stock), Add to Cart, Wishlist toggle, verified-buyer reviews, and related products wrapped in `<Suspense>`.
- **Cart & Sync**: Zustand cart persisted in `localStorage` for guests; automatically merged with the MongoDB `Cart` collection on login and synced on every cart mutation.
- **Checkout & Orders**: Cash on Delivery (COD) checkout with React Hook Form + Zod; server-side price/stock validation, atomic stock decrement, order history (`/orders`), order timeline (`/orders/[id]`), self-service Cancel and 7-day Return requests.
- **Verified Reviews**: Only users with a `DELIVERED` order for a product can submit, edit, or delete a review.

### Admin Panel (`/admin`)
- **Dashboard**: Real-time MongoDB aggregation for order statistics and revenue ledger cards (Today, Yesterday, This Week, Last Week, All-Time), recent orders, and low-stock alerts.
- **Order Management**: Status tabs (defaults to Pending), search, pagination, and controlled status transitions with audit history.
- **Product CRUD**: Create, edit, and soft-delete/delete products with React Hook Form + Zod and on-demand `revalidatePath()` updates.
- **Users & Reviews**: Overview of registered users and moderation of customer reviews.

---

## Tech Stack

- **Framework**: Next.js (App Router), TypeScript, Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Authentication**: Auth.js (Credentials + Google OAuth)
- **Client State**: Zustand (`persist` middleware)
- **Forms & Validation**: React Hook Form, Zod, Server Actions

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your values:
   - `MONGODB_URI` — Local MongoDB or MongoDB Atlas connection string
   - `AUTH_SECRET` — Random 32+ character secret
   - `AUTH_URL` — `http://localhost:3000`
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — Google OAuth credentials (optional for Credentials login)

3. **Seed the database**:
   ```bash
   npm run seed
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

### Test Credentials (created by `npm run seed`)
- **Admin**: `admin@novamart.com` / `Admin@123`
- **Customer**: `customer@novamart.com` / `Customer@123`

---

## Order Status Transition Table

Defined once in `src/lib/order-status.ts` and enforced on both the server and UI:

| From               | To                 | Allowed Role | Notes / Side Effects |
| ------------------ | ------------------ | ------------ | -------------------- |
| `PENDING`          | `CONFIRMED`        | Admin        | — |
| `PENDING`          | `REJECTED`         | Admin        | Requires reason; restores stock |
| `PENDING`          | `CANCELLED`        | User / Admin | Requires reason; restores stock |
| `CONFIRMED`        | `SHIPPED`          | Admin        | — |
| `CONFIRMED`        | `REJECTED`         | Admin        | Requires reason; restores stock |
| `CONFIRMED`        | `CANCELLED`        | User / Admin | Requires reason; restores stock |
| `SHIPPED`          | `DELIVERED`        | Admin        | Sets `deliveredAt`; records `SALE` in `RevenueEntry` |
| `DELIVERED`        | `RETURN_REQUESTED` | User         | Within 7 days of `deliveredAt`; requires reason |
| `RETURN_REQUESTED` | `RETURNED`         | Admin        | Requires reason; restores stock; records `REFUND` in `RevenueEntry` |
| `RETURN_REQUESTED` | `RETURN_REJECTED`  | Admin        | Requires reason |

Terminal statuses: `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Rules

Revenue is tracked in a dedicated `RevenueEntry` ledger (`src/models/RevenueEntry.ts`) rather than inferred from order statuses:
- When an order transitions to **`DELIVERED`**, a `SALE` entry with `+order.total` is recorded.
- When an order transitions to **`RETURNED`**, a `REFUND` entry with `-order.total` is recorded.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do not affect revenue.
- Dashboard cards aggregate `RevenueEntry` documents using consistent date boundaries in `src/lib/date-ranges.ts` (Today, Yesterday, This Week starting Monday 00:00, and Last Week).

---

## State Management & Cart Sync

- **Why Zustand for Cart & Wishlist**: Cart and wishlist are client-side collections that must be accessible across the Navbar badge, Product cards, Product details, Cart page, and Checkout without prop-drilling. Zustand's `persist` middleware stores them in `localStorage` so guest sessions survive page refreshes.
- **Why No Provider Is Needed**: Zustand hooks (`useCartStore`, `useWishlistStore`) read from an external store module rather than React Context, avoiding unnecessary tree re-renders and Context Provider boilerplate.
- **Why Local UI State Stays Local**: Ephemeral UI state (selected variant, quantity input before adding to cart, dropdown open/close, confirmation dialogs) stays in `useState` inside the component that owns it.
- **Why Backend Product Data Is Not the Source of Truth in the Store**: Product prices, stock, and availability can change at any time. The Zustand store acts only as a guest cart and local cache; on login, `CartSyncManager` merges local items into MongoDB via `syncCartAction`, and at checkout `placeOrder` reads the database cart and recalculates prices, shipping, and stock on the server.
