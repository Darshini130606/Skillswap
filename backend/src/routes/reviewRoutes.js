const router = require('express').Router();
const { auth } = require('../middleware/auth');
const c = require('../controllers/reviewController');

router.post('/', auth(), c.create);
router.get('/top-mentors', c.topMentors);
router.get('/leaderboard', c.leaderboard);

module.exports = router;
