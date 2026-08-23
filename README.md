# HOMEVIA — Premium Home Appliance Store

A full-stack e-commerce platform for a premium home-appliance store: Next.js storefront + admin panel, an
Express/MongoDB API, Telegram-based passwordless authentication, a Telegram bot for notifications, and
Cloudinary for product image storage.

```
/client   Next.js 16 + TypeScript + Tailwind storefront & admin panel
/server   Express + TypeScript + MongoDB API + Telegram bot
```

## 1. Prerequisites

- Node.js 18.18+ (Node 20/22 recommended)
- A MongoDB database (Atlas free tier works fine)
- A Telegram bot token (from [@BotFather](https://t.me/BotFather))
- A free [Cloudinary](https://cloudinary.com) account (for product images — no billing card required)

## 2. MongoDB setup

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user (Database Access) and allow your IP / `0.0.0.0/0` for development (Network Access).
3. Copy the connection string — it looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/homevia`
4. Paste it into `server/.env` as `MONGODB_URI`.

## 3. Telegram bot setup

1. Open Telegram, message [@BotFather](https://t.me/BotFather), send `/newbot` and follow the prompts.
2. BotFather gives you a token like `123456789:AAExxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`.
   Put it in `server/.env` as `TELEGRAM_BOT_TOKEN`. **Never commit this token or expose it to the frontend.**
3. Set the bot's username (without `@`) as `TELEGRAM_BOT_USERNAME` in `server/.env` — the frontend uses it to
   build the `https://t.me/<username>?start=<token>` deep link for the login flow.
4. To receive **new order notifications**, message your own bot once (send `/start`), then get your numeric
   chat ID (e.g. via [@userinfobot](https://t.me/userinfobot)) and set it as `TELEGRAM_ADMIN_CHAT_ID`.
5. The bot runs in long-polling mode — no public HTTPS URL or webhook is required for local development or
   for most small production deployments.

### How the Telegram login flow works

Telegram bots can only message a user **after** that user has started a conversation with the bot — a bot can
never push the first message. So the flow is:

1. Frontend calls `POST /api/auth/start` → backend creates a session and returns a
   `https://t.me/<bot>?start=<sessionToken>` deep link.
2. The user opens that link, which sends `/start <sessionToken>` to the bot automatically.
3. The bot looks up the session, generates a one-time **Login ID** (e.g. `A7K92P`), and messages it to the
   user in Telegram. The frontend (polling `GET /api/auth/session/:token/status`) detects this and shows an
   input field.
4. The user types the Login ID into the site → `POST /api/auth/verify-id`. If correct, the backend generates
   a 6-digit **verification code** and sends it via the bot.
5. The user types the code → `POST /api/auth/verify-code`. If correct and the Telegram account is new, the
   site shows a "create profile" form (`POST /api/auth/complete-profile`); otherwise the user is logged in
   immediately with a JWT set as an `httpOnly` cookie.

Both the login ID and verification code are hashed (SHA-256) before being stored, expire after 5 minutes,
allow a limited number of attempts, and are single-use.

## 4. Cloudinary setup (product images)

Cloudflare R2 was the original plan for image storage, but R2 requires a billing card on file even to stay
within its free tier. Cloudinary's free tier (25GB storage, 25 monthly credits) needs only an email to sign
up, so it's used instead — nothing else in the app depends on which provider is behind it; swapping back to
R2 later would only mean rewriting `server/src/services/cloudinary.service.ts`.

1. Sign up free at [cloudinary.com](https://cloudinary.com/users/register/free) (email + password only).
2. In the console, open **Dashboard** (or **Settings → API Keys**) — you'll see your **Cloud Name**, **API
   Key**, and **API Secret** (click to reveal it).
3. Fill in `server/.env`:
   ```
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   ```

All uploads go through the backend (`multer` in memory → `sharp` resize/convert to WebP → Cloudinary
`upload_stream`, under the `products/<slug>/` folder). Credentials never reach the frontend; only
authenticated admins can upload, and MIME type / file size are validated server-side.

## 5. Environment variables

Copy the example files and fill them in:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env`:

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` / `SESSION_SECRET` | Random long strings — generate with `openssl rand -hex 32` |
| `TELEGRAM_BOT_TOKEN` | From BotFather |
| `TELEGRAM_BOT_USERNAME` | Your bot's `@username`, without the `@` |
| `TELEGRAM_ADMIN_CHAT_ID` | Your personal chat ID, for new-order notifications |
| `CLOUDINARY_*` | Cloudinary credentials (see above) |
| `SUPER_ADMIN_PHONE` / `SUPER_ADMIN_PASSWORD` | Used once by `npm run seed` to create the first admin account |
| `CLIENT_URL` | Frontend origin, for CORS (e.g. `http://localhost:3000`) |

`client/.env`:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL, e.g. `http://localhost:5000/api` |
| `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` | Same bot username as above |
| `NEXT_PUBLIC_SITE_URL` | Your deployed frontend URL — used for metadata, sitemap.xml and robots.txt |

## 6. Install & run (development)

```bash
# Backend
cd server
npm install
npm run seed      # creates categories, 50+ demo products, the SUPER_ADMIN account, demo customers/orders
npm run dev        # starts the API on http://localhost:5000 and the Telegram bot (long polling)

# Frontend (in a second terminal)
cd client
npm install
npm run dev        # starts the storefront on http://localhost:3000
```

Re-running `npm run seed` is safe — it upserts categories/products by slug and skips ones that already
exist. Pass `npm run seed:clear` to wipe products/categories/orders/customers first (the SUPER_ADMIN account
and store settings are preserved).

## 7. Admin login

Visit `http://localhost:3000/admin/login` and sign in with the phone number / password you set as
`SUPER_ADMIN_PHONE` / `SUPER_ADMIN_PASSWORD` before running `npm run seed`. The password is hashed with
bcrypt before being stored — it is never kept in plain text or committed to source control.

## 8. Production build

```bash
# Backend
cd server
npm run build
npm start           # runs dist/index.js

# Frontend
cd client
npm run build
npm start
```

### Suggested deployment targets

- **Frontend** → Vercel (set the `NEXT_PUBLIC_*` env vars in the project settings).
- **Backend** → Railway / Render / a VPS (set all `server/.env` variables there; the Telegram bot keeps
  running as long as the Node process is alive).
- **Database** → MongoDB Atlas.
- **Images** → Cloudinary (already cloud-hosted, no extra deployment step).

Make sure `CLIENT_URL` on the backend points at your deployed frontend origin, and `NEXT_PUBLIC_API_URL` on
the frontend points at your deployed backend — CORS and the auth cookie (`SameSite=None; Secure` in
production) depend on both being correct.

## 9. API overview

All routes are prefixed with `/api`. Full list in `server/src/routes/`.

```
POST   /api/auth/start                     Begin Telegram login (returns deep link)
GET    /api/auth/session/:token/status     Poll login session status
POST   /api/auth/verify-id                 Submit the Telegram-delivered login ID
POST   /api/auth/verify-code               Submit the Telegram-delivered 6-digit code
POST   /api/auth/complete-profile          First-time users finish registration
GET    /api/auth/me                        Current customer
POST   /api/auth/admin/login               Admin phone+password login
GET    /api/auth/admin/me                  Current admin

GET    /api/products                       List/search/filter products
GET    /api/products/:slug                 Product detail
POST   /api/products/admin                 Create product (admin, multipart images)
PUT    /api/products/admin/:id             Update product (admin)
DELETE /api/products/admin/:id             Delete product (admin)

GET    /api/categories                     List categories
POST   /api/categories/admin               Create category (admin)

POST   /api/orders                         Create order (auth required)
GET    /api/orders/my                      My orders
GET    /api/orders/admin/all               All orders (admin)
PUT    /api/orders/admin/:id/status        Update order status + notify customer (admin)

GET    /api/cart, /api/wishlist            Cart & wishlist (auth required)
GET    /api/users/admin/all                Customers list (admin)
GET    /api/analytics/dashboard            Dashboard stats + charts (admin)
GET    /api/settings                       Public store settings
```

## 10. Tech stack

**Frontend** — Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui-style primitives, a small
Magic UI–inspired component set (BlurFade, ShimmerButton, BorderBeam, Marquee, NumberTicker, BentoGrid,
MagicCard, …), Motion (Framer Motion), TanStack Query, Zustand, React Hook Form + Zod, Recharts.

**Backend** — Node.js, Express, TypeScript, Mongoose/MongoDB, JWT (httpOnly cookies), bcrypt, Telegraf
(Telegram bot), Zod validation, express-rate-limit, Helmet, Cloudinary for image storage, Sharp for image
optimization.

## 11. Security notes

- No secrets are ever sent to the frontend — the bot token, JWT secret, and Cloudinary API secret only exist
  in `server/.env` and are read by backend code.
- Telegram login codes are hashed before storage, expire in 5 minutes, are single-use, and rate-limited.
- Admin endpoints require a valid admin JWT (`requireAdmin` middleware); store-settings writes additionally
  require the `SUPER_ADMIN` role.
- Image uploads are restricted to JPG/PNG/WEBP, capped at 8MB, and only reachable by authenticated admins.
