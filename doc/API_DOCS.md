# SHOPPING FOR YOU — API Documentation

Base URL: `http://localhost:5000/api`

## Authentication
- `POST /auth/register` — Register customer (`{ name, email, phone, password }`)
- `POST /auth/login` — Login & receive JWT (`{ email, password }`)
- `POST /auth/forgot-password` — Generate password reset token
- `POST /auth/reset-password` — Reset password with token
- `GET /auth/me` — Get current user profile (Auth required)
- `PUT /auth/profile` — Update name/phone (Auth required)
- `POST /auth/addresses` — Add delivery address (Auth required)
- `DELETE /auth/addresses/:addressId` — Delete address (Auth required)

## Products & Categories
- `GET /products` — Query params: `q`, `category`, `minPrice`, `maxPrice`, `inStock`, `sort` (`newest|price_asc|price_desc|popular|bestselling`), `page`, `limit`
- `GET /products/:slug` — Product details & related products
- `POST /products` — Create product (Admin)
- `PUT /products/:id` — Update product (Admin)
- `DELETE /products/:id` — Delete product (Admin)
- `GET /categories` — List active categories
- `POST /categories` / `PUT /categories/:id` / `DELETE /categories/:id` — Manage categories (Admin)

## Cart & Wishlist (Authenticated Sync)
- `GET /cart`, `POST /cart/add`, `PUT /cart/update`, `DELETE /cart/remove`, `DELETE /cart/clear`
- `GET /wishlist`, `POST /wishlist/toggle`

## Orders & Razorpay Payments
- `POST /orders` — Create order (validates stock, prices, coupons, shipping on server; creates Razorpay order if `paymentMethod === "razorpay"`)
- `POST /orders/verify-payment` — Verifies Razorpay HMAC SHA-256 signature & marks order paid
- `GET /orders/my` — Customer order history (Auth required)
- `GET /admin/orders`, `PUT /admin/orders/:id` — Order management & tracking (Admin)

## Reels, Reviews, Coupons, Banners, Newsletter, Settings & Shipping
- `GET /reels`, `POST /admin/reels`, `PUT /admin/reels/:id`, `DELETE /admin/reels/:id`
- `GET /reviews/approved`, `POST /reviews`, `GET /admin/reviews`, `PUT /admin/reviews/:id`, `DELETE /admin/reviews/:id`
- `POST /coupons/validate`, `GET /admin/coupons`, `POST /admin/coupons`, `DELETE /admin/coupons/:id`
- `GET /banners`, `POST /admin/banners`, `DELETE /admin/banners/:id`
- `POST /newsletter/subscribe`, `GET /admin/newsletter`
- `GET /settings`, `PUT /admin/settings`
- `GET /shipping/pincode/:pincode` — Check Indian pincode serviceability
- `GET /admin/stats` — Dashboard KPIs & low-stock products (Admin)
- `POST /admin/upload` — Upload image/video to Cloudinary (Admin)
