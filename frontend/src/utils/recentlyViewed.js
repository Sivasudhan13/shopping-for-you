const STORAGE_KEY = 'sfy_recently_viewed';
const MAX_ITEMS = 8;

export function getRecentlyViewed() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(product) {
  if (!product || !product._id) return;
  try {
    const current = getRecentlyViewed();
    const filtered = current.filter((p) => p._id !== product._id);
    const next = [
      {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        originalPrice: product.originalPrice,
        stock: product.stock,
        category: product.category,
        categoryName: product.categoryName,
        images: product.images,
        isDemo: product.isDemo,
      },
      ...filtered,
    ].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}
