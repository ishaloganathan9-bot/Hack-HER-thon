const express = require('express');
const router = express.Router();
const { postSwap, getAllSwaps, acceptSwap } = require('../controllers/swapController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, postSwap);
router.get('/', getAllSwaps);
router.put('/:id/accept', protect, acceptSwap);

module.exports = router;