const prisma = require('../lib/prisma');

const getMessages = async (req, res) => {
    try {
        const { matchId, coupleId, cursor, limit = 30 } = req.query;
        const userId = req.user.id;

        if (!matchId && !coupleId) {
            return res.status(400).json({ error: 'matchId or coupleId required' });
        }

        // Verify access
        if (matchId) {
            const match = await prisma.match.findUnique({ where: { id: matchId } });
            if (!match || (match.userAId !== userId && match.userBId !== userId)) {
                return res.status(403).json({ error: 'Forbidden' });
            }
        }

        if (coupleId) {
            const couple = await prisma.couple.findUnique({ where: { id: coupleId } });
            if (!couple || (couple.userAId !== userId && couple.userBId !== userId)) {
                return res.status(403).json({ error: 'Forbidden' });
            }
        }

        const where = matchId ? { matchId } : { coupleId };
        if (cursor) where.createdAt = { lt: new Date(cursor) };

        const messages = await prisma.message.findMany({
            where,
            include: {
                sender: { select: { id: true, name: true, photos: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: parseInt(limit),
        });

        // Mark as read
        await prisma.message.updateMany({
            where: { ...where, senderId: { not: userId }, read: false },
            data: { read: true },
        });

        res.json(messages.reverse());
    } catch (err) {
        console.error('Get messages error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const sendMessage = async (req, res) => {
    try {
        const { matchId, coupleId, content, type = 'text' } = req.body;
        const userId = req.user.id;

        if (!content) return res.status(400).json({ error: 'Content required' });
        if (!matchId && !coupleId) return res.status(400).json({ error: 'matchId or coupleId required' });

        const message = await prisma.message.create({
            data: {
                senderId: userId,
                matchId: matchId || null,
                coupleId: coupleId || null,
                content,
                type,
            },
            include: {
                sender: { select: { id: true, name: true, photos: true } },
            },
        });

        const roomId = matchId || coupleId;
        req.io.to(roomId).emit('new_message', { message });

        res.status(201).json(message);
    } catch (err) {
        console.error('Send message error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { getMessages, sendMessage };
