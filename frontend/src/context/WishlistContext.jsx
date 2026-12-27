import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const WISHLIST_KEY = 'sfy_wishlist';
const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get('/wishlist')
      .then((res) => {
        if (Array.isArray(res.data?.data?.products)) {
          setWishlist(res.data.data.products);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const isInWishlist = (productId) =>
    wishlist.some((p) => (p._id || p) === productId);

  const toggleWishlist = (product) => {
    const id = product._id;
    setWishlist((prev) => {
      const exists = prev.some((p) => p._id === id);
      if (exists) {
        return prev.filter((p) => p._id !== id);
      }
      return [...prev, product];
    });

    if (isAuthenticated && !String(id).startsWith('demo-')) {
      api.post('/wishlist/toggle', { productId: id }).catch(() => {});
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isInWishlist,
        toggleWishlist,
        wishlistCount: wishlist.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
