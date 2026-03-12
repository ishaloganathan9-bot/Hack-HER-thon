const express = require('express');
const router = express.Router();
const { postIdea, getIdeas, expressInterest } = require('../controllers/ideaController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, postIdea);
router.get('/', getIdeas);
router.post('/:id/interest', protect, expressInterest);

module.exports = router;