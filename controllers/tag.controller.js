import Bookmark from '../models/Bookmark.js';
export const listTags = async (req, res) => {
    const agg = await Bookmark.aggregate([
        { $match: { userId: req.user._id } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $project: { tag: '$_id', count: 1, _id: 0 } },
        { $sort: { count: -1 } }
    ]);
    res.json({ tags: agg });
};


