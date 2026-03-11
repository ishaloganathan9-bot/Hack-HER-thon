const express = require('express');
const router = express.Router();
const { addOrder, getMyOrders, markComplete } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addOrder);
router.get('/my', protect, getMyOrders);
router.put('/:id/complete', protect, markComplete);

module.exports = router;