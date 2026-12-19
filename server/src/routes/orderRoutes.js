const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.post('/razorpay-order', orderController.createRazorpayOrder);
router.post('/', orderController.placeOrder);
router.get('/my', orderController.getMyOrders);
router.get('/:idOrNumber', orderController.getOrderById);
router.post('/:id/cancel', orderController.cancelOrder);

module.exports = router;
