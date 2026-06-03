const router = require('express').Router();
const multer = require('multer');
const { uploadPhoto, getPhotos, updateCaption } = require('../controllers/photoController');
const { authenticate } = require('../middleware/auth');

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are allowed'));
    },
});

router.post('/', authenticate, upload.single('photo'), uploadPhoto);
router.get('/:coupleId', authenticate, getPhotos);
router.patch('/:id/caption', authenticate, updateCaption);

module.exports = router;
