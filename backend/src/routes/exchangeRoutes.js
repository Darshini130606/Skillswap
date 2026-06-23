const router = require('express').Router();
const { auth } = require('../middleware/auth');
const c = require('../controllers/exchangeController');

router.get('/', auth(), c.history);
router.post('/', auth(), c.create);
router.patch('/:id/status', auth(), c.updateStatus);

module.exports = router;
