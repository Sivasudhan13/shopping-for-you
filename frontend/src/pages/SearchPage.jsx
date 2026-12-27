import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, X, Clock, TrendingUp, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';

const RECENT_KEY = 'sfy_recent_searches';
const POPULAR_SEARCHES = [
  'Jhumkas',
  'Claw Clip',
  'Lipstick',
  'Perfume',
  'Rose Gold Watch',
  'Gift Hamper',
  'Scrunchie',
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories } = useStore();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || ''
  );
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState('relevance');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const saveRecent = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((t) => t !== clean)].slice(
      0,
      6
    );
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.categoryName || p.category || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      const matchCat = !selectedCategory || p.category === selectedCategory;
      const matchPrice = !maxPrice || Number(p.price) <= Number(maxPrice);
      return matchQ && matchCat && matchPrice;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'popular')
      sorted.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));

    return sorted;
  }, [products, query, selectedCategory, maxPrice, sortBy]);

  const handleSubmit = (e) => {
    e.preventDefault();
    saveRecent(query);
    const params = {};
    if (query.trim()) params.q = query.trim();
    if (selectedCategory) params.category = selectedCategory;
    if (maxPrice) params.maxPrice = maxPrice;
    setSearchParams(params);
  };

  const applyQuickTerm = (term) => {
    setQuery(term);
    saveRecent(term);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Search Hero Input */}
      <div className="bg-surface rounded-3xl border border-border p-5 sm:p-8 shadow-card space-y-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text-main">
            Search Products
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Find earrings, jewellery, cosmetics, perfumes, watches, gifts &amp; more
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-primary-dark absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for jhumkas, lipsticks, claw clips, gifts..."
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-bg border border-border text-sm sm:text-base text-text-main focus:outline-none focus:border-primary"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-text-main"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-7 py-3.5 rounded-2xl bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold transition-colors"
          >
            Search
          </button>
        </form>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-muted mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
          </span>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Category filter"
            className="px-3.5 py-2 rounded-xl bg-bg border border-border text-xs sm:text-sm text-text-main"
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
            aria-label="Max price filter"
            className="px-3.5 py-2 rounded-xl bg-bg border border-border text-xs sm:text-sm text-text-main"
          >
            <option value="">Any Price</option>
            <option value="49">Under ₹49</option>
            <option value="99">Under ₹99</option>
            <option value="199">Under ₹199</option>
            <option value="299">Under ₹299</option>
            <option value="499">Under ₹499</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort search results"
            className="px-3.5 py-2 rounded-xl bg-bg border border-border text-xs sm:text-sm text-text-main"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Recent & Popular Chips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-border">
          {recentSearches.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                <Clock className="w-3.5 h-3.5" /> Recent Searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => applyQuickTerm(term)}
                    className="text-xs px-3 py-1.5 rounded-full bg-bg border border-border hover:border-primary text-text-main"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
              <TrendingUp className="w-3.5 h-3.5" /> Popular Searches
            </p>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => applyQuickTerm(term)}
                  className="text-xs px-3 py-1.5 rounded-full bg-secondary-soft/60 text-text-main hover:bg-secondary-soft"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-text-main">
            {results.length} {results.length === 1 ? 'Result' : 'Results'} Found
          </h2>
          <Link to="/shop" className="text-xs font-semibold text-primary-dark hover:underline">
            Browse Full Catalogue
          </Link>
        </div>

        {results.length === 0 ? (
          <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold text-text-main">
              No matching products found
            </p>
            <p className="text-sm text-text-muted">
              Try searching for a different keyword or clearing filters.
            </p>
          </div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 no-scrollbar sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:overflow-visible">
            {results.map((product) => (
              <div
                key={product._id}
                className="w-[68vw] sm:w-auto shrink-0 snap-start"
              >
                <ProductCard
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
