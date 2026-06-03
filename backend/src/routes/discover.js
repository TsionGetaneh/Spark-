const router = require('express').Router();
const { getProfiles, swipe } = require('../controllers/discoverController');
const { authenticate } = require('../middleware/auth');

router.get('/profiles', authenticate, getProfiles);
router.post('/swipe', authenticate, swipe);

module.exports = router;
