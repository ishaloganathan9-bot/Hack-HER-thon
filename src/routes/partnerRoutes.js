const express = require('express');
const router = express.Router();
const { getUsers, sendRequest, getRequests, acceptRequest, declineRequest } = require('../controllers/partnerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/users', protect, getUsers);
router.post('/request', protect, sendRequest);
router.get('/requests', protect, getRequests);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/decline', protect, declineRequest);

module.exports = router;