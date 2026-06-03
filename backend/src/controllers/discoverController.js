const prisma = require('../lib/prisma');
const { getCompatibilityScore } = require('../lib/ai');

const getProfiles = async (req, res) => {
    try {
        const { minAge = 18, maxAge = 99, limit = 10 } = req.query;
        const userId = req.user.id;
        const userGender = req.user.gender;

        // Get IDs already swiped
        const swiped = await prisma.swipe.findMany({
            where: { fromId: userId },
            select: { toId: true },
        });
        const swipedIds = swiped.map((s) => s.toId);
        swipedIds.push(userId); // exclude self

        // Get opposite gender (straight app)
        const targetGender = userGender === 'male' ? 'female' : 'male';

        const profiles = await prisma.user.findMany({
            where: {
                id: { notIn: swipedIds },
                gender: targetGender,
                age: { gte: parseInt(minAge), lte: parseInt(maxAge) },
                profileComplete: true,
            },
            select: {
                id: true,
                name: true,
                age: true,
                bio: true,
                location: true,
                interests: true,
                photos: true,
                isOnline: true,
            },
            take: parseInt(limit),
            orderBy: { createdAt: 'desc' },
        });

        // Add AI compatibility scores
        const profilesWithScore = await Promise.all(
            profiles.map(async (profile) => {
                const aiResult = await getCompatibilityScore(
                    req.user.interests || [],
                    profile.interests || []
                );
                return { ...profile, compatibility: aiResult };
            })
        );

        res.json(profilesWithScore);
    } catch (err) {
        console.error('Discover profiles error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const swipe = async (req, res) => {
    try {
        const { targetId, direction } = req.body;
        const userId = req.user.id;

        if (!['like', 'pass', 'super'].includes(direction)) {
            return res.status(400).json({ error: 'Invalid direction' });
        }

        // Upsert swipe
        await prisma.swipe.upsert({
            where: { fromId_toId: { fromId: userId, toId: targetId } },
            update: { direction },
            create: { fromId: userId, toId: targetId, direction },
        });

        let match = null;

        // Check for mutual like
        if (direction === 'like' || direction === 'super') {
            const theirSwipe = await prisma.swipe.findUnique({
                where: { fromId_toId: { fromId: targetId, toId: userId } },
            });

            if (theirSwipe && (theirSwipe.direction === 'like' || theirSwipe.direction === 'super')) {
                // Check if match already exists
                const existingMatch = await prisma.match.findFirst({
                    where: {
                        OR: [
                            { userAId: userId, userBId: targetId },
                            { userAId: targetId, userBId: userId },
                        ],
                    },
                });

                if (!existingMatch) {
                    match = await prisma.match.create({
                        data: { userAId: userId, userBId: targetId },
                        include: {
                            userA: { select: { id: true, name: true, photos: true } },
                            userB: { select: { id: true, name: true, photos: true } },
                        },
                    });

                    // Emit new_match via socket
                    req.io.to(userId).emit('new_match', { match });
                    req.io.to(targetId).emit('new_match', { match });
                }
            }
        }

        res.json({ success: true, match });
    } catch (err) {
        console.error('Swipe error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { getProfiles, swipe };
