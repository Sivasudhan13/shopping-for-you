import { useState } from 'react';
import { Play, ShoppingBag, ExternalLink, Instagram } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import ReelEmbedModal, {
  getInstagramEmbedUrl,
} from '../components/common/ReelEmbedModal';

export default function ReelsPage() {
  const { reels, settings } = useStore();
  const { addToCart } = useCart();
  const [activeReel, setActiveReel] = useState(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-dark">
            Watch It. Love It. Shop It.
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-text-main mt-1">
            Trending Reels Shopping
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Shop products featured on {settings?.instagramHandle || '@shopping_for_you_001'}
          </p>
        </div>

        <a
          href={settings?.instagramUrl || 'https://www.instagram.com/shopping_for_you_001/'}
          target="_blank"
          rel="noreferrer"
          className="px-5 py-2.5 rounded-full bg-primary text-primary-contrast text-sm font-semibold inline-flex items-center gap-2 self-start"
        >
          <Instagram className="w-4 h-4" /> Follow {settings?.instagramHandle || '@shopping_for_you_001'}
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {reels.map((reel) => {
          const linkedProduct = reel.products?.[0];
          const embedUrl = getInstagramEmbedUrl(reel.reelUrl);
          return (
            <div
              key={reel._id}
              className="bg-surface rounded-3xl border border-border overflow-hidden shadow-card flex flex-col"
            >
              <div className="relative aspect-[9/14] bg-black overflow-hidden group">
                {reel.videoUrl ? (
                  <video
                    src={reel.videoUrl}
                    poster={reel.thumbnail}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : embedUrl ? (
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
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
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

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-display font-bold text-base text-text-main">
                    {reel.title}
                  </h2>
                  {reel.products?.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {reel.products.map((prod) => (
                        <div
                          key={prod._id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-text-muted truncate pr-2">
                            {prod.name}
                          </span>
                          <span className="font-bold text-primary-dark shrink-0">
                            ₹{prod.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {linkedProduct && (
                    <button
                      type="button"
                      onClick={() => addToCart(linkedProduct)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Shop This Product
                    </button>
                  )}
                  <a
                    href={reel.reelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3 rounded-xl border border-border hover:border-primary text-xs font-semibold text-text-main inline-flex items-center justify-center gap-1"
                  >
                    View Reel <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ReelEmbedModal reel={activeReel} onClose={() => setActiveReel(null)} />
    </div>
  );
}
