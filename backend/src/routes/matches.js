const router = require('express').Router();
const { getMatches, getMatch } = require('../controllers/matchController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, getMatches);
router.get('/:id', authenticate, getMatch);

module.exports = router;
