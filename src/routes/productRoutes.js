const express = require('express');
const router = express.Router();
const { addProduct, getAllProducts, getMyProducts, markAsSold } = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addProduct);
router.get('/', getAllProducts);
router.get('/my', protect, getMyProducts);
router.put('/:id/sold', protect, markAsSold);

module.exports = router;