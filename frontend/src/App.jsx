import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import MainLayout from './layouts/MainLayout';

const HomePage = lazy(() => import('./pages/HomePage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const ReelsPage = lazy(() => import('./pages/ReelsPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const StaticPage = lazy(() => import('./pages/StaticPage'));
const InvoicePage = lazy(() => import('./pages/InvoicePage'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-4 border-secondary border-t-primary animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <StoreProvider>
            <CartProvider>
              <WishlistProvider>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Dedicated Admin Routes (own layout, no customer header/footer) */}
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/admin" element={<AdminDashboard />} />

                    {/* Storefront Routes */}
                    <Route
                      path="*"
                      element={
                        <MainLayout>
                          <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/shop" element={<ShopPage />} />
                            <Route path="/search" element={<SearchPage />} />
                            <Route path="/product/:slug" element={<ProductDetailsPage />} />
                            <Route path="/reels" element={<ReelsPage />} />
                            <Route path="/offers" element={<OffersPage />} />
                            <Route path="/wishlist" element={<WishlistPage />} />
                            <Route path="/cart" element={<CartPage />} />
                            <Route path="/checkout" element={<CheckoutPage />} />
                            <Route path="/login" element={<AuthPage />} />
                            <Route path="/account" element={<AccountPage />} />
                            <Route path="/track-order" element={<TrackOrderPage />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<StaticPage pageKey="contact" />} />
                            <Route path="/policy/privacy" element={<StaticPage pageKey="privacy" />} />
                            <Route path="/policy/terms" element={<StaticPage pageKey="terms" />} />
                            <Route path="/policy/shipping" element={<StaticPage pageKey="shipping" />} />
                            <Route path="/policy/returns" element={<StaticPage pageKey="returns" />} />
                            <Route path="/invoice/:invoiceNumber" element={<InvoicePage />} />
                            <Route path="*" element={<HomePage />} />
                          </Routes>
                        </MainLayout>
                      }
                    />
                  </Routes>
                </Suspense>
              </WishlistProvider>
            </CartProvider>
          </StoreProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
