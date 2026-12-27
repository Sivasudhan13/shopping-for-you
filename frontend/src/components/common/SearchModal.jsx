import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

const RECENT_KEY = 'sfy_recent_searches';
const POPULAR_SEARCHES = [
  'Jhumkas',
  'Claw Clip',
  'Lipstick',
  'Perfume',
  'Rose Gold Watch',
  'Gift Hamper',
];

export default function SearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const { products, categories } = useStore();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => {
        const matchesQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.categoryName || p.category || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q);
        const matchesCat =
          !selectedCategory || p.category === selectedCategory;
        const matchesPrice =
          !maxPrice || Number(p.price) <= Number(maxPrice);
        return matchesQuery && matchesCat && matchesPrice;
      })
      .slice(0, 6);
  }, [products, query, selectedCategory, maxPrice]);

  const saveRecent = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((t) => t !== clean)].slice(
      0,
      5
    );
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveRecent(query);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    if (maxPrice) params.set('maxPrice', maxPrice);
    onClose();
    navigate(`/shop?${params.toString()}`);
  };

  const handleQuickTerm = (term) => {
    setQuery(term);
    saveRecent(term);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-start justify-center p-4 pt-14 sm:pt-20"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-surface rounded-3xl border border-border shadow-soft overflow-hidden"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-border"
            >
              <Search className="w-5 h-5 text-primary-dark shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search earrings, lipsticks, perfumes, gifts..."
                className="flex-1 bg-transparent text-text-main placeholder:text-text-muted focus:outline-none text-sm sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1 text-text-muted hover:text-text-main"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-bg text-text-muted"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            {/* Quick Filters: Category & Price */}
            <div className="px-5 py-3 bg-bg/60 border-b border-border flex flex-wrap items-center gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
                className="text-xs rounded-full border border-border bg-surface px-3 py-1.5 text-text-main focus:outline-none focus:border-primary"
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
                aria-label="Filter by max price"
                className="text-xs rounded-full border border-border bg-surface px-3 py-1.5 text-text-main focus:outline-none focus:border-primary"
              >
                <option value="">Any Price</option>
                <option value="49">Under ₹49</option>
                <option value="99">Under ₹99</option>
                <option value="199">Under ₹199</option>
                <option value="299">Under ₹299</option>
                <option value="499">Under ₹499</option>
              </select>

              <button
                type="button"
                onClick={handleSubmit}
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-primary-dark hover:underline"
              >
                View all in Shop
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-5">
              {/* Live Results */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
                  {query.trim() ? 'Matching Products' : 'Suggested Products'}
                </p>
                {results.length === 0 ? (
                  <p className="text-sm text-text-muted py-4 text-center">
                    No matching products found. Try another keyword or clear filters.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {results.map((product) => (
                      <button
                        key={product._id}
                        type="button"
                        onClick={() => {
                          saveRecent(product.name);
                          onClose();
                          navigate(`/product/${product.slug}`);
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-2xl border border-border hover:border-primary/50 hover:bg-bg/50 transition-all text-left"
                      >
                        <img
                          src={product.images?.[0]}
                          alt={product.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 bg-bg"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-text-main truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-primary-dark font-bold">
                            ₹{product.price}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent & Popular */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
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
                          onClick={() => handleQuickTerm(term)}
                          className="text-xs px-3 py-1 rounded-full bg-bg border border-border hover:border-primary text-text-main"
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
                        onClick={() => handleQuickTerm(term)}
                        className="text-xs px-3 py-1 rounded-full bg-secondary-soft/50 text-text-main hover:bg-secondary-soft transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
