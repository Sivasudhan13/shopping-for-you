import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';

const PAGE_SIZE = 12;

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories } = useStore();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setSortBy(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.categoryName || '').toLowerCase().includes(q);
      const matchCat = !category || p.category === category;
      const matchPrice = !maxPrice || Number(p.price) <= Number(maxPrice);
      const matchStock = !inStockOnly || Number(p.stock ?? 0) > 0;
      return matchQ && matchCat && matchPrice && matchStock;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'popular')
      sorted.sort((a, b) => (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0));
    else if (sortBy === 'bestselling')
      sorted.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));

    return sorted;
  }, [products, query, category, maxPrice, inStockOnly, sortBy]);

  const clearFilters = () => {
    setQuery('');
    setCategory('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-text-main">
            Shop Catalogue
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Showing {Math.min(visibleCount, filtered.length)} of{' '}
            {filtered.length} products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2.5 rounded-full bg-surface border border-border text-sm text-text-main focus:outline-none focus:border-primary"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2.5 rounded-full bg-surface border border-border text-sm text-text-main focus:outline-none focus:border-primary"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Popularity</option>
            <option value="bestselling">Sort: Best Selling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-surface rounded-2xl border border-border p-4 mb-8 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-muted mr-1">
          <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
        </span>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="px-3.5 py-2 rounded-xl bg-bg border border-border text-xs sm:text-sm text-text-main focus:outline-none focus:border-primary"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          aria-label="Filter by price range"
          className="px-3.5 py-2 rounded-xl bg-bg border border-border text-xs sm:text-sm text-text-main focus:outline-none focus:border-primary"
        >
          <option value="">All Prices</option>
          <option value="49">Under ₹49</option>
          <option value="99">Under ₹99</option>
          <option value="199">Under ₹199</option>
          <option value="299">Under ₹299</option>
          <option value="499">Under ₹499</option>
        </select>

        <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-text-main cursor-pointer px-3 py-2 rounded-xl bg-bg border border-border">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-primary"
          />
          In Stock Only
        </label>

        {(query || category || maxPrice || inStockOnly) && (
          <button
            type="button"
            onClick={clearFilters}
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-primary-dark hover:underline"
          >
            <X className="w-3.5 h-3.5" /> Clear All
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-border p-12 text-center space-y-3">
          <p className="font-display text-xl font-bold text-text-main">
            No products match your filters
          </p>
          <p className="text-sm text-text-muted">
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-6 py-2.5 rounded-full bg-primary text-primary-contrast text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filtered.slice(0, visibleCount).map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-8 py-3 rounded-full bg-surface border border-border hover:border-primary text-sm font-semibold text-text-main transition-colors"
              >
                Load More Products
              </button>
            </div>
          )}
        </>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
