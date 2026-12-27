# shopping-for-you

Complete MERN e-commerce platform for **SHOPPING FOR YOU** (`@shopping_for_you_001`).

## Deployment

### Backend (Render)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** See `backend/.env.example` (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `CLOUDINARY_*`, `RAZORPAY_*`, `NODE_ENV=production`)

### Frontend (Vercel)
- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com/api`
- Includes `frontend/vercel.json` for SPA client-side routing.

See [doc/README.md](./doc/README.md) and [doc/DEPLOYMENT.md](./doc/DEPLOYMENT.md) for full documentation.
