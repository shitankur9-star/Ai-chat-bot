const express = require('express');
const router = express.Router();
const { getAnalytics } = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/analytics', requireAuth, requireAdmin, getAnalytics);

module.exports = router;
