const express = require('express');
const router = express.Router();
const staticController = require('../controllers/staticController');
const { optionalAuth } = require('../middleware/auth');

router.get('/delivery/check', staticController.checkDelivery);
router.post('/newsletter', staticController.subscribeNewsletter);
router.post('/contact', optionalAuth, staticController.submitContactTicket);
router.post('/bulk-inquiry', staticController.submitBulkInquiry);

module.exports = router;
