import { useMemo, useState } from 'react';
import { Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';

export default function OffersPage() {
  const { products } = useStore();
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const discountedProducts = useMemo(
    () =>
      products.filter(
        (p) => p.originalPrice && Number(p.originalPrice) > Number(p.price)
      ),
    [products]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-3xl bg-secondary-soft/60 border border-border p-8 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary text-primary-contrast flex items-center justify-center shrink-0">
          <Tag className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold text-text-main">
            Special Offers &amp; Value Picks
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Products with configured promotional pricing
          </p>
        </div>
      </div>

      {discountedProducts.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-border p-10 text-center text-sm text-text-muted">
          No active product discounts right now. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {discountedProducts.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
