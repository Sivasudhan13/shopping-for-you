import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import {
  DEFAULT_STORE_SETTINGS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_REELS,
} from '../data/demoCatalog';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [reels, setReels] = useState(DEMO_REELS);
  const [banners, setBanners] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(true);

  useEffect(() => {
    const shapeMap = {
      square: '0px',
      sharp: '0.35rem',
      soft: '0.75rem',
      rounded: '1.15rem',
      smooth: '1.5rem',
      pill: '2rem',
      leaf: '1.75rem 0.35rem 1.75rem 0.35rem',
      arch: '1.85rem 1.85rem 0.5rem 0.5rem',
      circle: '9999px',
    };
    const shape = settings?.appearance?.cardShape || 'rounded';
    const catShape = settings?.appearance?.categoryShape || 'rounded';
    document.documentElement.style.setProperty(
      '--card-radius',
      shapeMap[shape] || '1.15rem'
    );
    document.documentElement.style.setProperty(
      '--category-radius',
      shapeMap[catShape] || '1.15rem'
    );
  }, [settings?.appearance?.cardShape, settings?.appearance?.categoryShape]);

  const refreshStore = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, catRes, prodRes, reelRes, bannerRes, reviewRes] =
        await Promise.allSettled([
          api.get('/settings'),
          api.get('/categories'),
          api.get('/products?limit=40'),
          api.get('/reels'),
          api.get('/banners'),
          api.get('/reviews/approved'),
        ]);

      let hasLiveProducts = false;

      if (settingsRes.status === 'fulfilled' && settingsRes.value.data?.data) {
        setSettings({
          ...DEFAULT_STORE_SETTINGS,
          ...settingsRes.value.data.data,
          isDemoData: false,
        });
      }

      if (
        catRes.status === 'fulfilled' &&
        Array.isArray(catRes.value.data?.data) &&
        catRes.value.data.data.length > 0
      ) {
        setCategories(catRes.value.data.data);
      }

      if (
        prodRes.status === 'fulfilled' &&
        Array.isArray(prodRes.value.data?.data?.products) &&
        prodRes.value.data.data.products.length > 0
      ) {
        setProducts(prodRes.value.data.data.products);
        hasLiveProducts = true;
      }

      if (
        reelRes.status === 'fulfilled' &&
        Array.isArray(reelRes.value.data?.data) &&
        reelRes.value.data.data.length > 0
      ) {
        setReels(reelRes.value.data.data);
      }

      if (
        bannerRes.status === 'fulfilled' &&
        Array.isArray(bannerRes.value.data?.data)
      ) {
        setBanners(bannerRes.value.data.data);
      }

      if (
        reviewRes.status === 'fulfilled' &&
        Array.isArray(reviewRes.value.data?.data)
      ) {
        setReviews(reviewRes.value.data.data);
      }

      setUsingDemoData(!hasLiveProducts);
    } catch {
      setUsingDemoData(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        setSettings,
        categories,
        products,
        reels,
        banners,
        reviews,
        loading,
        usingDemoData,
        refreshStore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
