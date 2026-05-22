# UMKU — UMKM Invoice & Cashflow Tracker

**Status:** 🟢 Sprint 1 Complete — Foundation Ready

---

## Project Info

| Item | Value |
|------|-------|
| **Name** | UMKU |
| **Type** | PWA (Progressive Web App) |
| **Stack** | Next.js 14 + Tailwind CSS + Supabase |
| **Version** | 0.1.0 (MVP Phase 1) |

---

## What's Built ✅

### 1. Project Scaffold
- [x] Next.js 16.2.6 with TypeScript
- [x] Tailwind CSS v4 configured
- [x] PWA support (next-pwa)
- [x] manifest.json with Indonesian branding
- [x] Service worker registration

### 2. Database Schema (Supabase)
**File:** `supabase/migrations/001_initial_schema.sql`

**Tables:**
- `customers` — Customer database (name, phone, email, address)
- `invoices` — Invoice records (number, status, dates, total)
- `invoice_items` — Line items per invoice (description, qty, price, total)
- `payments` — Payment records (amount, date, method)

**Security:**
- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Policies for SELECT/INSERT/UPDATE/DELETE

### 3. Authentication
- Supabase Auth (email/password)
- Login page (`/auth/login`) — Indonesian UI
- Register page (`/auth/register`)
- Auth state management with middleware
- Automatic redirect to dashboard when logged in

### 4. UI Components
**File:** `src/components/ui/`

| Component | Status |
|-----------|--------|
| Button | ✅ With variants (primary, ghost, outline) |
| Input | ✅ With label support |
| Card | ✅ Header, content, title, description |
| Badge | ✅ Status indicators |

### 5. Dashboard
**File:** `src/app/dashboard/page.tsx`

- Welcome header with user name
- Stats cards (Total Invoice, Total Customers)
- Recent invoices section (placeholder)
- Logout functionality
- Mobile-first responsive design

### 6. Utilities
- `formatRupiah()` — Indonesian currency formatting
- Lucide icons (Invoice, Users, FileText, LogOut)

---

## 🚧 What's Missing (Sprint 2-4)

### Sprint 2: Core Features
- [ ] Invoice creation form
- [ ] PDF generation (jsPDF)
- [ ] Invoice list view with search/filter
- [ ] Invoice detail page

### Sprint 3: Share & Track
- [ ] Native share sheet integration
- [ ] Invoice status workflow (draft → sent → paid → overdue)
- [ ] Customer management (add/edit/delete)
- [ ] Customer history view

### Sprint 4: Polish & Deploy
- [ ] Offline mode (Service Worker + IndexedDB)
- [ ] PWA install prompt & icons
- [ ] Indonesian language (all UI text)
- [ ] Responsive testing
- [ ] QA & performance audit

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier)

### Setup

1. **Clone & install:**
```bash
git clone <repo-url>
cd umku
npm install
```

2. **Configure Supabase:**
```bash
# Copy environment variables
cp .env.local.example .env.local

# Edit .env.local with your Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

3. **Run database migration:**
```bash
# Run SQL in Supabase SQL Editor
cat supabase/migrations/001_initial_schema.sql
```

4. **Start development:**
```bash
npm run dev
# Open http://localhost:3000
```

---

## 📁 Project Structure

```
umku/
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   └── layout.tsx
│   │   ├── page.tsx          # Landing page
│   │   ├── layout.tsx        # Root layout
│   │   └── globals.css
│   ├── components/
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Card.tsx
│   │       └── Badge.tsx
│   ├── lib/
│   │   ├── supabase.ts      # Supabase client
│   │   └── utils.ts         # Helpers
│   ├── types/
│   │   └── index.ts         # TypeScript types
│   └── middleware.ts        # Auth middleware
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── public/
│   └── manifest.json
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## 🎯 Next Steps

1. **Connect real Supabase project** — Update `.env.local`
2. **Add PWA icons** — Generate 192x192 and 512x512 icons
3. **Build invoice creation flow** — Sprint 2
4. **Test on mobile** — PWA install, offline behavior

---

**Mandate:** Chairman Bayu — UMKU MVP Phase 1  
**Tribe:** NEXUS ORGANIZATION — Venture Tribe  
**Prepared by:** CASE ⚡ — 2026-05-22
