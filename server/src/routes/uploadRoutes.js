const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const router = express.Router();
const { uploadCustomization, ensureDir } = require('../middleware/upload');
const { UPLOADS_DIR } = require('../config/env');

// Upload customer photo (JPG/PNG/WEBP <= 5MB)
router.post('/customization', uploadCustomization.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WEBP image (max 5 MB).' });
  }
  res.status(201).json({
    url: `/uploads/customizations/${req.file.filename}`,
    filename: req.file.filename,
  });
});

// Save base64 HTML5 Canvas preview image
router.post('/preview', (req, res, next) => {
  try {
    const { dataUrl } = req.body;
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) {
      return res.status(400).json({ error: 'Invalid preview image data.' });
    }
    const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
    const destDir = path.join(UPLOADS_DIR, 'customizations');
    ensureDir(destDir);
    const filename = `preview-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.png`;
    fs.writeFileSync(path.join(destDir, filename), Buffer.from(base64Data, 'base64'));
    res.status(201).json({ url: `/uploads/customizations/${filename}`, filename });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
