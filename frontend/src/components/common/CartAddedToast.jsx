import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';

export default function CartAddedToast() {
  const { lastAddedItem, dismissLastAdded, totalCount, total } = useCart();

  useEffect(() => {
    if (!lastAddedItem) return;
    const timer = setTimeout(() => {
      dismissLastAdded();
    }, 5000);
    return () => clearTimeout(timer);
  }, [lastAddedItem, dismissLastAdded]);

  return (
    <AnimatePresence>
      {lastAddedItem && (
        <motion.div
          key={lastAddedItem.addedAt}
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-auto sm:right-20 sm:w-[380px] z-50 bg-surface border border-border rounded-2xl shadow-soft p-3.5 sm:p-4"
        >
          <div className="flex items-start gap-3">
            {/* Product Thumbnail */}
            <img
              src={lastAddedItem.image}
              alt={lastAddedItem.name}
              className="w-14 h-14 rounded-xl object-cover bg-bg border border-border shrink-0"
            />

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Added to your cart
                </span>
                <button
                  type="button"
                  onClick={dismissLastAdded}
                  aria-label="Dismiss cart notification"
                  className="p-1 rounded-full hover:bg-bg text-text-muted hover:text-text-main transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="font-display font-semibold text-sm text-text-main truncate mt-0.5">
                {lastAddedItem.name}
              </p>

              <div className="flex items-center justify-between gap-2 mt-0.5 text-xs text-text-muted">
                <span className="truncate">
                  {[lastAddedItem.variant, lastAddedItem.color]
                    .filter(Boolean)
                    .join(' • ') || `Qty: ${lastAddedItem.quantity}`}
                </span>
                <span className="font-bold text-primary-dark shrink-0">
                  ₹{lastAddedItem.price}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile-friendly Action Bar */}
          <div className="mt-3 pt-2.5 border-t border-border flex items-center justify-between gap-2">
            <div className="text-xs text-text-muted">
              <span className="font-bold text-text-main">{totalCount}</span>{' '}
              {totalCount === 1 ? 'item' : 'items'} •{' '}
              <span className="font-bold text-text-main">₹{total}</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/cart"
                onClick={dismissLastAdded}
                className="px-3 py-1.5 rounded-xl border border-border hover:border-primary text-xs font-semibold text-text-main inline-flex items-center gap-1 transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={dismissLastAdded}
                className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-dark text-primary-contrast text-xs font-semibold inline-flex items-center gap-1 transition-colors"
              >
                Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
