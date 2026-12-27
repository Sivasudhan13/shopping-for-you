import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Heart, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function QuickViewModal({ product, onClose }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [selectedColor, setSelectedColor] = useState(
    product?.colors?.[0] || ''
  );

  if (!product) return null;

  const wishlisted = isInWishlist(product._id);
  const inStock = Number(product.stock ?? 0) > 0;
  const hasDiscount =
    product.originalPrice && Number(product.originalPrice) > Number(product.price);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl bg-surface rounded-3xl border border-border shadow-soft overflow-hidden grid grid-cols-1 md:grid-cols-2"
        >
          <div className="aspect-square bg-bg relative">
            <img
              src={product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 flex flex-col justify-between gap-4 relative">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-bg text-text-muted"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-3 pr-6">
              <span className="text-xs font-bold uppercase tracking-wider text-primary-dark">
                {product.categoryName || product.category}
              </span>
              <h3 className="font-display text-xl font-bold text-text-main">
                {product.name}
              </h3>

              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-text-main">
                  ₹{product.price}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-text-muted line-through">
                    ₹{product.originalPrice}
                  </span>
                )}
              </div>

              <p className="text-sm text-text-muted leading-relaxed line-clamp-3">
                {product.description}
              </p>

              {product.colors?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-text-main mb-1.5">
                    Colour: {selectedColor}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                          selectedColor === c
                            ? 'border-primary bg-secondary-soft/60 text-primary-dark font-semibold'
                            : 'border-border text-text-main hover:border-primary/50'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => {
                    addToCart(product, { color: selectedColor });
                    onClose();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-primary hover:bg-primary-dark disabled:opacity-50 text-primary-contrast text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Toggle wishlist"
                  className={`p-3 rounded-xl border transition-colors ${
                    wishlisted
                      ? 'border-primary bg-secondary-soft text-primary-dark'
                      : 'border-border hover:border-primary text-text-main'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl border border-border hover:border-primary/60 text-xs font-semibold text-text-main inline-flex items-center justify-center gap-1.5"
              >
                View Full Product Details <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
