const router = require('express').Router();
const { propose, getMyCouple, updateCouple, setPairMood } = require('../controllers/coupleController');
const { authenticate } = require('../middleware/auth');

router.post('/propose', authenticate, propose);
router.get('/me', authenticate, getMyCouple);
router.patch('/me', authenticate, updateCouple);
router.post('/pair-mood', authenticate, setPairMood);

module.exports = router;
