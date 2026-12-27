const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const StoreSettings = require('../models/StoreSettings');
const { getRazorpay } = require('../config/razorpay');
const { calculateShipping, validateIndianPincode } = require('../utils/shipping');

function generateOrderNumber() {
  return 'SFY-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
}

exports.createOrder = async (req, res, next) => {
  try {
    const { customer, shippingAddress, items, shippingMethod = 'standard', paymentMethod, couponCode } = req.body;

    if (!customer?.name || !customer?.email || !customer?.phone) {
      return res.status(400).json({ success: false, message: 'Customer details are required.' });
    }
    if (!shippingAddress?.line1 || !shippingAddress?.city || !shippingAddress?.state || !validateIndianPincode(shippingAddress?.pincode)) {
      return res.status(400).json({ success: false, message: 'Valid shipping address and 6-digit Indian pincode are required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty.' });
    }

    const settings = await StoreSettings.findOne();
    if (paymentMethod === 'cod' && settings && !settings.codEnabled) {
      return res.status(400).json({ success: false, message: 'Cash on Delivery is currently disabled.' });
    }

    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product unavailable: ${item.name || item.productId}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
      }
      const variantObj = product.variants?.find((v) => v.label === item.variant);
      const unitPrice = variantObj ? variantObj.price : product.price;
      subtotal += unitPrice * Number(item.quantity);
      verifiedItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: unitPrice,
        quantity: Number(item.quantity),
        variant: item.variant || '',
        color: item.color || '',
      });
    }

    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && (!coupon.expiresAt || coupon.expiresAt > new Date()) && subtotal >= (coupon.minOrderAmount || 0)) {
        if (coupon.type === 'percentage') {
          discount = Math.round((subtotal * coupon.value) / 100);
          if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        } else {
          discount = Math.min(subtotal, coupon.value);
        }
      }
    }

    const shippingCost = calculateShipping({
      subtotalAfterDiscount: Math.max(0, subtotal - discount),
      shippingMethod,
      settings,
    });
    const total = Math.max(0, subtotal - discount + shippingCost);

    let razorpayOrder = null;
    if (paymentMethod === 'razorpay') {
      const rzp = getRazorpay();
      if (!rzp) {
        return res.status(503).json({
          success: false,
          message: 'Razorpay is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.',
        });
      }
      razorpayOrder = await rzp.orders.create({
        amount: Math.round(total * 100),
        currency: 'INR',
        receipt: generateOrderNumber(),
      });
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user?._id || null,
      customer,
      shippingAddress,
      items: verifiedItems,
      shippingMethod,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: paymentMethod === 'cod' ? 'confirmed' : 'pending',
      razorpayOrderId: razorpayOrder?.id || '',
      couponCode: couponCode ? couponCode.toUpperCase() : '',
      subtotal,
      discount,
      shippingCost,
      total,
    });

    if (paymentMethod === 'cod') {
      for (const item of verifiedItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity, soldCount: item.quantity },
        });
      }
    }

    res.status(201).json({
      success: true,
      data: {
        order,
        razorpayOrder,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(503).json({ success: false, message: 'Razorpay secret not configured.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Order.findByIdAndUpdate(orderId, { paymentStatus: 'failed' });
      return res.status(400).json({ success: false, message: 'Payment verification failed.' });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        paymentStatus: 'paid',
        orderStatus: 'confirmed',
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
      { new: true }
    );

    if (order) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity, soldCount: item.quantity },
        });
      }
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.adminGetOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.adminUpdateOrder = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, trackingNumber, trackingProvider } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        ...(orderStatus ? { orderStatus } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(trackingNumber !== undefined ? { trackingNumber } : {}),
        ...(trackingProvider !== undefined ? { trackingProvider } : {}),
      },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};
