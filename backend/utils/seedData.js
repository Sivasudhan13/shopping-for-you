require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Reel = require('../models/Reel');
const StoreSettings = require('../models/StoreSettings');

const CATEGORIES = [
  { name: 'Earrings & Jhumkas', slug: 'earrings-jhumkas', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80', sortOrder: 1 },
  { name: 'Jewellery', slug: 'jewellery', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80', sortOrder: 2 },
  { name: 'Hair Accessories', slug: 'hair-accessories', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80', sortOrder: 3 },
  { name: 'Cosmetics', slug: 'cosmetics', image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80', sortOrder: 4 },
  { name: 'Beauty Products', slug: 'beauty-products', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80', sortOrder: 5 },
  { name: 'Perfumes', slug: 'perfumes', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80', sortOrder: 6 },
  { name: 'Watches', slug: 'watches', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80', sortOrder: 7 },
  { name: 'Bags', slug: 'bags', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80', sortOrder: 8 },
  { name: 'Gifts', slug: 'gifts', image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80', sortOrder: 9 },
  { name: 'Toys', slug: 'toys', image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=600&q=80', sortOrder: 10 },
  { name: 'Lifestyle Accessories', slug: 'lifestyle-accessories', image: 'https://images.unsplash.com/photo-1513519245088-029295015038?auto=format&fit=crop&w=600&q=80', sortOrder: 11 },
];

const SAMPLE_PRODUCTS = [
  {
    name: 'Pearl Oxidised Chandbali Jhumkas',
    slug: 'pearl-oxidised-chandbali-jhumkas',
    category: 'earrings-jhumkas',
    categoryName: 'Earrings & Jhumkas',
    price: 199,
    originalPrice: 349,
    stock: 25,
    isTrending: true,
    isNewArrival: true,
    isDemo: true,
    colors: ['Silver Pearl', 'Antique Gold'],
    variants: [{ label: 'Standard Pair', price: 199, stock: 25 }],
    images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'],
    description: 'Demo product: Lightweight festive chandbali jhumkas with faux pearl drops.',
  },
  {
    name: 'Pastel Matte Hair Claw Clip Set',
    slug: 'pastel-matte-hair-claw-clip-set',
    category: 'hair-accessories',
    categoryName: 'Hair Accessories',
    price: 99,
    originalPrice: 179,
    stock: 40,
    isTrending: true,
    isNewArrival: false,
    isDemo: true,
    colors: ['Blush Pink', 'Lavender'],
    variants: [{ label: 'Pack of 2', price: 99, stock: 40 }],
    images: ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'],
    description: 'Demo product: Non-slip matte acrylic claw clips for everyday styling.',
  },
  {
    name: 'Velvet Rose Matte Lipstick',
    slug: 'velvet-rose-matte-lipstick',
    category: 'cosmetics',
    categoryName: 'Cosmetics',
    price: 189,
    originalPrice: 299,
    stock: 18,
    isTrending: true,
    isNewArrival: true,
    isDemo: true,
    colors: ['Velvet Rose', 'Berry Mauve'],
    variants: [{ label: '4.2g', price: 189, stock: 18 }],
    images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80'],
    description: 'Demo product: Smooth soft-matte lip colour for everyday wear.',
  },
  {
    name: 'Floral Blossom Eau De Parfum',
    slug: 'floral-blossom-eau-de-parfum',
    category: 'perfumes',
    categoryName: 'Perfumes',
    price: 299,
    originalPrice: 499,
    stock: 14,
    isTrending: true,
    isNewArrival: true,
    isDemo: true,
    colors: ['Pink Blossom'],
    variants: [{ label: '30 ml', price: 299, stock: 14 }],
    images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80'],
    description: 'Demo product: Fresh floral and white musk fragrance.',
  },
  {
    name: 'Rose Gold Mesh Analog Watch',
    slug: 'rose-gold-mesh-analog-watch',
    category: 'watches',
    categoryName: 'Watches',
    price: 279,
    originalPrice: 499,
    stock: 12,
    isTrending: false,
    isNewArrival: true,
    isDemo: true,
    colors: ['Rose Gold'],
    variants: [{ label: '34mm', price: 279, stock: 12 }],
    images: ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80'],
    description: 'Demo product: Minimalist analog watch with adjustable mesh strap.',
  },
  {
    name: 'Minimalist Scrunchie Trio',
    slug: 'minimalist-scrunchie-trio',
    category: 'hair-accessories',
    categoryName: 'Hair Accessories',
    price: 49,
    originalPrice: 99,
    stock: 60,
    isTrending: true,
    isNewArrival: false,
    isDemo: true,
    colors: ['Pastel Mix'],
    variants: [{ label: 'Set of 3', price: 49, stock: 60 }],
    images: ['https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=800&q=80'],
    description: 'Demo product: Satin-finish scrunchies gentle on hair.',
  },
];

async function runSeed() {
  await connectDB();

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@shoppingforyou.in';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@12345';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: process.env.ADMIN_NAME || 'Store Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Seeded admin user: ${adminEmail}`);
  }

  // Store settings
  const existingSettings = await StoreSettings.findOne();
  if (!existingSettings) {
    await StoreSettings.create({});
    console.log('Seeded default store settings');
  }

  // Categories
  for (const cat of CATEGORIES) {
    await Category.updateOne({ slug: cat.slug }, { $setOnInsert: cat }, { upsert: true });
  }
  console.log('Seeded categories');

  // Demo products
  const createdProducts = [];
  for (const prod of SAMPLE_PRODUCTS) {
    const doc = await Product.findOneAndUpdate(
      { slug: prod.slug },
      { $setOnInsert: prod },
      { upsert: true, new: true }
    );
    createdProducts.push(doc);
  }
  console.log('Seeded demo products');

  // Seed all 8 Instagram Reels
  const REELS = [
    {
      title: 'Trending Reel #1 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/DDjwnGWy_Q8/?hvrq=MWdxOW92eTZpbW5hdw==',
      thumbnail: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
      productIndex: 0,
      sortOrder: 1,
    },
    {
      title: 'Trending Reel #2 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/C13warGvEzJ/?knvt=dmR4aG1vd3F4ZTRn',
      thumbnail: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
      productIndex: 1,
      sortOrder: 2,
    },
    {
      title: 'Trending Reel #3 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/CwpSCYSx5xF/?evlk=cThveTlnb29rZWlq',
      thumbnail: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80',
      productIndex: 2,
      sortOrder: 3,
    },
    {
      title: 'Trending Reel #4 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/DhLKeGQhrSE/?dmpr=dTRhYzJ2c3BqMmtl',
      thumbnail: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
      productIndex: 3,
      sortOrder: 4,
    },
    {
      title: 'Trending Reel #5 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/DhJ_ae3xWir/?lqvp=MW11NTR3aW91ajVzbw==',
      thumbnail: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80',
      productIndex: 4,
      sortOrder: 5,
    },
    {
      title: 'Trending Reel #6 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/DhHalmZxxjO/?hvrq=MXBiZmpndGhwZGN3cw==',
      thumbnail: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80',
      productIndex: 5,
      sortOrder: 6,
    },
    {
      title: 'Trending Reel #7 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/Dg9icCNgmPe/?bqrl=YWxqc3djM3VnczZm',
      thumbnail: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
      productIndex: 0,
      sortOrder: 7,
    },
    {
      title: 'Trending Reel #8 — @shopping_for_you_001',
      reelUrl: 'https://www.instagram.com/reel/Dg4-schhQn9/?gwpx=MWNvMXVweHBhZ3k3MQ==',
      thumbnail: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
      productIndex: 2,
      sortOrder: 8,
    },
  ];

  for (const r of REELS) {
    const prod = createdProducts[r.productIndex] || createdProducts[0];
    await Reel.updateOne(
      { reelUrl: r.reelUrl },
      {
        $setOnInsert: {
          title: r.title,
          reelUrl: r.reelUrl,
          thumbnail: r.thumbnail,
          products: prod ? [prod._id] : [],
          isPublished: true,
          sortOrder: r.sortOrder,
        },
      },
      { upsert: true }
    );
  }
  console.log('Seeded 8 Instagram reels');

  console.log('Seed completed.');
  process.exit(0);
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
