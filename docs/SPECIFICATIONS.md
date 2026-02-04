# The Happy Salad - Project Specifications

## Overview

A multilingual website for The Happy Salad, a healthy food delivery restaurant in Lisbon, Portugal. The project includes a customer-facing website and a comprehensive admin panel for restaurant management.

**Last Updated:** February 4, 2026

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | SQLite with Prisma ORM |
| Authentication | NextAuth.js v4 (Credentials Provider) |
| Internationalization | next-intl |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Image Processing | Sharp |

---

## Project Status

### Phase 1: Frontend ✅ Complete
- Homepage with hero section
- Menu page with filtering
- Responsive design
- Multilingual support

### Phase 2: Backend ✅ Complete
- Authentication system
- Admin panel layout
- Database schema
- API routes for all entities
- Admin pages for menu management

### Phase 3: CMS ✅ Complete
- Settings management (General, SEO, Tracking)
- Leads management (Contact messages, Catering inquiries)
- Page Content editor (15 editable sections)
- Features management (Why Us, Catering, Delivery cards)
- FAQ management
- Gallery management (Salads, Wraps, Restaurant, Team)
- Partners management (delivery platform logos)

### Phase 4: 📲 Pending
- Frontend ↔ Settings wiring (connect CMS data to public pages)
- Email integration
- Blog system
- Final deployment

---

## Features

### Customer-Facing Website

| Feature | Status |
|---------|--------|
| Homepage with hero section | ✅ Complete |
| Menu page with filtering | ✅ Complete |
| Category-based navigation | ✅ Complete |
| Dietary tag filtering | ✅ Complete |
| Allergen information display | ✅ Complete |
| Multilingual support (EN, PT, FR, IT) | ✅ Complete |
| Contact form | ✅ Complete |
| Catering inquiry form | ✅ Complete |
| Responsive design | ✅ Complete |
| Dynamic open/closed status | ✅ Complete |
| **Dine-In status badge (Find Us section)** | ✅ Complete (NEW) |
| **Delivery status badge** | ✅ Complete (NEW) |
| **Uber Eats rating/reviews display** | ✅ Complete (NEW) |

### Admin Panel

| Feature | Status |
|---------|--------|
| Secure authentication | ✅ Complete |
| Dashboard with stats | ✅ Complete |
| Category management | ✅ Complete |
| Menu item management | ✅ Complete |
| Dietary tags management | ✅ Complete |
| Allergens management | ✅ Complete |
| Image upload | ✅ Complete |
| Contact leads management | ✅ Complete |
| Catering leads management | ✅ Complete |
| Settings management | ✅ Complete |
| **Hours management (Dine-In/Delivery)** | ✅ Complete (NEW) |
| **Holiday hours management** | ✅ Complete (NEW) |
| Page Content editor | ✅ Complete |
| Features management | ✅ Complete |
| FAQ management | ✅ Complete |
| Gallery management | ✅ Complete |
| Partners management | ✅ Complete |
| SEO settings | ✅ Complete |
| Tracking settings | ✅ Complete |
| **Delivery Partners (Uber Eats/Glovo)** | ✅ Complete (NEW) |
| Blog posts management | 📲 Pending |

---

## Project Structure

```
happy-salad/
├── app/
│   ├── [locale]/              # Internationalized public routes
│   │   ├── page.tsx           # Homepage
│   │   ├── menu/              # Menu page
│   │   ├── concept/           # Concept/About page
│   │   ├── contact/           # Contact page
│   │   └── catering/          # Catering page
│   ├── admin/                 # Admin panel
│   │   ├── layout.tsx         # Admin layout with sidebar
│   │   ├── login/
│   │   │   └── page.tsx       # Login page
│   │   ├── page.tsx           # Dashboard
│   │   ├── menu/
│   │   │   ├── categories/
│   │   │   │   └── page.tsx   # Categories management
│   │   │   ├── items/
│   │   │   │   └── page.tsx   # Menu items management
│   │   │   ├── dietary-tags/
│   │   │   │   └── page.tsx   # Dietary tags management
│   │   │   └── allergens/
│   │   │       └── page.tsx   # Allergens management
│   │   ├── leads/
│   │   │   ├── contact/
│   │   │   │   └── page.tsx   # Contact messages
│   │   │   └── catering/
│   │   │       └── page.tsx   # Catering inquiries
│   │   ├── settings/
│   │   │   └── page.tsx       # Settings (General, SEO, Tracking)
│   │   ├── hours/
│   │   │   └── page.tsx       # Hours management (NEW)
│   │   └── content/
│   │       ├── pages/
│   │       │   └── page.tsx   # Page content editor
│   │       ├── features/
│   │       │   └── page.tsx   # Feature cards manager
│   │       ├── faq/
│   │       │   └── page.tsx   # FAQ manager
│   │       ├── gallery/
│   │       │   └── page.tsx   # Gallery images
│   │       └── partners/
│   │           └── page.tsx   # Partner logos
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/ # NextAuth handler
│   │   ├── admin/
│   │   │   ├── menu/
│   │   │   │   ├── items/
│   │   │   │   │   ├── route.ts
│   │   │   │   │   └── [id]/route.ts
│   │   │   │   └── categories/
│   │   │   │       ├── route.ts
│   │   │   │       └── [id]/route.ts
│   │   │   ├── dietary-tags/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   ├── allergens/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   ├── leads/
│   │   │   │   ├── contact/
│   │   │   │   │   └── route.ts    # All CRUD (id via body/query)
│   │   │   │   └── catering/
│   │   │   │       └── route.ts    # All CRUD (id via body/query)
│   │   │   ├── settings/
│   │   │   │   └── route.ts
│   │   │   ├── seo/
│   │   │   │   └── route.ts
│   │   │   ├── tracking/
│   │   │   │   └── route.ts
│   │   │   ├── upload/route.ts
│   │   │   ├── hours/
│   │   │   │   └── route.ts       # Hours CRUD (NEW)
│   │   │   └── content/
│   │   │       ├── blocks/route.ts
│   │   │       ├── features/
│   │   │       │   ├── route.ts
│   │   │       │   └── [id]/route.ts
│   │   │       ├── faq/
│   │   │       │   ├── route.ts
│   │   │       │   └── [id]/route.ts
│   │   │       ├── gallery/
│   │   │       │   ├── route.ts
│   │   │       │   └── [id]/route.ts
│   │   │       └── partners/
│   │   │           ├── route.ts
│   │   │           └── [id]/route.ts
│   │   ├── contact/           # Public contact form
│   │   ├── catering/          # Public catering form
│   │   ├── hours/             # Public hours status (NEW)
│   │   │   └── route.ts
│   │   └── settings/
│   │       └── public/        # Public settings (NEW)
│   │           └── route.ts
│   ├── layout.tsx             # Root layout with Providers
│   └── providers.tsx          # SessionProvider wrapper
├── components/
│   ├── ui/                    # Reusable UI components
│   ├── menu/                  # Menu-specific components
│   └── layout/                # Layout components
├── lib/
│   ├── db.ts                  # Prisma client singleton
│   ├── utils.ts               # Utility functions
│   └── rate-limit.ts          # Rate limiting
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed-admin.js          # Admin user seeding
├── scripts/
│   └── check-db.js            # Database diagnostic tool
├── public/
│   └── images/
│       ├── brand/             # Logo files
│       ├── menu/              # Menu item images
│       └── icons/             # Category icons
├── middleware.ts              # Auth & route protection
├── next.config.mjs            # Next.js configuration
└── .env                       # Environment variables
```

---

## Authentication System

### Key Components

| Component | File | Purpose |
|-----------|------|---------|
| NextAuth Config | `app/api/auth/[...nextauth]/route.ts` | Auth handler |
| Session Provider | `app/providers.tsx` | Client-side session |
| Middleware | `middleware.ts` | Route protection |
| Login Page | `app/admin/login/page.tsx` | Login UI |
| Admin Layout | `app/admin/layout.tsx` | Sidebar with auth check |

### Authentication Flow

```
1. User visits /admin
   ↓
2. Middleware checks for session token
   ↓
3. No token → Redirect to /admin/login
   ↓
4. User submits credentials
   ↓
5. NextAuth validates against database
   ↓
6. Success → JWT token set as cookie
   ↓
7. router.push('/admin') + router.refresh()
   ↓
8. Middleware validates token → Allow access
```

---

## Database

### Current Data

| Model | Count |
|-------|-------|
| Categories | 11 |
| Menu Items | 39 |
| Dietary Tags | 4 |
| Allergens | 8 |
| Admin Users | 2 |

### Key Relationships

```
Category (1) → (N) MenuItem
MenuItem (N) ↔ (M) DietaryTag
MenuItem (N) ↔ (M) Allergen
AddOnCategory (1) → (N) AddOn
```

---

## API Endpoints

### Public Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/menu` | Get full menu |
| GET | `/api/categories` | Get categories |
| POST | `/api/contact` | Submit contact form |
| POST | `/api/catering` | Submit catering inquiry |

### Protected Admin Endpoints — Menu

| Method | Endpoint | Status |
|--------|----------|--------|
| GET/POST | `/api/admin/menu/items` | ✅ |
| GET/PUT/DELETE | `/api/admin/menu/items/[id]` | ✅ |
| GET/POST | `/api/admin/menu/categories` | ✅ |
| GET/PUT/DELETE | `/api/admin/menu/categories/[id]` | ✅ |
| GET/POST | `/api/admin/dietary-tags` | ✅ |
| GET/PUT/DELETE | `/api/admin/dietary-tags/[id]` | ✅ |
| GET/POST | `/api/admin/allergens` | ✅ |
| GET/PUT/DELETE | `/api/admin/allergens/[id]` | ✅ |
| POST | `/api/admin/upload` | ✅ |

### Protected Admin Endpoints — Leads

| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET/POST/PUT/DELETE | `/api/admin/leads/contact` | Contact messages (id via body/query) | ✅ |
| GET/POST/PUT/DELETE | `/api/admin/leads/catering` | Catering leads (id via body/query) | ✅ |

### Protected Admin Endpoints — CMS

| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET/PUT | `/api/admin/settings` | General settings | ✅ |
| GET/PUT | `/api/admin/seo` | SEO settings | ✅ |
| GET/PUT | `/api/admin/tracking` | Tracking codes | ✅ |
| GET/PUT | `/api/admin/content/blocks` | Page content blocks | ✅ |
| GET/POST | `/api/admin/content/features` | Feature cards | ✅ |
| GET/PUT/DELETE | `/api/admin/content/features/[id]` | Single feature | ✅ |
| GET/POST | `/api/admin/content/faq` | FAQ items | ✅ |
| GET/PUT/DELETE | `/api/admin/content/faq/[id]` | Single FAQ | ✅ |
| GET/POST | `/api/admin/content/gallery` | Gallery images | ✅ |
| GET/PUT/DELETE | `/api/admin/content/gallery/[id]` | Single gallery image | ✅ |
| GET/POST | `/api/admin/content/partners` | Partner logos | ✅ |
| GET/PUT/DELETE | `/api/admin/content/partners/[id]` | Single partner | ✅ |

---

## Environment Variables

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="your-hex-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Public
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### Generating NEXTAUTH_SECRET

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Brand Colors

| Name | Hex | Usage |
|------|-----|-------|
| Kale Green (Primary) | `#013036` | Headers, sidebar |
| Salad Green | `#CCE3C3` | Light backgrounds |
| Happy Yellow | `#F9AF17` | Accents, buttons |
| Sunburst Orange | `#FFE162` | Highlights |

---

## Typography

| Use | Font | Weight |
|-----|------|--------|
| Headers | Avenir / Roboto | Bold (700), Black (900) |
| Body | Avenir / Roboto | Book (400), Medium (500) |

---

## Restaurant Information

| Setting | Value |
|---------|-------|
| Name | The Happy Salad |
| Address | R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa |
| Hours | 12:00 - 22:00 (Mon-Sun) |
| Email | info@thehappysalad.com |

---

## Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Database commands
npx prisma generate       # Generate Prisma client
npx prisma db push        # Push schema to DB
npx prisma studio         # Visual DB editor
node prisma/seed-admin.js # Create admin user
node scripts/check-db.js  # Database diagnostic

# Clear Next.js cache (Windows)
rmdir /s /q .next
```

---

## Admin Panel Features

### Menu Items Page
- Grid card layout with images
- Quick toggle for availability/featured
- Edit modal with all fields
- Image upload or URL input
- Dietary tags selection
- Allergens selection
- Multilingual descriptions (EN, PT, FR, IT)
- Pricing options (base, discounted, upgrade)
- Nutrition facts (optional)

### Categories Page
- Full CRUD operations
- Icon upload (emoji/upload/URL)
- Multilingual names
- Active/inactive toggle
- Item count display

### Dietary Tags Page
- Grid card layout
- Color picker with presets
- Icon options (emoji/upload/URL)
- Badge preview
- Item count display

### Allergens Page
- Grid card layout
- Icon options (emoji/upload/URL)
- EU regulation compliance
- Item count display

### Contact Messages Page
- Filter: all / unread / archived
- Search by name, email, subject, message
- Mark as read, archive, delete
- Email reply with pre-filled subject
- Unread indicators and counts
- Detail modal with full message view

### Catering Inquiries Page
- Filter by status: all / new / contacted / quoted / confirmed / declined
- Search by name, email, company, event type
- Status updates with color-coded badges
- Archive, delete
- Email reply
- Event details display (type, date, guest count)

### Settings Page
- **General tab:** Business info, display hours, social media, ordering, menu display, languages, Google Maps
- **Delivery Partners:** Uber Eats & Glovo (enable/disable, URL, rating, review count)
- **SEO tab:** Per-page title/description for 6 pages × 4 languages + OG images + smart defaults
- **Tracking tab:** GTM, GA4, Meta Pixel, custom head/body scripts

### Hours Page (NEW - Feb 4, 2026)
- **Dine-In Hours:** Per-day schedule (Mon-Sun)
- **Delivery Hours:** Separate per-day schedule
- **Holiday Hours:** Special dates with service type selector (Dine-In / Delivery / Both)
- **Real-time status:** Frontend shows "Open" / "Closed" badges based on current time

### Page Content Editor
- 15 editable sections across all pages
- Multilingual text editing (EN, PT, FR, IT)
- Image management per section

### Features Manager
- Why Us, Catering, Delivery cards
- Icon, title, description per card
- Drag-to-reorder

### FAQ Manager
- Questions & answers CRUD
- Multilingual support
- Order management

### Gallery Manager
- Categories: Salads, Wraps, Restaurant, Team
- Image upload with captions
- Drag-to-reorder

### Partners Manager
- Logo upload
- Link URL
- Active/inactive toggle

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | Jan 2026 | Initial frontend complete |
| 1.1.0 | Jan 2026 | Backend Phase 1 - Auth & Admin |
| 1.2.0 | Jan 31, 2026 | Menu management complete |
| 1.3.0 | Feb 1, 2026 | CMS complete (Settings, Page Content, Features, FAQ, Gallery, Partners) |
| 1.3.1 | Feb 2, 2026 | Leads management debugged & working (Contact + Catering) |
| 1.4.0 | Feb 4, 2026 | Hours system (Dine-In/Delivery schedules, Holiday hours, Service-specific) |
| 1.4.1 | Feb 4, 2026 | Delivery Partners (Uber Eats/Glovo ratings & reviews), Frontend status badges |

---

## Contact

For development questions, contact the development team.
