const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const Reel = require('../models/Reel');
const Newsletter = require('../models/Newsletter');
const StoreSettings = require('../models/StoreSettings');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');
const { checkPincodeServiceability } = require('../utils/shipping');

// --- Reviews ---
exports.getApprovedReviews = async (req, res, next) => {
  try {
    const settings = await StoreSettings.findOne();
    const minRating = Number(settings?.reviewSettings?.minDisplayRating ?? 4);
    const filter = { isApproved: true, rating: { $gte: minRating } };
    if (req.query.productId) filter.product = req.query.productId;
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

exports.submitReview = async (req, res, next) => {
  try {
    const { productId = null, invoiceNumber = '', rating, comment, userName } = req.body;
    const settings = await StoreSettings.findOne();
    const autoMin = Number(settings?.reviewSettings?.autoApproveMinRating ?? 4);
    const numericRating = Number(rating);
    const autoApproved = numericRating >= autoMin;

    const review = await Review.create({
      product: productId || null,
      invoiceNumber,
      user: req.user?._id || null,
      userName: req.user?.name || userName || 'Customer',
      rating: numericRating,
      comment,
      isApproved: autoApproved,
    });
    res.status(201).json({
      success: true,
      message: autoApproved
        ? 'Thank you! Your review is now live.'
        : 'Review submitted and pending Admin approval.',
      data: review,
    });
  } catch (err) {
    next(err);
  }
};

exports.adminGetReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find().populate('product', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

exports.adminUpdateReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved: Boolean(req.body.isApproved) },
      { new: true }
    );
    res.json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

exports.adminDeleteReview = async (req, res, next) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

// --- Coupons ---
exports.validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await Coupon.findOne({
      code: (code || '').toUpperCase().trim(),
      isActive: true,
    });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code.' });
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: 'Coupon has expired.' });
    }
    if (subtotal < (coupon.minOrderAmount || 0)) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of ₹${coupon.minOrderAmount} required.`,
      });
    }
    res.json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.adminGetCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
};

exports.adminCreateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
};

exports.adminDeleteCoupon = async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
};

// --- Banners ---
exports.getBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort({ sortOrder: 1 });
    res.json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
};

exports.adminCreateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, data: banner });
  } catch (err) {
    next(err);
  }
};

exports.adminDeleteBanner = async (req, res, next) => {
  try {
    await Banner.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Banner deleted.' });
  } catch (err) {
    next(err);
  }
};

// --- Reels ---
exports.getReels = async (req, res, next) => {
  try {
    const filter = req.user?.role === 'admin' && req.query.all === 'true'
      ? {}
      : { isPublished: true };
    const reels = await Reel.find(filter)
      .populate('products')
      .sort({ sortOrder: 1, createdAt: -1 });
    res.json({ success: true, data: reels });
  } catch (err) {
    next(err);
  }
};

exports.adminCreateReel = async (req, res, next) => {
  try {
    const reel = await Reel.create(req.body);
    const populated = await reel.populate('products');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

exports.adminUpdateReel = async (req, res, next) => {
  try {
    const reel = await Reel.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('products');
    res.json({ success: true, data: reel });
  } catch (err) {
    next(err);
  }
};

exports.adminDeleteReel = async (req, res, next) => {
  try {
    await Reel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Reel deleted.' });
  } catch (err) {
    next(err);
  }
};

// --- Newsletter ---
exports.subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });
    const existing = await Newsletter.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.json({ success: true, message: 'You are already subscribed!' });
    }
    await Newsletter.create({ email });
    res.status(201).json({ success: true, message: 'Subscribed successfully!' });
  } catch (err) {
    next(err);
  }
};

exports.adminGetNewsletter = async (req, res, next) => {
  try {
    const list = await Newsletter.find().sort({ createdAt: -1 });
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
};

// --- Store Settings & Shipping Pincode ---
exports.getSettings = async (req, res, next) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) settings = await StoreSettings.create({});
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

exports.adminUpdateSettings = async (req, res, next) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

exports.checkPincode = async (req, res) => {
  const result = checkPincodeServiceability(req.params.pincode);
  res.json({ success: true, data: result });
};

// --- Admin Dashboard Stats & Sales Report ---
exports.adminGetStats = async (req, res, next) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      lowStockProducts,
      totalCustomers,
      revenueAgg,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: { $in: ['pending', 'confirmed', 'packed'] } }),
      Order.countDocuments({ orderStatus: 'delivered' }),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 5 } }).select('name stock price').limit(20),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        pendingOrders,
        completedOrders,
        totalProducts,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        totalCustomers,
        totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

// --- Cloudinary Upload ---
exports.uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary is not configured. Add credentials to .env or paste image/video URLs directly.',
      });
    }

    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;
    const resourceType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'shopping-for-you',
      resource_type: resourceType,
    });

    res.json({ success: true, data: { url: result.secure_url, publicId: result.public_id } });
  } catch (err) {
    next(err);
  }
};
