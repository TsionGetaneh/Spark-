const router = require('express').Router();
const { startGame, getCard, makeMove } = require('../controllers/gameController');
const { authenticate } = require('../middleware/auth');

router.post('/start', authenticate, startGame);
router.get('/card/:type', authenticate, getCard);
router.post('/:gameId/move', authenticate, makeMove);

module.exports = router;
