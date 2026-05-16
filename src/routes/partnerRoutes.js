const express = require('express');
const router = express.Router();
const { getUsers, sendRequest, getRequests, getMyPartners, acceptRequest, declineRequest } = require('../controllers/partnerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/users', protect, getUsers);
router.post('/request', protect, sendRequest);
router.get('/requests', protect, getRequests);
router.get('/my-partners', protect, getMyPartners);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/decline', protect, declineRequest);

module.exports = router;