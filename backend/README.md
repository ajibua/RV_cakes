# RV Cakes & Pastries — TypeScript Backend

Express + TypeScript + Supabase API for the **RV Cakes & Pastries** platform.

## 1. Supabase Database & Storage Setup

1. Create a project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run [schema.sql](./supabase/schema.sql).
   - This creates all 8 tables (`shop_settings`, `products`, `orders`, `gallery_items`, `training_programs`, `graduates`, `enrollments`, `testimonials`), seeds initial academy tracks, and creates the public `rv-media` Storage bucket.

## 2. Configure Environment Variables

Copy `.env.example` to `.env` inside `backend/` and fill in your values:

- **Supabase**: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET=rv-media`
- **Admin login**: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`
- **Email (Brevo)**:
  1. In Brevo, verify your sender email/domain (**Senders, Domains & Dedicated IPs**).
  2. Create an API key under **SMTP & API → API Keys** and set `BREVO_API_KEY` in `backend/.env`.
  3. Set `NOTIFY_EMAIL_FROM` to that verified sender (e.g. `"RV Cakes & Pastries <orders@rvcakes.com>"`) and `NOTIFY_EMAIL_TO` to the company inbox.
  *(Alternatively, you can use Brevo SMTP via `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASS` if `BREVO_API_KEY` is left empty.)*
- **Telegram Bot**:
  1. Message `@BotFather` on Telegram and run `/newbot` to get `TELEGRAM_BOT_TOKEN`.
  2. Start a chat with your bot (or add it to your kitchen group) and send a message, then get your `TELEGRAM_CHAT_ID` from `https://api.telegram.org/bot<TOKEN>/getUpdates`.

## 3. Connect the Frontend

In `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## 4. Run Locally

```bash
npm run dev      # starts API on http://localhost:4000/api
npm run build    # compiles TypeScript to dist/
npm start        # runs compiled production server
```
