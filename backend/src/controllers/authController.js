const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const generateToken = (userId) =>
    jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

const register = async (req, res) => {
    try {
        const { email, password, name, age, gender } = req.body;

        if (!email || !password || !name || !age || !gender) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (age < 18) {
            return res.status(400).json({ error: 'You must be 18 or older to use Spark' });
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(400).json({ error: 'Email already in use' });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                email,
                passwordHash,
                name,
                age: parseInt(age),
                gender,
            },
            select: {
                id: true,
                email: true,
                name: true,
                age: true,
                gender: true,
                profileComplete: true,
            },
        });

        const token = generateToken(user.id);
        res.status(201).json({ token, user });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Mark online
        await prisma.user.update({
            where: { id: user.id },
            data: { isOnline: true },
        });

        const token = generateToken(user.id);

        // Check if in a couple
        const couple = await prisma.couple.findFirst({
            where: {
                OR: [{ userAId: user.id }, { userBId: user.id }],
            },
        });

        const { passwordHash, ...safeUser } = user;
        res.json({ token, user: { ...safeUser, isOnline: true }, hasCouple: !!couple });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const logout = async (req, res) => {
    try {
        await prisma.user.update({
            where: { id: req.user.id },
            data: { isOnline: false, lastSeen: new Date() },
        });
        res.json({ message: 'Logged out successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

const me = async (req, res) => {
    try {
        const couple = await prisma.couple.findFirst({
            where: {
                OR: [{ userAId: req.user.id }, { userBId: req.user.id }],
            },
            include: {
                userA: { select: { id: true, name: true, photos: true, isOnline: true } },
                userB: { select: { id: true, name: true, photos: true, isOnline: true } },
            },
        });

        res.json({ user: req.user, hasCouple: !!couple, couple: couple || null });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { register, login, logout, me };
