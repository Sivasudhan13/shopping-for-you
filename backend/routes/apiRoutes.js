const express = require('express');
const multer = require('multer');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const authCtrl = require('../controllers/authController');
const productCtrl = require('../controllers/productController');
const categoryCtrl = require('../controllers/categoryController');
const orderCtrl = require('../controllers/orderController');
const cwCtrl = require('../controllers/cartWishlistController');
const contentCtrl = require('../controllers/contentController');
const erpCrmCtrl = require('../controllers/erpCrmController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

// Health
router.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

// Auth
router.post('/auth/register', authLimiter, authCtrl.register);
router.post('/auth/login', authLimiter, authCtrl.login);
router.post('/auth/forgot-password', authLimiter, authCtrl.forgotPassword);
router.post('/auth/reset-password', authLimiter, authCtrl.resetPassword);
router.get('/auth/me', protect, authCtrl.getMe);
router.put('/auth/profile', protect, authCtrl.updateProfile);
router.post('/auth/addresses', protect, authCtrl.addAddress);
router.delete('/auth/addresses/:addressId', protect, authCtrl.deleteAddress);

// Products
router.get('/products', optionalAuth, productCtrl.getProducts);
router.get('/products/:slug', productCtrl.getProductBySlug);
router.post('/products', protect, authorize('admin'), productCtrl.createProduct);
router.put('/products/:id', protect, authorize('admin'), productCtrl.updateProduct);
router.delete('/products/:id', protect, authorize('admin'), productCtrl.deleteProduct);

// Categories
router.get('/categories', categoryCtrl.getCategories);
router.post('/categories', protect, authorize('admin'), categoryCtrl.createCategory);
router.put('/categories/:id', protect, authorize('admin'), categoryCtrl.updateCategory);
router.delete('/categories/:id', protect, authorize('admin'), categoryCtrl.deleteCategory);

// Cart & Wishlist
router.get('/cart', protect, cwCtrl.getCart);
router.post('/cart/add', protect, cwCtrl.addToCart);
router.put('/cart/update', protect, cwCtrl.updateCartItem);
router.delete('/cart/remove', protect, cwCtrl.removeCartItem);
router.delete('/cart/clear', protect, cwCtrl.clearCart);

router.get('/wishlist', protect, cwCtrl.getWishlist);
router.post('/wishlist/toggle', protect, cwCtrl.toggleWishlist);

// Orders & Payments
router.post('/orders', optionalAuth, orderCtrl.createOrder);
router.post('/orders/verify-payment', optionalAuth, orderCtrl.verifyRazorpayPayment);
router.get('/orders/track', orderCtrl.trackOrder);
router.get('/orders/my', protect, orderCtrl.getMyOrders);
router.get('/admin/orders', protect, authorize('admin'), orderCtrl.adminGetOrders);
router.put('/admin/orders/:id', protect, authorize('admin'), orderCtrl.adminUpdateOrder);

// Reviews
router.get('/reviews/approved', contentCtrl.getApprovedReviews);
router.post('/reviews', optionalAuth, contentCtrl.submitReview);
router.get('/admin/reviews', protect, authorize('admin'), contentCtrl.adminGetReviews);
router.put('/admin/reviews/:id', protect, authorize('admin'), contentCtrl.adminUpdateReview);
router.delete('/admin/reviews/:id', protect, authorize('admin'), contentCtrl.adminDeleteReview);

// Coupons
router.post('/coupons/validate', contentCtrl.validateCoupon);
router.get('/admin/coupons', protect, authorize('admin'), contentCtrl.adminGetCoupons);
router.post('/admin/coupons', protect, authorize('admin'), contentCtrl.adminCreateCoupon);
router.delete('/admin/coupons/:id', protect, authorize('admin'), contentCtrl.adminDeleteCoupon);

// Banners
router.get('/banners', contentCtrl.getBanners);
router.post('/admin/banners', protect, authorize('admin'), contentCtrl.adminCreateBanner);
router.delete('/admin/banners/:id', protect, authorize('admin'), contentCtrl.adminDeleteBanner);

// Reels
router.get('/reels', optionalAuth, contentCtrl.getReels);
router.post('/admin/reels', protect, authorize('admin'), contentCtrl.adminCreateReel);
router.put('/admin/reels/:id', protect, authorize('admin'), contentCtrl.adminUpdateReel);
router.delete('/admin/reels/:id', protect, authorize('admin'), contentCtrl.adminDeleteReel);

// Newsletter
router.post('/newsletter/subscribe', contentCtrl.subscribeNewsletter);
router.get('/admin/newsletter', protect, authorize('admin'), contentCtrl.adminGetNewsletter);

// Settings & Shipping Pincode
router.get('/settings', contentCtrl.getSettings);
router.put('/admin/settings', protect, authorize('admin'), contentCtrl.adminUpdateSettings);
router.get('/shipping/pincode/:pincode', contentCtrl.checkPincode);

// Admin Stats & Upload
router.get('/admin/stats', protect, authorize('admin'), contentCtrl.adminGetStats);
router.post('/admin/upload', protect, authorize('admin'), upload.single('file'), contentCtrl.uploadMedia);

// Analytics, ERP, CRM & Invoices
router.get('/admin/analytics', protect, authorize('admin'), erpCrmCtrl.getAnalytics);
router.get('/admin/analytics/wishlist', protect, authorize('admin'), erpCrmCtrl.getWishlistAnalytics);
router.patch('/admin/products/:id/discount', protect, authorize('admin'), erpCrmCtrl.applyProductDiscount);
router.get('/admin/crm/customers', protect, authorize('admin'), erpCrmCtrl.getCrmCustomers);
router.get('/admin/erp/inventory', protect, authorize('admin'), erpCrmCtrl.getErpInventory);
router.patch('/admin/erp/stock/:id', protect, authorize('admin'), erpCrmCtrl.updateErpStock);
router.post('/admin/invoices', protect, authorize('admin'), erpCrmCtrl.createInvoice);
router.get('/admin/invoices', protect, authorize('admin'), erpCrmCtrl.getInvoices);
router.get('/invoices/:invoiceNumber', erpCrmCtrl.getPublicInvoice);

module.exports = router;
