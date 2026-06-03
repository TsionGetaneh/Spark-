const prisma = require('../lib/prisma');
const { uploadToR2 } = require('../lib/r2');

const getUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                age: true,
                gender: true,
                bio: true,
                location: true,
                interests: true,
                photos: true,
                isOnline: true,
                lastSeen: true,
            },
        });

        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { bio, location, interests, photos, name, age } = req.body;

        const updateData = {};
        if (bio !== undefined) updateData.bio = bio;
        if (location !== undefined) updateData.location = location;
        if (interests !== undefined) updateData.interests = interests;
        if (photos !== undefined) updateData.photos = photos;
        if (name !== undefined) updateData.name = name;
        if (age !== undefined) updateData.age = parseInt(age);

        // Mark profile complete if essentials present
        const currentUser = await prisma.user.findUnique({ where: { id: req.user.id } });
        const mergedPhotos = photos || currentUser.photos;
        const mergedBio = bio !== undefined ? bio : currentUser.bio;

        if (mergedPhotos.length > 0 && mergedBio) {
            updateData.profileComplete = true;
        }

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: updateData,
            select: {
                id: true,
                name: true,
                age: true,
                gender: true,
                bio: true,
                location: true,
                interests: true,
                photos: true,
                profileComplete: true,
                isOnline: true,
            },
        });

        res.json(user);
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { getUser, updateProfile };
