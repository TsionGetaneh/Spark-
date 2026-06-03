const router = require('express').Router();
const { getUser, updateProfile } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

router.get('/:id', authenticate, getUser);
router.patch('/profile', authenticate, updateProfile);

module.exports = router;
