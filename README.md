# Giftora — Curated Gifts, Personalization & AI Gift Concierge

Giftora is a full-stack e-commerce platform for personalized gifts, ready-made hampers, and custom gift boxes, featuring **Gifty**, an agentic AI gift assistant powered by Google Gemini and a multi-agent ReAct architecture.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router, Lucide Icons, HTML5 Canvas
- **Backend:** Node.js, Express REST API, Multer (`/uploads`), Helmet, CORS, Rate Limiting
- **Database:** SQLite via Prisma ORM
- **Auth & Payments:** JWT + bcrypt, Razorpay (Test Mode) & Cash on Delivery (COD)
- **AI Assistant:** Google Gemini API (`@google/genai`) behind a swappable `GeminiAdapter`, Server-Sent Events (SSE), RAG, and Prisma `AgentLog` observability

## Key Features
- **Storefront:** Home (occasions, recipients, trending, testimonials, newsletter), Shop (category, price, occasion, recipient, personalizable filters, search, sort, pagination), Product Detail (pincode delivery checker, reviews, related products).
- **Live HTML5 Canvas Customizer:** Add custom name/message, choose font & color, upload JPG/PNG/WEBP photos (≤ 5 MB), preview live on canvas, and save both photo & preview PNG with the order.
- **Interactive Hamper Builder:** Pick a box, add up to 5 items within a target budget, choose ribbon & greeting card, and add to bag.
- **Checkout & Accounts:** Razorpay test mode & COD, gift wrap, hide price on invoice, ship to different recipient, saved addresses, important dates reminders, order tracking, wishlist, and editable Gifty AI memory.
- **Admin Panel:** Sales & best-seller charts, upcoming-occasion demand, low-stock alerts, Product/Category/Coupon CRUD, Order management with customization file downloads, Bulk Inquiries & Support Tickets, and Chatbot Analytics.

## Gifty AI Assistant Architecture

```mermaid
flowchart LR
    U["Customer Chat Widget (SSE)"] --> G["Guardrails (Prompt Injection, Content Policy, Topic)"]
    G --> O["Orchestrator (Intent Classifier)"]
    O --> S1["Gift Advisor"]
    O --> S2["Hamper Planner"]
    O --> S3["Order Support"]
    O --> S4["Policy & FAQ (RAG)"]
    S1 & S2 & S3 & S4 --> R["ReAct Loop (Max 6 Steps) + GeminiAdapter"]
    R --> T["14 Validated Tools (DB, Delivery, RAG, Confirmation)"]
    T --> M["Short-Term (10 msgs) & Long-Term Memory (user_preferences)"]
    R --> L["AgentLog Observability & Admin Analytics"]
```

## Setup & Local Run Commands

1. **Configure Environment:**
   Copy `.env.example` to `.env` in the root folder and set `GEMINI_API_KEY` (optional: works with deterministic tool fallback if omitted) and `JWT_SECRET`.

2. **Backend Setup & Seed:**
   ```bash
   cd server
   npm install
   npx prisma generate
   npx prisma db push
   node prisma/seed.js
   npm run dev
   ```

3. **Frontend Setup:**
   ```bash
   cd client
   npm install
   npm run dev
   ```

4. **Run Gifty Agent Test Suite (22 Conversations):**
   ```bash
   cd server
   npm run test:agent
   ```

## Demo Credentials
- **Admin:** `admin@giftora.in` / `Admin@123`
- **Customer:** `ananya@example.com` / `Customer@123`
- **Coupons:** `WELCOME10`, `FESTIVE15`, `HAMPER200`

## Core API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/products`, `GET /api/products/:idOrSlug`, `GET /api/products/hamper-builder`
- `GET/POST/PUT/DELETE /api/cart`, `POST /api/cart/validate-coupon`
- `POST /api/orders/razorpay-order`, `POST /api/orders`, `GET /api/orders/my`
- `GET /api/delivery/check?pincode=...&productionDays=...`
- `POST /api/uploads/customization`, `POST /api/uploads/preview`
- `POST /api/agent/chat` (SSE), `POST /api/agent/confirm`, `POST /api/agent/feedback`
- `GET /api/admin/dashboard`, `GET /api/admin/chatbot-analytics`, `/api/admin/products`, `/api/admin/orders`

## Screenshots
- *Home & Occasions*: Warm cream, maroon, gold, and coral storefront.
- *Live Canvas Customizer*: Real-time text & photo overlay on products.
- *Gifty AI Concierge*: Floating chat widget with rich product cards and confirmation buttons.
