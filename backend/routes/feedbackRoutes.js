const express = require('express');
const router = express.Router();
const { submitFeedback } = require('../controllers/feedbackController');
const { requireAuth } = require('../middleware/auth');

router.post('/', requireAuth, submitFeedback);

module.exports = router;
