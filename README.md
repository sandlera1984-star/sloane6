# Velvet Patron Demo

A Node.js 24 + Express demo site with a pink/purple theme, gated terms modal, admin-only uploads, and a contact form.

## How to run

```bash
npm install
npm run dev
```

Then visit `http://localhost:3000`.

## Environment variables for contact form

Set these before sending messages:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_SECURE` (optional, "true"/"false")

Example:

```bash
export SMTP_HOST=smtp.example.com
export SMTP_PORT=587
export SMTP_USER=you@example.com
export SMTP_PASS=yourpassword
export SMTP_SECURE=false
```
