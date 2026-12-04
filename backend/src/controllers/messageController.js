import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import Feedback from '../models/Feedback.js';
import aiService from '../services/aiService.js';
import { AppError } from '../middleware/errorHandler.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { content } = req.body;
    const conversationId = req.params.id;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user.id,
    });

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    const userMessage = await Message.create({
      conversationId,
      userId: req.user.id,
      role: 'user',
      content,
      status: 'sent',
    });

    conversation.lastMessageAt = new Date();
    if (conversation.title === 'New Conversation') {
      conversation.title = content.slice(0, 50) + (content.length > 50 ? '...' : '');
    }
    await conversation.save();

    res.status(201).json({
      success: true,
      data: {
        message: userMessage,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const conversationId = req.params.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user.id,
    });

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    const [messages, total] = await Promise.all([
      Message.find({ conversationId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Message.countDocuments({ conversationId }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        messages: messages.reverse(),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const regenerateMessage = async (req, res, next) => {
  try {
    const messageId = req.params.id;

    const message = await Message.findById(messageId).populate('conversationId');

    if (!message) {
      return next(new AppError('Message not found', 404));
    }

    if (message.conversationId.userId.toString() !== req.user.id.toString()) {
      return next(new AppError('Not authorized', 403));
    }

    if (message.role !== 'assistant') {
      return next(new AppError('Can only regenerate assistant messages', 400));
    }

    const previousMessages = await Message.find({
      conversationId: message.conversationId._id,
      createdAt: { $lt: message.createdAt },
    }).sort({ createdAt: 1 });

    const conversation = message.conversationId;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    res.status(200).json({
      success: true,
      data: {
        messageId: message._id,
        conversationId: conversation._id,
        previousMessages: previousMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const addFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const messageId = req.params.id;

    const message = await Message.findById(messageId).populate('conversationId');

    if (!message) {
      return next(new AppError('Message not found', 404));
    }

    if (message.conversationId.userId.toString() !== req.user.id.toString()) {
      return next(new AppError('Not authorized', 403));
    }

    message.feedback = rating;
    await message.save();

    await Feedback.create({
      userId: req.user.id,
      conversationId: message.conversationId._id,
      messageId,
      rating,
      comment: comment || '',
    });

    res.status(200).json({
      success: true,
      message: 'Feedback submitted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const stopGeneration = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Generation stopped',
    });
  } catch (error) {
    next(error);
  }
};