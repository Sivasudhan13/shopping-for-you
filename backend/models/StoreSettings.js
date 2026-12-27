const mongoose = require('mongoose');

const storeSettingsSchema = new mongoose.Schema(
  {
    brandName: { type: String, default: 'SHOPPING FOR YOU' },
    tagline: { type: String, default: 'Your Style, Your Choice!' },
    altTagline: { type: String, default: 'Watch It. Love It. Shop It.' },
    instagramHandle: { type: String, default: '@shopping_for_you_001' },
    instagramUrl: {
      type: String,
      default: 'https://www.instagram.com/shopping_for_you_001/',
    },
    instagramFollowers: { type: String, default: '813K+' },
    whatsappNumber: { type: String, default: '917502451512' },
    supportEmail: { type: String, default: '' },
    announcements: {
      type: [String],
      default: [
        'Welcome to Shopping For You!',
        'Discover New Arrivals',
        'Special Shopping Offers',
      ],
    },
    defaultTheme: { type: String, default: 'pink-blossom' },
    heroPriceBadge: { type: String, default: 'Price starts from ₹10 onwards' },
    heroCarousel: {
      enabled: { type: Boolean, default: true },
      slides: [
        {
          imageUrl: { type: String, required: true },
          caption: { type: String, default: '' },
        },
      ],
    },
    appearance: {
      navbarStyle: {
        type: String,
        enum: ['classic', 'floating', 'centered'],
        default: 'classic',
      },
      cardShape: {
        type: String,
        enum: ['square', 'sharp', 'soft', 'rounded', 'smooth', 'pill', 'leaf', 'arch'],
        default: 'rounded',
      },
      categoryShape: {
        type: String,
        enum: ['square', 'sharp', 'soft', 'rounded', 'smooth', 'pill', 'leaf', 'circle'],
        default: 'rounded',
      },
      celebration: {
        type: String,
        enum: ['none', 'diwali', 'pongal', 'new-year', 'christmas', 'bakrid', 'easter', 'holi'],
        default: 'none',
      },
      showDecorativeAnimations: {
        type: Boolean,
        default: true,
      },
    },
    reviewSettings: {
      minDisplayRating: { type: Number, default: 4, min: 1, max: 5 },
      autoApproveMinRating: { type: Number, default: 4, min: 1, max: 6 },
    },
    aboutProfile: {
      ownerName: { type: String, default: 'Founder — SHOPPING FOR YOU' },
      ownerRole: { type: String, default: 'Founder & Curator' },
      ownerImage: {
        type: String,
        default:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
      },
      ownerBio: {
        type: String,
        default:
          'Curating trendy fashion accessories, jhumkas, cosmetics, perfumes, and everyday lifestyle favourites for our Instagram family.',
      },
      storeStory: {
        type: String,
        default:
          'SHOPPING FOR YOU (@shopping_for_you_001) brings curated, stylish everyday essentials from our Instagram reels directly to your doorstep across India.',
      },
      experienceYears: { type: String, default: '' },
      productsSold: { type: String, default: '' },
      trustedCustomers: { type: String, default: '' },
    },
    dealOfTheDay: {
      enabled: { type: Boolean, default: true },
      title: { type: String, default: 'Deal of the Day' },
      subtitle: { type: String, default: 'Handpicked daily steals — grab them before they are gone!' },
      endsAt: { type: String, default: '' },
      productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    },
    codEnabled: { type: Boolean, default: true },
    shippingConfig: {
      flatRate: { type: Number, default: 49 },
      expressRate: { type: Number, default: 99 },
      freeShippingThreshold: { type: Number, default: 499 },
      showShippingPromo: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
