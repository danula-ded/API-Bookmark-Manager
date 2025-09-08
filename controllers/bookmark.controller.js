import Bookmark from '../models/Bookmark.js';
import { fetchMetadata } from '../utils/metadata.js';

export const list = async (req, res) => {
    const { tag, q, favorite, limit = 20, page = 1 } = req.query;
    const filter = { userId: req.user._id };
    if (tag) filter.tags = tag;
    if (favorite === 'true') filter.isFavorite = true;
    if (q) {
        filter.$or = [
            { title: new RegExp(q, 'i') },
            { description: new RegExp(q, 'i') },
            { url: new RegExp(q, 'i') }
        ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
        Bookmark.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
        Bookmark.countDocuments(filter)
    ]);
    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
};

export const getOne = async (req, res) => {
    const item = await Bookmark.findOne({ _id: req.params.id, userId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
};

export const create = async (req, res) => {
    const { url, title, description, tags, isFavorite } = req.body;
    const meta = await fetchMetadata(url);
    const bookmark = await Bookmark.create({
        url, title, description, tags, isFavorite, userId: req.user._id, meta
    });
    res.status(201).json(bookmark);
};

export const update = async (req, res) => {
    const payload = { ...req.body };
    if (payload.url) payload.meta = await fetchMetadata(payload.url);
    const item = await Bookmark.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        { $set: payload },
        { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
};

export const remove = async (req, res) => {
    const item = await Bookmark.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.status(204).send();
};

export const search = async (req, res) => {
    const { q } = req.query;
    if (!q) return res.json({ items: [] });
    const items = await Bookmark.find({
        userId: req.user._id,
        $or: [
            { title: new RegExp(q, 'i') },
            { description: new RegExp(q, 'i') },
            { url: new RegExp(q, 'i') },
            { tags: new RegExp(q, 'i') }
        ]
    }).limit(50);
    res.json({ items });
};


