const express = require('express');
const router = express.Router();
const { getFeed, congratulate } = require('../controllers/feedController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getFeed);
router.put('/:id/congratulate', protect, congratulate);

module.exports = router;