const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, authController.updateProfile);

router.post('/addresses', authenticate, authController.addAddress);
router.delete('/addresses/:id', authenticate, authController.deleteAddress);

router.post('/important-dates', authenticate, authController.addImportantDate);
router.delete('/important-dates/:id', authenticate, authController.deleteImportantDate);

router.get('/preferences', authenticate, authController.getPreferences);
router.post('/preferences', authenticate, authController.upsertPreference);
router.delete('/preferences', authenticate, authController.clearPreferences);
router.delete('/preferences/:id', authenticate, authController.deletePreference);

module.exports = router;
