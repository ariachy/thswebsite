# 🔒 Security Implementation Guide

## Overview

This document details all security measures implemented in The Happy Salad website.

**Last Updated:** February 4, 2026

---

## ✅ Security Measures Implemented

### 1. Authentication & Authorization

| Feature | Status | Implementation |
|---------|--------|----------------|
| Password hashing | ✅ | bcrypt with cost factor 12 |
| JWT sessions | ✅ | 24-hour expiry, secure signing |
| Protected admin routes | ✅ | Middleware-based auth check |
| Role-based access | ✅ | Admin/Editor roles in JWT token |
| Login page robots | ✅ | `noindex, nofollow` meta tag |
| Session Provider | ✅ | Required for client-side auth |

**Key Files:**
| File | Purpose |
|------|---------|
| `app/api/auth/[...nextauth]/route.ts` | NextAuth configuration |
| `app/providers.tsx` | SessionProvider wrapper |
| `app/layout.tsx` | Root layout with Providers |
| `middleware.ts` | Route protection |
| `app/admin/login/page.tsx` | Login UI |
| `app/admin/layout.tsx` | Admin layout with conditional sidebar |

---

### 2. Environment Variables

| Variable | Public | Purpose |
|----------|--------|---------|
| `DATABASE_URL` | ❌ Private | Database connection string |
| `NEXTAUTH_SECRET` | ❌ Private | JWT signing key |
| `NEXTAUTH_URL` | ❌ Private | Auth callback URL |
| `NEXT_PUBLIC_SITE_URL` | ✅ Public | Safe - used for meta tags only |

**⚠️ Important:** `NEXTAUTH_SECRET` must NOT contain special characters like `^`, `>`, `*`. Use hex format:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### 3. API Security

| API Route | Auth Required | Rate Limited | Input Validation |
|-----------|---------------|--------------|------------------|
| `/api/contact` | ❌ Public | ✅ 5/min | ✅ Zod schema |
| `/api/catering` | ❌ Public | ✅ 5/min | ✅ Zod schema |
| `/api/admin/upload` | ✅ Admin only | ✅ 10/min | ✅ Type, size, extension |
| `/api/auth/*` | ❌ Public | ✅ 5/min | ✅ NextAuth built-in |
| `/api/admin/menu/*` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/admin/leads/contact` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/admin/leads/catering` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/admin/settings` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/admin/seo` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/admin/tracking` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/admin/content/*` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/admin/hours` | ✅ Admin only | ✅ 30/min | ✅ Validation |
| `/api/hours` | ❌ Public | ✅ 60/min | ✅ Read-only |
| `/api/settings/public` | ❌ Public | ✅ 60/min | ✅ Read-only |

---

### 4. File Upload Security

| Protection | Implementation |
|------------|----------------|
| Authentication | Session required |
| File type whitelist | `image/jpeg`, `image/png`, `image/webp`, `image/gif` |
| Extension whitelist | `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif` |
| Size limit | 10MB maximum |
| Filename sanitization | Alphanumeric + dash only |
| Path traversal prevention | `path.basename()` used |
| Image validation | Sharp verifies actual image data |

---

### 5. HTTP Security Headers

| Header | Value | Purpose |
|--------|-------|---------|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Force HTTPS |
| `X-Frame-Options` | `SAMEORIGIN` | Prevent clickjacking |
| `X-Content-Type-Options` | `nosniff` | Prevent MIME sniffing |
| `Referrer-Policy` | `origin-when-cross-origin` | Control referer info |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Disable device APIs |

**Configured in:** `next.config.mjs`

---

### 6. Database Security

| Protection | Implementation |
|------------|----------------|
| SQL Injection | Prisma ORM with parameterized queries |
| Sensitive data logging | Filtered in development |
| Connection pooling | Prisma default management |
| Password storage | bcrypt with 12 salt rounds |

---

## 🔐 Authentication Implementation

### Middleware Configuration

```typescript
// middleware.ts - Must specify cookieName
const token = await getToken({
  req: request,
  secret: process.env.NEXTAUTH_SECRET,
  cookieName: 'next-auth.session-token',  // REQUIRED
});
```

### SessionProvider Setup

```typescript
// app/providers.tsx
'use client';
import { SessionProvider } from 'next-auth/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

// app/layout.tsx - wrap children
<Providers>{children}</Providers>
```

---

## ⚠️ Common Authentication Issues

### Issue 1: Login succeeds but redirects back to login

**Cause:** Middleware not finding the session token

**Solution:** Add explicit `cookieName` to `getToken()`:
```typescript
cookieName: 'next-auth.session-token'
```

### Issue 2: signIn() doesn't work

**Cause:** Missing SessionProvider

**Solution:** Ensure `app/providers.tsx` exists and `app/layout.tsx` uses it

### Issue 3: NEXTAUTH_SECRET errors

**Cause:** Special characters in secret

**Solution:** Use hex-only secret (no `^`, `>`, `*`, `&`)

---

## 📋 Deployment Security Checklist

### Before Deployment

- [ ] Generate secure `NEXTAUTH_SECRET` (hex format)
- [ ] Set `NEXTAUTH_URL` to production domain (https://)
- [ ] Verify `.env` file is NOT included in deployment
- [ ] Review all environment variables

### After Deployment

- [ ] Enable HTTPS / SSL certificate
- [ ] Change default admin password immediately
- [ ] Test login functionality
- [ ] Verify rate limiting works
- [ ] Check security headers (securityheaders.com)
- [ ] Test file upload restrictions
- [ ] Verify admin pages require authentication

---

## 🔑 Files to NEVER Commit

```
.env
.env.local
.env.production
*.db
*.db-journal
*.sqlite
prisma/dev.db
*.pem
*.key
*.crt
```

---

## 📄 Last Updated

- **Date:** February 4, 2026
- **Status:** Ready for deployment
