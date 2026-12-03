# Synexa Solutions — Recruitment Assessment Portal

Standalone **HTML, CSS, and JavaScript** assessment frontend backed by **Google Apps Script + Google Sheets** (`1mgC1gwbIlNW0q8vAjlP7VqcppWlx5ihjMM8HkF0L_ew`), matching your 40-question PDF assessment.

## Assessment Spec (Matches Your PDF)
- **Questions:** 40 MCQs across Sections A–H
- **Total Marks:** 100
- **Marking Scheme:** `+2.5` correct | `-0.5` incorrect | `0` unanswered
- **Duration:** 60 minutes
- **Passing Marks:** 70
- **Shortlisted Candidates:** All 40 students (`SYN-001`–`SYN-040`)

---

## How to Put This Test on Your Website

### Step 1: Set Up Google Apps Script (`gas/Code.gs`)
1. Open [script.google.com](https://script.google.com/) → open your project (or click **New project**).
2. Paste the contents of [`gas/Code.gs`](gas/Code.gs) into `Code.gs` and save (**Ctrl+S**).
3. Select **`setupSheet`** in the toolbar and click **Run** (grant permissions when prompted).
   - This initializes `Responses`, `Shortlisted` (all 40 students), and `ProctoringLogs` in spreadsheet `1mgC1gwbIlNW0q8vAjlP7VqcppWlx5ihjMM8HkF0L_ew`.
   - *(Note: If your `Responses` tab already had rows/headers from an earlier test, clear row 1 first before running `setupSheet` so the 20 new columns line up cleanly.)*
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Copy the **Web app URL** (ends with `/exec`).

### Step 2: Connect Your Frontend URL
Open [`js/config.js`](js/config.js) and paste your `/exec` URL into `GAS_WEB_APP_URL`:

```js
window.PORTAL_CONFIG = {
  GAS_WEB_APP_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  DEFAULT_TITLE: 'Synexa Solutions | Technical, Logical Aptitude & Workplace Mindset Assessment',
  STORAGE_PREFIX: 'synexa_portal_v4_',
};
```

### Step 3: Put It on Your Website
Upload `index.html`, `styles.css`, and the `js/` folder to your website (for example inside `public_html/assessment/` or `/test/` on cPanel/Hostinger/Vercel/Netlify/GitHub Pages):
- **URL on your website:** `https://yourdomain.com/assessment/`
- Or link a **"Start Assessment"** button on your main website directly to `/assessment/`.

### Step 4: Send Invites & Monitor
1. Open `https://yourdomain.com/assessment/` → click **Admin Portal** (default passcode: `synexa-admin-2026`, change it in **Exam Settings** before sharing).
2. Click **Send Invite Emails** and enter `https://yourdomain.com/assessment/` to email all 40 shortlisted candidates.
3. Track scores, negative-marking breakdown, Sections A–H scores, and proctoring logs in **Admin Portal** or directly in your Google Sheet.
