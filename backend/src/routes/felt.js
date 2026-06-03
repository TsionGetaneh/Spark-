const router = require('express').Router();
const { createFelt, getFelt } = require('../controllers/feltController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createFelt);
router.get('/', authenticate, getFelt);

module.exports = router;
