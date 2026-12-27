import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from '../common/BrandLogo';
import ThemeSelector from '../common/ThemeSelector';
import SearchModal from '../common/SearchModal';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export default function Header() {
  const { totalCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { categories, settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);

  const navbarStyle = settings?.appearance?.navbarStyle || 'classic';

  const headerWrapperClass =
    navbarStyle === 'floating'
      ? 'sticky top-2 z-40 mx-3 sm:mx-6 lg:mx-auto max-w-7xl rounded-2xl bg-surface/95 backdrop-blur-md border border-border shadow-soft'
      : 'sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-border';

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors hover:text-primary-dark ${
      isActive ? 'text-primary-dark font-semibold' : 'text-text-main'
    }`;

  return (
    <>
      <header className={headerWrapperClass}>
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 ${
            navbarStyle === 'centered' ? 'lg:grid lg:grid-cols-3' : ''
          }`}
        >
          {/* Left: Mobile Menu + Logo */}
          <div
            className={`flex items-center gap-2 ${
              navbarStyle === 'centered' ? 'lg:order-2 lg:justify-center' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-bg text-text-main"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <BrandLogo />
          </div>

          {/* Center: Desktop Navigation */}
          <nav
            className={`hidden lg:flex items-center gap-5 ${
              navbarStyle === 'centered' ? 'lg:order-1' : ''
            }`}
            aria-label="Main"
          >
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setCatDropdownOpen(true)}
              onMouseLeave={() => setCatDropdownOpen(false)}
            >
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm font-medium text-text-main hover:text-primary-dark transition-colors py-2"
              >
                Categories <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <AnimatePresence>
                {catDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full w-64 rounded-2xl bg-surface border border-border shadow-soft p-2 z-50 grid grid-cols-1 gap-0.5"
                  >
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setCatDropdownOpen(false)}
                        className="px-3 py-2 rounded-xl text-sm text-text-main hover:bg-bg hover:text-primary-dark transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/shop?sort=newest" className={navLinkClass}>
              New Arrivals
            </NavLink>
            <NavLink to="/reels" className={navLinkClass}>
              Trending Reels
            </NavLink>
            <NavLink to="/offers" className={navLinkClass}>
              Offers
            </NavLink>
          </nav>

          {/* Right: Actions */}
          <div
            className={`flex items-center gap-1.5 sm:gap-2.5 ${
              navbarStyle === 'centered' ? 'lg:order-3 lg:justify-end' : ''
            }`}
          >
            <ThemeSelector />

            <Link
              to="/search"
              aria-label="Search products"
              className="p-2 rounded-full bg-bg/70 hover:bg-secondary-soft/60 text-text-main transition-colors"
            >
              <Search strokeWidth={2.2} className="w-5 h-5" />
            </Link>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-full bg-bg/70 hover:bg-secondary-soft/60 text-text-main transition-colors"
            >
              <Heart strokeWidth={2.2} className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-contrast text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping Cart"
              className="relative p-2 rounded-full bg-bg/70 hover:bg-secondary-soft/60 text-text-main transition-colors"
            >
              <ShoppingBag strokeWidth={2.2} className="w-5 h-5" />
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-contrast text-[10px] font-bold flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </Link>

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              aria-label="User Account"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border hover:border-primary/60 text-sm font-medium text-text-main transition-colors"
            >
              <User className="w-4 h-4 text-primary-dark" />
              <span className="max-w-[90px] truncate">
                {isAuthenticated ? user?.name?.split(' ')[0] : 'Sign In'}
              </span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                aria-label="Admin Dashboard"
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-secondary-soft text-primary-dark text-xs font-bold"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-[85vw] h-full bg-surface border-r border-border p-5 flex flex-col overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <BrandLogo compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl hover:bg-bg text-text-muted"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 space-y-1 flex-1">
                {[
                  { label: 'Home', to: '/' },
                  { label: 'Shop All', to: '/shop' },
                  { label: 'Search Products', to: '/search' },
                  { label: 'New Arrivals', to: '/shop?sort=newest' },
                  { label: 'Trending Reels', to: '/reels' },
                  { label: 'Offers', to: '/offers' },
                  { label: 'Wishlist', to: '/wishlist' },
                  { label: 'Shopping Cart', to: '/cart' },
                  {
                    label: isAuthenticated ? 'My Account' : 'Sign In / Register',
                    to: isAuthenticated ? '/account' : '/login',
                  },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-text-main hover:bg-bg hover:text-primary-dark"
                  >
                    {item.label}
                  </Link>
                ))}

                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-sm font-bold text-primary-dark bg-secondary-soft/50"
                  >
                    Admin Dashboard
                  </Link>
                )}

                <div className="pt-4 mt-4 border-t border-border">
                  <p className="px-3 text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                    Categories
                  </p>
                  <div className="space-y-0.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-2 rounded-xl text-sm text-text-muted hover:text-text-main hover:bg-bg"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
