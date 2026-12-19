const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { uploadProductImage } = require('../middleware/upload');

router.use(authenticate, requireAdmin);

router.get('/dashboard', adminController.getDashboardStats);

router.post('/products', adminController.createProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);
router.post('/products/upload', uploadProductImage.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });
  res.status(201).json({ url: `/uploads/products/${req.file.filename}` });
});

router.post('/categories', adminController.createCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.get('/coupons', adminController.getCoupons);
router.post('/coupons', adminController.createCoupon);
router.patch('/coupons/:id/toggle', adminController.toggleCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);

router.get('/orders', adminController.getAllOrders);
router.patch('/orders/:id/status', adminController.updateOrderStatus);
router.get('/orders/download/:filename', adminController.downloadCustomizationFile);

router.get('/inquiries-tickets', adminController.getInquiriesAndTickets);
router.patch('/bulk-inquiries/:id', adminController.updateBulkInquiryStatus);
router.patch('/support-tickets/:id', adminController.updateSupportTicket);

router.get('/chatbot-analytics', adminController.getChatbotAnalytics);

module.exports = router;
