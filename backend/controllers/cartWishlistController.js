const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');

exports.getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    res.json({ success: true, data: cart || { items: [] } });
  } catch (err) {
    next(err);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variant = '', color = '', price } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const idx = cart.items.findIndex(
      (i) =>
        String(i.product) === String(productId) &&
        i.variant === variant &&
        i.color === color
    );
    if (idx > -1) {
      cart.items[idx].quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, quantity: Number(quantity), variant, color, price });
    }
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { productId, variant = '', color = '', quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ success: true, data: { items: [] } });

    const item = cart.items.find(
      (i) =>
        String(i.product) === String(productId) &&
        i.variant === variant &&
        i.color === color
    );
    if (item) {
      item.quantity = Math.max(1, Number(quantity));
      await cart.save();
    }
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

exports.removeCartItem = async (req, res, next) => {
  try {
    const { productId, variant = '', color = '' } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ success: true, data: { items: [] } });

    cart.items = cart.items.filter(
      (i) =>
        !(
          String(i.product) === String(productId) &&
          i.variant === variant &&
          i.color === color
        )
    );
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (err) {
    next(err);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
    res.json({ success: true, data: wishlist || { products: [] } });
  } catch (err) {
    next(err);
  }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
      return res.json({ success: true, data: wishlist });
    }
    const exists = wishlist.products.some((id) => String(id) === String(productId));
    if (exists) {
      wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
    } else {
      wishlist.products.push(productId);
    }
    await wishlist.save();
    res.json({ success: true, data: wishlist });
  } catch (err) {
    next(err);
  }
};
