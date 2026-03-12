const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, replyMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', sendMessage);
router.get('/', protect, getMessages);
router.put('/:id/reply', protect, replyMessage);

module.exports = router;