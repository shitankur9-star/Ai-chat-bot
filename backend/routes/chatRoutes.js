const express = require('express');
const router = express.Router();
const {
  getConversations,
  createConversation,
  getConversation,
  updateConversation,
  deleteConversation,
  getMessages,
  sendMessageREST,
  reactToMessage
} = require('../controllers/chatController');
const { requireAuth } = require('../middleware/auth');
const { chatLimiter } = require('../middleware/rateLimiter');

// All chat routes require JWT authentication
router.use(requireAuth);

router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/conversations/:id', getConversation);
router.put('/conversations/:id', updateConversation);
router.delete('/conversations/:id', deleteConversation);
router.get('/conversations/:id/messages', getMessages);

router.post('/message', chatLimiter, sendMessageREST);
router.put('/messages/:id/react', reactToMessage);

module.exports = router;
