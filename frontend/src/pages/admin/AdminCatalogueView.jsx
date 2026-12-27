import {
  BookOpen,
  Sparkles,
  TrendingUp,
  Palette,
  Film,
  ShoppingBag,
  BarChart3,
  Heart,
  Boxes,
  Users,
  Receipt,
  Truck,
  PartyPopper,
  MessageCircle,
  Printer,
  CheckCircle2,
} from 'lucide-react';

const STOREFRONT_FEATURES = [
  {
    icon: Palette,
    title: '10 Live Colour Themes + Shape Customizer',
    desc: 'Instant theme switching (Pink Blossom default + 9 themes), 3 Navbar layouts, 8 Product Card shapes, and 8 Category Card shapes controlled from Admin.',
  },
  {
    icon: Film,
    title: 'Instagram Reels Shopping',
    desc: 'Auto-scrolling vertical Reels gallery using official Instagram embeds, browser-safe playback, and direct "Shop Now" product tagging.',
  },
  {
    icon: ShoppingBag,
    title: 'Smart Catalogue, Search & Checkout',
    desc: 'Dedicated Shop & Search pages, 2×2 mobile 4-per-swipe grids, Recently Viewed, Quick View, Pincode Delivery Checker, and 5-step Razorpay / COD checkout.',
  },
  {
    icon: Truck,
    title: 'Live Order Tracking & WhatsApp Care',
    desc: 'Customers can track orders anytime via /track-order (Pending → Confirmed → Packed → Shipped → Delivered) and message Admin on WhatsApp in one tap.',
  },
  {
    icon: PartyPopper,
    title: 'Festival Celebration Animations',
    desc: 'Switchable vector SVG background animations for Diwali, Pongal, Christmas, New Year, Bakrid, Easter, Holi, or None (Normal View).',
  },
];

const ADMIN_MODULES = [
  {
    icon: BarChart3,
    title: 'Sales & Revenue Analytics',
    desc: 'Track online revenue, local POS bill revenue, order status breakdown, payment method split, and top-selling products.',
  },
  {
    icon: Heart,
    title: 'Wishlist Demand & Instant Discounts',
    desc: 'See exactly how many customers wishlisted each product and apply targeted discounts (-10%, -15%, -20%, or custom %) in one click.',
  },
  {
    icon: Boxes,
    title: 'ERP Inventory Management',
    desc: 'Monitor total SKUs, stock valuation, low-stock alerts, and perform instant +5 / -1 stock adjustments.',
  },
  {
    icon: Users,
    title: 'CRM Customer Directory + WhatsApp',
    desc: 'Unified customer list with phone numbers, total orders, and lifetime spend — plus one-click WhatsApp outreach using custom templates.',
  },
  {
    icon: Receipt,
    title: 'Local / POS Bill & Invoice Generator',
    desc: 'Tap products to build walk-in/WhatsApp bills, auto-deduct ERP stock, and send a clickable Invoice + 5-Star Feedback link directly on WhatsApp.',
  },
  {
    icon: MessageCircle,
    title: 'Automated 5-Star Review Curation',
    desc: 'Collect 1–5 star feedback from invoice links and configure Admin rules to auto-publish 4★/5★ reviews to the storefront.',
  },
];

const GROWTH_PILLARS = [
  {
    title: 'Convert Instagram Reach into Direct Sales',
    detail:
      'Bridge @shopping_for_you_001 (813K+ community) directly to checkout through shoppable Reels and "Watch It. Love It. Shop It." product links.',
  },
  {
    title: 'Turn Wishlist Interest into Orders',
    detail:
      'Use Wishlist Demand Analytics to identify high-interest products and trigger targeted discounts that nudge undecided shoppers to buy.',
  },
  {
    title: 'Unify Online + Offline Local Billing',
    detail:
      'Generate professional digital bills for walk-in or WhatsApp orders in seconds, keep ERP inventory accurate, and capture 5-star reviews automatically.',
  },
  {
    title: 'Increase Average Order Value (AOV)',
    detail:
      'Cart & Checkout Add-on Suggestions, Deal of the Day, Special Collections (Under ₹49/₹99/₹199/₹299), and coupon codes encourage larger baskets.',
  },
  {
    title: 'Boost Retention & Trust',
    detail:
      'Transparent Order Tracking, instant WhatsApp support, verified reviews, and festive Celebration themes create a memorable, trustworthy shopping experience.',
  },
];

export default function AdminCatalogueView() {
  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-primary to-primary-dark text-primary-contrast rounded-3xl p-6 sm:p-8 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" /> Internal Platform Catalogue
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
            SHOPPING FOR YOU — Complete Feature &amp; Growth Catalogue
          </h2>
          <p className="text-xs sm:text-sm opacity-90 max-w-2xl">
            Private Admin reference guide summarizing every storefront capability,
            back-office module, and how each feature drives business growth.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-5 py-2.5 rounded-full bg-white text-primary-dark text-xs sm:text-sm font-bold inline-flex items-center gap-2 shrink-0 self-start sm:self-center shadow-sm hover:scale-105 transition-transform print:hidden"
        >
          <Printer className="w-4 h-4" /> Print / Save PDF
        </button>
      </div>

      {/* Section 1: Storefront Features */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary-dark" />
          <h3 className="font-display text-xl font-bold text-text-main">
            1. What&apos;s Included in the Customer Storefront
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STOREFRONT_FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-surface rounded-2xl border border-border p-5 shadow-card space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary-soft text-primary-dark flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-base text-text-main">
                  {f.title}
                </h4>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Admin Dashboard Modules */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary-dark" />
          <h3 className="font-display text-xl font-bold text-text-main">
            2. What&apos;s Included in the Admin Dashboard
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ADMIN_MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                className="bg-surface rounded-2xl border border-border p-5 shadow-card space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary-soft text-primary-dark flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-base text-text-main">
                  {m.title}
                </h4>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  {m.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: How This Grows Their Business */}
      <section className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary-dark" />
          <h3 className="font-display text-xl font-bold text-text-main">
            3. How This Platform Grows Your Business
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GROWTH_PILLARS.map((g) => (
            <div
              key={g.title}
              className="p-4 rounded-2xl bg-bg border border-border flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-display font-bold text-sm text-text-main">
                  {g.title}
                </h4>
                <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
                  {g.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
