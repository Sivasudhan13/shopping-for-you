const mongoose = require('mongoose');

const reelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    reelUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    thumbnail: { type: String, required: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    isPublished: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reel', reelSchema);
