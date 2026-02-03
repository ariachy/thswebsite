# Email Integration Guide

## Current Behavior

Right now, when someone submits a contact form or catering inquiry:
1. ✅ The message is saved to the database
2. ✅ You can view it in the Admin Panel → Leads
3. ❌ No email notification is sent to you

## What You Need for Email Notifications

To receive email notifications when someone contacts you, you need **one of these**:

---

## Option 1: Use Namecheap Email (Recommended)

If you have email hosting with Namecheap (e.g., info@thehappysalad.com):

### Get Your SMTP Credentials
1. Log into Namecheap → Go to "Email"
2. Find SMTP settings:
   - Server: `mail.privateemail.com`
   - Port: `587` (TLS) or `465` (SSL)
   - Username: Your full email address
   - Password: Your email password

### Add to .env
```
SMTP_HOST=mail.privateemail.com
SMTP_PORT=587
SMTP_USER=info@thehappysalad.com
SMTP_PASSWORD=your-email-password
EMAIL_FROM=info@thehappysalad.com
EMAIL_TO=info@thehappysalad.com
```

---

## Option 2: Use a Transactional Email Service

Better for reliability and deliverability:

### Recommended Services (Free Tiers Available)
| Service | Free Tier | Easy Setup |
|---------|-----------|------------|
| **Resend** | 3,000 emails/month | ⭐⭐⭐ Easiest |
| **SendGrid** | 100 emails/day | ⭐⭐ |
| **Mailgun** | 5,000 emails/month | ⭐⭐ |

### Resend Setup (Recommended)
1. Go to [resend.com](https://resend.com) and sign up
2. Verify your domain
3. Create an API key
4. Add to .env:
```
RESEND_API_KEY=re_xxxxxxxxxxxxx
EMAIL_FROM=noreply@thehappysalad.com
EMAIL_TO=info@thehappysalad.com
```

---

## After Adding Credentials

I can update the contact and catering API routes to send emails:

### Contact Form Submission
- Message saved to database ✅
- Email sent to info@thehappysalad.com with:
  - Subject: "New Contact Form Submission"
  - Body: Name, email, subject, message
  - Reply-to: Customer's email

### Catering Inquiry
- Lead saved to database ✅
- Email sent to info@thehappysalad.com with:
  - Subject: "New Catering Inquiry"
  - Body: Name, email, company, event type, guest count, message

---

## Alternative: No Email Setup

If you don't want email integration:
1. Just check the Admin Panel regularly
2. New messages show a badge indicator
3. You can reply via your normal email client

This works fine for low-volume businesses!

---

## Tell Me When Ready

Once you have your email credentials, let me know and I'll:
1. Install the email library (Nodemailer or Resend)
2. Update the API routes to send notifications
3. Test to make sure it works
