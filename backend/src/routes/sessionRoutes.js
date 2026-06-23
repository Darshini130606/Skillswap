const router = require('express').Router();
const { auth } = require('../middleware/auth');
const c = require('../controllers/sessionController');

router.get('/calendar', auth(), c.calendar);
router.post('/', auth(), c.create);
router.patch('/:id', auth(), c.update);

module.exports = router;
