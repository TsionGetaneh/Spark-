const prisma = require('../lib/prisma');
const { generateDaySummary } = require('../lib/ai');

const createDay = async (req, res) => {
    try {
        const { summary, mood, highlight } = req.body;
        const userId = req.user.id;

        const couple = await prisma.couple.findFirst({
            where: { OR: [{ userAId: userId }, { userBId: userId }] },
        });

        if (!couple) return res.status(404).json({ error: 'No couple found' });

        // AI-enhanced summary
        const aiSummary = await generateDaySummary(summary);

        const day = await prisma.dayEntry.create({
            data: {
                userId,
                coupleId: couple.id,
                summary: aiSummary,
                mood,
                highlight: highlight || null,
            },
            include: {
                user: { select: { id: true, name: true, photos: true } },
            },
        });

        // Notify partner
        const partnerId = couple.userAId === userId ? couple.userBId : couple.userAId;
        req.io.to(partnerId).emit('new_day_entry', { entry: day });

        res.status(201).json(day);
    } catch (err) {
        console.error('Create day error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const getDays = async (req, res) => {
    try {
        const { coupleId } = req.params;
        const userId = req.user.id;

        const couple = await prisma.couple.findUnique({ where: { id: coupleId } });
        if (!couple || (couple.userAId !== userId && couple.userBId !== userId)) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        const entries = await prisma.dayEntry.findMany({
            where: { coupleId },
            include: {
                user: { select: { id: true, name: true, photos: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 30,
        });

        // Group by date, pair entries
        const grouped = {};
        entries.forEach((e) => {
            const date = new Date(e.createdAt).toDateString();
            if (!grouped[date]) grouped[date] = [];
            grouped[date].push(e);
        });

        res.json({ entries, grouped });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { createDay, getDays };
