const router = require('express').Router();
const { createDay, getDays } = require('../controllers/dayController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createDay);
router.get('/:coupleId', authenticate, getDays);

module.exports = router;
