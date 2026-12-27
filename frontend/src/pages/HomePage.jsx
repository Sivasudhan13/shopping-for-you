import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Instagram,
  ArrowRight,
  Sparkles,
  Play,
  ShoppingBag,
  ExternalLink,
  Mail,
  CheckCircle2,
  Star,
  ChevronLeft,
  ChevronRight,
  Images,
  LayoutGrid,
  Truck,
  ShieldCheck,
  Palette,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';
import ThemeSelector from '../components/common/ThemeSelector';
import ReelEmbedModal, {
  getInstagramEmbedUrl,
} from '../components/common/ReelEmbedModal';
import {
  FloralVineDivider,
  KolamMandala,
} from '../components/common/DecorativeBackdrop';
import { getRecentlyViewed } from '../utils/recentlyViewed';
import api from '../services/api';

const PRICE_COLLECTIONS = [
  { label: 'Under ₹49', maxPrice: 49 },
  { label: 'Under ₹99', maxPrice: 99 },
  { label: 'Under ₹199', maxPrice: 199 },
  { label: 'Under ₹299', maxPrice: 299 },
];

function ProductSectionTrack({ items, onQuickView }) {
  if (!items || items.length === 0) return null;

  // Group into balanced chunks of 4 for mobile 2x2 horizontal swipe pages
  const mobileChunks = [];
  if (items.length <= 4) {
    mobileChunks.push(items);
  } else {
    for (let i = 0; i < items.length; i += 4) {
      const slice = items.slice(i, i + 4);
      // Fill remaining slots so the final swipe slide stays a balanced 4-card 2x2 grid
      let fillIdx = 0;
      while (slice.length < 4) {
        slice.push(items[fillIdx % items.length]);
        fillIdx += 1;
      }
      mobileChunks.push(slice);
    }
  }

  return (
    <>
      {/* Mobile: 4 products (2x2) per horizontal swipe */}
      <div
        style={{ WebkitOverflowScrolling: 'touch' }}
        className="sm:hidden flex overflow-x-auto snap-x snap-mandatory gap-3 pb-3 no-scrollbar touch-pan-x"
      >
        {mobileChunks.map((chunk, idx) => (
          <div
            key={idx}
            className="w-[90vw] shrink-0 snap-start grid grid-cols-2 gap-2.5"
          >
            {chunk.map((product, pIdx) => (
              <ProductCard
                key={`${product._id}-${idx}-${pIdx}`}
                product={product}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Tablet & Desktop: smooth horizontal card scroll */}
      <div
        style={{ WebkitOverflowScrolling: 'touch' }}
        className="hidden sm:flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 no-scrollbar touch-pan-x"
      >
        {items.map((product) => (
          <div
            key={product._id}
            className="w-[230px] md:w-[250px] shrink-0 snap-start"
          >
            <ProductCard product={product} onQuickView={onQuickView} />
          </div>
        ))}
      </div>
    </>
  );
}

const sectionReveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: 'easeOut' },
};

function AutoPlayCollageSlot({ reel, aspectClass, fallbackIndex }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [inView, setInView] = useState(true);
  const embedUrl = reel ? getInstagramEmbedUrl(reel.reelUrl) : null;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    if (inView) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [inView, reel?.videoUrl]);

  return (
    <div
      ref={containerRef}
      className={`rounded-3xl overflow-hidden border border-border bg-black relative ${aspectClass}`}
    >
      {reel?.videoUrl ? (
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.thumbnail}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      ) : embedUrl ? (
        <iframe
          src={`${embedUrl}?autoplay=1&muted=1`}
          title={reel?.title || `Instagram Reel ${fallbackIndex}`}
          className="w-full h-full border-0 bg-black"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <img
          src={
            reel?.thumbnail ||
            'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=80'
          }
          alt={reel?.title || 'SHOPPING FOR YOU'}
          className="w-full h-full object-cover"
        />
      )}
    </div>
  );
}

export default function HomePage() {
  const {
    settings,
    categories,
    products,
    reels,
    reviews,
    usingDemoData,
  } = useStore();
  const { addToCart } = useCart();

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [activeReel, setActiveReel] = useState(null);
  const [hoveredReelKey, setHoveredReelKey] = useState(null);
  const [recentlyViewed] = useState(() => getRecentlyViewed());
  const [activeCollectionTab, setActiveCollectionTab] = useState('All');
  const [collectionMaxPrice, setCollectionMaxPrice] = useState(500);
  const [showCarouselHero, setShowCarouselHero] = useState(
    settings?.heroCarousel?.enabled !== false
  );
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [reelsPaused, setReelsPaused] = useState(false);
  const reelsTrackRef = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState({
    loading: false,
    message: '',
    error: '',
  });

  const heroSlides = useMemo(() => {
    const configured = settings?.heroCarousel?.slides;
    if (Array.isArray(configured) && configured.length > 0) {
      return configured;
    }
    return [
      {
        imageUrl:
          'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1400&q=80',
        caption: 'Trendy Jewellery & Jhumkas',
      },
      {
        imageUrl:
          'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=80',
        caption: 'Everyday Cosmetics & Beauty',
      },
      {
        imageUrl:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1400&q=80',
        caption: 'Signature Perfumes & Gifts',
      },
    ];
  }, [settings?.heroCarousel?.slides]);

  useEffect(() => {
    setShowCarouselHero(settings?.heroCarousel?.enabled !== false);
  }, [settings?.heroCarousel?.enabled]);

  useEffect(() => {
    if (!showCarouselHero || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [showCarouselHero, heroSlides.length]);

  // Continuous horizontal auto-scroll for Reels (pauses on hover/touch)
  useEffect(() => {
    const el = reelsTrackRef.current;
    if (!el || reelsPaused || reels.length === 0) return;

    let rafId;
    const step = () => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft += 0.6;
        if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 2) {
          el.scrollLeft = 0;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reelsPaused, reels.length]);

  const trendingProducts = useMemo(
    () => products.filter((p) => p.isTrending),
    [products]
  );

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNewArrival),
    [products]
  );

  const bestSellers = useMemo(
    () =>
      [...products]
        .filter((p) => Number(p.soldCount || 0) > 0)
        .sort((a, b) => Number(b.soldCount || 0) - Number(a.soldCount || 0))
        .slice(0, 8),
    [products]
  );

  const dealProducts = useMemo(() => {
    const ids = settings?.dealOfTheDay?.productIds || [];
    if (ids.length > 0) {
      const matched = products.filter((p) =>
        ids.some((id) => String(id?._id || id) === String(p._id))
      );
      if (matched.length > 0) return matched;
    }
    return products.slice(0, 6);
  }, [products, settings?.dealOfTheDay?.productIds]);

  const specialCollectionProducts = useMemo(() => {
    let list = products;
    if (activeCollectionTab === 'Trending Jewellery') {
      list = products.filter((p) =>
        ['earrings-jhumkas', 'jewellery'].includes(p.category)
      );
    } else if (activeCollectionTab === 'Everyday Beauty Essentials') {
      list = products.filter((p) =>
        ['cosmetics', 'beauty-products', 'perfumes'].includes(p.category)
      );
    } else if (activeCollectionTab === 'Gift Collections') {
      list = products.filter((p) => p.category === 'gifts');
    } else {
      const priceMatch = PRICE_COLLECTIONS.find(
        (c) => c.label === activeCollectionTab
      );
      if (priceMatch) {
        list = products.filter((p) => Number(p.price) <= priceMatch.maxPrice);
      }
    }
    return list.filter((p) => Number(p.price) <= Number(collectionMaxPrice));
  }, [products, activeCollectionTab, collectionMaxPrice]);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus({ loading: true, message: '', error: '' });
    try {
      await api.post('/newsletter/subscribe', { email: newsletterEmail.trim() });
      setNewsletterStatus({
        loading: false,
        message: 'Thank you for subscribing to SHOPPING FOR YOU!',
        error: '',
      });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({
        loading: false,
        message: '',
        error: err.message || 'Could not subscribe right now.',
      });
    }
  };

  return (
    <div className="overflow-x-hidden">
      {usingDemoData && (
        <div className="bg-secondary-soft/70 border-b border-border px-4 py-2 text-center text-xs text-text-main">
          <span className="font-semibold">Preview Mode:</span> Showing sample
          demo products. Connect MongoDB and add your store inventory in Admin
          to display live products.
        </div>
      )}

      {/* B. CLEAN SPLIT HERO SECTION (Words Left, Full Visual Banner Carousel / Collage Right) */}
      <section className="relative bg-gradient-to-br from-secondary-soft/55 via-bg to-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setShowCarouselHero((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border shadow-sm text-xs font-semibold text-text-main hover:border-primary transition-colors"
            aria-pressed={showCarouselHero}
          >
            {showCarouselHero ? (
              <>
                <LayoutGrid strokeWidth={2.2} className="w-3.5 h-3.5 text-primary-dark" />
                <span>Classic Collage</span>
              </>
            ) : (
              <>
                <Images strokeWidth={2.2} className="w-3.5 h-3.5 text-primary-dark" />
                <span>Banner Carousel</span>
              </>
            )}
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT: Clean Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface border border-border shadow-sm text-xs font-semibold text-primary-dark">
                <Sparkles strokeWidth={2.2} className="w-3.5 h-3.5" />
                {settings?.tagline || 'Your Style, Your Choice!'}
              </span>

              {(settings?.heroPriceBadge || 'Price starts from ₹10 onwards') && (
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-primary text-primary-contrast shadow-sm text-xs font-bold">
                  {settings?.heroPriceBadge || 'Price starts from ₹10 onwards'}
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-text-main leading-[1.08]">
              <span className="text-primary-dark">SHOPPING FOR YOU</span>
              <span className="block text-xl sm:text-2xl font-bold text-text-main mt-2">
                Watch It. Love It. Shop It.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-text-muted leading-relaxed">
              Discover trendy collections and everyday favourites — from
              jhumkas, jewellery &amp; hair accessories to cosmetics, perfumes,
              watches &amp; curated gifts.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/shop"
                className="px-7 py-3.5 rounded-full bg-primary hover:bg-primary-dark text-primary-contrast font-semibold text-sm shadow-soft transition-all inline-flex items-center gap-2"
              >
                SHOP NOW <ArrowRight strokeWidth={2.2} className="w-4 h-4" />
              </Link>
              <Link
                to="/reels"
                className="px-6 py-3.5 rounded-full bg-surface border border-border hover:border-primary text-text-main font-semibold text-sm transition-all inline-flex items-center gap-2"
              >
                EXPLORE COLLECTION
              </Link>
            </div>
          </motion.div>

          {/* RIGHT: Full Visual Carousel Banner OR 2x2 Collage */}
          <div className="lg:col-span-7">
            {showCarouselHero ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="relative aspect-[16/10] sm:aspect-[16/9] rounded-3xl overflow-hidden border border-border shadow-soft bg-surface"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={heroSlideIndex}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    className="absolute inset-0"
                  >
                    <img
                      src={heroSlides[heroSlideIndex]?.imageUrl}
                      alt={
                        heroSlides[heroSlideIndex]?.caption ||
                        'SHOPPING FOR YOU Banner'
                      }
                      className="w-full h-full object-cover"
                    />
                    {heroSlides[heroSlideIndex]?.caption && (
                      <div className="absolute bottom-4 left-4 px-4 py-2 rounded-full bg-black/55 backdrop-blur-md text-white text-xs sm:text-sm font-semibold">
                        {heroSlides[heroSlideIndex].caption}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {heroSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setHeroSlideIndex(
                          (prev) =>
                            (prev - 1 + heroSlides.length) % heroSlides.length
                        )
                      }
                      aria-label="Previous banner"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-surface/90 hover:bg-surface text-text-main shadow-md flex items-center justify-center transition-transform hover:scale-105"
                    >
                      <ChevronLeft strokeWidth={2.4} className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length)
                      }
                      aria-label="Next banner"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-surface/90 hover:bg-surface text-text-main shadow-md flex items-center justify-center transition-transform hover:scale-105"
                    >
                      <ChevronRight strokeWidth={2.4} className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 bg-black/35 backdrop-blur-sm px-2.5 py-1.5 rounded-full">
                      {heroSlides.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setHeroSlideIndex(idx)}
                          aria-label={`Slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === heroSlideIndex
                              ? 'w-6 bg-primary'
                              : 'w-2 bg-white/70'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="relative grid grid-cols-2 gap-3.5 sm:gap-4 h-[380px] sm:h-[440px] overflow-hidden rounded-3xl"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
                }}
              >
                {/* Left Column: Product Images Scrolling DOWN */}
                <div className="overflow-hidden h-full">
                  <motion.div
                    animate={{ y: ['-50%', '0%'] }}
                    transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                    className="space-y-3.5 sm:space-y-4"
                  >
                    {[...products.slice(0, 4), ...products.slice(0, 4)].map(
                      (p, idx) => (
                        <Link
                          key={`hero-down-${p._id}-${idx}`}
                          to={`/product/${p.slug}`}
                          className="block rounded-3xl overflow-hidden shadow-soft border border-border aspect-[4/4.3] bg-surface group"
                        >
                          <img
                            src={p.images?.[0]}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </Link>
                      )
                    )}
                  </motion.div>
                </div>

                {/* Right Column: Product Images Scrolling UP */}
                <div className="overflow-hidden h-full">
                  <motion.div
                    animate={{ y: ['0%', '-50%'] }}
                    transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                    className="space-y-3.5 sm:space-y-4"
                  >
                    {[...products.slice(4, 8), ...products.slice(4, 8)].map(
                      (p, idx) => (
                        <Link
                          key={`hero-up-${p._id}-${idx}`}
                          to={`/product/${p.slug}`}
                          className="block rounded-3xl overflow-hidden shadow-soft border border-border aspect-[4/4.3] bg-surface group"
                        >
                          <img
                            src={p.images?.[0]}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </Link>
                      )
                    )}
                  </motion.div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* QUICK HIGHLIGHTS STRIP (Auto-Scrolling with Edge Fade) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4"
      >
        <div
          className="overflow-hidden py-1"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
          }}
        >
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            className="flex gap-3 sm:gap-4 w-max"
          >
            {[
              {
                icon: Sparkles,
                title: 'Trendy Collections',
                sub: 'Curated accessories & beauty',
              },
              {
                icon: Instagram,
                title: `${settings?.instagramFollowers || '813K+'} Community`,
                sub: settings?.instagramHandle || '@shopping_for_you_001',
              },
              {
                icon: Truck,
                title: 'Pan-India Shipping',
                sub: 'Pincode delivery checker',
              },
              {
                icon: ShieldCheck,
                title: 'Secure Checkout',
                sub: 'Razorpay UPI, Cards & COD',
              },
              {
                icon: Sparkles,
                title: 'Trendy Collections',
                sub: 'Curated accessories & beauty',
              },
              {
                icon: Instagram,
                title: `${settings?.instagramFollowers || '813K+'} Community`,
                sub: settings?.instagramHandle || '@shopping_for_you_001',
              },
              {
                icon: Truck,
                title: 'Pan-India Shipping',
                sub: 'Pincode delivery checker',
              },
              {
                icon: ShieldCheck,
                title: 'Secure Checkout',
                sub: 'Razorpay UPI, Cards & COD',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${item.title}-${idx}`}
                  className="w-60 sm:w-64 shrink-0 bg-surface rounded-2xl border border-border p-3.5 sm:p-4 flex items-center gap-3 shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-secondary-soft text-primary-dark flex items-center justify-center shrink-0">
                    <Icon strokeWidth={2.2} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-xs sm:text-sm text-text-main truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-text-muted truncate">
                      {item.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* C. INSTAGRAM COMMUNITY SECTION */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
      >
        <div className="rounded-3xl bg-surface border border-border shadow-card p-5 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Instagram strokeWidth={2.2} className="w-7 h-7" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-text-main">
                {settings?.instagramFollowers || '813K+'} Instagram Family
              </h2>
              <p className="text-sm text-text-muted">
                Follow{' '}
                <span className="font-semibold text-primary-dark">
                  {settings?.instagramHandle || '@shopping_for_you_001'}
                </span>{' '}
                for daily styling reels, new drops &amp; community favourites.
              </p>
            </div>
          </div>

          <a
            href={
              settings?.instagramUrl ||
              'https://www.instagram.com/shopping_for_you_001/'
            }
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 rounded-full bg-primary hover:bg-primary-dark text-primary-contrast font-semibold text-sm inline-flex items-center gap-2 transition-colors shrink-0"
          >
            <Instagram strokeWidth={2.2} className="w-4 h-4" />
            Follow Us on Instagram
          </a>
        </div>
      </motion.section>

      {/* D. SHOP BY CATEGORY (Horizontal Scroll) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
              Shop by Category
            </h2>
            <p className="text-sm text-text-muted mt-0.5">
              Swipe horizontally to explore all collections
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-primary-dark hover:underline inline-flex items-center gap-1"
          >
            View All <ArrowRight strokeWidth={2.2} className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:flex sm:overflow-x-auto sm:snap-x sm:snap-mandatory sm:gap-3.5 pb-3 no-scrollbar">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              style={{ borderRadius: 'var(--category-radius, 1rem)' }}
              className="group sm:w-40 sm:shrink-0 sm:snap-start bg-surface border border-border p-1.5 sm:p-2.5 text-center hover:border-primary/60 hover:shadow-card transition-all"
            >
              <div
                style={{ borderRadius: 'var(--category-radius, 0.75rem)' }}
                className="aspect-square overflow-hidden bg-bg mb-1.5 sm:mb-2.5"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <p className="font-display font-semibold text-[10px] sm:text-sm text-text-main group-hover:text-primary-dark transition-colors line-clamp-1">
                {cat.name}
              </p>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* DEAL OF THE DAY (Admin Configurable, Horizontal Scroll) */}
      {settings?.dealOfTheDay?.enabled !== false && dealProducts.length > 0 && (
        <motion.section
          {...sectionReveal}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
          <div
            style={{ borderRadius: 'var(--card-radius, 1.5rem)' }}
            className="bg-gradient-to-r from-secondary-soft/80 via-surface to-secondary-soft/50 border border-border p-5 sm:p-7 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-primary text-primary-contrast text-[11px] font-bold uppercase tracking-wider mb-1.5">
                  Deal of the Day
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
                  {settings?.dealOfTheDay?.title || 'Deal of the Day'}
                </h2>
                <p className="text-sm text-text-muted mt-0.5">
                  {settings?.dealOfTheDay?.subtitle ||
                    'Handpicked daily steals — grab them before they are gone!'}
                </p>
              </div>
              <Link
                to="/offers"
                className="text-sm font-semibold text-primary-dark hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
              >
                View All Deals <ArrowRight strokeWidth={2.2} className="w-4 h-4" />
              </Link>
            </div>

            <ProductSectionTrack
              items={dealProducts}
              onQuickView={setQuickViewProduct}
            />
          </div>
        </motion.section>
      )}

      <FloralVineDivider label="Trending Now" />

      {/* E. TRENDING PRODUCTS (Horizontal Scroll) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
              Trending Products
            </h2>
            <p className="text-sm text-text-muted mt-0.5">
              Most-loved styles from our community
            </p>
          </div>
          <Link
            to="/shop?sort=popular"
            className="text-sm font-semibold text-primary-dark hover:underline inline-flex items-center gap-1"
          >
            Explore All <ArrowRight strokeWidth={2.2} className="w-4 h-4" />
          </Link>
        </div>

        <ProductSectionTrack
          items={trendingProducts}
          onQuickView={setQuickViewProduct}
        />
      </motion.section>

      {/* F. NEW ARRIVALS (Horizontal Scroll) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
              New Arrivals
            </h2>
            <p className="text-sm text-text-muted mt-0.5">
              Freshly added finds to upgrade your everyday look
            </p>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-sm font-semibold text-primary-dark hover:underline inline-flex items-center gap-1"
          >
            See Newest <ArrowRight strokeWidth={2.2} className="w-4 h-4" />
          </Link>
        </div>

        <ProductSectionTrack
          items={newArrivals}
          onQuickView={setQuickViewProduct}
        />
      </motion.section>

      {/* H. SPECIAL COLLECTIONS (Horizontal Scroll) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <div className="mb-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
            Special Collections
          </h2>
          <p className="text-sm text-text-muted mt-0.5">
            Filter by budget or curated theme using actual configured prices
          </p>
        </div>

        <div className="bg-surface rounded-2xl border border-border p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card">
          <div className="flex items-center gap-3">
            <label
              htmlFor="special-collection-select"
              className="text-xs font-bold uppercase tracking-wider text-text-muted shrink-0"
            >
              Collection:
            </label>
            <select
              id="special-collection-select"
              value={activeCollectionTab}
              onChange={(e) => {
                const val = e.target.value;
                setActiveCollectionTab(val);
                const pm = PRICE_COLLECTIONS.find((c) => c.label === val);
                if (pm) setCollectionMaxPrice(pm.maxPrice);
                else if (val === 'All') setCollectionMaxPrice(500);
              }}
              className="flex-1 sm:w-56 px-3.5 py-2 rounded-xl bg-bg border border-border text-xs sm:text-sm font-semibold text-text-main focus:outline-none focus:border-primary"
            >
              <option value="All">All Special Collections</option>
              <option value="Under ₹49">Under ₹49</option>
              <option value="Under ₹99">Under ₹99</option>
              <option value="Under ₹199">Under ₹199</option>
              <option value="Under ₹299">Under ₹299</option>
              <option value="Trending Jewellery">Trending Jewellery</option>
              <option value="Everyday Beauty Essentials">
                Everyday Beauty Essentials
              </option>
              <option value="Gift Collections">Gift Collections</option>
            </select>
          </div>

          <div className="flex items-center gap-3 sm:min-w-[260px]">
            <label
              htmlFor="special-price-range"
              className="text-xs font-bold text-text-muted whitespace-nowrap"
            >
              Max Price:{' '}
              <span className="text-primary-dark font-extrabold">
                ₹{collectionMaxPrice}
              </span>
            </label>
            <input
              id="special-price-range"
              type="range"
              min={10}
              max={500}
              step={10}
              value={collectionMaxPrice}
              onChange={(e) => {
                setCollectionMaxPrice(Number(e.target.value));
                if (activeCollectionTab.startsWith('Under ')) {
                  setActiveCollectionTab('All');
                }
              }}
              className="flex-1 accent-primary cursor-pointer"
            />
          </div>
        </div>

        {specialCollectionProducts.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-border p-8 text-center text-sm text-text-muted">
            No products currently match this price range.
          </div>
        ) : (
          <ProductSectionTrack
            items={specialCollectionProducts}
            onQuickView={setQuickViewProduct}
          />
        )}
      </motion.section>

      <FloralVineDivider label="Watch & Shop" />

      {/* I. INSTAGRAM REELS SHOPPING (Auto-Scroll + Pause on Hover + Play Video on Hover) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      >
        <div className="flex items-end justify-between mb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-dark">
              Watch It. Love It. Shop It.
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main mt-0.5">
              Instagram Reels Shopping
            </h2>
          </div>
          <Link
            to="/reels"
            className="text-sm font-semibold text-primary-dark hover:underline inline-flex items-center gap-1"
          >
            All Reels <ArrowRight strokeWidth={2.2} className="w-4 h-4" />
          </Link>
        </div>

        <div
          ref={reelsTrackRef}
          onMouseEnter={() => setReelsPaused(true)}
          onMouseLeave={() => setReelsPaused(false)}
          onTouchStart={() => setReelsPaused(true)}
          onTouchEnd={() => setReelsPaused(false)}
          className="flex overflow-x-auto gap-4 pb-3 no-scrollbar"
        >
          {reels.map((reel, idx) => {
            const cardKey = `${reel._id}-${idx}`;
            const linkedProduct = reel.products?.[0];
            const embedUrl = getInstagramEmbedUrl(reel.reelUrl);
            const isHovered = hoveredReelKey === cardKey;

            return (
              <motion.div
                key={cardKey}
                whileHover={{ y: -4 }}
                style={{ borderRadius: 'var(--card-radius, 1.25rem)' }}
                onMouseEnter={(e) => {
                  // Turn off any other playing video before playing this one
                  document.querySelectorAll('video[data-reel-video]').forEach((v) => {
                    if (!e.currentTarget.contains(v)) {
                      v.pause();
                    }
                  });
                  setHoveredReelKey(cardKey);
                  const vid = e.currentTarget.querySelector('video');
                  if (vid) vid.play().catch(() => {});
                }}
                onMouseLeave={(e) => {
                  setHoveredReelKey((prev) => (prev === cardKey ? null : prev));
                  const vid = e.currentTarget.querySelector('video');
                  if (vid) vid.pause();
                }}
                onTouchStart={() => setHoveredReelKey(cardKey)}
                className="w-[78vw] sm:w-[290px] md:w-[310px] shrink-0 bg-surface border border-border overflow-hidden shadow-card hover:shadow-soft transition-all flex flex-col group"
              >
                <div className="relative aspect-[9/14] bg-black overflow-hidden">
                  {reel.videoUrl ? (
                    <video
                      data-reel-video="true"
                      src={reel.videoUrl}
                      poster={reel.thumbnail}
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : isHovered && embedUrl ? (
                    <iframe
                      src={`${embedUrl}?muted=1`}
                      title={reel.title}
                      loading="lazy"
                      sandbox="allow-scripts allow-same-origin allow-presentation"
                      className="w-full h-full border-0 bg-black"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <>
                      <img
                        src={reel.thumbnail}
                        alt={reel.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        type="button"
                        onClick={() => setActiveReel(reel)}
                        aria-label={`Play reel: ${reel.title}`}
                        className="absolute inset-0 bg-black/25 flex items-center justify-center"
                      >
                        <span className="w-12 h-12 rounded-full bg-surface text-primary-dark flex items-center justify-center shadow-soft">
                          <Play strokeWidth={2.2} className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </button>
                    </>
                  )}
                </div>

                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="font-display font-bold text-sm text-text-main line-clamp-1">
                      {reel.title}
                    </p>
                    {linkedProduct && (
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-text-muted truncate pr-2">
                          {linkedProduct.name}
                        </span>
                        <span className="text-sm font-bold text-primary-dark shrink-0">
                          ₹{linkedProduct.price}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {linkedProduct && (
                      <button
                        type="button"
                        onClick={() => addToCart(linkedProduct)}
                        className="flex-1 py-2 px-2.5 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                      >
                        <ShoppingBag strokeWidth={2.2} className="w-3.5 h-3.5" />
                        Shop Now
                      </button>
                    )}
                    <a
                      href={reel.reelUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2 px-2.5 rounded-xl border border-border hover:border-primary text-xs font-semibold text-text-main inline-flex items-center justify-center gap-1"
                    >
                      Reel <ExternalLink strokeWidth={2.2} className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* G. BEST SELLERS (Horizontal Scroll) */}
      {bestSellers.length > 0 && (
        <motion.section
          {...sectionReveal}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
                Best Sellers
              </h2>
              <p className="text-sm text-text-muted mt-0.5">
                Ranked by actual recorded orders
              </p>
            </div>
            <Link
              to="/shop?sort=bestselling"
              className="text-sm font-semibold text-primary-dark hover:underline inline-flex items-center gap-1"
            >
              Shop Best Sellers <ArrowRight strokeWidth={2.2} className="w-4 h-4" />
            </Link>
          </div>

          <ProductSectionTrack
            items={bestSellers}
            onQuickView={setQuickViewProduct}
          />
        </motion.section>
      )}

      {/* RECENTLY VIEWED PRODUCTS */}
      {recentlyViewed.length > 0 && (
        <motion.section
          {...sectionReveal}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
                Recently Viewed
              </h2>
              <p className="text-sm text-text-muted mt-0.5">
                Pick up right where you left off
              </p>
            </div>
          </div>
          <ProductSectionTrack
            items={recentlyViewed}
            onQuickView={setQuickViewProduct}
          />
        </motion.section>
      )}

      {/* INTERACTIVE 10-THEME PICKER SECTION */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary-soft text-primary-dark flex items-center justify-center shrink-0">
              <Palette strokeWidth={2.2} className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-text-main">
                Personalize Your Shopping Mood
              </h2>
              <p className="text-xs sm:text-sm text-text-muted">
                Switch between 10 curated colour themes anytime
              </p>
            </div>
          </div>
          <ThemeSelector variant="grid" />
        </div>
      </motion.section>

      {/* J. CUSTOMER TESTIMONIALS (Admin-approved only) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <div className="mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
            Customer Reviews
          </h2>
          <p className="text-sm text-text-muted mt-0.5">
            Verified customer reviews approved by our team
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-border p-8 text-center text-sm text-text-muted">
            Customer reviews will appear here once submitted and approved by
            Admin.
          </div>
        ) : (
          <div
            className="overflow-hidden py-2"
            style={{
              maskImage:
                'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
            }}
          >
            <motion.div
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              className="flex gap-4 w-max"
            >
              {[...reviews, ...reviews].map((rev, idx) => (
                <div
                  key={`${rev._id}-${idx}`}
                  className="w-72 sm:w-80 shrink-0 bg-surface rounded-2xl border border-border p-5 shadow-card space-y-3"
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-text-main leading-relaxed line-clamp-4">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <p className="text-xs font-semibold text-text-muted">
                    — {rev.userName || 'Verified Customer'}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        )}
      </motion.section>

      {/* K. NEWSLETTER */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      >
        <div className="rounded-3xl bg-secondary-soft/60 border border-border p-7 sm:p-12 text-center max-w-4xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-contrast flex items-center justify-center mx-auto">
            <Mail strokeWidth={2.2} className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
            Join the SHOPPING FOR YOU Club
          </h2>
          <p className="text-sm text-text-muted max-w-md mx-auto">
            Be the first to hear about new arrivals, reel drops, and seasonal
            offers.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 rounded-full bg-surface border border-border text-sm text-text-main focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={newsletterStatus.loading}
              className="px-6 py-3 rounded-full bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {newsletterStatus.loading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {newsletterStatus.message && (
            <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {newsletterStatus.message}
            </p>
          )}
          {newsletterStatus.error && (
            <p className="text-xs font-semibold text-rose-600">
              {newsletterStatus.error}
            </p>
          )}
        </div>
      </motion.section>

      {/* GRAND BRAND FINALE SHOWCASE (Center SHOPPING FOR YOU + Left/Right Up-Down Image Marquee) */}
      <motion.section
        {...sectionReveal}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-dark text-primary-contrast shadow-soft grid grid-cols-1 lg:grid-cols-12 items-center min-h-[380px]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 text-white/10 pointer-events-none"
          >
            <KolamMandala className="w-full h-full" />
          </motion.div>

          {/* Left Column: Images Scrolling UP */}
          <div className="hidden lg:block lg:col-span-3 h-[380px] overflow-hidden p-3 relative">
            <motion.div
              animate={{ y: ['0%', '-50%'] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              className="space-y-3"
            >
              {[...products.slice(0, 4), ...products.slice(0, 4)].map((p, idx) => (
                <Link
                  key={`up-${p._id}-${idx}`}
                  to={`/product/${p.slug}`}
                  className="block rounded-2xl overflow-hidden border-2 border-white/25 shadow-md aspect-[4/3] bg-white/10"
                >
                  <img
                    src={p.images?.[0]}
                    alt={p.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </Link>
              ))}
            </motion.div>
          </div>

          {/* Center Column: SHOPPING FOR YOU */}
          <div className="lg:col-span-6 relative z-10 p-8 sm:p-12 text-center space-y-4">
            <p className="text-2xl sm:text-3xl">🌸 🪷 🌺</p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              SHOPPING FOR YOU
            </h2>
            <p className="text-sm sm:text-base opacity-90 font-medium">
              Your Style, Your Choice! • Watch It. Love It. Shop It.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/shop"
                className="px-7 py-3 rounded-full bg-white text-primary-dark font-bold text-sm shadow-sm hover:scale-105 transition-transform"
              >
                Explore All Products
              </Link>
              <a
                href={
                  settings?.instagramUrl ||
                  'https://www.instagram.com/shopping_for_you_001/'
                }
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-full bg-white/15 border border-white/30 text-white font-semibold text-sm hover:bg-white/25 transition-colors inline-flex items-center gap-2"
              >
                <Instagram className="w-4 h-4" />
                {settings?.instagramHandle || '@shopping_for_you_001'}
              </a>
            </div>
          </div>

          {/* Right Column: Images Scrolling DOWN */}
          <div className="hidden lg:block lg:col-span-3 h-[380px] overflow-hidden p-3 relative">
            <motion.div
              animate={{ y: ['-50%', '0%'] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              className="space-y-3"
            >
              {[...products.slice(4, 8), ...products.slice(4, 8)].map((p, idx) => (
                <Link
                  key={`down-${p._id}-${idx}`}
                  to={`/product/${p.slug}`}
                  className="block rounded-2xl overflow-hidden border-2 border-white/25 shadow-md aspect-[4/3] bg-white/10"
                >
                  <img
                    src={p.images?.[0]}
                    alt={p.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </Link>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
      <ReelEmbedModal
        reel={activeReel}
        onClose={() => setActiveReel(null)}
      />
    </div>
  );
}
