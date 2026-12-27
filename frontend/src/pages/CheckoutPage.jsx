import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, CreditCard, Banknote, Truck, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import api from '../services/api';

const STEPS = [
  'Customer Details',
  'Delivery Address',
  'Shipping Method',
  'Payment Method',
  'Order Confirmation',
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { items, subtotal, discount, total, appliedCoupon, clearCart, addToCart } = useCart();
  const { user } = useAuth();
  const { settings, products } = useStore();

  const checkoutAddOns = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.productId));
    return products
      .filter((p) => !inCartIds.has(p._id) && Number(p.stock ?? 0) > 0)
      .sort((a, b) => Number(a.price) - Number(b.price))
      .slice(0, 4);
  }, [products, items]);

  const [step, setStep] = useState(1);
  const [customer, setCustomer] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [address, setAddress] = useState({
    line1: user?.addresses?.[0]?.line1 || '',
    line2: user?.addresses?.[0]?.line2 || '',
    city: user?.addresses?.[0]?.city || '',
    state: user?.addresses?.[0]?.state || '',
    pincode: user?.addresses?.[0]?.pincode || '',
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const flatRate = Number(settings?.shippingConfig?.flatRate ?? 49);
  const expressRate = Number(settings?.shippingConfig?.expressRate ?? 99);
  const freeThreshold = Number(settings?.shippingConfig?.freeShippingThreshold ?? 499);
  const shippingCost =
    shippingMethod === 'express'
      ? expressRate
      : subtotal - discount >= freeThreshold
      ? 0
      : flatRate;
  const finalTotal = Math.max(0, subtotal - discount + shippingCost);

  if (items.length === 0 && !confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-text-main">
          Your cart is empty
        </h1>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-full bg-primary text-primary-contrast text-sm font-semibold"
        >
          Go to Shop
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setError('');
    if (items.some((i) => String(i.productId).startsWith('demo-'))) {
      setError(
        'Demo preview items cannot be checked out as real orders. Connect MongoDB and add real products via Admin to place verified orders.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        customer,
        shippingAddress: address,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: i.quantity,
          variant: i.variant,
          color: i.color,
        })),
        shippingMethod,
        paymentMethod,
        couponCode: appliedCoupon?.code || '',
      });

      const { order, razorpayOrder, razorpayKeyId } = res.data.data;

      if (paymentMethod === 'cod') {
        setConfirmedOrder(order);
        clearCart();
        setStep(5);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !razorpayOrder) {
        setError('Unable to load Razorpay Checkout. Please verify Razorpay configuration.');
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'SHOPPING FOR YOU',
        description: `Order ${order.orderNumber}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone,
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/orders/verify-payment', {
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setConfirmedOrder(verifyRes.data.data);
            clearCart();
            setStep(5);
          } catch (err) {
            setError(err.message || 'Payment verification failed.');
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <h1 className="font-display text-3xl font-bold text-text-main">
        Checkout
      </h1>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <div
              key={label}
              className={`p-2.5 rounded-xl border text-center text-[11px] sm:text-xs font-semibold ${
                active
                  ? 'border-primary bg-secondary-soft/60 text-primary-dark'
                  : done
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-border bg-surface text-text-muted'
              }`}
            >
              <span className="block font-bold">Step {num}</span>
              <span className="hidden sm:block truncate">{label}</span>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {step === 5 && confirmedOrder ? (
        <div className="bg-surface rounded-3xl border border-border p-8 text-center space-y-4 shadow-card">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
          <h2 className="font-display text-2xl font-bold text-text-main">
            Order Confirmed!
          </h2>
          <p className="text-sm text-text-muted">
            Order Number:{' '}
            <span className="font-bold text-text-main">
              {confirmedOrder.orderNumber}
            </span>
          </p>
          <p className="text-sm text-text-muted">
            Total Paid / Payable: ₹{confirmedOrder.total} (
            {confirmedOrder.paymentMethod.toUpperCase()})
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              to={`/track-order?orderNumber=${encodeURIComponent(
                confirmedOrder.orderNumber
              )}&contact=${encodeURIComponent(
                confirmedOrder.customer?.phone || confirmedOrder.customer?.email || ''
              )}`}
              className="px-6 py-3 rounded-full bg-secondary-soft text-primary-dark text-sm font-semibold"
            >
              Track This Order
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3 rounded-full bg-primary text-primary-contrast text-sm font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-surface rounded-3xl border border-border p-6 shadow-card space-y-5">
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold">
                  1. Customer Details
                </h2>
                <input
                  type="text"
                  required
                  value={customer.name}
                  onChange={(e) =>
                    setCustomer({ ...customer, name: e.target.value })
                  }
                  placeholder="Full Name"
                  className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                />
                <input
                  type="email"
                  required
                  value={customer.email}
                  onChange={(e) =>
                    setCustomer({ ...customer, email: e.target.value })
                  }
                  placeholder="Email Address"
                  className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                />
                <input
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer({ ...customer, phone: e.target.value })
                  }
                  placeholder="10-digit Mobile Number"
                  className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                />
                <button
                  type="button"
                  disabled={!customer.name || !customer.email || !customer.phone}
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl bg-primary text-primary-contrast text-sm font-semibold disabled:opacity-50"
                >
                  Continue to Address
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold">
                  2. Delivery Address
                </h2>
                <input
                  type="text"
                  required
                  value={address.line1}
                  onChange={(e) =>
                    setAddress({ ...address, line1: e.target.value })
                  }
                  placeholder="House / Flat / Street Address"
                  className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                />
                <input
                  type="text"
                  value={address.line2}
                  onChange={(e) =>
                    setAddress({ ...address, line2: e.target.value })
                  }
                  placeholder="Landmark / Area (Optional)"
                  className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={address.city}
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                    placeholder="City"
                    className="px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                    placeholder="State"
                    className="px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                  />
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={address.pincode}
                    onChange={(e) =>
                      setAddress({ ...address, pincode: e.target.value })
                    }
                    placeholder="6-digit Pincode"
                    className="px-4 py-3 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-5 py-3 rounded-xl border border-border text-sm font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={
                      !address.line1 ||
                      !address.city ||
                      !address.state ||
                      !/^[1-9][0-9]{5}$/.test(address.pincode)
                    }
                    onClick={() => setStep(3)}
                    className="px-6 py-3 rounded-xl bg-primary text-primary-contrast text-sm font-semibold disabled:opacity-50"
                  >
                    Continue to Shipping
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold">
                  3. Shipping Method
                </h2>
                <label className="flex items-center justify-between p-4 rounded-2xl border border-border bg-bg cursor-pointer">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                    />
                    <div>
                      <p className="font-semibold text-sm">Standard Delivery</p>
                      <p className="text-xs text-text-muted">3-6 business days</p>
                    </div>
                  </div>
                  <span className="font-bold text-sm">
                    {subtotal - discount >= freeThreshold
                      ? 'FREE'
                      : `₹${flatRate}`}
                  </span>
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl border border-border bg-bg cursor-pointer">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                    />
                    <div>
                      <p className="font-semibold text-sm">Express Delivery</p>
                      <p className="text-xs text-text-muted">1-3 business days</p>
                    </div>
                  </div>
                  <span className="font-bold text-sm">₹{expressRate}</span>
                </label>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-3 rounded-xl border border-border text-sm font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="px-6 py-3 rounded-xl bg-primary text-primary-contrast text-sm font-semibold"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold">
                  4. Payment Method
                </h2>

                <label className="flex items-center justify-between p-4 rounded-2xl border border-border bg-bg cursor-pointer">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => setPaymentMethod('razorpay')}
                    />
                    <div>
                      <p className="font-semibold text-sm flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-primary-dark" />
                        Razorpay (UPI, Cards, Net Banking)
                      </p>
                      <p className="text-xs text-text-muted">
                        Verified securely via Razorpay — card details are never stored on our servers.
                      </p>
                    </div>
                  </div>
                </label>

                {settings?.codEnabled !== false && (
                  <label className="flex items-center justify-between p-4 rounded-2xl border border-border bg-bg cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                      />
                      <div>
                        <p className="font-semibold text-sm flex items-center gap-1.5">
                          <Banknote className="w-4 h-4 text-emerald-600" />
                          Cash on Delivery (COD)
                        </p>
                        <p className="text-xs text-text-muted">
                          Pay with cash or UPI upon delivery
                        </p>
                      </div>
                    </div>
                  </label>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-5 py-3 rounded-xl border border-border text-sm font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handlePlaceOrder}
                    className="flex-1 py-3 px-6 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {submitting
                      ? 'Processing...'
                      : paymentMethod === 'cod'
                      ? `Place COD Order (₹${finalTotal})`
                      : `Pay ₹${finalTotal} with Razorpay`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="bg-surface rounded-3xl border border-border p-6 shadow-card h-fit space-y-4">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <Truck className="w-5 h-5 text-primary-dark" /> Order Summary
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto text-sm">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}-${item.color}`}
                  className="flex justify-between gap-2"
                >
                  <span className="text-text-muted truncate">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold shrink-0">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-text-muted">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-text-muted">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}</span>
              </div>
              <div className="flex justify-between font-extrabold text-base pt-2 border-t border-border">
                <span>Total</span>
                <span>₹{finalTotal}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Add-ons & Similar Products */}
      {step !== 5 && checkoutAddOns.length > 0 && (
        <section className="pt-8 border-t border-border space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-text-main">
              Quick Add-ons &amp; Similar Products
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Add last-minute favourites before completing your order
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {checkoutAddOns.map((p) => (
              <div
                key={p._id}
                className="bg-surface rounded-2xl border border-border p-3 shadow-card flex flex-col justify-between gap-2.5"
              >
                <Link to={`/product/${p.slug}`} className="block">
                  <img
                    src={p.images?.[0]}
                    alt={p.name}
                    className="w-full aspect-square rounded-xl object-cover bg-bg mb-2"
                  />
                  <p className="font-display font-semibold text-xs sm:text-sm text-text-main line-clamp-1">
                    {p.name}
                  </p>
                </Link>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-primary-dark">
                    ₹{p.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="px-2.5 py-1.5 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
