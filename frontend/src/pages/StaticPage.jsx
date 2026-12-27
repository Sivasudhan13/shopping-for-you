import { useStore } from '../context/StoreContext';
import ThemeSelector from '../components/common/ThemeSelector';

const CONTENT = {
  about: {
    title: 'About SHOPPING FOR YOU',
    body: [
      'SHOPPING FOR YOU ("Your Style, Your Choice!") is an Indian fashion, jewellery, cosmetics, beauty, perfume, watch, and lifestyle brand loved by our 813K+ Instagram community (@shopping_for_you_001).',
      'Watch It. Love It. Shop It. We bring curated, trendy everyday favourites straight from our reels to your doorstep.',
    ],
  },
  contact: {
    title: 'Contact Us',
    body: [
      'Need help with an order, product availability, or sizing? Reach out to our team via WhatsApp or email configured in Store Settings.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'We respect your privacy and collect only the details needed to process your orders, manage your account, and improve your shopping experience.',
      'We never store raw card numbers or CVV details; online payments are processed securely through Razorpay.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'By placing an order on SHOPPING FOR YOU, you agree to provide accurate delivery and contact information.',
      'Product prices and availability are subject to configured store inventory.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    body: [
      'Orders are dispatched via configurable Indian shipping partners. Standard and express delivery options are shown at checkout.',
      'Use the Delivery Pincode Checker on any product page to verify serviceability.',
    ],
  },
  returns: {
    title: 'Return & Refund Policy',
    body: [
      'If you receive a damaged or incorrect item, please contact our support team within 48 hours of delivery with your order number and unboxing details.',
    ],
  },
};

export default function StaticPage({ pageKey = 'about' }) {
  const { settings } = useStore();
  const page = CONTENT[pageKey] || CONTENT.about;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-surface rounded-3xl border border-border p-8 sm:p-10 shadow-card space-y-4">
        <h1 className="font-display text-3xl font-bold text-text-main">
          {page.title}
        </h1>
        {page.body.map((p, i) => (
          <p key={i} className="text-sm sm:text-base text-text-muted leading-relaxed">
            {p}
          </p>
        ))}

        {pageKey === 'contact' && (
          <div className="pt-4 border-t border-border space-y-2 text-sm text-text-main">
            <p>
              <span className="font-semibold">Instagram:</span>{' '}
              {settings?.instagramHandle || '@shopping_for_you_001'}
            </p>
            {settings?.whatsappNumber && (
              <p>
                <span className="font-semibold">WhatsApp:</span>{' '}
                {settings.whatsappNumber}
              </p>
            )}
            {settings?.supportEmail && (
              <p>
                <span className="font-semibold">Email:</span>{' '}
                {settings.supportEmail}
              </p>
            )}
          </div>
        )}
      </div>

      {pageKey === 'about' && (
        <div className="bg-surface rounded-3xl border border-border p-6 sm:p-8 shadow-card space-y-4">
          <h2 className="font-display text-xl font-bold text-text-main">
            Personalize Your Store Theme
          </h2>
          <p className="text-sm text-text-muted">
            Switch between all 10 curated colour themes anytime:
          </p>
          <ThemeSelector variant="grid" />
        </div>
      )}
    </div>
  );
}
