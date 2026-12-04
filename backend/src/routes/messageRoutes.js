import express from 'express';
import {
  sendMessage,
  getMessages,
  regenerateMessage,
  addFeedback,
  stopGeneration,
} from '../controllers/messageController.js';
import { authenticate } from '../middleware/auth.js';
import {
  sendMessageValidation,
  getMessagesValidation,
  feedbackValidation,
} from '../middleware/validation.js';

const router = express.Router();

router.use(authenticate);

router.post('/conversations/:id/messages', sendMessageValidation, sendMessage);
router.get('/conversations/:id/messages', getMessagesValidation, getMessages);
router.post('/messages/:id/regenerate', regenerateMessage);
router.post('/messages/:id/feedback', feedbackValidation, addFeedback);
router.post('/messages/:id/stop', stopGeneration);

export default router;