const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { UPLOADS_DIR } = require('../config/env');

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function createStorage(subfolder) {
  const destDir = path.join(UPLOADS_DIR, subfolder);
  ensureDir(destDir);
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureDir(destDir);
      cb(null, destDir);
    },
    filename: (_req, file, cb) => {
      const extMap = {
        'image/jpeg': '.jpg',
        'image/png': '.png',
        'image/webp': '.webp',
      };
      const ext = extMap[file.mimetype] || '.png';
      const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      cb(null, safeName);
    },
  });
}

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME.includes(file.mimetype)) {
    return cb(new Error('Only JPG, PNG, and WEBP images are allowed.'));
  }
  cb(null, true);
}

const uploadCustomization = multer({
  storage: createStorage('customizations'),
  limits: { fileSize: MAX_SIZE_BYTES },
  fileFilter,
});

const uploadProductImage = multer({
  storage: createStorage('products'),
  limits: { fileSize: MAX_SIZE_BYTES },
  fileFilter,
});

module.exports = { uploadCustomization, uploadProductImage, ensureDir };
