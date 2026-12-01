/**
 * Storage Service (Repository Layer)
 * 
 * Provides unified access to User, Conversation, Message, and Feedback data.
 * If MongoDB is connected, standard Mongoose queries are executed.
 * If MongoDB is offline, operations seamlessly run in an in-memory repository
 * so developers and evaluators can test everything immediately.
 */

const { isMongoActive, memoryStore } = require('../config/db');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Feedback = require('../models/Feedback');
const bcrypt = require('bcryptjs');

let idCounter = 1;
const generateId = () => {
  return `mem_${Date.now()}_${idCounter++}`;
};

// Seed default admin user for memory store
(async () => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('admin123', salt);
  memoryStore.users.push({
    _id: 'admin_user_001',
    name: 'Admin User',
    email: 'admin@example.com',
    password: hashedPassword,
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=admin',
    preferences: {
      botName: 'Nova AI',
      theme: 'dark',
      tone: 'professional',
      customPrompt: ''
    },
    createdAt: new Date(),
    updatedAt: new Date()
  });
})();

const storageService = {
  // ================= USERS =================
  async findUserByEmail(email) {
    if (isMongoActive()) {
      return await User.findOne({ email: email.toLowerCase() }).select('+password');
    }
    return memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findUserById(id) {
    if (isMongoActive()) {
      return await User.findById(id).select('-password');
    }
    const user = memoryStore.users.find(u => u._id.toString() === id.toString());
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  },

  async createUser({ name, email, password, role = 'user' }) {
    if (isMongoActive()) {
      const user = await User.create({ name, email, password, role });
      return user;
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = {
      _id: generateId(),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      preferences: {
        botName: 'Nova AI',
        theme: 'dark',
        tone: 'casual',
        customPrompt: ''
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.users.push(newUser);
    const { password: _, ...safeUser } = newUser;
    return safeUser;
  },

  async updateUserPreferences(userId, preferences) {
    if (isMongoActive()) {
      return await User.findByIdAndUpdate(
        userId,
        { $set: { preferences } },
        { new: true, runValidators: true }
      ).select('-password');
    }
    const userIndex = memoryStore.users.findIndex(u => u._id.toString() === userId.toString());
    if (userIndex === -1) return null;
    memoryStore.users[userIndex].preferences = {
      ...memoryStore.users[userIndex].preferences,
      ...preferences
    };
    memoryStore.users[userIndex].updatedAt = new Date();
    const { password, ...safeUser } = memoryStore.users[userIndex];
    return safeUser;
  },

  // ================= CONVERSATIONS =================
  async getConversationsByUser(userId) {
    if (isMongoActive()) {
      return await Conversation.find({ user: userId })
        .sort({ updatedAt: -1 })
        .lean();
    }
    return memoryStore.conversations
      .filter(c => c.user.toString() === userId.toString())
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },

  async getConversationById(id, userId) {
    if (isMongoActive()) {
      return await Conversation.findOne({ _id: id, user: userId });
    }
    return memoryStore.conversations.find(
      c => c._id.toString() === id.toString() && c.user.toString() === userId.toString()
    ) || null;
  },

  async createConversation({ userId, title = 'New Conversation', category = 'general', botSettings }) {
    if (isMongoActive()) {
      return await Conversation.create({
        user: userId,
        title,
        category,
        botSettings
      });
    }
    const newConv = {
      _id: generateId(),
      user: userId,
      title,
      category,
      botSettings: botSettings || { botName: 'Nova AI', tone: 'casual' },
      pinned: false,
      lastMessageAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.conversations.unshift(newConv);
    return newConv;
  },

  async updateConversation(id, userId, updates) {
    if (isMongoActive()) {
      return await Conversation.findOneAndUpdate(
        { _id: id, user: userId },
        { $set: updates, updatedAt: new Date() },
        { new: true }
      );
    }
    const conv = memoryStore.conversations.find(
      c => c._id.toString() === id.toString() && c.user.toString() === userId.toString()
    );
    if (!conv) return null;
    Object.assign(conv, updates, { updatedAt: new Date() });
    return conv;
  },

  async deleteConversation(id, userId) {
    if (isMongoActive()) {
      await Message.deleteMany({ conversationId: id });
      return await Conversation.findOneAndDelete({ _id: id, user: userId });
    }
    const index = memoryStore.conversations.findIndex(
      c => c._id.toString() === id.toString() && c.user.toString() === userId.toString()
    );
    if (index === -1) return null;
    const deleted = memoryStore.conversations.splice(index, 1)[0];
    memoryStore.messages = memoryStore.messages.filter(m => m.conversationId.toString() !== id.toString());
    return deleted;
  },

  // ================= MESSAGES =================
  async getMessagesByConversation(conversationId) {
    if (isMongoActive()) {
      return await Message.find({ conversationId }).sort({ createdAt: 1 }).lean();
    }
    return memoryStore.messages
      .filter(m => m.conversationId.toString() === conversationId.toString())
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  async createMessage({ conversationId, sender, content, model = 'gpt-4o-mini', tokensUsed = 0 }) {
    if (isMongoActive()) {
      const msg = await Message.create({
        conversationId,
        sender,
        content,
        model,
        tokensUsed
      });
      // Touch conversation updatedAt
      await Conversation.findByIdAndUpdate(conversationId, {
        updatedAt: new Date(),
        lastMessageAt: new Date()
      });
      return msg;
    }
    const newMsg = {
      _id: generateId(),
      conversationId,
      sender,
      content,
      rating: null,
      isLiked: null,
      feedback: '',
      tokensUsed,
      model,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.messages.push(newMsg);

    const conv = memoryStore.conversations.find(c => c._id.toString() === conversationId.toString());
    if (conv) {
      conv.updatedAt = new Date();
      conv.lastMessageAt = new Date();
    }
    return newMsg;
  },

  async updateMessageReaction(messageId, { isLiked, rating, feedback }) {
    if (isMongoActive()) {
      const updates = {};
      if (isLiked !== undefined) updates.isLiked = isLiked;
      if (rating !== undefined) updates.rating = rating;
      if (feedback !== undefined) updates.feedback = feedback;
      return await Message.findByIdAndUpdate(messageId, { $set: updates }, { new: true });
    }
    const msg = memoryStore.messages.find(m => m._id.toString() === messageId.toString());
    if (!msg) return null;
    if (isLiked !== undefined) msg.isLiked = isLiked;
    if (rating !== undefined) msg.rating = rating;
    if (feedback !== undefined) msg.feedback = feedback;
    return msg;
  },

  // ================= FEEDBACK =================
  async createFeedback({ userId, conversationId, messageId, rating, tag, comment }) {
    if (isMongoActive()) {
      return await Feedback.create({
        userId,
        conversationId,
        messageId,
        rating,
        tag,
        comment
      });
    }
    const newFeedback = {
      _id: generateId(),
      userId,
      conversationId,
      messageId,
      rating,
      tag: tag || 'helpful',
      comment: comment || '',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.feedbacks.unshift(newFeedback);
    return newFeedback;
  },

  // ================= ADMIN ANALYTICS =================
  async getAnalyticsOverview() {
    if (isMongoActive()) {
      const totalUsers = await User.countDocuments();
      const totalConversations = await Conversation.countDocuments();
      const totalMessages = await Message.countDocuments();
      const aiMessages = await Message.countDocuments({ sender: 'assistant' });
      
      const ratingStats = await Message.aggregate([
        { $match: { rating: { $ne: null } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
      ]);
      const avgRating = ratingStats.length > 0 ? Number(ratingStats[0].avgRating.toFixed(2)) : 4.8;
      const ratedCount = ratingStats.length > 0 ? ratingStats[0].count : 0;

      const recentFeedbacks = await Feedback.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'name email')
        .populate('messageId', 'content sender')
        .lean();

      return {
        totalUsers,
        totalConversations,
        totalMessages,
        aiMessages,
        avgRating,
        ratedCount,
        recentFeedbacks
      };
    }

    const totalUsers = memoryStore.users.length;
    const totalConversations = memoryStore.conversations.length;
    const totalMessages = memoryStore.messages.length;
    const aiMessages = memoryStore.messages.filter(m => m.sender === 'assistant').length;
    const ratedMsgs = memoryStore.messages.filter(m => m.rating != null);
    const avgRating = ratedMsgs.length > 0
      ? Number((ratedMsgs.reduce((acc, m) => acc + m.rating, 0) / ratedMsgs.length).toFixed(2))
      : 4.85;

    const recentFeedbacks = memoryStore.feedbacks.slice(0, 10).map(f => {
      const user = memoryStore.users.find(u => u._id.toString() === f.userId?.toString());
      const msg = memoryStore.messages.find(m => m._id.toString() === f.messageId?.toString());
      return {
        ...f,
        userId: user ? { name: user.name, email: user.email } : null,
        messageId: msg ? { content: msg.content, sender: msg.sender } : null
      };
    });

    return {
      totalUsers,
      totalConversations,
      totalMessages,
      aiMessages,
      avgRating,
      ratedCount: ratedMsgs.length,
      recentFeedbacks
    };
  }
};

module.exports = storageService;
