const router = require('express').Router();
const { createMood } = require('../controllers/moodController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createMood);

module.exports = router;
