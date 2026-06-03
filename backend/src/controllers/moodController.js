const prisma = require('../lib/prisma');

const createMood = async (req, res) => {
    try {
        const { emoji, label } = req.body;
        const userId = req.user.id;

        const mood = await prisma.moodEntry.create({
            data: { userId, emoji, label },
        });

        res.status(201).json(mood);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { createMood };
