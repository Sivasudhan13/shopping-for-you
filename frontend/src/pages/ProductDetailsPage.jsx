import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Zap,
  Truck,
  CheckCircle2,
  AlertCircle,
  Star,
  Minus,
  Plus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/product/ProductCard';
import { addRecentlyViewed, getRecentlyViewed } from '../utils/recentlyViewed';
import api from '../services/api';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products } = useStore();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    userName: user?.name || '',
    rating: 5,
    comment: '',
  });
  const [reviewMsg, setReviewMsg] = useState('');
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const localFound = products.find((p) => p.slug === slug);
    if (localFound) {
      setProduct(localFound);
      setSelectedImage(0);
      setSelectedColor(localFound.colors?.[0] || '');
      setSelectedVariant(localFound.variants?.[0]?.label || '');
      addRecentlyViewed(localFound);
      setRecentlyViewed(
        getRecentlyViewed().filter((p) => p._id !== localFound._id).slice(0, 4)
      );
      const sameCat = products.filter(
        (p) => p.category === localFound.category && p._id !== localFound._id
      );
      const fallback = products.filter(
        (p) => p._id !== localFound._id && !sameCat.some((s) => s._id === p._id)
      );
      setRelated([...sameCat, ...fallback].slice(0, 4));
    }

    api
      .get(`/products/${slug}`)
      .then((res) => {
        if (res.data?.data?.product) {
          const p = res.data.data.product;
          setProduct(p);
          setSelectedColor(p.colors?.[0] || '');
          setSelectedVariant(p.variants?.[0]?.label || '');
          addRecentlyViewed(p);
          setRecentlyViewed(
            getRecentlyViewed().filter((item) => item._id !== p._id).slice(0, 4)
          );
          const apiRelated = res.data.data.related || [];
          if (apiRelated.length > 0) {
            setRelated(apiRelated);
          }
          api
            .get(`/reviews/approved?productId=${p._id}`)
            .then((r) => setReviews(r.data?.data || []))
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, [slug, products]);

  const activePrice = useMemo(() => {
    if (!product) return 0;
    const foundVar = product.variants?.find((v) => v.label === selectedVariant);
    return foundVar ? foundVar.price : product.price;
  }, [product, selectedVariant]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="font-display text-2xl font-bold text-text-main">
          Product not found
        </p>
        <Link
          to="/shop"
          className="inline-block px-6 py-2.5 rounded-full bg-primary text-primary-contrast text-sm font-semibold"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product._id);
  const inStock = Number(product.stock ?? 0) > 0;
  const hasDiscount =
    product.originalPrice && Number(product.originalPrice) > Number(activePrice);

  const handlePincodeCheck = async (e) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    try {
      const res = await api.get(`/shipping/pincode/${pincode.trim()}`);
      setPincodeResult(res.data.data);
    } catch {
      const valid = /^[1-9][0-9]{5}$/.test(pincode.trim());
      setPincodeResult({
        serviceable: valid,
        message: valid
          ? 'Delivery available to this pincode (3-6 business days).'
          : 'Please enter a valid 6-digit Indian pincode.',
      });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (String(product._id).startsWith('demo-')) {
      setReviewMsg('Demo preview mode: Connect MongoDB to submit and moderate real reviews.');
      return;
    }
    try {
      const res = await api.post('/reviews', {
        productId: product._id,
        ...reviewForm,
      });
      setReviewMsg(res.data.message || 'Review submitted for Admin approval.');
      setReviewForm({ userName: user?.name || '', rating: 5, comment: '' });
    } catch (err) {
      setReviewMsg(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-surface border border-border shadow-card">
            <img
              src={product.images?.[selectedImage] || product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar">
            {product.images?.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedImage(i)}
                className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 ${
                  selectedImage === i ? 'border-primary' : 'border-border'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          {product.videoUrl && (
            <div className="rounded-2xl overflow-hidden border border-border bg-black">
              <video src={product.videoUrl} controls className="w-full max-h-72" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-dark">
              {product.categoryName || product.category}
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-text-main mt-1">
              {product.name}
            </h1>
            {product.isDemo && (
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-secondary-soft text-primary-dark text-xs font-semibold">
                Sample / Demo Product
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-text-main">
              ₹{activePrice}
            </span>
            {hasDiscount && (
              <span className="text-lg text-text-muted line-through">
                ₹{product.originalPrice}
              </span>
            )}
            <span
              className={`ml-auto text-xs font-bold px-3 py-1 rounded-full ${
                inStock
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {inStock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </span>
          </div>

          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            {product.description}
          </p>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                Select Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSelectedVariant(v.label)}
                    className={`px-4 py-2 rounded-xl text-sm border transition-colors ${
                      selectedVariant === v.label
                        ? 'border-primary bg-secondary-soft/60 text-primary-dark font-semibold'
                        : 'border-border bg-surface text-text-main'
                    }`}
                  >
                    {v.label} — ₹{v.price}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                Colour: <span className="text-text-main">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm border transition-colors ${
                      selectedColor === c
                        ? 'border-primary bg-secondary-soft/60 text-primary-dark font-semibold'
                        : 'border-border bg-surface text-text-main'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-border bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-text-main hover:text-primary-dark"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 10, q + 1))
                  }
                  className="p-3 text-text-main hover:text-primary-dark"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={() =>
                  addToCart(product, {
                    quantity,
                    color: selectedColor,
                    variant: selectedVariant,
                  })
                }
                className="flex-1 py-3.5 px-6 rounded-xl bg-primary hover:bg-primary-dark disabled:opacity-50 text-primary-contrast font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className={`p-3.5 rounded-xl border transition-colors ${
                  wishlisted
                    ? 'border-primary bg-secondary-soft text-primary-dark'
                    : 'border-border bg-surface text-text-main'
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => {
                addToCart(product, {
                  quantity,
                  color: selectedColor,
                  variant: selectedVariant,
                });
                navigate('/checkout');
              }}
              className="w-full py-3.5 px-6 rounded-xl bg-text-main hover:opacity-90 disabled:opacity-50 text-surface font-semibold text-sm inline-flex items-center justify-center gap-2 transition-opacity"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </button>
          </div>

          {/* Pincode Checker */}
          <div className="rounded-2xl bg-surface border border-border p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-primary-dark" /> Check Delivery
              Availability
            </p>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit Indian pincode"
                className="flex-1 px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text-main focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-secondary-soft text-primary-dark text-xs font-bold hover:opacity-90"
              >
                Check
              </button>
            </form>
            {pincodeResult && (
              <p
                className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                  pincodeResult.serviceable
                    ? 'text-emerald-700'
                    : 'text-rose-600'
                }`}
              >
                {pincodeResult.serviceable ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                {pincodeResult.message}
              </p>
            )}
          </div>

          {/* Specifications */}
          {product.specifications?.length > 0 && (
            <div className="rounded-2xl bg-surface border border-border p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
                Product Specifications
              </p>
              <dl className="divide-y divide-border text-sm">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="py-2 flex justify-between gap-4">
                    <dt className="text-text-muted">{spec.key}</dt>
                    <dd className="font-semibold text-text-main text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-border">
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-text-main">
            Customer Reviews
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-text-muted">
              No approved reviews for this product yet.
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="rounded-2xl bg-surface border border-border p-4 space-y-2"
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-text-main">{rev.comment}</p>
                  <p className="text-xs text-text-muted font-medium">
                    — {rev.userName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="rounded-2xl bg-surface border border-border p-5 space-y-4"
        >
          <h3 className="font-display text-lg font-bold text-text-main">
            Write a Review
          </h3>
          <input
            type="text"
            required
            value={reviewForm.userName}
            onChange={(e) =>
              setReviewForm({ ...reviewForm, userName: e.target.value })
            }
            placeholder="Your Name"
            className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm"
          />
          <select
            value={reviewForm.rating}
            onChange={(e) =>
              setReviewForm({ ...reviewForm, rating: Number(e.target.value) })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm"
          >
            <option value={5}>5 Stars</option>
            <option value={4}>4 Stars</option>
            <option value={3}>3 Stars</option>
            <option value={2}>2 Stars</option>
            <option value={1}>1 Star</option>
          </select>
          <textarea
            rows={3}
            required
            value={reviewForm.comment}
            onChange={(e) =>
              setReviewForm({ ...reviewForm, comment: e.target.value })
            }
            placeholder="Share your honest experience..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-contrast text-sm font-semibold"
          >
            Submit Review
          </button>
          {reviewMsg && <p className="text-xs text-primary-dark">{reviewMsg}</p>}
        </form>
      </section>

      {/* Similar & Suggested Products */}
      {related.length > 0 && (
        <section className="pt-6 border-t border-border">
          <h2 className="font-display text-2xl font-bold text-text-main mb-6">
            Similar &amp; Suggested Products
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="pt-6 border-t border-border">
          <h2 className="font-display text-2xl font-bold text-text-main mb-6">
            Recently Viewed Products
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {recentlyViewed.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
