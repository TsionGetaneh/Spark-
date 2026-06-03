const prisma = require('../lib/prisma');

const propose = async (req, res) => {
    try {
        const { matchId, partnerId } = req.body;
        const userId = req.user.id;

        // Verify the match is valid
        const match = await prisma.match.findFirst({
            where: {
                id: matchId,
                OR: [
                    { userAId: userId, userBId: partnerId },
                    { userAId: partnerId, userBId: userId },
                ],
            },
        });

        if (!match) return res.status(404).json({ error: 'Match not found' });

        // Check if couple already exists
        const existing = await prisma.couple.findFirst({
            where: {
                OR: [
                    { userAId: userId, userBId: partnerId },
                    { userAId: partnerId, userBId: userId },
                ],
            },
        });

        if (existing) return res.status(400).json({ error: 'Couple already exists', couple: existing });

        const couple = await prisma.couple.create({
            data: {
                userAId: userId,
                userBId: partnerId,
            },
            include: {
                userA: { select: { id: true, name: true, photos: true } },
                userB: { select: { id: true, name: true, photos: true } },
            },
        });

        // Notify both via socket
        req.io.to(userId).emit('couple_created', { couple });
        req.io.to(partnerId).emit('couple_created', { couple });

        res.status(201).json(couple);
    } catch (err) {
        console.error('Propose error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const getMyCouple = async (req, res) => {
    try {
        const userId = req.user.id;

        const couple = await prisma.couple.findFirst({
            where: {
                OR: [{ userAId: userId }, { userBId: userId }],
            },
            include: {
                userA: { select: { id: true, name: true, photos: true, isOnline: true, lastSeen: true, bio: true, interests: true } },
                userB: { select: { id: true, name: true, photos: true, isOnline: true, lastSeen: true, bio: true, interests: true } },
                pairMoods: {
                    orderBy: { date: 'desc' },
                    take: 1,
                },
            },
        });

        if (!couple) return res.status(404).json({ error: 'No couple found' });

        // Calculate days together
        const daysTogether = Math.floor(
            (Date.now() - new Date(couple.anniversary).getTime()) / (1000 * 60 * 60 * 24)
        );

        const partner = couple.userAId === userId ? couple.userB : couple.userA;

        res.json({ ...couple, daysTogether, partner });
    } catch (err) {
        console.error('Get couple error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const updateCouple = async (req, res) => {
    try {
        const userId = req.user.id;
        const { coupleName, coupleEmoji } = req.body;

        const couple = await prisma.couple.findFirst({
            where: {
                OR: [{ userAId: userId }, { userBId: userId }],
            },
        });

        if (!couple) return res.status(404).json({ error: 'No couple found' });

        const updated = await prisma.couple.update({
            where: { id: couple.id },
            data: {
                ...(coupleName !== undefined && { coupleName }),
                ...(coupleEmoji !== undefined && { coupleEmoji }),
            },
            include: {
                userA: { select: { id: true, name: true, photos: true } },
                userB: { select: { id: true, name: true, photos: true } },
            },
        });

        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

const setPairMood = async (req, res) => {
    try {
        const userId = req.user.id;
        const { emoji, label } = req.body;

        const couple = await prisma.couple.findFirst({
            where: {
                OR: [{ userAId: userId }, { userBId: userId }],
            },
        });

        if (!couple) return res.status(404).json({ error: 'No couple found' });

        // Find today's pair mood or create one
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let pairMood = await prisma.pairMood.findFirst({
            where: {
                coupleId: couple.id,
                date: { gte: today },
            },
        });

        const isUserA = couple.userAId === userId;
        const updateData = isUserA
            ? { userAEmoji: emoji, userALabel: label }
            : { userBEmoji: emoji, userBLabel: label };

        if (pairMood) {
            pairMood = await prisma.pairMood.update({
                where: { id: pairMood.id },
                data: updateData,
            });
        } else {
            pairMood = await prisma.pairMood.create({
                data: {
                    coupleId: couple.id,
                    ...updateData,
                },
            });
        }

        // Save to MoodEntry too
        await prisma.moodEntry.create({
            data: { userId, emoji, label },
        });

        // Emit to couple room
        const partnerId = isUserA ? couple.userBId : couple.userAId;
        req.io.to(couple.id).emit('pair_mood_updated', { pairMood, updatedBy: userId });
        req.io.to(partnerId).emit('pair_mood_updated', { pairMood, updatedBy: userId });

        res.json(pairMood);
    } catch (err) {
        console.error('Pair mood error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { propose, getMyCouple, updateCouple, setPairMood };
