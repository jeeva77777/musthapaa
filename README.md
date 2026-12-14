# V.M.S. Mustafa (Madhar Badhurudeen) — Official Citizen Portal & Petition Management System

Official portal of **V.M.S. Mustafa (Madhar Badhurudeen)**, Member of the Legislative Assembly (MLA) for **Madurai Central Constituency**, Tamilaga Vettri Kazhagam (TVK).

## Features
- **Official MLA Website**: Profile, constituency mandate, news stories, event updates, interactive constituency map, and gallery.
- **Bilingual Interface**: Full Tamil (தமிழ்) and English support.
- **Citizen Portal (குடிமக்கள் சேவை மையம்)**:
  - **Submit Petition (மனு சமர்ப்பிக்க)**: Citizens submit grievances directly to the constituency office.
  - **Track Petition (மனுவின் நிலை அறிய)**: Live tracking of petition status and official timeline actions.
  - **Registered Petitions Dashboard**: View past submissions associated with verified citizen credentials.
- **Security & OTP Verification**:
  - Gmail SMTP STARTTLS email delivery.
  - Cryptographically secure 6-digit OTPs hashed with HMAC-SHA256 (no plaintext OTPs stored).
  - 5-minute expiry, 60-second cooldown, brute-force protection (max 5 attempts), and single-use tokens.
- **Supabase Database (`mustafa_database`)**: Cloud persistence via `@supabase/supabase-js` for petitions, citizen records, OTP verification, and audit timelines.

## Tech Stack
- **Frontend**: React 18, Vite 5, Vanilla CSS, Lucide React icons, Leaflet
- **Backend**: Node.js, Express 5, Nodemailer (Gmail SMTP STARTTLS on port 587)
- **Database**: Supabase (`mustafa_database` via `@supabase/supabase-js`)

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and configure:
   - Supabase credentials (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_NAME=mustafa_database`) and run `supabase/schema.sql` in your Supabase SQL Editor
   - Gmail SMTP credentials (`SMTP_USER`, `SMTP_APP_PASSWORD`)

3. **Start Development Environment**:
   ```bash
   npm run dev
   ```
   - Frontend: `https://localhost:5173/`
   - Backend API & SPA: `http://127.0.0.1:5000/`

4. **Production Build**:
   ```bash
   npm run build
   ```
