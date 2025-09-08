import ShortLink from '../models/ShortLink.js';
import { generateShortCode } from '../utils/shortcode.js';

export const shorten = async (req, res) => {
    const { url, expiresAt, bookmarkId } = req.body;
    let shortCode = generateShortCode();
    while (await ShortLink.findOne({ shortCode })) {
        shortCode = generateShortCode();
    }
    const short = await ShortLink.create({
        shortCode,
        originalUrl: url,
        bookmarkId: bookmarkId || null,
        userId: req.user._id,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined
    });
    res.status(201).json(short);
};

export const myUrls = async (req, res) => {
    const items = await ShortLink.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ items });
};

export const stats = async (req, res) => {
    const item = await ShortLink.findOne({ _id: req.params.id, userId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
};

export const redirect = async (req, res) => {
    const found = await ShortLink.findOne({ shortCode: req.params.shortCode });
    if (!found) return res.status(404).send('Not found');
    if (found.expiresAt && found.expiresAt < new Date()) return res.status(410).send('Link expired');

    found.clicks += 1;
    found.clickHistory.push({
        ipAddress: req.headers['x-forwarded-for']?.toString().split(',')[0] || req.socket.remoteAddress || '',
        userAgent: req.headers['user-agent'] || ''
    });
    await found.save();

    res.redirect(found.originalUrl);
};


