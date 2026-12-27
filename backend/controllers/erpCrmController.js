const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Invoice = require('../models/Invoice');
const Wishlist = require('../models/Wishlist');

// --- ANALYTICS ---
exports.getAnalytics = async (req, res, next) => {
  try {
    const [
      ordersByStatus,
      paymentBreakdown,
      topProducts,
      dailyRevenue,
      invoiceRevenue,
    ] = await Promise.all([
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 }, amount: { $sum: '$total' } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: '$paymentMethod', count: { $sum: 1 }, amount: { $sum: '$total' } } },
      ]),
      Product.find({ isActive: true })
        .sort({ soldCount: -1 })
        .limit(8)
        .select('name price stock soldCount categoryName'),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 14 },
      ]),
      Invoice.aggregate([
        { $match: { source: 'local_pos' } },
        { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$total' } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        ordersByStatus,
        paymentBreakdown,
        topProducts,
        dailyRevenue: dailyRevenue.reverse(),
        localPosSummary: invoiceRevenue[0] || { count: 0, revenue: 0 },
      },
    });
  } catch (err) {
    next(err);
  }
};

// --- CRM (Customers + Phone Numbers for WhatsApp) ---
exports.getCrmCustomers = async (req, res, next) => {
  try {
    const [users, orders, invoices] = await Promise.all([
      User.find({ role: 'customer' }).select('name email phone createdAt').lean(),
      Order.find().select('customer total createdAt orderStatus').lean(),
      Invoice.find({ source: 'local_pos' }).select('customer total createdAt').lean(),
    ]);

    const customerMap = new Map();

    const upsert = (phone, email, name, spent = 0, orderDate = null, incrementOrder = false) => {
      const cleanPhone = (phone || '').replace(/\s+/g, '');
      const key = cleanPhone || (email || '').toLowerCase() || name;
      if (!key) return;
      const existing = customerMap.get(key) || {
        key,
        name: name || 'Customer',
        phone: cleanPhone,
        email: email || '',
        totalOrders: 0,
        totalSpent: 0,
        lastOrderAt: null,
      };
      if (name && existing.name === 'Customer') existing.name = name;
      if (cleanPhone && !existing.phone) existing.phone = cleanPhone;
      if (email && !existing.email) existing.email = email;
      if (incrementOrder) existing.totalOrders += 1;
      existing.totalSpent += Number(spent || 0);
      if (orderDate && (!existing.lastOrderAt || new Date(orderDate) > new Date(existing.lastOrderAt))) {
        existing.lastOrderAt = orderDate;
      }
      customerMap.set(key, existing);
    };

    for (const u of users) {
      upsert(u.phone, u.email, u.name, 0, null, false);
    }
    for (const o of orders) {
      const spent = o.orderStatus === 'cancelled' ? 0 : o.total;
      upsert(o.customer?.phone, o.customer?.email, o.customer?.name, spent, o.createdAt, true);
    }
    for (const inv of invoices) {
      upsert(inv.customer?.phone, inv.customer?.email, inv.customer?.name, inv.total, inv.createdAt, true);
    }

    const customers = Array.from(customerMap.values()).sort(
      (a, b) => b.totalSpent - a.totalSpent
    );

    res.json({ success: true, data: customers });
  } catch (err) {
    next(err);
  }
};

// --- ERP (Inventory & Stock Management) ---
exports.getErpInventory = async (req, res, next) => {
  try {
    const products = await Product.find()
      .sort({ stock: 1 })
      .select('name sku category categoryName price stock soldCount isActive');

    const summary = products.reduce(
      (acc, p) => {
        acc.totalSkus += 1;
        acc.totalUnits += Number(p.stock || 0);
        acc.inventoryValue += Number(p.stock || 0) * Number(p.price || 0);
        if ((p.stock || 0) <= 5) acc.lowStockCount += 1;
        if ((p.stock || 0) === 0) acc.outOfStockCount += 1;
        return acc;
      },
      { totalSkus: 0, totalUnits: 0, inventoryValue: 0, lowStockCount: 0, outOfStockCount: 0 }
    );

    res.json({ success: true, data: { summary, products } });
  } catch (err) {
    next(err);
  }
};

exports.updateErpStock = async (req, res, next) => {
  try {
    const { stock } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock: Math.max(0, Number(stock)) },
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// --- INVOICES / LOCAL BILL GENERATION ---
function generateInvoiceNumber() {
  return 'INV-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
}

exports.createInvoice = async (req, res, next) => {
  try {
    const {
      customer,
      items,
      discount = 0,
      shippingCost = 0,
      paymentMethod = 'upi',
      paymentStatus = 'paid',
      notes = '',
      deductStock = false,
      source = 'local_pos',
      orderId = null,
    } = req.body;

    if (!customer?.name || !customer?.phone) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and phone number are required.',
      });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required for the bill.',
      });
    }

    const normalizedItems = items.map((i) => ({
      product: i.productId || null,
      name: i.name,
      quantity: Math.max(1, Number(i.quantity || 1)),
      price: Math.max(0, Number(i.price || 0)),
      total: Math.max(1, Number(i.quantity || 1)) * Math.max(0, Number(i.price || 0)),
    }));

    const subtotal = normalizedItems.reduce((sum, i) => sum + i.total, 0);
    const total = Math.max(0, subtotal - Number(discount || 0) + Number(shippingCost || 0));

    const invoice = await Invoice.create({
      invoiceNumber: generateInvoiceNumber(),
      source,
      orderId,
      customer,
      items: normalizedItems,
      subtotal,
      discount: Number(discount || 0),
      shippingCost: Number(shippingCost || 0),
      total,
      paymentMethod,
      paymentStatus,
      notes,
    });

    if (deductStock) {
      for (const item of normalizedItems) {
        if (item.product) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -item.quantity, soldCount: item.quantity },
          });
        }
      }
    }

    res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

exports.getInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, data: invoices });
  } catch (err) {
    next(err);
  }
};

exports.getPublicInvoice = async (req, res, next) => {
  try {
    const { invoiceNumber } = req.params;
    const { token } = req.query;
    const invoice = await Invoice.findOne({ invoiceNumber });
    if (!invoice || !token || invoice.shareToken !== token) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found or invalid link token.',
      });
    }
    res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

// --- WISHLIST ANALYTICS & TARGETED DISCOUNT ---
exports.getWishlistAnalytics = async (req, res, next) => {
  try {
    const [totalWishlistingUsers, aggregated] = await Promise.all([
      Wishlist.countDocuments({ 'products.0': { $exists: true } }),
      Wishlist.aggregate([
        { $unwind: '$products' },
        { $group: { _id: '$products', wishlistCount: { $sum: 1 } } },
        { $sort: { wishlistCount: -1 } },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product',
          },
        },
        { $unwind: '$product' },
        {
          $project: {
            _id: 1,
            wishlistCount: 1,
            name: '$product.name',
            slug: '$product.slug',
            image: { $arrayElemAt: ['$product.images', 0] },
            price: '$product.price',
            originalPrice: '$product.originalPrice',
            stock: '$product.stock',
            soldCount: '$product.soldCount',
            categoryName: '$product.categoryName',
          },
        },
      ]),
    ]);

    const totalSaves = aggregated.reduce((sum, item) => sum + item.wishlistCount, 0);

    res.json({
      success: true,
      data: {
        summary: {
          totalSaves,
          uniqueProducts: aggregated.length,
          totalWishlistingUsers,
        },
        items: aggregated,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.applyProductDiscount = async (req, res, next) => {
  try {
    const { discountPercent, removeDiscount } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (removeDiscount) {
      if (product.originalPrice && product.originalPrice > product.price) {
        product.price = product.originalPrice;
      }
      product.originalPrice = null;
      await product.save();
      return res.json({ success: true, data: product });
    }

    const pct = Number(discountPercent);
    if (!pct || pct <= 0 || pct >= 95) {
      return res.status(400).json({
        success: false,
        message: 'Discount percentage must be between 1 and 94.',
      });
    }

    const basePrice =
      product.originalPrice && product.originalPrice > product.price
        ? product.originalPrice
        : product.price;

    product.originalPrice = basePrice;
    product.price = Math.max(1, Math.round(basePrice * (1 - pct / 100)));
    await product.save();

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};
