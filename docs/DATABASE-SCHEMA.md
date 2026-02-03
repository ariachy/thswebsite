# The Happy Salad - Database Schema

## Overview

Database: SQLite with Prisma ORM  
Last Updated: February 2, 2026

---

## Current Data Status

| Model | Count | Status |
|-------|-------|--------|
| Categories | 11 | ✅ Populated |
| Menu Items | 39 | ✅ Populated |
| Dietary Tags | 4 | ✅ Populated |
| Allergens | 8 | ✅ Populated |
| Admin Users | 2 | ✅ Active |
| AddOn Categories | — | ✅ Schema ready |
| AddOns | — | ✅ Schema ready |
| Settings | — | ✅ Schema ready |
| Content Blocks | — | ✅ Schema ready |
| Features | — | ✅ Schema ready |
| FAQ | — | ✅ Schema ready |
| Gallery Images | — | ✅ Schema ready |
| Partners | — | ✅ Schema ready |
| Contact Messages | — | ✅ Schema ready |
| Catering Leads | — | ✅ Schema ready |

---

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Category   │───────│  MenuItem   │───────│ DietaryTag  │
└─────────────┘  1:N  └─────────────┘  N:M  └─────────────┘
                             │
                             │ N:M
                             │
                      ┌──────▼──────┐
                      │  Allergen   │
                      └─────────────┘

┌─────────────┐       ┌─────────────┐
│AddOnCategory│───────│   AddOn     │
└─────────────┘  1:N  └─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Setting   │       │ContactMessage│      │  AdminUser  │
└─────────────┘       └─────────────┘       └─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│CateringLead │       │GalleryImage │       │  Partner    │
└─────────────┘       └─────────────┘       └─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│ContentBlock │       │   Feature   │       │    FAQ      │
└─────────────┘       └─────────────┘       └─────────────┘
```

---

## Models

### Category

Menu categories (Salads, Wraps, Drinks, etc.)

```prisma
model Category {
  id          String     @id @default(cuid())
  slug        String     @unique
  order       Int        @default(0)
  icon        String?
  active      Boolean    @default(true)
  
  name_en     String
  name_pt     String
  name_fr     String     @default("")
  name_it     String     @default("")
  
  items       MenuItem[]
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

**Current Categories (11):**
| Slug | Name (EN) | Items |
|------|-----------|-------|
| starters | Starters | 5 |
| soups | Soups | 3 |
| salads | Salads | 8 |
| wraps | Wraps | 6 |
| sandwiches | Sandwiches | 4 |
| desserts | Desserts | 3 |
| drinks | Drinks | 4 |
| juices | Juices | 3 |
| kombucha | Kombucha | 2 |
| cocktails | Cocktails | 0 |
| dressings | Dressings | 1 |

---

### MenuItem

Individual menu items with pricing options.

```prisma
model MenuItem {
  id              String   @id @default(cuid())
  slug            String   @unique
  categoryId      String
  category        Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  
  // Pricing
  price           Float
  discountedPrice Float?
  upgradePrice    Float?
  
  // Display
  image           String?
  available       Boolean  @default(true)
  featured        Boolean  @default(false)
  isNew           Boolean  @default(false)
  order           Int      @default(0)
  volume          String?
  
  // Multilingual
  name_en         String
  name_pt         String
  name_fr         String   @default("")
  name_it         String   @default("")
  
  description_en  String   @default("")
  description_pt  String   @default("")
  description_fr  String   @default("")
  description_it  String   @default("")
  
  // Nutrition
  showNutrition   Boolean  @default(false)
  calories        Int?
  protein         Float?
  carbs           Float?
  fat             Float?
  
  // Carbon
  showCarbon      Boolean  @default(false)
  carbonKg        Float?
  
  // Featured display
  showNutritionInFeatured Boolean @default(false)
  showCarbonInFeatured    Boolean @default(false)
  
  ingredients     String?
  
  // Relations
  dietaryTags     DietaryTag[] @relation("ItemDietaryTags")
  allergens       Allergen[]   @relation("ItemAllergens")
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([categoryId])
  @@index([available])
}
```

---

### DietaryTag

```prisma
model DietaryTag {
  id          String     @id @default(cuid())
  slug        String     @unique
  icon        String?
  color       String?
  active      Boolean    @default(true)
  order       Int        @default(0)
  
  name_en     String
  name_pt     String
  name_fr     String     @default("")
  name_it     String     @default("")
  
  items       MenuItem[] @relation("ItemDietaryTags")
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

**Current Dietary Tags (4):**
| Slug | Name (EN) | Color |
|------|-----------|-------|
| vegetarian | Vegetarian | #22C55E |
| vegan | Vegan | #84CC16 |
| high-protein | High Protein | #DC2626 |
| gluten-free | Gluten Free | #3B82F6 |

---

### Allergen

```prisma
model Allergen {
  id          String     @id @default(cuid())
  slug        String     @unique
  icon        String?
  active      Boolean    @default(true)
  order       Int        @default(0)
  
  name_en     String
  name_pt     String
  name_fr     String     @default("")
  name_it     String     @default("")
  
  items       MenuItem[] @relation("ItemAllergens")
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

**Current Allergens (8):**
| Slug | Name (EN) | Icon |
|------|-----------|------|
| nuts | Nuts | /images/menu/Allergens/nuts_icon.svg |
| soy | Soy | /images/menu/Allergens/soy_icon.svg |
| dairy | Dairy | /images/menu/Allergens/dairy_icon.svg |
| gluten | Gluten | /images/menu/Allergens/gluten_icon.svg |
| eggs | Eggs | /images/menu/Allergens/eggs_icon.svg |
| sesame | Sesame | /images/menu/Allergens/sesame_seeds_icon.svg |
| fish | Fish | /images/menu/Allergens/fish_icon.svg |
| mustard | Mustard | /images/menu/Allergens/mustard_icon.svg |

---

### AdminUser

```prisma
model AdminUser {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String   // bcrypt hashed (12 rounds)
  name      String
  role      String   @default("editor")
  active    Boolean  @default(true)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**Current Admin Users (2):**
| Email | Role | Status |
|-------|------|--------|
| admin@thehappysalad.com | admin | Active |
| anthony@thehappysalad.com | admin | Active |

---

### ContactMessage

```prisma
model ContactMessage {
  id        String   @id @default(cuid())
  name      String
  email     String
  phone     String?
  subject   String?
  message   String
  read      Boolean  @default(false)
  archived  Boolean  @default(false)
  notes     String?
  createdAt DateTime @default(now())
}
```

---

### CateringLead

```prisma
model CateringLead {
  id         String   @id @default(cuid())
  name       String
  email      String
  phone      String?
  company    String?
  eventType  String?
  eventDate  String?
  guestCount Int?
  message    String?
  read       Boolean  @default(false)
  archived   Boolean  @default(false)
  status     String   @default("new")
  notes      String?
  createdAt  DateTime @default(now())
}
```

---

### Setting

```prisma
model Setting {
  id    String @id @default(cuid())
  key   String @unique
  value String
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

### ContentBlock

```prisma
model ContentBlock {
  id       String @id @default(cuid())
  page     String
  section  String
  field    String
  locale   String @default("en")
  value    String
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([page, section, field, locale])
}
```

---

### Feature

```prisma
model Feature {
  id       String  @id @default(cuid())
  section  String  @default("whyus")
  icon     String?
  order    Int     @default(0)
  active   Boolean @default(true)
  
  title_en       String @default("")
  title_pt       String @default("")
  title_fr       String @default("")
  title_it       String @default("")
  
  description_en String @default("")
  description_pt String @default("")
  description_fr String @default("")
  description_it String @default("")
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

### FAQ

```prisma
model FAQ {
  id       String  @id @default(cuid())
  order    Int     @default(0)
  active   Boolean @default(true)
  
  question_en String @default("")
  question_pt String @default("")
  question_fr String @default("")
  question_it String @default("")
  
  answer_en   String @default("")
  answer_pt   String @default("")
  answer_fr   String @default("")
  answer_it   String @default("")
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

### GalleryImage

```prisma
model GalleryImage {
  id       String  @id @default(cuid())
  section  String  @default("salads")
  image    String
  caption  String?
  order    Int     @default(0)
  active   Boolean @default(true)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

### Partner

```prisma
model Partner {
  id     String  @id @default(cuid())
  name   String
  logo   String?
  url    String?
  order  Int     @default(0)
  active Boolean @default(true)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## API Endpoints

### Admin Menu APIs (Protected)

| Method | Endpoint | Status |
|--------|----------|--------|
| GET/POST | `/api/admin/menu/items` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/menu/items/[id]` | ✅ Working |
| GET/POST | `/api/admin/menu/categories` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/menu/categories/[id]` | ✅ Working |
| GET/POST | `/api/admin/dietary-tags` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/dietary-tags/[id]` | ✅ Working |
| GET/POST | `/api/admin/allergens` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/allergens/[id]` | ✅ Working |
| POST | `/api/admin/upload` | ✅ Working |

### Admin Leads APIs (Protected — no [id] routes, id via body/query)

| Method | Endpoint | Status |
|--------|----------|--------|
| GET/POST/PUT/DELETE | `/api/admin/leads/contact` | ✅ Working |
| GET/POST/PUT/DELETE | `/api/admin/leads/catering` | ✅ Working |

### Admin CMS APIs (Protected)

| Method | Endpoint | Status |
|--------|----------|--------|
| GET/PUT | `/api/admin/settings` | ✅ Working |
| GET/PUT | `/api/admin/seo` | ✅ Working |
| GET/PUT | `/api/admin/tracking` | ✅ Working |
| GET/PUT | `/api/admin/content/blocks` | ✅ Working |
| GET/POST | `/api/admin/content/features` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/content/features/[id]` | ✅ Working |
| GET/POST | `/api/admin/content/faq` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/content/faq/[id]` | ✅ Working |
| GET/POST | `/api/admin/content/gallery` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/content/gallery/[id]` | ✅ Working |
| GET/POST | `/api/admin/content/partners` | ✅ Working |
| GET/PUT/DELETE | `/api/admin/content/partners/[id]` | ✅ Working |

---

## Important: Leads API Pattern

The leads API routes do **not** use `[id]` subdirectories to avoid Next.js routing conflicts. Instead, the id is passed via:

- **GET single:** `/api/admin/leads/contact?id=xxx`
- **PUT:** Body `{ id: "xxx", read: true }`
- **DELETE:** `/api/admin/leads/contact?id=xxx` or body `{ id: "xxx" }`

---

## Database Commands

```bash
npx prisma generate       # Generate Prisma client
npx prisma db push        # Push schema to DB
npx prisma studio         # Visual DB editor
node prisma/seed-admin.js # Create admin user
node scripts/check-db.js  # Check database status
```

---

## Last Updated

- **Date:** February 2, 2026
- **Status:** CMS Complete — Phases 1-3 done
