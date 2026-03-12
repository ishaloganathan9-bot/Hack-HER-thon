const express = require('express');
const router = express.Router();
const { postSwap, getSwaps, requestSwap, acceptSwap } = require('../controllers/swapController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, postSwap);
router.get('/', getSwaps);
router.post('/:id/request', protect, requestSwap);
router.put('/:id/accept', protect, acceptSwap);

module.exports = router;