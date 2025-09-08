import User from '../models/User.js';
import { signJwt } from '../utils/jwt.js';

export const register = async (req, res) => {
    const { email, password, name } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const user = await User.create({ email, password, name });
    const token = signJwt(user._id);
    res.status(201).json({ token, user: { id: user._id, email: user.email, name: user.name } });
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = signJwt(user._id);
    res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
};

export const me = async (req, res) => {
    res.json({ user: req.user });
};


