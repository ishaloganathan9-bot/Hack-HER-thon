const express = require('express');
const router = express.Router();
const { getShop, markDelivered } = require('../controllers/shopController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:username', getShop);
router.put('/orders/:id/delivered', protect, markDelivered);

module.exports = router;