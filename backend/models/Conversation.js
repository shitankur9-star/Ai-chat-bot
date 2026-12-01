const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      default: 'New Conversation',
      trim: true
    },
    category: {
      type: String,
      enum: ['general', 'casual', 'professional', 'creative', 'coding', 'qa'],
      default: 'general'
    },
    botSettings: {
      botName: {
        type: String,
        default: 'Nova AI'
      },
      tone: {
        type: String,
        enum: ['casual', 'professional', 'creative', 'coding', 'concise'],
        default: 'casual'
      }
    },
    pinned: {
      type: Boolean,
      default: false
    },
    lastMessageAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Index for fast conversation retrieval per user
conversationSchema.index({ user: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
