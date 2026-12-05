# Synexa Solutions — Recruitment Assessment Portal

Standalone **HTML, CSS, and JavaScript** assessment portal backed by **PostgreSQL** and a **Vercel Serverless API** ([api/portal.js](api/portal.js)).

## Assessment Specification
- **Questions:** 40 MCQs across Sections A–H
- **Total Marks:** 100 (`+2.5` correct | `-0.5` incorrect | `0` unanswered)
- **Duration:** 60 minutes | **Passing Marks:** 70
- **Shortlisted Candidates:** 40 students (`SYN-001`–`SYN-040`) auto-seeded in PostgreSQL

## Project Structure
- `index.html`, `styles.css`, `assets/synexa-robot.jpg` — Responsive Light & Dark theme portal UI
- `js/` — `config.js`, `api.js`, `proctor.js`, `exam.js`, `admin.js`, `app.js`
- `api/portal.js` — Vercel Serverless API connected to PostgreSQL
- `db/schema.sql` — PostgreSQL schema & seed SQL
- `package.json` — `pg` and `nodemailer` dependencies

## Deployment (Vercel + PostgreSQL)
1. Create a free PostgreSQL database on **Neon** (`neon.tech`) or **Supabase** (`supabase.com`) and copy the connection string. *(Optionally run `db/schema.sql` in the SQL Editor, or let `api/portal.js` auto-create and seed tables on the first request.)*
2. In **Vercel → Project Settings → Environment Variables**, add:
   - `DATABASE_URL` — your PostgreSQL connection string
   - `ADMIN_PASSCODE` *(optional)* — overrides default `synexa-admin-2026`
   - `SMTP_USER` / `SMTP_PASS` *(optional)* — Gmail App Password for invite & confirmation emails
3. Push to `main` on GitHub (`git push origin main`) to deploy.
4. Verify health at `/test/api/portal?action=health` (or `/api/portal?action=health`).
