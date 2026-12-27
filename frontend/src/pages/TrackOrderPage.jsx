import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Box,
  MessageCircle,
  Search,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import api from '../services/api';

const STAGES = [
  { id: 'pending', label: 'Pending', icon: Clock },
  { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { id: 'packed', label: 'Packed', icon: Box },
  { id: 'shipped', label: 'Shipped', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: Package },
];

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { settings } = useStore();

  const [orderNumber, setOrderNumber] = useState(
    searchParams.get('orderNumber') || ''
  );
  const [contact, setContact] = useState(searchParams.get('contact') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  const fetchTracking = async (ordNo, cont) => {
    if (!ordNo.trim() || !cont.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(
        `/orders/track?orderNumber=${encodeURIComponent(
          ordNo.trim()
        )}&contact=${encodeURIComponent(cont.trim())}`
      );
      setOrder(res.data.data);
    } catch (err) {
      setOrder(null);
      setError(err.message || 'Could not find order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const o = searchParams.get('orderNumber');
    const c = searchParams.get('contact');
    if (o && c) {
      fetchTracking(o, c);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchTracking(orderNumber, contact);
  };

  const currentStageIndex = order
    ? STAGES.findIndex((s) => s.id === order.orderStatus)
    : -1;

  const adminPhone = (settings?.whatsappNumber || '917502451512').replace(
    /\D/g,
    ''
  );

  const askAdminOnWhatsApp = () => {
    if (!order) return;
    const msg = `Hi SHOPPING FOR YOU Admin! I am checking on my order:\n\nOrder Number: ${order.orderNumber}\nCurrent Stage: ${order.orderStatus.toUpperCase()}\nPayment Status: ${order.paymentStatus.toUpperCase()}${
      order.trackingNumber
        ? `\nTracking ID: ${order.trackingNumber} (${order.trackingProvider || 'Courier'})`
        : ''
    }\n\nPlease share an update.`;
    window.open(
      `https://wa.me/${adminPhone}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
            Track Your Order
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Enter your Order Number and registered Phone or Email to check live order progress
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order No. (e.g. SFY-123456-789)"
            className="px-4 py-3 rounded-xl bg-bg border border-border text-sm uppercase"
          />
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Phone Number or Email"
            className="px-4 py-3 rounded-xl bg-bg border border-border text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Checking...' : 'Track Order'}
          </button>
        </form>

        {error && (
          <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">
            {error}
          </p>
        )}
      </div>

      {order && (
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <p className="text-xs text-text-muted uppercase font-bold tracking-wider">
                Order Number
              </p>
              <h2 className="font-display text-xl font-extrabold text-text-main">
                {order.orderNumber}
              </h2>
            </div>

            <button
              type="button"
              onClick={askAdminOnWhatsApp}
              className="px-4 py-2.5 rounded-full bg-[#25D366] hover:opacity-90 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              Message Admin on WhatsApp
            </button>
          </div>

          {/* Stage Stepper */}
          {order.orderStatus === 'cancelled' ? (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-700 text-sm font-semibold">
              <XCircle className="w-5 h-5 shrink-0" />
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const completed = idx <= currentStageIndex;
                const current = idx === currentStageIndex;
                return (
                  <div
                    key={stage.id}
                    className={`p-2.5 sm:p-3 rounded-2xl border text-center space-y-1.5 transition-colors ${
                      current
                        ? 'border-primary bg-secondary-soft/70 text-primary-dark ring-2 ring-primary/20'
                        : completed
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-border bg-bg text-text-muted'
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 mx-auto" />
                    <p className="text-[10px] sm:text-xs font-bold">
                      {stage.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Courier & Status Note */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-3.5 rounded-2xl bg-bg border border-border">
              <p className="text-[11px] text-text-muted font-bold uppercase">
                Current Stage
              </p>
              <p className="font-bold text-primary-dark capitalize mt-0.5">
                {order.orderStatus}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-bg border border-border">
              <p className="text-[11px] text-text-muted font-bold uppercase">
                Payment
              </p>
              <p className="font-bold text-text-main uppercase mt-0.5">
                {order.paymentMethod} • {order.paymentStatus}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-bg border border-border">
              <p className="text-[11px] text-text-muted font-bold uppercase">
                Courier / Tracking ID
              </p>
              <p className="font-bold text-text-main mt-0.5">
                {order.trackingNumber
                  ? `${order.trackingProvider || 'Courier'}: ${order.trackingNumber}`
                  : 'Pending dispatch'}
              </p>
            </div>
          </div>

          {order.statusNote && (
            <div className="p-3.5 rounded-2xl bg-secondary-soft/40 border border-border text-xs sm:text-sm text-text-main">
              <span className="font-bold">Admin Update:</span> {order.statusNote}
            </div>
          )}

          {/* Timeline History */}
          {order.statusHistory?.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                Tracking Timeline
              </p>
              <div className="space-y-2">
                {[...order.statusHistory].reverse().map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-bg"
                  >
                    <div>
                      <span className="font-bold capitalize text-text-main">
                        {h.status}
                      </span>
                      {h.note && (
                        <span className="text-text-muted"> — {h.note}</span>
                      )}
                    </div>
                    <span className="text-text-muted shrink-0">
                      {new Date(h.updatedAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="space-y-2 pt-2 border-t border-border text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Ordered Items (Total: ₹{order.total})
            </p>
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span className="text-text-main">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-semibold">
                  ₹{item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
