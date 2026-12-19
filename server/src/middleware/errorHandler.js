function errorHandler(err, _req, res, _next) {
  console.error('[Error]', err.message);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size exceeds the 5 MB limit.' });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err.message && err.message.includes('Only JPG, PNG, and WEBP')) {
    return res.status(400).json({ error: err.message });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
  });
}

module.exports = errorHandler;
