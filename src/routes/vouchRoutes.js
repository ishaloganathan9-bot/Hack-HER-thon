const express = require('express');
const router = express.Router();
const { vouchUser, getVouches } = require('../controllers/vouchController');
const { protect } = require('../middleware/authMiddleware');

router.post('/:id', protect, vouchUser);
router.get('/:id', getVouches);

module.exports = router;