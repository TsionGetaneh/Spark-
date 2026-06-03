const prisma = require('../lib/prisma');
const { uploadToR2 } = require('../lib/r2');
const { generatePhotoCaption } = require('../lib/ai');

const uploadPhoto = async (req, res) => {
    try {
        const { coupleId } = req.body;
        const userId = req.user.id;

        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        // Verify couple membership
        const couple = await prisma.couple.findUnique({ where: { id: coupleId } });
        if (!couple || (couple.userAId !== userId && couple.userBId !== userId)) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        // Upload to R2
        const url = await uploadToR2(req.file.buffer, req.file.mimetype, 'couple-photos');

        // Generate AI caption
        const aiCaption = await generatePhotoCaption(new Date().toLocaleDateString());

        const photo = await prisma.couplePhoto.create({
            data: {
                coupleId,
                uploaderId: userId,
                url,
                aiCaption,
            },
            include: {
                uploader: { select: { id: true, name: true } },
            },
        });

        res.status(201).json(photo);
    } catch (err) {
        console.error('Upload photo error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

const getPhotos = async (req, res) => {
    try {
        const { coupleId } = req.params;
        const userId = req.user.id;

        const couple = await prisma.couple.findUnique({ where: { id: coupleId } });
        if (!couple || (couple.userAId !== userId && couple.userBId !== userId)) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        const photos = await prisma.couplePhoto.findMany({
            where: { coupleId },
            include: {
                uploader: { select: { id: true, name: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json(photos);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

const updateCaption = async (req, res) => {
    try {
        const { id } = req.params;
        const { caption } = req.body;

        const photo = await prisma.couplePhoto.update({
            where: { id },
            data: { caption },
        });

        res.json(photo);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { uploadPhoto, getPhotos, updateCaption };
