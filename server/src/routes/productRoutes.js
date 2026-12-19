const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate } = require('../middleware/auth');

router.get('/categories', productController.getCategories);
router.get('/hamper-builder', productController.getHamperBuilderItems);
router.get('/', productController.listProducts);
router.get('/:idOrSlug', productController.getProduct);
router.post('/:id/reviews', authenticate, productController.addReview);

module.exports = router;
