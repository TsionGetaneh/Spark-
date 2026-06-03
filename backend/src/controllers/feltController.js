const prisma = require('../lib/prisma');

const createFelt = async (req, res) => {
    try {
        const { emoji, note, type } = req.body;
        const userId = req.user.id;

        const validTypes = ['daily', 'love_note', 'gratitude', 'conflict'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({ error: 'Invalid type' });
        }

        const couple = await prisma.couple.findFirst({
            where: { OR: [{ userAId: userId }, { userBId: userId }] },
        });

        if (!couple) return res.status(404).json({ error: 'No couple found' });

        const felt = await prisma.feltEntry.create({
            data: { coupleId: couple.id, userId, emoji, note, type },
            include: {
                user: { select: { id: true, name: true, photos: true } },
            },
        });

        // Notify partner
        const partnerId = couple.userAId === userId ? couple.userBId : couple.userAId;
        req.io.to(partnerId).emit('new_felt', { felt });
        req.io.to(couple.id).emit('new_felt', { felt });

        res.status(201).json(felt);
    } catch (err) {
        console.error('Create felt error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const getFelt = async (req, res) => {
    try {
        const userId = req.user.id;
        const { type, limit = 20 } = req.query;

        const couple = await prisma.couple.findFirst({
            where: { OR: [{ userAId: userId }, { userBId: userId }] },
        });

        if (!couple) return res.status(404).json({ error: 'No couple found' });

        const where = { coupleId: couple.id };
        if (type) where.type = type;

        const entries = await prisma.feltEntry.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, photos: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: parseInt(limit),
        });

        res.json(entries);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { createFelt, getFelt };
