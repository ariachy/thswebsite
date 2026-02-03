# The Happy Salad - Deployment Guide (Namecheap)

## Prerequisites on Namecheap

1. **Hosting Plan**: Need a plan that supports Node.js
   - Namecheap's **Stellar Plus** or **Stellar Business** plans support Node.js
   - Or use **VPS** / **Dedicated Server**

2. **Node.js Version**: 18+ required

3. **SSH Access**: Required for deployment

---

## Pre-Deployment Checklist

### Required Files (All ✅ Complete)

| File | Purpose | Status |
|------|---------|--------|
| `app/providers.tsx` | SessionProvider wrapper | ✅ |
| `app/layout.tsx` | Root layout with Providers | ✅ |
| `middleware.ts` | Route protection | ✅ |
| `app/api/auth/[...nextauth]/route.ts` | NextAuth handler | ✅ |
| `lib/db.ts` | Prisma client singleton | ✅ |
| `prisma/seed-admin.js` | Admin user creation | ✅ |
| `scripts/check-db.js` | Database diagnostic | ✅ |

---

## Option A: Deploy via Namecheap cPanel (Shared Hosting)

### Step 1: Access cPanel
1. Log into Namecheap → Go to "Hosting List"
2. Click "Manage" next to your hosting → Click "cPanel"

### Step 2: Setup Node.js App
1. In cPanel, find "Setup Node.js App"
2. Click "Create Application"
3. Configure:
   - Node.js version: `18.x` or higher
   - Application mode: `Production`
   - Application root: `thehappysalad`
   - Application URL: Your domain
   - Application startup file: `server.js`

### Step 3: Upload Files
1. Use File Manager or SFTP
2. Upload all project files
3. **Exclude:** `node_modules`, `.git`, `.env`

### Step 4: Create .env File on Server

```bash
DATABASE_URL="file:./database.db"
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-hex-secret-here"
NEXT_PUBLIC_SITE_URL="https://yourdomain.com"
```

**Generate NEXTAUTH_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 5: Install & Build

```bash
cd ~/thehappysalad
npm install
npx prisma generate
npx prisma db push
npm run build
```

### Step 6: Create server.js

```javascript
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = false;
const hostname = '0.0.0.0';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error:', err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  }).listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
```

### Step 7: Start Application

In cPanel Node.js App section, click "Run NPM Install" then "Start Application"

---

## Option B: Deploy via VPS

### Step 1: Connect via SSH
```bash
ssh root@your-server-ip
```

### Step 2: Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
```

### Step 3: Install PM2
```bash
npm install -g pm2
```

### Step 4: Upload & Configure
```bash
mkdir -p /var/www/thehappysalad
cd /var/www/thehappysalad

# Upload files, then:
npm install
npx prisma generate
npx prisma db push
npm run build
```

### Step 5: Create .env
```bash
nano .env
```

### Step 6: Start with PM2
```bash
pm2 start npm --name "happysalad" -- start
pm2 save
pm2 startup
```

### Step 7: Configure Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Step 8: SSL with Let's Encrypt
```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## Seed Database (First Time)

```bash
node prisma/seed-admin.js
```

This creates:
- Admin user: `admin@thehappysalad.com` / `admin123`

⚠️ **CHANGE THE PASSWORD IMMEDIATELY AFTER FIRST LOGIN**

---

## Verify Authentication Works

1. **Visit `/admin`** → Should redirect to `/admin/login`
2. **Login with credentials** → Should redirect to `/admin`
3. **Check session cookie** → Should have `next-auth.session-token`
4. **Sign out** → Should redirect to login page

---

## Updating the Site

```bash
cd /var/www/thehappysalad
# Pull latest changes
npm install
npx prisma generate
npx prisma db push
npm run build
pm2 restart happysalad
```

### Clear Cache (if needed):
```bash
rm -rf .next
npm run build
pm2 restart happysalad
```

---

## Troubleshooting

### App Won't Start
- Check logs: `pm2 logs happysalad`
- Verify .env file exists
- Ensure database file is writable

### Authentication Not Working

1. Check middleware.ts has `cookieName: 'next-auth.session-token'`
2. Verify NEXTAUTH_SECRET has no special characters
3. Ensure HTTPS is enabled
4. Verify providers.tsx exists
5. Clear .next cache and rebuild

---

## Environment Variables

| Variable | Required | Example |
|----------|----------|---------|
| `DATABASE_URL` | Yes | `file:./database.db` |
| `NEXTAUTH_URL` | Yes | `https://thehappysalad.com` |
| `NEXTAUTH_SECRET` | Yes | `a1b2c3d4...` (hex) |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://thehappysalad.com` |

---

## Important URLs

| URL | Purpose |
|-----|---------|
| `https://yourdomain.com` | Frontend |
| `https://yourdomain.com/admin` | Admin Panel |
| `https://yourdomain.com/admin/login` | Admin Login |

---

## Security Reminders

1. ✅ Enable HTTPS
2. ✅ Change default admin password
3. ✅ Use hex-only NEXTAUTH_SECRET
4. ✅ Never commit .env
5. ✅ Set up database backups
