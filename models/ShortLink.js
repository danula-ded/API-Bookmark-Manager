import mongoose from 'mongoose';

const clickSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String,
  },
  { _id: false },
);

const shortLinkSchema = new mongoose.Schema(
  {
    shortCode: { type: String, unique: true, index: true, required: true },
    originalUrl: { type: String, required: true },
    bookmarkId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bookmark' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    clicks: { type: Number, default: 0 },
    clickHistory: { type: [clickSchema], default: [] },
    expiresAt: Date,
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } },
);

shortLinkSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, partialFilterExpression: { expiresAt: { $exists: true } } },
);

export default mongoose.model('ShortLink', shortLinkSchema);
