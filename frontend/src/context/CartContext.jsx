import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { useStore } from './StoreContext';
import api from '../services/api';

const CART_STORAGE_KEY = 'sfy_guest_cart';
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { settings } = useStore();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [lastAddedItem, setLastAddedItem] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  // Sync with backend cart if logged in and product IDs are real Mongo IDs
  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get('/cart')
      .then((res) => {
        if (Array.isArray(res.data?.data?.items) && res.data.data.items.length > 0) {
          const normalized = res.data.data.items.map((item) => ({
            productId: item.product?._id || item.productId,
            name: item.product?.name || item.name,
            slug: item.product?.slug || item.slug,
            image: item.product?.images?.[0] || item.image,
            price: item.price,
            originalPrice: item.product?.originalPrice || item.originalPrice,
            variant: item.variant || '',
            color: item.color || '',
            quantity: item.quantity,
            isDemo: Boolean(item.product?.isDemo),
          }));
          setItems(normalized);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const addToCart = async (product, options = {}) => {
    const quantity = Math.max(1, options.quantity || 1);
    const variant = options.variant || product.variants?.[0]?.label || '';
    const color = options.color || product.colors?.[0] || '';
    const unitPrice =
      product.variants?.find((v) => v.label === variant)?.price ?? product.price;

    setItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === product._id &&
          i.variant === variant &&
          i.color === color
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images?.[0] || '',
          price: unitPrice,
          originalPrice: product.originalPrice || unitPrice,
          variant,
          color,
          quantity,
          isDemo: Boolean(product.isDemo),
        },
      ];
    });

    setLastAddedItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0] || '',
      price: unitPrice,
      variant,
      color,
      quantity,
      addedAt: Date.now(),
    });

    if (isAuthenticated && !String(product._id).startsWith('demo-')) {
      api
        .post('/cart/add', {
          productId: product._id,
          quantity,
          variant,
          color,
          price: unitPrice,
        })
        .catch(() => {});
    }
  };

  const updateQuantity = (productId, variant, color, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant, color);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variant === variant && i.color === color
          ? { ...i, quantity }
          : i
      )
    );
    if (isAuthenticated && !String(productId).startsWith('demo-')) {
      api
        .put('/cart/update', { productId, variant, color, quantity })
        .catch(() => {});
    }
  };

  const removeFromCart = (productId, variant, color) => {
    setItems((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === productId &&
            i.variant === variant &&
            i.color === color
          )
      )
    );
    if (isAuthenticated && !String(productId).startsWith('demo-')) {
      api
        .delete('/cart/remove', { data: { productId, variant, color } })
        .catch(() => {});
    }
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    if (isAuthenticated) {
      api.delete('/cart/clear').catch(() => {});
    }
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const totalCount = items.reduce((sum, item) => sum + Number(item.quantity), 0);

    let discount = 0;
    if (appliedCoupon && subtotal > 0) {
      if (appliedCoupon.type === 'percentage') {
        discount = Math.round((subtotal * appliedCoupon.value) / 100);
        if (appliedCoupon.maxDiscount) {
          discount = Math.min(discount, appliedCoupon.maxDiscount);
        }
      } else {
        discount = Math.min(subtotal, appliedCoupon.value);
      }
    }

    const flatRate = Number(settings?.shippingConfig?.flatRate ?? 49);
    const freeThreshold = Number(
      settings?.shippingConfig?.freeShippingThreshold ?? 499
    );
    const shipping =
      subtotal === 0
        ? 0
        : subtotal - discount >= freeThreshold
        ? 0
        : flatRate;

    const total = Math.max(0, subtotal - discount + shipping);

    return {
      subtotal,
      discount,
      shipping,
      total,
      totalCount,
    };
  }, [items, appliedCoupon, settings]);

  const dismissLastAdded = () => setLastAddedItem(null);

  return (
    <CartContext.Provider
      value={{
        items,
        appliedCoupon,
        setAppliedCoupon,
        lastAddedItem,
        dismissLastAdded,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
