const express = require('express');
const router = express.Router();
const { getFestivals, getUpcomingAlerts, getCalendar, addFestival } = require('../controllers/festivalController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getFestivals);
router.get('/alerts', getUpcomingAlerts);
router.get('/calendar', getCalendar);
router.post('/', protect, addFestival);

module.exports = router;