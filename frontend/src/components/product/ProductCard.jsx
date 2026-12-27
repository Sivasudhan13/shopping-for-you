import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function ProductCard({ product, onQuickView }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wishlisted = isInWishlist(product._id);

  const hasValidDiscount =
    product.originalPrice && Number(product.originalPrice) > Number(product.price);
  const discountPct = hasValidDiscount
    ? Math.round(
        ((Number(product.originalPrice) - Number(product.price)) /
          Number(product.originalPrice)) *
          100
      )
    : 0;

  const inStock = Number(product.stock ?? 0) > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.25 }}
      style={{ borderRadius: 'var(--card-radius, 1rem)' }}
      className="group bg-surface border border-border overflow-hidden shadow-card hover:shadow-soft transition-all flex flex-col h-full"
    >
      <div className="relative aspect-[4/4.6] bg-bg overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {hasValidDiscount && discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-primary text-primary-contrast text-[11px] font-bold shadow-sm">
              {discountPct}% OFF
            </span>
          )}
          {product.isDemo && (
            <span className="px-2 py-0.5 rounded-full bg-surface/95 text-text-main border border-border text-[10px] font-semibold shadow-sm">
              Sample
            </span>
          )}
        </div>

        {/* Wishlist & Quick View */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md border transition-colors ${
              wishlisted
                ? 'bg-primary text-primary-contrast border-primary'
                : 'bg-surface/95 text-text-main border-border hover:bg-primary hover:text-primary-contrast'
            }`}
          >
            <Heart
              strokeWidth={2.2}
              className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`}
            />
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label="Quick view"
              className="w-9 h-9 rounded-full bg-surface/95 text-text-main border border-border hover:bg-primary hover:text-primary-contrast flex items-center justify-center shadow-md transition-colors"
            >
              <Eye strokeWidth={2.2} className="w-4 h-4" />
            </button>
          )}
        </div>

        {!inStock && (
          <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs font-semibold text-center py-1.5">
            Out of Stock
          </div>
        )}
      </div>

      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-primary-dark mb-0.5 truncate">
            {product.categoryName || product.category}
          </p>
          <Link
            to={`/product/${product.slug}`}
            className="font-display font-semibold text-sm text-text-main hover:text-primary-dark transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-text-main">
                ₹{product.price}
              </span>
              {hasValidDiscount && (
                <span className="text-xs text-text-muted line-through">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>
            <span
              className={`text-[10px] font-bold ${
                inStock ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {inStock ? 'In Stock' : 'Out'}
            </span>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product)}
            className="w-full py-2 px-3 rounded-xl bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed text-primary-contrast text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingBag strokeWidth={2.2} className="w-3.5 h-3.5" />
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
