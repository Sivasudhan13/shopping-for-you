import { useState, useEffect, useCallback } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Film,
  FolderTree,
  Tag,
  MessageSquare,
  Settings,
  Plus,
  Trash2,
  Check,
  Upload,
  BarChart3,
  Boxes,
  Users,
  Receipt,
  MessageCircle,
  Copy,
  ExternalLink,
  Menu,
  X,
  LogOut,
  Store,
  ShieldCheck,
  PartyPopper,
  Heart,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import ThemeSelector from '../../components/common/ThemeSelector';
import AdminCatalogueView from './AdminCatalogueView';
import api from '../../services/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'wishlist', label: 'Wishlist Demand', icon: Heart },
  { id: 'erp', label: 'ERP Inventory', icon: Boxes },
  { id: 'crm', label: 'CRM Customers', icon: Users },
  { id: 'billing', label: 'Bill / Invoice', icon: Receipt },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'reels', label: 'Reels', icon: Film },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'coupons', label: 'Coupons & Banners', icon: Tag },
  { id: 'reviews', label: 'Reviews & Newsletter', icon: MessageSquare },
  { id: 'celebration', label: 'Celebration', icon: PartyPopper },
  { id: 'settings', label: 'Theme & Store', icon: Settings },
  { id: 'catalogue', label: 'Catalogue', icon: BookOpen },
];

export default function AdminDashboard() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { categories, settings, setSettings, refreshStore } = useStore();
  const [tab, setTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState('all');
  const [reels, setReels] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [wishlistAnalytics, setWishlistAnalytics] = useState(null);
  const [discountInputs, setDiscountInputs] = useState({});
  const [erpData, setErpData] = useState(null);
  const [crmCustomers, setCrmCustomers] = useState([]);
  const [crmMessage, setCrmMessage] = useState(
    'Hi! Thank you for shopping with SHOPPING FOR YOU. Check out our latest arrivals & offers!'
  );
  const [invoices, setInvoices] = useState([]);
  const [billProductSearch, setBillProductSearch] = useState('');
  const [billForm, setBillForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    discount: 0,
    shippingCost: 0,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    notes: '',
    deductStock: true,
    items: [{ productId: '', name: '', quantity: 1, price: 0 }],
  });

  // Forms
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'earrings-jhumkas',
    price: '',
    originalPrice: '',
    stock: 10,
    imagesText: '',
    videoUrl: '',
    colorsText: '',
    description: '',
    isTrending: false,
    isNewArrival: true,
  });

  const [reelForm, setReelForm] = useState({
    title: '',
    reelUrl: '',
    videoUrl: '',
    thumbnail: '',
    productIds: [],
    isPublished: true,
  });

  const [catForm, setCatForm] = useState({ name: '', image: '', description: '' });
  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percentage',
    value: 10,
    minOrderAmount: 0,
  });
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    linkUrl: '/shop',
  });
  const [storeForm, setStoreForm] = useState(settings);

  useEffect(() => {
    setStoreForm(settings);
  }, [settings]);

  const loadAdminData = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;
    const [s, p, o, r, c, b, rev, news, an, erp, crm, inv, wl] = await Promise.allSettled([
      api.get('/admin/stats'),
      api.get('/products?limit=100&includeInactive=true'),
      api.get('/admin/orders'),
      api.get('/reels?all=true'),
      api.get('/admin/coupons'),
      api.get('/banners'),
      api.get('/admin/reviews'),
      api.get('/admin/newsletter'),
      api.get('/admin/analytics'),
      api.get('/admin/erp/inventory'),
      api.get('/admin/crm/customers'),
      api.get('/admin/invoices'),
      api.get('/admin/analytics/wishlist'),
    ]);
    if (s.status === 'fulfilled') setStats(s.value.data.data);
    if (p.status === 'fulfilled') setProducts(p.value.data.data.products || []);
    if (o.status === 'fulfilled') setOrders(o.value.data.data || []);
    if (r.status === 'fulfilled') setReels(r.value.data.data || []);
    if (c.status === 'fulfilled') setCoupons(c.value.data.data || []);
    if (b.status === 'fulfilled') setBanners(b.value.data.data || []);
    if (rev.status === 'fulfilled') setReviews(rev.value.data.data || []);
    if (news.status === 'fulfilled') setSubscribers(news.value.data.data || []);
    if (an.status === 'fulfilled') setAnalytics(an.value.data.data);
    if (erp.status === 'fulfilled') setErpData(erp.value.data.data);
    if (crm.status === 'fulfilled') setCrmCustomers(crm.value.data.data || []);
    if (inv.status === 'fulfilled') setInvoices(inv.value.data.data || []);
    if (wl.status === 'fulfilled') setWishlistAnalytics(wl.value.data.data);
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleFileUpload = async (file, onUrl) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUrl(res.data.data.url);
      notify('Media uploaded to Cloudinary!');
    } catch (err) {
      notify(err.message);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const catObj = categories.find((c) => c.slug === prodForm.category);
      await api.post('/products', {
        name: prodForm.name,
        category: prodForm.category,
        categoryName: catObj?.name || prodForm.category,
        price: Number(prodForm.price),
        originalPrice: prodForm.originalPrice ? Number(prodForm.originalPrice) : null,
        stock: Number(prodForm.stock),
        images: prodForm.imagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        videoUrl: prodForm.videoUrl,
        colors: prodForm.colorsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: prodForm.description,
        isTrending: prodForm.isTrending,
        isNewArrival: prodForm.isNewArrival,
      });
      setProdForm({
        name: '',
        category: 'earrings-jhumkas',
        price: '',
        originalPrice: '',
        stock: 10,
        imagesText: '',
        videoUrl: '',
        colorsText: '',
        description: '',
        isTrending: false,
        isNewArrival: true,
      });
      notify('Product added!');
      loadAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    await api.delete(`/products/${id}`);
    notify('Product deleted.');
    loadAdminData();
    refreshStore();
  };

  const handleUpdateOrder = async (id, patch) => {
    await api.put(`/admin/orders/${id}`, patch);
    notify('Order updated.');
    loadAdminData();
  };

  const handleAddReel = async (e) => {
    e.preventDefault();
    await api.post('/admin/reels', {
      title: reelForm.title,
      reelUrl: reelForm.reelUrl,
      videoUrl: reelForm.videoUrl,
      thumbnail: reelForm.thumbnail,
      products: reelForm.productIds,
      isPublished: reelForm.isPublished,
    });
    setReelForm({
      title: '',
      reelUrl: '',
      videoUrl: '',
      thumbnail: '',
      productIds: [],
      isPublished: true,
    });
    notify('Reel added!');
    loadAdminData();
    refreshStore();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettings(storeForm);
    try {
      await api.put('/admin/settings', storeForm);
      notify('Store settings saved!');
      refreshStore();
    } catch (err) {
      notify(err.message);
    }
  };

  const updateAppearance = (key, value) => {
    const next = {
      ...storeForm,
      appearance: {
        ...(storeForm.appearance || {}),
        [key]: value,
      },
    };
    setStoreForm(next);
    setSettings(next); // Live preview across navbar & cards
  };

  const buildInvoiceUrl = (inv) =>
    `${window.location.origin}/invoice/${inv.invoiceNumber}?token=${inv.shareToken}`;

  const addProductToBill = (prod) => {
    setBillForm((prev) => {
      const cleaned = prev.items.filter((i) => i.name.trim() !== '');
      const idx = cleaned.findIndex((i) => i.productId === prod._id);
      if (idx > -1) {
        const next = [...cleaned];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return { ...prev, items: next };
      }
      return {
        ...prev,
        items: [
          ...cleaned,
          {
            productId: prod._id,
            name: prod.name,
            quantity: 1,
            price: prod.price,
          },
        ],
      };
    });
  };

  const openWhatsAppWithPhone = (rawPhone, message) => {
    const digits = (rawPhone || '').replace(/\D/g, '');
    if (!digits) {
      notify('No valid phone number for this customer.');
      return;
    }
    const formatted = digits.length === 10 ? `91${digits}` : digits;
    window.open(
      `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    try {
      const validItems = billForm.items.filter((i) => i.name.trim() && Number(i.price) >= 0);
      if (validItems.length === 0) {
        notify('Add at least one item to generate a bill.');
        return;
      }
      await api.post('/admin/invoices', {
        customer: {
          name: billForm.customerName,
          phone: billForm.customerPhone,
          email: billForm.customerEmail,
          address: billForm.customerAddress,
        },
        items: validItems,
        discount: Number(billForm.discount || 0),
        shippingCost: Number(billForm.shippingCost || 0),
        paymentMethod: billForm.paymentMethod,
        paymentStatus: billForm.paymentStatus,
        notes: billForm.notes,
        deductStock: billForm.deductStock,
        source: 'local_pos',
      });
      setBillForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        customerAddress: '',
        discount: 0,
        shippingCost: 0,
        paymentMethod: 'upi',
        paymentStatus: 'paid',
        notes: '',
        deductStock: true,
        items: [{ productId: '', name: '', quantity: 1, price: 0 }],
      });
      notify('Bill / Invoice generated! Ready to send on WhatsApp.');
      loadAdminData();
    } catch (err) {
      notify(err.message);
    }
  };

  const activeTabLabel = TABS.find((t) => t.id === tab)?.label || 'Overview';

  const SidebarNav = ({ onSelect }) => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-border flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary text-primary-contrast flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="font-display font-extrabold text-sm text-text-main truncate">
            SHOPPING FOR YOU
          </p>
          <p className="text-[11px] text-primary-dark font-semibold">
            Admin Console
          </p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                if (onSelect) onSelect();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors text-left ${
                active
                  ? 'bg-primary text-primary-contrast shadow-sm'
                  : 'text-text-main hover:bg-bg hover:text-primary-dark'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border space-y-2">
        <Link
          to="/"
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-bg hover:bg-secondary-soft/50 text-xs font-semibold text-text-main transition-colors"
        >
          <Store className="w-4 h-4 text-primary-dark" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-border hover:border-rose-400 text-xs font-semibold text-rose-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-text-main flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-surface border-r border-border sticky top-0 h-screen">
        <SidebarNav />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[82vw] h-full bg-surface border-r border-border relative"
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin menu"
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-bg text-text-muted"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarNav onSelect={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-surface/90 backdrop-blur-md border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-xl hover:bg-bg text-text-main"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-text-main truncate">
                {activeTabLabel}
              </h1>
              <p className="hidden sm:block text-[11px] text-text-muted truncate">
                Signed in as {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {statusMsg && (
              <span className="hidden md:inline-block px-3 py-1.5 rounded-full bg-secondary-soft text-primary-dark text-xs font-bold">
                {statusMsg}
              </span>
            )}
            <ThemeSelector />
          </div>
        </header>

        {/* Mobile Status Toast */}
        {statusMsg && (
          <div className="md:hidden mx-4 mt-3 px-4 py-2 rounded-xl bg-secondary-soft text-primary-dark text-xs font-bold text-center">
            {statusMsg}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">

      {/* WISHLIST DEMAND & TARGETED DISCOUNTS */}
      {tab === 'wishlist' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-card">
              <p className="text-xs text-text-muted">Total Wishlist Saves</p>
              <p className="font-display text-2xl font-extrabold text-primary-dark mt-1">
                {wishlistAnalytics?.summary?.totalSaves ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-card">
              <p className="text-xs text-text-muted">Wishlisted Products</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                {wishlistAnalytics?.summary?.uniqueProducts ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-card">
              <p className="text-xs text-text-muted">Wishlisting Customers</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                {wishlistAnalytics?.summary?.totalWishlistingUsers ?? 0}
              </p>
            </div>
          </div>

          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold">
                Most Wishlisted Products &amp; Instant Discount
              </h2>
              <p className="text-xs text-text-muted">
                See which products customers saved with a heart and apply a targeted discount to convert them into orders.
              </p>
            </div>

            {!wishlistAnalytics?.items?.length ? (
              <p className="text-sm text-text-muted py-4">
                No customer wishlist saves recorded yet. When logged-in customers heart products, they will appear here ranked by demand.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {wishlistAnalytics.items.map((item) => {
                  const maxCount = wishlistAnalytics.items[0]?.wishlistCount || 1;
                  const barPct = Math.round((item.wishlistCount / maxCount) * 100);
                  const hasDiscount =
                    item.originalPrice && Number(item.originalPrice) > Number(item.price);
                  const inputPct = discountInputs[item._id] ?? '15';

                  return (
                    <div
                      key={item._id}
                      className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover bg-bg shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-text-main truncate">
                              {item.name}
                            </p>
                            <span className="px-2.5 py-0.5 rounded-full bg-secondary-soft text-primary-dark text-xs font-bold shrink-0 inline-flex items-center gap-1">
                              <Heart className="w-3 h-3 fill-current" />
                              {item.wishlistCount}
                            </span>
                          </div>
                          <div className="w-full max-w-xs h-2 rounded-full bg-bg overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                          <p className="text-xs text-text-muted">
                            Price: <span className="font-bold text-text-main">₹{item.price}</span>
                            {hasDiscount && (
                              <span className="ml-1.5 line-through">₹{item.originalPrice}</span>
                            )}
                            {' • '}Stock: {item.stock} • Sold: {item.soldCount}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {[10, 15, 20].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={async () => {
                              await api.patch(`/admin/products/${item._id}/discount`, {
                                discountPercent: pct,
                              });
                              notify(`Applied ${pct}% discount to ${item.name}!`);
                              loadAdminData();
                              refreshStore();
                            }}
                            className="px-3 py-1.5 rounded-xl bg-bg hover:bg-secondary-soft border border-border text-xs font-bold"
                          >
                            -{pct}%
                          </button>
                        ))}
                        <input
                          type="number"
                          min={1}
                          max={90}
                          value={inputPct}
                          onChange={(e) =>
                            setDiscountInputs((prev) => ({
                              ...prev,
                              [item._id]: e.target.value,
                            }))
                          }
                          className="w-16 px-2.5 py-1.5 rounded-xl bg-bg border border-border text-xs"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await api.patch(`/admin/products/${item._id}/discount`, {
                              discountPercent: Number(inputPct),
                            });
                            notify(`Applied ${inputPct}% discount to ${item.name}!`);
                            loadAdminData();
                            refreshStore();
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-primary text-primary-contrast text-xs font-semibold"
                        >
                          Apply %
                        </button>
                        {hasDiscount && (
                          <button
                            type="button"
                            onClick={async () => {
                              await api.patch(`/admin/products/${item._id}/discount`, {
                                removeDiscount: true,
                              });
                              notify(`Removed discount on ${item.name}.`);
                              loadAdminData();
                              refreshStore();
                            }}
                            className="px-3 py-1.5 rounded-xl border border-border text-xs text-rose-600 font-semibold"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-card">
              <p className="text-xs text-text-muted">Online Orders Revenue</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                ₹{stats?.totalRevenue ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-card">
              <p className="text-xs text-text-muted">Local / POS Bills</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                {analytics?.localPosSummary?.count ?? 0} bills • ₹
                {analytics?.localPosSummary?.revenue ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-card">
              <p className="text-xs text-text-muted">CRM Contacts</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                {crmCustomers.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
              <h2 className="font-display text-lg font-bold">
                Orders by Status &amp; Payment
              </h2>
              <div className="space-y-2 text-sm">
                {(analytics?.ordersByStatus || []).map((row) => (
                  <div key={row._id} className="flex justify-between p-2.5 rounded-xl bg-bg">
                    <span className="capitalize font-semibold">{row._id}</span>
                    <span>
                      {row.count} orders • ₹{row.amount}
                    </span>
                  </div>
                ))}
                {(analytics?.paymentBreakdown || []).map((row) => (
                  <div key={row._id} className="flex justify-between p-2.5 rounded-xl bg-secondary-soft/40">
                    <span className="uppercase font-semibold">{row._id}</span>
                    <span>
                      {row.count} orders • ₹{row.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
              <h2 className="font-display text-lg font-bold">
                Top Selling Products
              </h2>
              <div className="divide-y divide-border text-sm">
                {(analytics?.topProducts || []).map((p) => (
                  <div key={p._id} className="py-2.5 flex justify-between">
                    <span className="font-medium truncate pr-3">{p.name}</span>
                    <span className="text-xs font-bold text-primary-dark shrink-0">
                      {p.soldCount} sold • ₹{p.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ERP INVENTORY */}
      {tab === 'erp' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-surface rounded-2xl border border-border p-4 shadow-card">
              <p className="text-xs text-text-muted">Total SKUs</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                {erpData?.summary?.totalSkus ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-2xl border border-border p-4 shadow-card">
              <p className="text-xs text-text-muted">Total Units in Stock</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                {erpData?.summary?.totalUnits ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-2xl border border-border p-4 shadow-card">
              <p className="text-xs text-text-muted">Inventory Value</p>
              <p className="font-display text-2xl font-extrabold mt-1">
                ₹{erpData?.summary?.inventoryValue ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-2xl border border-border p-4 shadow-card">
              <p className="text-xs text-text-muted">Low / Out of Stock</p>
              <p className="font-display text-2xl font-extrabold text-rose-600 mt-1">
                {erpData?.summary?.lowStockCount ?? 0}
              </p>
            </div>
          </div>

          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">
              Stock Control &amp; Quick Restock
            </h2>
            <div className="divide-y divide-border text-sm">
              {(erpData?.products || []).map((p) => (
                <div
                  key={p._id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-xs text-text-muted">
                      {p.categoryName || p.category} • ₹{p.price} • Sold: {p.soldCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.patch(`/admin/erp/stock/${p._id}`, {
                          stock: Math.max(0, (p.stock || 0) - 1),
                        });
                        loadAdminData();
                      }}
                      className="w-7 h-7 rounded-lg border border-border bg-bg font-bold"
                    >
                      -
                    </button>
                    <span
                      className={`min-w-[44px] text-center font-bold ${
                        p.stock <= 5 ? 'text-rose-600' : 'text-text-main'
                      }`}
                    >
                      {p.stock}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.patch(`/admin/erp/stock/${p._id}`, {
                          stock: (p.stock || 0) + 5,
                        });
                        loadAdminData();
                      }}
                      className="px-2.5 h-7 rounded-lg bg-secondary-soft text-primary-dark text-xs font-bold"
                    >
                      +5
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CRM CUSTOMERS + ONE-CLICK WHATSAPP */}
      {tab === 'crm' && (
        <div className="space-y-5">
          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">
              WhatsApp Quick Message Template
            </h2>
            <p className="text-xs text-text-muted">
              Edit this message and click the WhatsApp button next to any customer below to message them immediately.
            </p>
            <textarea
              rows={2}
              value={crmMessage}
              onChange={(e) => setCrmMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm"
            />
          </div>

          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">
              Customer Directory ({crmCustomers.length})
            </h2>
            {crmCustomers.length === 0 ? (
              <p className="text-sm text-text-muted">No customers recorded yet.</p>
            ) : (
              <div className="divide-y divide-border text-sm">
                {crmCustomers.map((cust) => (
                  <div
                    key={cust.key}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-text-main">{cust.name}</p>
                      <p className="text-xs text-text-muted">
                        {cust.phone || 'No phone'} • {cust.email || 'No email'}
                      </p>
                      <p className="text-xs text-primary-dark font-semibold mt-0.5">
                        {cust.totalOrders} orders • Total Spent: ₹{cust.totalSpent}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!cust.phone}
                      onClick={() =>
                        openWhatsAppWithPhone(
                          cust.phone,
                          `Hi ${cust.name}, ${crmMessage}`
                        )
                      }
                      className="px-4 py-2 rounded-full bg-[#25D366] hover:opacity-90 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send on WhatsApp
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* LOCAL BILL / INVOICE GENERATOR + POS PRODUCT PICKER + WHATSAPP LINK */}
      {tab === 'billing' && (
        <div className="space-y-6">
          {/* Clickable Product Picker for Fast POS Billing */}
          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">
                  Tap Products to Add to Bill
                </h2>
                <p className="text-xs text-text-muted">
                  Click any product card below to add it directly to the current bill
                </p>
              </div>
              <input
                type="text"
                value={billProductSearch}
                onChange={(e) => setBillProductSearch(e.target.value)}
                placeholder="Search product for bill..."
                className="px-3.5 py-2 rounded-xl bg-bg border border-border text-xs sm:text-sm sm:w-64"
              />
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 no-scrollbar">
              {products
                .filter((p) =>
                  !billProductSearch.trim() ||
                  p.name.toLowerCase().includes(billProductSearch.toLowerCase())
                )
                .map((p) => (
                  <button
                    key={p._id}
                    type="button"
                    onClick={() => addProductToBill(p)}
                    className="w-36 sm:w-40 shrink-0 snap-start bg-bg hover:bg-secondary-soft/50 border border-border hover:border-primary rounded-2xl p-2.5 text-left transition-all"
                  >
                    <img
                      src={p.images?.[0]}
                      alt={p.name}
                      className="w-full aspect-square rounded-xl object-cover bg-surface mb-2"
                    />
                    <p className="font-semibold text-xs text-text-main truncate">
                      {p.name}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs font-bold text-primary-dark">
                        ₹{p.price}
                      </span>
                      <span className="text-[10px] text-text-muted">
                        Stock: {p.stock}
                      </span>
                    </div>
                  </button>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateBill}
            className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-4 h-fit"
          >
            <h2 className="font-display text-lg font-bold">
              Generate Local / POS Bill (Invoice)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={billForm.customerName}
                onChange={(e) =>
                  setBillForm({ ...billForm, customerName: e.target.value })
                }
                placeholder="Customer Name"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
              <input
                type="tel"
                required
                value={billForm.customerPhone}
                onChange={(e) =>
                  setBillForm({ ...billForm, customerPhone: e.target.value })
                }
                placeholder="Customer WhatsApp Phone"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Bill Items
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setBillForm({
                      ...billForm,
                      items: [
                        ...billForm.items,
                        { productId: '', name: '', quantity: 1, price: 0 },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-primary-dark hover:underline"
                >
                  + Add Row
                </button>
              </div>

              {billForm.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={item.productId}
                    onChange={(e) => {
                      const prod = products.find((p) => p._id === e.target.value);
                      const next = [...billForm.items];
                      next[idx] = prod
                        ? {
                            productId: prod._id,
                            name: prod.name,
                            quantity: next[idx].quantity || 1,
                            price: prod.price,
                          }
                        : { ...next[idx], productId: '' };
                      setBillForm({ ...billForm, items: next });
                    }}
                    className="col-span-5 px-2.5 py-2 rounded-xl bg-bg border border-border text-xs"
                  >
                    <option value="">Custom Item</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} (₹{p.price})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={item.name}
                    onChange={(e) => {
                      const next = [...billForm.items];
                      next[idx].name = e.target.value;
                      setBillForm({ ...billForm, items: next });
                    }}
                    placeholder="Item name"
                    className="col-span-3 px-2.5 py-2 rounded-xl bg-bg border border-border text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={item.quantity}
                    onChange={(e) => {
                      const next = [...billForm.items];
                      next[idx].quantity = Number(e.target.value);
                      setBillForm({ ...billForm, items: next });
                    }}
                    className="col-span-2 px-2 py-2 rounded-xl bg-bg border border-border text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    value={item.price}
                    onChange={(e) => {
                      const next = [...billForm.items];
                      next[idx].price = Number(e.target.value);
                      setBillForm({ ...billForm, items: next });
                    }}
                    placeholder="₹"
                    className="col-span-2 px-2 py-2 rounded-xl bg-bg border border-border text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={0}
                value={billForm.discount}
                onChange={(e) =>
                  setBillForm({ ...billForm, discount: e.target.value })
                }
                placeholder="Discount ₹"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-xs"
              />
              <select
                value={billForm.paymentMethod}
                onChange={(e) =>
                  setBillForm({ ...billForm, paymentMethod: e.target.value })
                }
                className="px-3 py-2 rounded-xl bg-bg border border-border text-xs"
              >
                <option value="upi">UPI</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
              </select>
              <select
                value={billForm.paymentStatus}
                onChange={(e) =>
                  setBillForm({ ...billForm, paymentStatus: e.target.value })
                }
                className="px-3 py-2 rounded-xl bg-bg border border-border text-xs"
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={billForm.deductStock}
                onChange={(e) =>
                  setBillForm({ ...billForm, deductStock: e.target.checked })
                }
              />
              Deduct stock from ERP Inventory
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-primary-contrast text-sm font-semibold"
            >
              Generate Bill &amp; Invoice Link
            </button>
          </form>

          {/* Generated Bills List */}
          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">
              Generated Invoices ({invoices.length})
            </h2>
            {invoices.length === 0 ? (
              <p className="text-sm text-text-muted">No bills generated yet.</p>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto">
                {invoices.map((inv) => {
                  const link = buildInvoiceUrl(inv);
                  return (
                    <div
                      key={inv._id}
                      className="p-4 rounded-2xl bg-bg border border-border space-y-2 text-sm"
                    >
                      <div className="flex justify-between font-bold">
                        <span>{inv.invoiceNumber}</span>
                        <span className="text-primary-dark">₹{inv.total}</span>
                      </div>
                      <p className="text-xs text-text-muted">
                        {inv.customer?.name} ({inv.customer?.phone}) •{' '}
                        {inv.paymentMethod?.toUpperCase()} ({inv.paymentStatus})
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            openWhatsAppWithPhone(
                              inv.customer?.phone,
                              `Hi ${inv.customer?.name}! Thank you for shopping with SHOPPING FOR YOU.\n\nInvoice: ${inv.invoiceNumber}\nTotal: ₹${inv.total}\nView your bill: ${link}\n\nShare your 5-star feedback here: ${link}#feedback`
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Send Bill &amp; Feedback Link
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(link);
                            notify('Invoice link copied!');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy Link
                        </button>
                        <a
                          href={link}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-semibold inline-flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          </div>
        </div>
      )}

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Orders', value: stats?.totalOrders ?? 0 },
              { label: 'Total Revenue', value: `₹${stats?.totalRevenue ?? 0}` },
              { label: 'Total Products', value: stats?.totalProducts ?? 0 },
              { label: 'Customers', value: stats?.totalCustomers ?? 0 },
              { label: 'Pending Orders', value: stats?.pendingOrders ?? 0 },
              { label: 'Completed', value: stats?.completedOrders ?? 0 },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-surface rounded-2xl border border-border p-4 shadow-card"
              >
                <p className="text-xs text-text-muted">{card.label}</p>
                <p className="font-display text-2xl font-extrabold text-text-main mt-1">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-surface rounded-3xl border border-border p-6 shadow-card">
            <h2 className="font-display text-lg font-bold mb-3">
              Low Stock Products (≤ 5 units)
            </h2>
            {!stats?.lowStockProducts?.length ? (
              <p className="text-sm text-text-muted">All products are well stocked.</p>
            ) : (
              <div className="divide-y divide-border text-sm">
                {stats.lowStockProducts.map((p) => (
                  <div key={p._id} className="py-2 flex justify-between">
                    <span>{p.name}</span>
                    <span className="font-bold text-rose-600">{p.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddProduct}
            className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3 h-fit"
          >
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Product
            </h2>
            <input
              type="text"
              required
              value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
              placeholder="Product Name"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <select
              value={prodForm.category}
              onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                required
                value={prodForm.price}
                onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                placeholder="Price ₹"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
              <input
                type="number"
                value={prodForm.originalPrice}
                onChange={(e) =>
                  setProdForm({ ...prodForm, originalPrice: e.target.value })
                }
                placeholder="MRP ₹"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
              <input
                type="number"
                required
                value={prodForm.stock}
                onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                placeholder="Stock"
                className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
            </div>
            <input
              type="text"
              value={prodForm.imagesText}
              onChange={(e) =>
                setProdForm({ ...prodForm, imagesText: e.target.value })
              }
              placeholder="Image URLs (comma separated)"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-primary-dark cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Upload Image to Cloudinary
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleFileUpload(file, (url) =>
                      setProdForm((p) => ({
                        ...p,
                        imagesText: p.imagesText ? `${p.imagesText}, ${url}` : url,
                      }))
                    );
                  }
                }}
              />
            </label>
            <input
              type="text"
              value={prodForm.colorsText}
              onChange={(e) =>
                setProdForm({ ...prodForm, colorsText: e.target.value })
              }
              placeholder="Colours (e.g. Pink, Gold)"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <textarea
              rows={3}
              required
              value={prodForm.description}
              onChange={(e) =>
                setProdForm({ ...prodForm, description: e.target.value })
              }
              placeholder="Product Description"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={prodForm.isTrending}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, isTrending: e.target.checked })
                  }
                />
                Trending
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={prodForm.isNewArrival}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, isNewArrival: e.target.checked })
                  }
                />
                New Arrival
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-primary-contrast text-sm font-semibold"
            >
              Save Product
            </button>
          </form>

          <div className="lg:col-span-2 bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">
              Catalogue ({products.length})
            </h2>
            <div className="divide-y divide-border">
              {products.map((p) => (
                <div
                  key={p._id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.images?.[0]}
                      alt=""
                      className="w-11 h-11 rounded-xl object-cover bg-bg shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{p.name}</p>
                      <p className="text-xs text-text-muted">
                        ₹{p.price} • Stock: {p.stock}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p._id)}
                    className="p-2 text-text-muted hover:text-rose-600"
                    aria-label="Delete product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS & TRACKING MANAGEMENT */}
      {tab === 'orders' && (
        <div className="space-y-5">
          {/* Pending & Stage Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { id: 'pending', label: 'Pending', color: 'text-amber-600' },
              { id: 'confirmed', label: 'Confirmed', color: 'text-sky-600' },
              { id: 'packed', label: 'Packed', color: 'text-violet-600' },
              { id: 'shipped', label: 'Shipped', color: 'text-primary-dark' },
              { id: 'delivered', label: 'Delivered', color: 'text-emerald-600' },
            ].map((st) => {
              const count = orders.filter((o) => o.orderStatus === st.id).length;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    setOrderFilter((prev) => (prev === st.id ? 'all' : st.id))
                  }
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    orderFilter === st.id
                      ? 'border-primary bg-secondary-soft/50'
                      : 'border-border bg-surface shadow-card'
                  }`}
                >
                  <p className="text-xs text-text-muted">{st.label}</p>
                  <p className={`font-display text-2xl font-extrabold mt-0.5 ${st.color}`}>
                    {count}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Orders ({orders.filter((o) => orderFilter === 'all' || o.orderStatus === orderFilter).length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {['all', 'pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setOrderFilter(f)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${
                        orderFilter === f
                          ? 'bg-primary text-primary-contrast border-primary'
                          : 'bg-bg text-text-main border-border'
                      }`}
                    >
                      {f}
                    </button>
                  )
                )}
              </div>
            </div>

            {orders.filter((o) => orderFilter === 'all' || o.orderStatus === orderFilter).length === 0 ? (
              <p className="text-sm text-text-muted">No orders match this filter.</p>
            ) : (
              <div className="space-y-4">
                {orders
                  .filter((o) => orderFilter === 'all' || o.orderStatus === orderFilter)
                  .map((ord) => {
                    const trackUrl = `${window.location.origin}/track-order?orderNumber=${encodeURIComponent(
                      ord.orderNumber
                    )}&contact=${encodeURIComponent(ord.customer?.phone || ord.customer?.email || '')}`;
                    return (
                      <div
                        key={ord._id}
                        className="p-4 rounded-2xl bg-bg border border-border space-y-3 text-sm"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div>
                            <p className="font-bold">
                              {ord.orderNumber} — ₹{ord.total}{' '}
                              <span className="ml-2 px-2 py-0.5 rounded-full bg-surface border border-border text-[11px] uppercase">
                                {ord.orderStatus}
                              </span>
                            </p>
                            <p className="text-xs text-text-muted mt-0.5">
                              {ord.customer?.name} ({ord.customer?.phone}) •{' '}
                              {ord.shippingAddress?.city}, {ord.shippingAddress?.pincode}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={ord.orderStatus}
                              onChange={(e) =>
                                handleUpdateOrder(ord._id, { orderStatus: e.target.value })
                              }
                              className="px-3 py-1.5 rounded-xl bg-surface border border-border text-xs font-semibold"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="packed">Packed</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            <select
                              value={ord.paymentStatus}
                              onChange={(e) =>
                                handleUpdateOrder(ord._id, { paymentStatus: e.target.value })
                              }
                              className="px-3 py-1.5 rounded-xl bg-surface border border-border text-xs font-semibold"
                            >
                              <option value="pending">Payment Pending</option>
                              <option value="paid">Paid</option>
                              <option value="failed">Failed</option>
                              <option value="refunded">Refunded</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                openWhatsAppWithPhone(
                                  ord.customer?.phone,
                                  `Hi ${ord.customer?.name}! Update on your SHOPPING FOR YOU order ${ord.orderNumber}:\nStatus: ${ord.orderStatus.toUpperCase()}${
                                    ord.trackingNumber
                                      ? `\nTracking: ${ord.trackingProvider || 'Courier'} - ${ord.trackingNumber}`
                                      : ''
                                  }\nTrack live here: ${trackUrl}`
                                )
                              }
                              className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> Notify on WhatsApp
                            </button>
                          </div>
                        </div>

                        {/* Tracking Provider, Tracking ID & Status Note */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const fd = new FormData(e.currentTarget);
                            handleUpdateOrder(ord._id, {
                              trackingProvider: fd.get('trackingProvider'),
                              trackingNumber: fd.get('trackingNumber'),
                              statusNote: fd.get('statusNote'),
                            });
                          }}
                          className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-border"
                        >
                          <input
                            type="text"
                            name="trackingProvider"
                            defaultValue={ord.trackingProvider || ''}
                            placeholder="Courier (e.g. Delhivery)"
                            className="px-3 py-1.5 rounded-xl bg-surface border border-border text-xs"
                          />
                          <input
                            type="text"
                            name="trackingNumber"
                            defaultValue={ord.trackingNumber || ''}
                            placeholder="Tracking Number"
                            className="px-3 py-1.5 rounded-xl bg-surface border border-border text-xs"
                          />
                          <input
                            type="text"
                            name="statusNote"
                            defaultValue={ord.statusNote || ''}
                            placeholder="Order update note..."
                            className="px-3 py-1.5 rounded-xl bg-surface border border-border text-xs"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-xl bg-primary text-primary-contrast text-xs font-semibold"
                          >
                            Save Tracking Info
                          </button>
                        </form>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REELS */}
      {tab === 'reels' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddReel}
            className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3 h-fit"
          >
            <h2 className="font-display text-lg font-bold">Add Instagram Reel</h2>
            <input
              type="text"
              required
              value={reelForm.title}
              onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
              placeholder="Reel Title"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <input
              type="url"
              value={reelForm.reelUrl}
              onChange={(e) => setReelForm({ ...reelForm, reelUrl: e.target.value })}
              placeholder="Instagram Reel URL"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <input
              type="url"
              value={reelForm.videoUrl}
              onChange={(e) => setReelForm({ ...reelForm, videoUrl: e.target.value })}
              placeholder="Authorized Video URL (Optional)"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <input
              type="url"
              required
              value={reelForm.thumbnail}
              onChange={(e) => setReelForm({ ...reelForm, thumbnail: e.target.value })}
              placeholder="Thumbnail Image URL"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <select
              multiple
              value={reelForm.productIds}
              onChange={(e) =>
                setReelForm({
                  ...reelForm,
                  productIds: Array.from(e.target.selectedOptions, (o) => o.value),
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs h-28"
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} (₹{p.price})
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-primary text-primary-contrast text-sm font-semibold"
            >
              Publish Reel
            </button>
          </form>

          <div className="lg:col-span-2 bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">Reels ({reels.length})</h2>
            <div className="divide-y divide-border">
              {reels.map((r) => (
                <div key={r._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm">{r.title}</p>
                    <p className="text-xs text-text-muted">
                      {r.isPublished ? 'Published' : 'Unpublished'} •{' '}
                      {r.products?.length || 0} linked products
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.put(`/admin/reels/${r._id}`, {
                          isPublished: !r.isPublished,
                        });
                        loadAdminData();
                        refreshStore();
                      }}
                      className="px-3 py-1 rounded-lg bg-bg border border-border text-xs"
                    >
                      {r.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/admin/reels/${r._id}`);
                        loadAdminData();
                        refreshStore();
                      }}
                      className="p-1.5 text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.post('/categories', catForm);
              setCatForm({ name: '', image: '', description: '' });
              notify('Category created.');
              refreshStore();
            }}
            className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3 h-fit"
          >
            <h2 className="font-display text-lg font-bold">Add Category</h2>
            <input
              type="text"
              required
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              placeholder="Category Name"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <input
              type="url"
              value={catForm.image}
              onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
              placeholder="Image URL"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-contrast text-sm font-semibold"
            >
              Create Category
            </button>
          </form>

          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-2">
            <h2 className="font-display text-lg font-bold">Categories</h2>
            {categories.map((c) => (
              <div key={c.slug} className="flex justify-between py-2 border-b border-border text-sm">
                <span>{c.name}</span>
                <span className="text-xs text-text-muted">{c.slug}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUPONS & BANNERS */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-4">
            <h2 className="font-display text-lg font-bold">Coupons</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.post('/admin/coupons', couponForm);
                setCouponForm({ code: '', type: 'percentage', value: 10, minOrderAmount: 0 });
                notify('Coupon added.');
                loadAdminData();
              }}
              className="space-y-2"
            >
              <input
                type="text"
                required
                value={couponForm.code}
                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                placeholder="Code (e.g. WELCOME10)"
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm uppercase"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={couponForm.type}
                  onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
                >
                  <option value="percentage">Percentage %</option>
                  <option value="fixed">Fixed ₹</option>
                </select>
                <input
                  type="number"
                  required
                  value={couponForm.value}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, value: Number(e.target.value) })
                  }
                  placeholder="Value"
                  className="px-3 py-2 rounded-xl bg-bg border border-border text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-primary-contrast text-xs font-semibold"
              >
                Create Coupon
              </button>
            </form>
            <div className="divide-y divide-border text-sm">
              {coupons.map((c) => (
                <div key={c._id} className="py-2 flex justify-between">
                  <span className="font-bold">{c.code}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.delete(`/admin/coupons/${c._id}`);
                      loadAdminData();
                    }}
                    className="text-rose-600 text-xs"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-4">
            <h2 className="font-display text-lg font-bold">Banners</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.post('/admin/banners', bannerForm);
                setBannerForm({ title: '', subtitle: '', imageUrl: '', linkUrl: '/shop' });
                notify('Banner added.');
                loadAdminData();
              }}
              className="space-y-2"
            >
              <input
                type="text"
                required
                value={bannerForm.title}
                onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                placeholder="Banner Title"
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
              <input
                type="url"
                required
                value={bannerForm.imageUrl}
                onChange={(e) => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
                placeholder="Banner Image URL"
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-primary-contrast text-xs font-semibold"
              >
                Add Banner
              </button>
            </form>
            <div className="divide-y divide-border text-sm">
              {banners.map((b) => (
                <div key={b._id} className="py-2 flex justify-between">
                  <span>{b.title}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.delete(`/admin/banners/${b._id}`);
                      loadAdminData();
                    }}
                    className="text-rose-600 text-xs"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REVIEWS & NEWSLETTER */}
      {tab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">
              Customer Reviews ({reviews.length})
            </h2>
            {reviews.map((rev) => (
              <div key={rev._id} className="p-3 rounded-xl bg-bg border border-border space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="font-bold">{rev.userName} ({rev.rating}★)</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.put(`/admin/reviews/${rev._id}`, {
                          isApproved: !rev.isApproved,
                        });
                        loadAdminData();
                      }}
                      className="text-xs px-2 py-1 rounded bg-surface border border-border inline-flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      {rev.isApproved ? 'Approved' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/admin/reviews/${rev._id}`);
                        loadAdminData();
                      }}
                      className="text-xs text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-xs text-text-muted">{rev.comment}</p>
              </div>
            ))}
          </div>

          <div className="bg-surface rounded-3xl border border-border p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold">
              Newsletter Subscribers ({subscribers.length})
            </h2>
            <div className="divide-y divide-border text-sm">
              {subscribers.map((s) => (
                <div key={s._id} className="py-2">
                  {s.email}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN-ONLY PLATFORM CATALOGUE */}
      {tab === 'catalogue' && <AdminCatalogueView />}

      {/* CELEBRATION FESTIVAL ANIMATIONS */}
      {tab === 'celebration' && (
        <div className="bg-surface rounded-3xl border border-border p-6 shadow-card space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-text-main flex items-center gap-2">
                <PartyPopper className="w-5 h-5 text-primary-dark" />
                Festival &amp; Celebration Mode
              </h2>
              <p className="text-xs sm:text-sm text-text-muted mt-0.5">
                Enable a festival background animation across the storefront, or select None for normal view.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveSettings}
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-contrast text-xs sm:text-sm font-semibold"
            >
              Save Celebration Setting
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'none', name: 'None (Normal View)', emoji: '✨', desc: 'Clean normal storefront' },
              { id: 'diwali', name: 'Diwali', emoji: '🪔🚀', desc: 'Rockets, fireworks & diyas' },
              { id: 'pongal', name: 'Pongal', emoji: '🎋🍯', desc: 'Sugarcane, pot & sunbeams' },
              { id: 'new-year', name: 'New Year', emoji: '🎊🥳', desc: 'Celebration confetti & sparkles' },
              { id: 'christmas', name: 'Christmas', emoji: '❄️🎅', desc: 'Snowfall & Santa sleigh' },
              { id: 'bakrid', name: 'Bakrid / Eid', emoji: '🌙🕌', desc: 'Crescent moon & twinkling stars' },
              { id: 'easter', name: 'Easter', emoji: '⛪🥚', desc: 'Church, cross & pastel blooms' },
              { id: 'holi', name: 'Holi', emoji: '🎨🌈', desc: 'Colourful gulal splashes' },
            ].map((fest) => {
              const active = (storeForm.appearance?.celebration || 'none') === fest.id;
              return (
                <button
                  key={fest.id}
                  type="button"
                  onClick={() => updateAppearance('celebration', fest.id)}
                  className={`p-4 rounded-2xl border text-left transition-all space-y-2 ${
                    active
                      ? 'border-primary bg-secondary-soft/60 ring-2 ring-primary/20'
                      : 'border-border bg-bg hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{fest.emoji}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active
                          ? 'bg-primary text-primary-contrast'
                          : 'bg-surface text-text-muted border border-border'
                      }`}
                    >
                      {active ? 'Enabled' : 'Enable'}
                    </span>
                  </div>
                  <div>
                    <p className="font-display font-bold text-sm text-text-main">
                      {fest.name}
                    </p>
                    <p className="text-[11px] text-text-muted">{fest.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SETTINGS & THEME */}
      {tab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-surface rounded-3xl border border-border p-6 shadow-card space-y-4">
            <h2 className="font-display text-lg font-bold">Theme Customization</h2>
            <ThemeSelector variant="grid" />
          </div>

          <form
            onSubmit={handleSaveSettings}
            className="bg-surface rounded-3xl border border-border p-6 shadow-card space-y-6"
          >
            {/* Navbar & Card Shape Controls */}
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">
                Navbar &amp; Card Appearance (Live Preview)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-text-muted block mb-2">
                    Navbar Style
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'classic', label: 'Classic Sticky' },
                      { id: 'floating', label: 'Floating Pill' },
                      { id: 'centered', label: 'Centered Logo' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateAppearance('navbarStyle', opt.id)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                          (storeForm.appearance?.navbarStyle || 'classic') === opt.id
                            ? 'border-primary bg-secondary-soft/60 text-primary-dark'
                            : 'border-border bg-bg text-text-main'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted block mb-2">
                    Product Card Shape (8 Choices)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'square', label: 'Square', radius: '0px' },
                      { id: 'sharp', label: 'Sharp', radius: '5px' },
                      { id: 'soft', label: 'Soft', radius: '10px' },
                      { id: 'rounded', label: 'Rounded', radius: '16px' },
                      { id: 'smooth', label: 'Smooth', radius: '22px' },
                      { id: 'pill', label: 'Extra Round', radius: '28px' },
                      { id: 'leaf', label: 'Leaf', radius: '20px 4px 20px 4px' },
                      { id: 'arch', label: 'Arch', radius: '22px 22px 6px 6px' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateAppearance('cardShape', opt.id)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-2 ${
                          (storeForm.appearance?.cardShape || 'rounded') === opt.id
                            ? 'border-primary bg-secondary-soft/60 text-primary-dark'
                            : 'border-border bg-bg text-text-main'
                        }`}
                      >
                        <span
                          className="w-4 h-4 border-2 border-primary-dark shrink-0"
                          style={{ borderRadius: opt.radius }}
                        />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted block mb-2">
                    Category Card Shape (8 Choices)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'square', label: 'Square', radius: '0px' },
                      { id: 'sharp', label: 'Sharp', radius: '5px' },
                      { id: 'soft', label: 'Soft', radius: '10px' },
                      { id: 'rounded', label: 'Rounded', radius: '16px' },
                      { id: 'smooth', label: 'Smooth', radius: '22px' },
                      { id: 'pill', label: 'Extra Round', radius: '28px' },
                      { id: 'leaf', label: 'Leaf', radius: '20px 4px 20px 4px' },
                      { id: 'circle', label: 'Circle', radius: '9999px' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateAppearance('categoryShape', opt.id)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-2 ${
                          (storeForm.appearance?.categoryShape || 'rounded') === opt.id
                            ? 'border-primary bg-secondary-soft/60 text-primary-dark'
                            : 'border-border bg-bg text-text-main'
                        }`}
                      >
                        <span
                          className="w-4 h-4 border-2 border-primary-dark shrink-0"
                          style={{ borderRadius: opt.radius }}
                        />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted block mb-2">
                    Customer Review Display Rule
                  </label>
                  <select
                    value={String(storeForm.reviewSettings?.autoApproveMinRating ?? 4)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setStoreForm({
                        ...storeForm,
                        reviewSettings: {
                          minDisplayRating: val >= 6 ? 1 : val,
                          autoApproveMinRating: val,
                        },
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-xs sm:text-sm"
                  >
                    <option value="4">Auto-display 4★ &amp; 5★ reviews on Storefront</option>
                    <option value="5">Auto-display 5★ reviews only</option>
                    <option value="6">Manual Admin approval for all reviews</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted block mb-2">
                    Background Jhumka, Kolam &amp; Flower Animations
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateAppearance(
                        'showDecorativeAnimations',
                        storeForm.appearance?.showDecorativeAnimations === false
                      )
                    }
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors flex items-center justify-between ${
                      storeForm.appearance?.showDecorativeAnimations !== false
                        ? 'border-primary bg-secondary-soft/60 text-primary-dark'
                        : 'border-border bg-bg text-text-muted'
                    }`}
                  >
                    <span>
                      {storeForm.appearance?.showDecorativeAnimations !== false
                        ? 'ON — Jhumkas, Chains, Kolam & Flowers Active'
                        : 'OFF — Clean Minimal Background'}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] ${
                        storeForm.appearance?.showDecorativeAnimations !== false
                          ? 'bg-primary text-primary-contrast'
                          : 'bg-border text-text-main'
                      }`}
                    >
                      {storeForm.appearance?.showDecorativeAnimations !== false
                        ? 'ON'
                        : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Deal of the Day & Hero Badge */}
            <div className="pt-4 border-t border-border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold">
                  Hero Carousel, Deal of the Day &amp; Highlight
                </h2>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={storeForm.heroCarousel?.enabled !== false}
                      onChange={(e) => {
                        const next = {
                          ...storeForm,
                          heroCarousel: {
                            ...(storeForm.heroCarousel || {}),
                            enabled: e.target.checked,
                          },
                        };
                        setStoreForm(next);
                        setSettings(next);
                      }}
                    />
                    Hero Carousel Background
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={storeForm.dealOfTheDay?.enabled !== false}
                      onChange={(e) =>
                        setStoreForm({
                          ...storeForm,
                          dealOfTheDay: {
                            ...(storeForm.dealOfTheDay || {}),
                            enabled: e.target.checked,
                          },
                        })
                      }
                    />
                    Show Deal of the Day
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-text-muted block mb-1">
                  Hero Carousel Banner Image URLs (comma separated)
                </label>
                <input
                  type="text"
                  value={(storeForm.heroCarousel?.slides || [])
                    .map((s) => s.imageUrl)
                    .join(', ')}
                  onChange={(e) => {
                    const slides = e.target.value
                      .split(',')
                      .map((u) => u.trim())
                      .filter(Boolean)
                      .map((imageUrl) => ({ imageUrl, caption: '' }));
                    const next = {
                      ...storeForm,
                      heroCarousel: {
                        ...(storeForm.heroCarousel || {}),
                        slides,
                      },
                    };
                    setStoreForm(next);
                    setSettings(next);
                  }}
                  placeholder="https://... , https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted">
                    Hero Price Badge
                  </label>
                  <input
                    type="text"
                    value={storeForm.heroPriceBadge ?? 'Price starts from ₹10 onwards'}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, heroPriceBadge: e.target.value })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">
                    Deal Section Title
                  </label>
                  <input
                    type="text"
                    value={storeForm.dealOfTheDay?.title || 'Deal of the Day'}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        dealOfTheDay: {
                          ...(storeForm.dealOfTheDay || {}),
                          title: e.target.value,
                        },
                      })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">
                    Deal Section Subtitle
                  </label>
                  <input
                    type="text"
                    value={storeForm.dealOfTheDay?.subtitle || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        dealOfTheDay: {
                          ...(storeForm.dealOfTheDay || {}),
                          subtitle: e.target.value,
                        },
                      })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-text-muted block mb-1">
                  Select Deal of the Day Products (Ctrl/Cmd + Click for multiple)
                </label>
                <select
                  multiple
                  value={(storeForm.dealOfTheDay?.productIds || []).map((id) =>
                    String(id?._id || id)
                  )}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      dealOfTheDay: {
                        ...(storeForm.dealOfTheDay || {}),
                        productIds: Array.from(
                          e.target.selectedOptions,
                          (o) => o.value
                        ),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs h-28"
                >
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} — ₹{p.price}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-border space-y-4">
              <h2 className="font-display text-lg font-bold">Store Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted">Instagram Followers Display</label>
                  <input
                    type="text"
                    value={storeForm.instagramFollowers || ''}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, instagramFollowers: e.target.value })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">WhatsApp Business Number</label>
                  <input
                    type="text"
                    value={storeForm.whatsappNumber || ''}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, whatsappNumber: e.target.value })
                    }
                    placeholder="e.g. 9198XXXXXXXX"
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">Support Email</label>
                  <input
                    type="email"
                    value={storeForm.supportEmail || ''}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, supportEmail: e.target.value })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    checked={storeForm.codEnabled !== false}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, codEnabled: e.target.checked })
                    }
                  />
                  <span className="text-sm font-medium">Enable Cash on Delivery (COD)</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border space-y-4">
              <h2 className="font-display text-lg font-bold">
                About Us &amp; Owner Profile
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted">Owner Name</label>
                  <input
                    type="text"
                    value={storeForm.aboutProfile?.ownerName || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          ownerName: e.target.value,
                        },
                      })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">Owner Role / Title</label>
                  <input
                    type="text"
                    value={storeForm.aboutProfile?.ownerRole || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          ownerRole: e.target.value,
                        },
                      })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-text-muted">Owner Photo URL</label>
                  <input
                    type="url"
                    value={storeForm.aboutProfile?.ownerImage || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          ownerImage: e.target.value,
                        },
                      })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-text-muted">Store Story</label>
                  <textarea
                    rows={2}
                    value={storeForm.aboutProfile?.storeStory || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          storeStory: e.target.value,
                        },
                      })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-text-muted">Owner Bio / Message</label>
                  <textarea
                    rows={2}
                    value={storeForm.aboutProfile?.ownerBio || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          ownerBio: e.target.value,
                        },
                      })
                    }
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">Trusted Customers (e.g. 50,000+)</label>
                  <input
                    type="text"
                    value={storeForm.aboutProfile?.trustedCustomers || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          trustedCustomers: e.target.value,
                        },
                      })
                    }
                    placeholder="Leave blank if not configured"
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">Products Delivered (e.g. 1L+)</label>
                  <input
                    type="text"
                    value={storeForm.aboutProfile?.productsSold || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          productsSold: e.target.value,
                        },
                      })
                    }
                    placeholder="Leave blank if not configured"
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-text-muted">Years of Experience (e.g. 5+ Years)</label>
                  <input
                    type="text"
                    value={storeForm.aboutProfile?.experienceYears || ''}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        aboutProfile: {
                          ...(storeForm.aboutProfile || {}),
                          experienceYears: e.target.value,
                        },
                      })
                    }
                    placeholder="Leave blank if not configured"
                    className="w-full mt-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-primary text-primary-contrast text-sm font-semibold"
            >
              Save Store Settings
            </button>
          </form>
        </div>
      )}
        </main>
      </div>
    </div>
  );
}
