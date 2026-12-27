import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { LogOut, Package, MapPin, User, Palette, Trash2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeSelector from '../components/common/ThemeSelector';
import api from '../services/api';

export default function AccountPage() {
  const { user, isAuthenticated, isAdmin, logout, updateUserLocal } = useAuth();
  const [orders, setOrders] = useState([]);
  const [addrForm, setAddrForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data?.data || []))
      .catch(() => {});
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/addresses', addrForm);
      updateUserLocal(res.data.data);
      setAddrForm({
        fullName: user?.name || '',
        phone: user?.phone || '',
        line1: '',
        city: '',
        state: '',
        pincode: '',
      });
    } catch {
      // ignore
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await api.delete(`/auth/addresses/${id}`);
      updateUserLocal(res.data.data);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-surface rounded-3xl border border-border p-6 shadow-card">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-secondary-soft text-primary-dark flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-text-main">
              {user.name}
            </h1>
            <p className="text-xs text-text-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-4 py-2 rounded-full bg-primary text-primary-contrast text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-full border border-border hover:border-rose-400 text-xs font-semibold text-text-main inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Theme Preferences */}
      <section className="bg-surface rounded-3xl border border-border p-6 shadow-card space-y-4">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary-dark" /> Theme Preferences
        </h2>
        <ThemeSelector variant="grid" />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order History */}
        <section className="bg-surface rounded-3xl border border-border p-6 shadow-card space-y-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-dark" /> Order History
          </h2>
          {orders.length === 0 ? (
            <p className="text-sm text-text-muted">You have no orders yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord._id}
                  className="p-4 rounded-2xl bg-bg border border-border space-y-1.5 text-sm"
                >
                  <div className="flex justify-between font-bold">
                    <span>{ord.orderNumber}</span>
                    <span className="text-primary-dark">₹{ord.total}</span>
                  </div>
                  <div className="flex justify-between text-xs text-text-muted">
                    <span>Status: {ord.orderStatus}</span>
                    <span>Payment: {ord.paymentStatus}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    {ord.trackingNumber ? (
                      <p className="text-xs text-text-main">
                        Tracking: {ord.trackingProvider} — {ord.trackingNumber}
                      </p>
                    ) : (
                      <span className="text-xs text-text-muted">
                        Pending dispatch
                      </span>
                    )}
                    <Link
                      to={`/track-order?orderNumber=${encodeURIComponent(
                        ord.orderNumber
                      )}&contact=${encodeURIComponent(user.email)}`}
                      className="text-xs font-bold text-primary-dark hover:underline"
                    >
                      Track Order →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Address Management */}
        <section className="bg-surface rounded-3xl border border-border p-6 shadow-card space-y-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-dark" /> Saved Addresses
          </h2>

          <div className="space-y-2.5">
            {user.addresses?.map((addr) => (
              <div
                key={addr._id}
                className="p-3.5 rounded-2xl bg-bg border border-border flex justify-between items-start gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-text-main">{addr.fullName}</p>
                  <p className="text-text-muted">
                    {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-text-muted">{addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr._id)}
                  className="p-1 text-text-muted hover:text-rose-600"
                  aria-label="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="space-y-2.5 pt-2 border-t border-border">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Add New Address
            </p>
            <input
              type="text"
              required
              value={addrForm.line1}
              onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
              placeholder="Street / House Address"
              className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                placeholder="City"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
              <input
                type="text"
                required
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                placeholder="State"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
              <input
                type="text"
                required
                maxLength={6}
                value={addrForm.pincode}
                onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                placeholder="Pincode"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-primary text-primary-contrast text-xs font-semibold"
            >
              Save Address
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
