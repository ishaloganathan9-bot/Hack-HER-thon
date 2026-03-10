const express = require('express');
const router = express.Router();
const { postIdea, getAllIdeas, showInterest } = require('../controllers/ideaController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, postIdea);
router.get('/', getAllIdeas);
router.post('/:id/interest', protect, showInterest);

module.exports = router;