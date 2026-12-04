import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { AppError } from '../middleware/errorHandler.js';
import aiService from '../services/aiService.js';

export const createConversation = async (req, res, next) => {
  try {
    const { title } = req.body;

    const conversation = await Conversation.create({
      userId: req.user.id,
      title: title || 'New Conversation',
    });

    res.status(201).json({
      success: true,
      data: {
        conversation,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getConversations = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [conversations, total] = await Promise.all([
      Conversation.find({ userId: req.user.id })
        .sort({ lastMessageAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Conversation.countDocuments({ userId: req.user.id }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        conversations,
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

export const getConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {
        conversation,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateConversation = async (req, res, next) => {
  try {
    const { title } = req.body;

    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { title },
      { new: true, runValidators: true }
    );

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {
        conversation,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    await Message.deleteMany({ conversationId: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Conversation deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAllConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ userId: req.user.id });
    const conversationIds = conversations.map((c) => c._id);

    await Conversation.deleteMany({ userId: req.user.id });
    await Message.deleteMany({ conversationId: { $in: conversationIds } });

    res.status(200).json({
      success: true,
      message: 'All conversations deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const searchConversations = async (req, res, next) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    if (!q) {
      return res.status(200).json({
        success: true,
        data: {
          conversations: [],
          pagination: { page, limit, total: 0, pages: 0 },
        },
      });
    }

    const regex = new RegExp(q, 'i');

    const [conversations, total] = await Promise.all([
      Conversation.find({
        userId: req.user.id,
        $or: [
          { title: regex },
        ],
      })
        .sort({ lastMessageAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Conversation.countDocuments({
        userId: req.user.id,
        $or: [{ title: regex }],
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        conversations,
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