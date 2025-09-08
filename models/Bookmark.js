import mongoose from 'mongoose';

const metaSchema = new mongoose.Schema(
  {
    ogTitle: String,
    ogImage: String,
    ogDescription: String,
  },
  { _id: false },
);

const bookmarkSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    title: String,
    description: String,
    tags: { type: [String], index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    isFavorite: { type: Boolean, default: false },
    meta: metaSchema,
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } },
);

bookmarkSchema.index({ userId: 1, url: 1 }, { unique: true });

export default mongoose.model('Bookmark', bookmarkSchema);
