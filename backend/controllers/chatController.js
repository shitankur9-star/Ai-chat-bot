const storageService = require('../services/storageService');
const aiService = require('../services/aiService');

/**
 * @route   GET /api/chat/conversations
 * @desc    Get all conversations for logged in user
 * @access  Private
 */
const getConversations = async (req, res, next) => {
  try {
    const conversations = await storageService.getConversationsByUser(req.user._id);
    res.status(200).json({
      success: true,
      count: conversations.length,
      conversations
    });
  } catch (error) {
    next(error);
  }
};

const VALID_CATEGORIES = ['general', 'casual', 'professional', 'creative', 'coding', 'qa'];

/**
 * @route   POST /api/chat/conversations
 * @desc    Create a new conversation session
 * @access  Private
 */
const createConversation = async (req, res, next) => {
  try {
    const { title, category, botSettings } = req.body;
    const safeCategory = VALID_CATEGORIES.includes(category) ? category : 'general';

    const conversation = await storageService.createConversation({
      userId: req.user._id,
      title: title || 'New Conversation',
      category: safeCategory,
      botSettings: botSettings || req.user.preferences
    });

    res.status(201).json({
      success: true,
      conversation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/chat/conversations/:id
 * @desc    Get conversation metadata and its messages
 * @access  Private
 */
const getConversation = async (req, res, next) => {
  try {
    const conversation = await storageService.getConversationById(req.params.id, req.user._id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.'
      });
    }

    const messages = await storageService.getMessagesByConversation(conversation._id);

    res.status(200).json({
      success: true,
      conversation,
      messages
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/chat/conversations/:id
 * @desc    Update conversation (title, pin, botSettings)
 * @access  Private
 */
const updateConversation = async (req, res, next) => {
  try {
    const { title, pinned, category, botSettings } = req.body;

    const updated = await storageService.updateConversation(
      req.params.id,
      req.user._id,
      {
        ...(title !== undefined && { title }),
        ...(pinned !== undefined && { pinned }),
        ...(category !== undefined && { category }),
        ...(botSettings !== undefined && { botSettings })
      }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or unauthorized'
      });
    }

    res.status(200).json({
      success: true,
      conversation: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/chat/conversations/:id
 * @desc    Delete conversation and associated messages
 * @access  Private
 */
const deleteConversation = async (req, res, next) => {
  try {
    const deleted = await storageService.deleteConversation(req.params.id, req.user._id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or unauthorized'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Conversation deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/chat/conversations/:id/messages
 * @desc    Get all messages for a specific conversation
 * @access  Private
 */
const getMessages = async (req, res, next) => {
  try {
    const conversation = await storageService.getConversationById(req.params.id, req.user._id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.'
      });
    }

    const messages = await storageService.getMessagesByConversation(req.params.id);

    res.status(200).json({
      success: true,
      messages
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/chat/message
 * @desc    Send a message via REST API and receive AI response
 * @access  Private
 */
const sendMessageREST = async (req, res, next) => {
  try {
    const { conversationId, content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message content cannot be empty.'
      });
    }

    let targetConvId = conversationId;

    // If no conversationId provided, create a new conversation
    if (!targetConvId) {
      const initialTitle = content.slice(0, 32) + (content.length > 32 ? '...' : '');
      const newConv = await storageService.createConversation({
        userId: req.user._id,
        title: initialTitle,
        botSettings: req.user.preferences
      });
      targetConvId = newConv._id;
    } else {
      // Validate user owns this conversation
      const conv = await storageService.getConversationById(targetConvId, req.user._id);
      if (!conv) {
        return res.status(404).json({
          success: false,
          message: 'Target conversation not found.'
        });
      }

      // If conversation has default title and this is first user message, update title
      if (conv.title === 'New Conversation') {
        const autoTitle = content.slice(0, 32) + (content.length > 32 ? '...' : '');
        await storageService.updateConversation(targetConvId, req.user._id, { title: autoTitle });
      }
    }

    // 1. Save user message
    const userMsg = await storageService.createMessage({
      conversationId: targetConvId,
      sender: 'user',
      content: content.trim()
    });

    // 2. Fetch past conversation messages for AI context
    const allMessages = await storageService.getMessagesByConversation(targetConvId);

    // 3. Generate AI response
    const aiResult = await aiService.generateResponse({
      messages: allMessages,
      userPreferences: req.user.preferences
    });

    // 4. Save AI message
    const aiMsg = await storageService.createMessage({
      conversationId: targetConvId,
      sender: 'assistant',
      content: aiResult.content,
      model: aiResult.model,
      tokensUsed: aiResult.tokensUsed
    });

    res.status(200).json({
      success: true,
      conversationId: targetConvId,
      userMessage: userMsg,
      aiMessage: aiMsg
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/chat/messages/:id/react
 * @desc    Rate or react to an AI message
 * @access  Private
 */
const reactToMessage = async (req, res, next) => {
  try {
    const { isLiked, rating, feedback } = req.body;

    const updated = await storageService.updateMessageReaction(req.params.id, {
      isLiked,
      rating,
      feedback
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Reaction updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  createConversation,
  getConversation,
  updateConversation,
  deleteConversation,
  getMessages,
  sendMessageREST,
  reactToMessage
};
