const express = require('express');
const router = express.Router();
const { 
  getFeed, 
  congratulateFeed,
  postFirstSale,
  postPartnership,
  postIdeaFeed,
  postSkillSwap,
  postShopSetup
} = require('../controllers/feedController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getFeed);
router.put('/:id/congratulate', protect, congratulateFeed);
router.post('/first-sale', protect, postFirstSale);
router.post('/partnership', protect, postPartnership);
router.post('/idea', protect, postIdeaFeed);
router.post('/skill-swap', protect, postSkillSwap);
router.post('/shop-setup', protect, postShopSetup);

module.exports = router;