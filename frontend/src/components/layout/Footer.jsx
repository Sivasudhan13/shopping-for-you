import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, Mail } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useStore } from '../../context/StoreContext';

export default function Footer() {
  const { settings, categories } = useStore();
  const whatsappClean = (settings?.whatsappNumber || '').replace(/\D/g, '');
  const whatsappHref = whatsappClean
    ? `https://wa.me/${whatsappClean}`
    : '/contact';

  return (
    <footer className="bg-surface border-t border-border mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo />
            <p className="text-sm text-text-muted leading-relaxed">
              {settings?.tagline || 'Your Style, Your Choice!'} — Trendy
              fashion accessories, jewellery, cosmetics, beauty products,
              perfumes, watches & curated gifts.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings?.instagramUrl || 'https://www.instagram.com/shopping_for_you_001/'}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary-dark hover:bg-primary hover:text-primary-contrast transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              {whatsappClean ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp Support"
                  className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary-dark hover:bg-primary hover:text-primary-contrast transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  to="/contact"
                  aria-label="Contact Support"
                  className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary-dark hover:bg-primary hover:text-primary-contrast transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </Link>
              )}
              {settings?.supportEmail && (
                <a
                  href={`mailto:${settings.supportEmail}`}
                  aria-label="Email Support"
                  className="w-9 h-9 rounded-full bg-bg border border-border flex items-center justify-center text-primary-dark hover:bg-primary hover:text-primary-contrast transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-text-main mb-4">
              Shop Categories
            </h3>
            <ul className="space-y-2 text-sm text-text-muted">
              {categories.slice(0, 7).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="hover:text-primary-dark transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-text-main mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm text-text-muted">
              <li>
                <Link to="/about" className="hover:text-primary-dark">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary-dark">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/reels" className="hover:text-primary-dark">
                  Trending Reels
                </Link>
              </li>
              <li>
                <Link to="/offers" className="hover:text-primary-dark">
                  Offers & Deals
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-primary-dark">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-primary-dark">
                  My Orders &amp; Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-text-main mb-4">
              Policies
            </h3>
            <ul className="space-y-2 text-sm text-text-muted">
              <li>
                <Link to="/policy/privacy" className="hover:text-primary-dark">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policy/terms" className="hover:text-primary-dark">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/policy/shipping" className="hover:text-primary-dark">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/policy/returns" className="hover:text-primary-dark">
                  Return & Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
          <p>
            © {new Date().getFullYear()} SHOPPING FOR YOU (
            {settings?.instagramHandle || '@shopping_for_you_001'}). All rights
            reserved.
          </p>
          <p>
            Watch It. Love It. Shop It. •{' '}
            <span className="font-semibold text-text-main">
              Developed by In My Solution
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
