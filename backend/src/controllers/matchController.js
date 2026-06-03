const prisma = require('../lib/prisma');

const getMatches = async (req, res) => {
    try {
        const userId = req.user.id;

        const matches = await prisma.match.findMany({
            where: {
                OR: [{ userAId: userId }, { userBId: userId }],
            },
            include: {
                userA: { select: { id: true, name: true, photos: true, isOnline: true, lastSeen: true } },
                userB: { select: { id: true, name: true, photos: true, isOnline: true, lastSeen: true } },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    select: { content: true, createdAt: true, senderId: true, type: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Return partner info from each match
        const formatted = matches.map((m) => {
            const partner = m.userAId === userId ? m.userB : m.userA;
            const lastMessage = m.messages[0] || null;
            return {
                id: m.id,
                partner,
                lastMessage,
                createdAt: m.createdAt,
            };
        });

        res.json(formatted);
    } catch (err) {
        console.error('Get matches error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const getMatch = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const match = await prisma.match.findUnique({
            where: { id },
            include: {
                userA: { select: { id: true, name: true, photos: true, bio: true, interests: true, isOnline: true, lastSeen: true } },
                userB: { select: { id: true, name: true, photos: true, bio: true, interests: true, isOnline: true, lastSeen: true } },
            },
        });

        if (!match) return res.status(404).json({ error: 'Match not found' });

        if (match.userAId !== userId && match.userBId !== userId) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        const partner = match.userAId === userId ? match.userB : match.userA;
        res.json({ ...match, partner });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { getMatches, getMatch };
