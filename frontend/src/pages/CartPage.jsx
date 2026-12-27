import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, Tag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/product/ProductCard';
import api from '../services/api';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    subtotal,
    discount,
    shipping,
    total,
    appliedCoupon,
    setAppliedCoupon,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const { products } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  const addOnSuggestions = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.productId));
    return products
      .filter((p) => !inCartIds.has(p._id) && Number(p.stock ?? 0) > 0)
      .sort((a, b) => Number(a.price) - Number(b.price))
      .slice(0, 4);
  }, [products, items]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponMsg('');
    if (!couponInput.trim()) return;
    try {
      const res = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        subtotal,
      });
      setAppliedCoupon(res.data.data);
      setCouponMsg(`Coupon ${res.data.data.code} applied!`);
    } catch (err) {
      setCouponMsg(err.message);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-secondary-soft text-primary-dark flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display text-3xl font-bold text-text-main">
          Your Shopping Cart is Empty
        </h1>
        <p className="text-sm text-text-muted">
          Add your favourite accessories, cosmetics, or gifts to get started.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-primary text-primary-contrast text-sm font-semibold"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-text-main mb-8">
        Shopping Cart ({items.length} {items.length === 1 ? 'item' : 'items'})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}-${item.color}`}
              className="bg-surface rounded-2xl border border-border p-4 flex gap-4 items-center shadow-card"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-20 h-24 rounded-xl object-cover bg-bg shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <Link
                  to={`/product/${item.slug}`}
                  className="font-display font-bold text-sm sm:text-base text-text-main hover:text-primary-dark line-clamp-1"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-text-muted">
                  {[item.variant, item.color].filter(Boolean).join(' • ') ||
                    'Standard'}
                </p>
                <p className="text-sm font-bold text-primary-dark">
                  ₹{item.price}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-border bg-bg">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(
                        item.productId,
                        item.variant,
                        item.color,
                        item.quantity - 1
                      )
                    }
                    className="p-2 text-text-main"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(
                        item.productId,
                        item.variant,
                        item.color,
                        item.quantity + 1
                      )
                    }
                    className="p-2 text-text-main"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    removeFromCart(item.productId, item.variant, item.color)
                  }
                  aria-label="Remove item"
                  className="p-2 text-text-muted hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-surface rounded-3xl border border-border p-6 shadow-card h-fit space-y-5">
          <h2 className="font-display text-xl font-bold text-text-main">
            Cart Summary
          </h2>

          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-bg border border-border text-sm uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-secondary-soft text-primary-dark text-xs font-bold"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className="text-xs text-primary-dark font-medium">{couponMsg}</p>
            )}
          </form>

          <div className="space-y-2.5 text-sm border-t border-border pt-4">
            <div className="flex justify-between text-text-muted">
              <span>Subtotal</span>
              <span className="font-semibold text-text-main">₹{subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedCoupon?.code})</span>
                <span className="font-semibold">-₹{discount}</span>
              </div>
            )}
            <div className="flex justify-between text-text-muted">
              <span>Delivery Charges</span>
              <span className="font-semibold text-text-main">
                {shipping === 0 ? 'FREE' : `₹${shipping}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-text-main border-t border-border pt-3">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add-on & Similar Products */}
      {addOnSuggestions.length > 0 && (
        <section className="mt-12 pt-8 border-t border-border space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-text-main">
              Add-on &amp; Similar Products
            </h2>
            <p className="text-sm text-text-muted mt-0.5">
              Popular budget add-ons to complete your order
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {addOnSuggestions.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
