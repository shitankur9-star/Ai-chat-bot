import express from 'express';
import {
  createConversation,
  getConversations,
  getConversation,
  updateConversation,
  deleteConversation,
  deleteAllConversations,
  searchConversations,
} from '../controllers/conversationController.js';
import { authenticate } from '../middleware/auth.js';
import {
  createConversationValidation,
  updateConversationValidation,
  searchValidation,
} from '../middleware/validation.js';

const router = express.Router();

router.use(authenticate);

router.post('/', createConversationValidation, createConversation);
router.get('/', getConversations);
router.get('/search', searchValidation, searchConversations);
router.get('/:id', getConversation);
router.patch('/:id', updateConversationValidation, updateConversation);
router.delete('/:id', deleteConversation);
router.delete('/', deleteAllConversations);

export default router;