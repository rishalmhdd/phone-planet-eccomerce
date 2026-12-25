# Custom E-Commerce Web App — Starter Plan & Meeting 2 Guide

> **Prepared:** Dec 25, 2026  
> **Source Inputs:** Original 57-question requirements questionnaire ([Client requirements questionnaire mobile accessories e-commerce website.docx](./Client%20requirements%20questionnaire%20mobile%20accessories%20e-commerce%20website.docx)), Meeting 1 notes, and `maxbhi.com` reference review.  
> **Status:** Draft planning blueprint — items marked *Needs confirmation* must be locked in Meeting 2 before final quotation and development.

---

## 1. Confirmed Facts (From Meeting 1)

| Area | Current Status | Notes |
| --- | --- | --- |
| Existing business | **Confirmed** | Client already runs physical mobile shop(s) |
| Product scope | **Confirmed (high-level)** | Mobile covers & accessories only — **no mobile phones** |
| Fulfillment | **Confirmed** | Orders shipped via **courier** |
| Reference website | **Confirmed** | `https://www.maxbhi.com/` *(reference for concept/flow, not a clone)* |
| Platform approach | **Confirmed** | **Custom web app** (not Shopify/WooCommerce) |
| Exact categories, SKU count, budget, timeline, COD/return rules | *Needs confirmation* | To be closed in Meeting 2 |

---

## 2. Reference Website Analysis (`maxbhi.com`)

Maxbhi is an Indian e-commerce platform best known for **mobile spare parts, repair tools, and accessories**, serving both **retail shoppers** and **wholesale/repair technicians**.

### Key Mechanics Worth Borrowing
- **Brand → Phone Model lookup:** Extensive brand directory (Apple, Samsung, Xiaomi, OnePlus, Realme, Vivo, Oppo, etc.) and exact model-specific search.
- **Compatibility-first product pages:** Clear model compatibility details help reduce wrong-part orders.
- **Pan-India courier + Track Order page:** SMS/email tracking numbers, 2–3 delivery attempts, and RTO (Return to Origin) handling.
- **Wrong-model & damage safeguards:** Clear policy wording that protects margins on low-ticket items.

### Weaknesses to Improve Upon (Your Client's Advantage)
- **Dense, technician-heavy UX** → Build a **clean, modern, mobile-first storefront** that feels effortless for everyday shoppers.
- **Painful refund/support perception** (common buyer complaints on public reviews: wallet-only refund friction, slow support, strict/confusing returns) → Offer **transparent refund rules, real WhatsApp support, and proactive order updates**.
- **No local trust warmth** → Highlight the client's **real physical shop(s)** (address, photos, GST details, Google Maps link) to build instant buyer confidence.

> **#1 Clarification for Meeting 2:** Does the client like Maxbhi only for its **Brand → Model finder & courier flow**, or do they also plan to sell **repair spare parts** (displays, batteries, back panels, charging ports, tools) and **wholesale to repair shops**? This single answer shapes the catalogue model, grading labels, return rules, and branding.

---

## 3. Recommended Custom Web App Architecture

A unified full-stack architecture keeps MVP cost and maintenance low while staying clean enough to scale into B2B wholesale or mobile apps later.

```mermaid
flowchart LR
    U["Customer (Mobile / Desktop)"] --> FE["Next.js Storefront (SEO + SSR)"]
    A["Shop Staff / Admin"] --> AD["Admin Panel (Role-Based)"]
    FE --> API["Backend API Layer (Next.js / Node)"]
    AD --> API
    API --> DB[("PostgreSQL (Products, Models, Orders, GST)")]
    API --> S3["Object Storage + CDN (Product Media)"]
    API --> PG["Payment Gateway (Razorpay / Cashfree)"]
    API --> CR["Courier Aggregator (Shiprocket / Delhivery)"]
    API --> MSG["WhatsApp API / Email / SMS OTP"]
```

### Proposed Tech Stack (Indicative)
| Layer | Recommended Option | Why It Fits This Project |
| --- | --- | --- |
| **Frontend (Storefront + Admin)** | Next.js (App Router), TypeScript, Tailwind CSS | Fast mobile UX + strong **SEO** for Google searches like *"iPhone 15 cover"* or *"Redmi Note 12 back cover"* |
| **Backend API** | Next.js Server Actions / Route Handlers *(or standalone Node/NestJS if a native mobile app is planned immediately)* | Single codebase for faster MVP delivery and lower ops overhead |
| **Database** | PostgreSQL + Prisma / Drizzle ORM | Relational structure fits **Brand ↔ Phone Model ↔ Product Compatibility** (many-to-many) and stock ledger cleanly |
| **Search** | PostgreSQL full-text + trigram search *(upgrade path: Meilisearch/Typesense if SKUs grow past ~5,000)* | Fast typo-tolerant search by phone model, product name, or SKU without extra Day 1 infra cost |
| **Auth & Roles** | Customer: Guest checkout + Mobile OTP / Email · Admin: Email/Password + RBAC (`Owner`, `Stock Manager`, `Order Handler`) | Low friction for buyers, controlled access for shop staff |
| **Payments** | Razorpay or Cashfree | UPI, cards, net banking, wallets, webhooks, easy refunds |
| **Courier & Shipping** | Shiprocket API *(or direct Delhivery)* | Pincode serviceability check, shipping rate calculation, automated AWB labels, pickup scheduling, live tracking & RTO webhooks |
| **Notifications** | WhatsApp Business API + Email (+ SMS OTP provider) | High open rate for Indian shoppers; *note: SMS requires DLT registration in India* |
| **Media & Hosting** | Cloudflare R2 / AWS S3 + CDN · App on Vercel / VPS / Cloud container + Managed Postgres | Fast image loading for cover designs with low bandwidth cost |

### Core Data Entities (Draft Schema Outline)
- `Brand` → `PhoneModel` (e.g., Apple → iPhone 15, iPhone 15 Pro)
- `Category` (Covers, Screen Guards, Chargers, Cables, Audio, *[Optional: Spare Parts]*)
- `Product` & `ProductVariant` (SKU, color/design, MRP, selling price, GST %, HSN code, stock qty, images, *[Optional: grade = Original / OEM / Compatible]*)
- `ProductCompatibility` *(many-to-many join between Product/Variant and PhoneModel — crucial so universal items like chargers or shared-size glass are added once and matched to many models)*
- `StockMovement` (manual edits, online sale deduction, return restock, future shop-POS sync)
- `Cart`, `Coupon`, `Order`, `OrderItem`, `Payment`, `Shipment` (AWB, courier, status, tracking URL)
- `ReturnRequest` (reason, unboxing media URL, status, refund/replacement method)
- `Invoice` (GST breakup: CGST+SGST vs IGST, logo, sequential invoice number)
- `User`, `Address`, `Role`

---

## 4. Phase 1 (MVP) vs. Phase 2 Scope

### Phase 1 — Launch MVP *(Fast, complete, shop-friendly)*
- **Storefront:**
  - Mobile-first Home page (banners, popular categories, featured deals, popular phone brands)
  - Global **"Select Your Phone Brand & Model"** compatibility picker & **Brand Directory** pages (SEO)
  - Smart search, category listing & filters (brand, model, category, price, color, in-stock)
  - Product detail page (variants, *"Compatible with"* badge, clear specs, stock status, warranty/return summary)
  - Static trust pages: About (physical shop details), Contact, FAQ, Shipping/Return/Privacy/Terms policies
- **Cart, Checkout & Post-Order:**
  - Guest checkout + optional Mobile OTP/Email login
  - Pincode delivery & COD serviceability check
  - Coupons & free-shipping threshold bar (e.g., *Free shipping above ₹499*)
  - UPI / Cards / Net Banking / Wallets + **controlled COD** (configurable fee/advance/OTP rule)
  - Pre-order reminder: *"Please verify your phone model before placing the order"*
  - **"Track Order"** page + automated WhatsApp/email status updates
- **Admin Panel:**
  - Product & variant CRUD with **bulk CSV/Excel import** & multi-model compatibility tagging
  - Order pipeline (`New → Confirmed → Packed → Dispatched → Delivered / Returned / RTO`)
  - One-click **courier label** generation & **GST invoice** PDF
  - Basic returns/replacement queue + stock adjustment & low-stock alerts
  - Core reports: daily sales, best sellers, low stock, customer list
  - Role-based staff logins & WhatsApp/email new-order alerts
- **Marketing & Analytics Basics:**
  - SEO metadata, sitemap, Google Analytics, Meta Pixel readiness, Google Business Profile link

### Phase 2 — Expansion *(After live orders validate demand)*
- Dedicated Android/iOS mobile app (or PWA upgrade)
- Live billing/inventory/POS sync (e.g., Tally, Vyapar, Marg) & barcode scanning workflow
- Multi-branch stock allocation across physical shops/godowns
- B2B Wholesale portal (approved-buyer login, MOQ, tiered bulk pricing) — *pull into Phase 1 only if wholesale is core from Day 1*
- Marketplace sync (Amazon / Flipkart)
- Loyalty points, referral rewards, *"Notify me when back in stock"*, reviews & ratings, multi-language UI (Hindi, Tamil, etc.)
- Abandoned cart recovery & automated WhatsApp marketing campaigns

---

## 5. Indicative MVP Delivery Plan

> *Planning estimate only — final timeline & quote depend on SKU count, design rounds, spare-parts/wholesale scope, and catalogue readiness.*

| Milestone | Indicative Duration | Key Deliverable |
| --- | --- | --- |
| **1. Discovery & Final Scope** | Week 1 | Locked requirements, sitemap, GST/shipping/COD rules, wireframes |
| **2. UI Design & Database Setup** | Weeks 2–3 | Mobile-first storefront & admin designs approved; DB schema & auth ready |
| **3. Storefront & Compatibility Engine** | Weeks 4–6 | Brand/model picker, search, catalog, product pages, cart & checkout |
| **4. Admin, Payments & Courier Integration** | Weeks 6–8 | Admin dashboard, GST invoices, Razorpay/Cashfree, Shiprocket/Delhivery, notifications |
| **5. Catalogue Load, QA & Launch** | Weeks 9–10 | Bulk SKU import, end-to-end order/RTO testing, staff training, production go-live |

---

## 6. Meeting 2 Checklist — Top 12 Questions (Plain Language)

Bring the **default suggestion** to each question so the client can answer *Yes / No / Change*. Reference IDs map back to the original 57-question `.docx`.

### A. Catalogue & Physical Shop Operations
1. **Exact product categories** *(Ref: 2.1, 2.8)* — Covers & consumer accessories only (tempered glass, chargers, cables, audio), **or** also repair spare parts (displays, batteries, back panels, tools) like Maxbhi?
   - *Suggested default:* Consumer accessories only for Phase 1; confirm if spare parts are needed.
2. **Catalogue size & data readiness** *(Ref: 2.2, 2.6, 2.7)* — Roughly how many products (SKUs) at launch (~100, ~500, ~2,000+)? Do you have an Excel/billing export and product photos, or do we need a plan for capturing/uploading them?
   - *Suggested default:* Client supplies Excel + photos; developer handles initial bulk import template.
3. **Physical shops & stock tracking** *(Ref: 1.2, 3.4, 3.5, 8.5)* — How many shops/godowns, and do you use billing software (Tally, Vyapar, Marg, etc.)?
   - *Suggested default:* Keep a dedicated online stock pool in Phase 1 (prevents overselling); evaluate live billing sync for Phase 2.
4. **Retail vs. wholesale** *(Ref: 1.3, 3.2, 3.3)* — Selling only to end customers, or also bulk orders to repair shops/retailers?
   - *Suggested default:* Retail only in Phase 1; wholesale portal in Phase 2 unless it drives major revenue immediately.

### B. Courier, Payments & Loss Prevention
5. **Delivery coverage & courier** *(Ref: 5.4, 5.5)* — Local/state-wide or pan-India? Existing Shiprocket/Delhivery account or new setup?
   - *Suggested default:* Pan-India via Shiprocket (supports multiple couriers + easy RTO tracking).
6. **COD protection rules** *(Ref: 5.1, 5.3)* — Allow COD everywhere, or protect against fake orders?
   - *Suggested default:* UPI/Cards/Netbanking + COD with a small COD fee or OTP/partial advance confirmation above a threshold.
7. **Shipping charges** *(Ref: 5.6)* — Flat rate, weight-based, or free above an order amount?
   - *Suggested default:* Flat ₹49–₹59 shipping; **free shipping above ₹499** (protects margins on low-cost covers).
8. **Return, replacement & warranty rules** *(Ref: 5.7, 6.5)* — What happens for damaged items, wrong phone model ordered, or defective chargers?
   - *Suggested default:* 3–7 day replacement only with unboxing video for transit damage/defects; no free return for ordering the wrong phone model.

### C. Business Identity, Staff & Commercials
9. **Brand, GST & domain** *(Ref: 1.4, 7.1, 8.1, 8.3)* — Do you already have registered business name, GST number (plus HSN/GST slabs per category), logo, and domain name?
   - *Suggested default:* Client confirms GST/HSN details and logo; we register domain/hosting under client ownership.
10. **What specifically appealed to you about `maxbhi.com`?** *(Ref: 1.8, 7.2)* — Model lookup, broad catalogue, wholesale model, or checkout flow?
    - *Suggested default:* Borrow Maxbhi's Brand → Model lookup + Track Order flow, but design a cleaner, modern storefront.
11. **Daily operations owner** *(Ref: 5.8, 6.1, 6.3)* — Who packs orders, updates stock, prints labels, and answers WhatsApp messages?
    - *Suggested default:* 2–3 staff accounts (Owner + Order/Stock Handler) with WhatsApp/email alerts.
12. **Budget, target launch date & approvals** *(Ref: 9.1–9.5)* — Approximate budget range (fixed/flexible), target launch date (e.g., before a festival sale), single decision-maker for approvals, and post-launch support expectation?

---

## 7. Key Risks & Watchlist (Raise Early in Meeting 2)
- **Catalogue bottleneck:** Product photography, clean titles, and **accurate phone-model compatibility mapping** almost always take longer than building the website itself.
- **GST & HSN accuracy:** Accessories and spare parts can carry different GST slabs — confirm HSN codes and CGST/SGST vs. IGST invoice rules with the client's accountant before coding checkout/invoices.
- **COD & RTO bleed:** Unverified COD orders and *"ordered wrong cover model"* returns can wipe out profit on ₹150–₹400 accessories.
- **Physical vs. online overselling:** Without a dedicated online stock allocation or live POS sync, staff can sell the last piece in-store after an online order is paid.
- **Third-party approval lead times:** Payment gateway KYC (Razorpay/Cashfree), **WhatsApp Business API verification**, and **India SMS DLT registration** can take 1–2+ weeks — start them immediately after project kickoff.
