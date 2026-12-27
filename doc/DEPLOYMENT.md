# Deployment Instructions — SHOPPING FOR YOU

## 1. Backend Deployment (Render / Railway / VPS)
1. Push `backend/` to your repository.
2. Set environment variables from `backend/.env.example`:
   - `NODE_ENV=production`
   - `CLIENT_URL=https://your-frontend-domain.com`
   - `MONGODB_URI` (MongoDB Atlas URI)
   - `JWT_SECRET` (strong 32+ char random string)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (live keys for production)
3. Start command: `npm start`.

## 2. Frontend Deployment (Vercel / Netlify / Cloudflare Pages)
1. Root directory: `frontend`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Environment variable: `VITE_API_URL=https://your-backend-domain.com/api`
5. Add SPA rewrite rule so all routes fall back to `/index.html`.
