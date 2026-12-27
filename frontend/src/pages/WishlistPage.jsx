import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/product/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center gap-3">
        <Heart className="w-6 h-6 text-primary-dark" />
        <h1 className="font-display text-3xl font-bold text-text-main">
          My Wishlist ({wishlist.length})
        </h1>
      </div>

      {wishlist.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-border p-12 text-center space-y-4">
          <p className="font-display text-xl font-bold text-text-main">
            Your wishlist is empty
          </p>
          <p className="text-sm text-text-muted">
            Tap the heart icon on any product to save it for later.
          </p>
          <Link
            to="/shop"
            className="inline-block px-6 py-3 rounded-full bg-primary text-primary-contrast text-sm font-semibold"
          >
            Explore Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
