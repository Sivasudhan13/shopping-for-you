import { useState } from 'react';
import { Instagram, Play, Award, ShoppingBag, Users, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import ThemeSelector from '../components/common/ThemeSelector';
import ReelEmbedModal, {
  getInstagramEmbedUrl,
} from '../components/common/ReelEmbedModal';

export default function AboutPage() {
  const { settings, reels } = useStore();
  const about = settings?.aboutProfile || {};
  const [hoveredReel, setHoveredReel] = useState(null);
  const [activeReel, setActiveReel] = useState(null);

  const trustCards = [
    {
      icon: Instagram,
      value: settings?.instagramFollowers || '813K+',
      label: 'Instagram Family',
    },
    ...(about.trustedCustomers
      ? [{ icon: Users, value: about.trustedCustomers, label: 'Trusted Customers' }]
      : []),
    ...(about.productsSold
      ? [{ icon: ShoppingBag, value: about.productsSold, label: 'Products Delivered' }]
      : []),
    ...(about.experienceYears
      ? [{ icon: Award, value: about.experienceYears, label: 'Years of Experience' }]
      : []),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Store & Owner Hero */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface rounded-3xl border border-border shadow-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-5">
          <div className="aspect-[4/4.5] rounded-3xl overflow-hidden border border-border shadow-soft bg-bg relative">
            <img
              src={
                about.ownerImage ||
                'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80'
              }
              alt={about.ownerName || 'Store Owner'}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 right-3 bg-surface/95 backdrop-blur-md rounded-2xl p-3 border border-border">
              <p className="font-display font-bold text-sm text-text-main">
                {about.ownerName || 'Founder — SHOPPING FOR YOU'}
              </p>
              <p className="text-xs text-primary-dark font-semibold">
                {about.ownerRole || 'Founder & Curator'}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-soft text-primary-dark text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" /> About Our Store
          </span>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-text-main">
            SHOPPING FOR YOU
          </h1>

          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            {about.storeStory ||
              'SHOPPING FOR YOU (@shopping_for_you_001) brings curated, stylish everyday essentials from our Instagram reels directly to your doorstep across India.'}
          </p>

          <div className="p-4 rounded-2xl bg-bg border border-border space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-dark">
              Message from the Founder
            </p>
            <p className="text-sm text-text-main leading-relaxed">
              {about.ownerBio ||
                'Curating trendy fashion accessories, jhumkas, cosmetics, perfumes, and everyday lifestyle favourites for our Instagram family.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={
                settings?.instagramUrl ||
                'https://www.instagram.com/shopping_for_you_001/'
              }
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <Instagram className="w-4 h-4" />
              Follow Now ({settings?.instagramHandle || '@shopping_for_you_001'})
            </a>
          </div>
        </div>
      </motion.section>

      {/* Trust & Milestones */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {trustCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-surface rounded-2xl border border-border p-5 text-center shadow-card space-y-2"
            >
              <div className="w-11 h-11 rounded-xl bg-secondary-soft text-primary-dark flex items-center justify-center mx-auto">
                <Icon className="w-5 h-5" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-text-main">
                {c.value}
              </p>
              <p className="text-xs text-text-muted font-semibold">{c.label}</p>
            </div>
          );
        })}
      </section>

      {/* Founder & Store Reels / Videos */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
              Watch Our Videos &amp; Reels
            </h2>
            <p className="text-sm text-text-muted mt-0.5">
              Hover or tap any video to watch — only one plays at a time
            </p>
          </div>
          <a
            href={
              settings?.instagramUrl ||
              'https://www.instagram.com/shopping_for_you_001/'
            }
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-primary-dark hover:underline inline-flex items-center gap-1.5"
          >
            <Instagram className="w-4 h-4" /> Follow{' '}
            {settings?.instagramHandle || '@shopping_for_you_001'}
          </a>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 no-scrollbar">
          {reels.map((reel) => {
            const embedUrl = getInstagramEmbedUrl(reel.reelUrl);
            const isHovered = hoveredReel === reel._id;
            return (
              <div
                key={reel._id}
                onMouseEnter={() => setHoveredReel(reel._id)}
                onMouseLeave={() =>
                  setHoveredReel((prev) => (prev === reel._id ? null : prev))
                }
                onTouchStart={() => setHoveredReel(reel._id)}
                className="w-[74vw] sm:w-[260px] shrink-0 snap-start bg-surface rounded-3xl border border-border overflow-hidden shadow-card flex flex-col"
              >
                <div className="relative aspect-[9/14] bg-black overflow-hidden">
                  {reel.videoUrl ? (
                    <video
                      src={reel.videoUrl}
                      poster={reel.thumbnail}
                      muted
                      loop
                      playsInline
                      autoPlay={isHovered}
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
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setActiveReel(reel)}
                        aria-label={`Play reel: ${reel.title}`}
                        className="absolute inset-0 bg-black/25 flex items-center justify-center"
                      >
                        <span className="w-12 h-12 rounded-full bg-surface text-primary-dark flex items-center justify-center shadow-soft">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </button>
                    </>
                  )}
                </div>
                <div className="p-3.5">
                  <p className="font-display font-bold text-sm text-text-main truncate">
                    {reel.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Theme Switcher */}
      <section className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-4">
        <h2 className="font-display text-xl font-bold text-text-main">
          Personalize Your Store Theme
        </h2>
        <ThemeSelector variant="grid" />
      </section>

      <ReelEmbedModal reel={activeReel} onClose={() => setActiveReel(null)} />
    </div>
  );
}
