# SHOPPING FOR YOU — Complete MERN E-Commerce Platform

**Tagline:** *Your Style, Your Choice!* / *Watch It. Love It. Shop It.*  
**Instagram:** `@shopping_for_you_001` (Configurable community count, default `813K+`)

## 1. Installation Instructions

### Prerequisites
- Node.js v18+ (`node -v`)
- MongoDB (local Community Server or MongoDB Atlas)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET, Cloudinary, Razorpay, and Admin credentials
npm run seed   # Seeds Admin user, Categories, StoreSettings, and clearly marked Demo Products
npm run dev    # Starts API on http://localhost:5000
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev    # Starts Vite app on http://localhost:5173
```

## 2. Database Setup
1. Start MongoDB locally (`mongodb://127.0.0.1:27017/shopping_for_you`) or create a free MongoDB Atlas cluster and paste the connection string into `backend/.env` as `MONGODB_URI`.
2. Run `npm run seed` inside `backend/` to create indexes, categories, default store settings, sample demo products (`isDemo: true`), and the initial Admin account.

## 3. Admin Setup
1. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before running `npm run seed`.
2. Visit `http://localhost:5173/login` and sign in with your Admin credentials.
3. Click **Admin** in the header (or visit `/admin`) to manage products, orders, Instagram reels, categories, coupons, banners, reviews, newsletter subscribers, themes, and store settings (WhatsApp Business number, Instagram follower display, COD toggle).

## 4. 10-Theme Customization System
- Default theme: **Pink Blossom** (`#EC4899`, `#F9A8D4`, `#FFF7FB`, `#FFFFFF`).
- All 10 themes (Pink Blossom, Lavender Dream, Peach Glow, Mint Fresh, Sky Blue, Royal Purple, Cherry Red, Elegant Black, Golden Luxury, Ocean Teal) are powered by CSS custom properties (`--color-*`) in `frontend/src/index.css` and `ThemeContext.jsx`, persisted in `localStorage`.
