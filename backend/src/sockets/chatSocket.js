import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import aiService from '../services/aiService.js';

const userSockets = new Map();

export const initializeSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, config.jwtSecret);
      socket.userId = decoded.id;
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);

    userSockets.set(socket.userId, socket.id);

    socket.join(`user:${socket.userId}`);

    socket.on('joinConversation', (conversationId) => {
      socket.join(`conversation:${conversationId}`);
    });

    socket.on('leaveConversation', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on('sendMessage', async (data) => {
      try {
        const { conversationId, content, tempId } = data;

        const conversation = await Conversation.findOne({
          _id: conversationId,
          userId: socket.userId,
        });

        if (!conversation) {
          socket.emit('error', { message: 'Conversation not found', tempId });
          return;
        }

        const userMessage = await Message.create({
          conversationId,
          userId: socket.userId,
          role: 'user',
          content,
          status: 'sent',
        });

        conversation.lastMessageAt = new Date();
        if (conversation.title === 'New Conversation') {
          conversation.title = content.slice(0, 50) + (content.length > 50 ? '...' : '');
        }
        await conversation.save();

        io.to(`user:${socket.userId}`).emit('messageCreated', {
          message: userMessage,
          tempId,
        });

        const previousMessages = await Message.find({ conversationId })
          .sort({ createdAt: 1 })
          .limit(20)
          .lean();

        const messages = aiService.buildConversationContext(
          aiService.getDefaultSystemPrompt(),
          previousMessages,
          content
        );

        let fullResponse = '';
        let tokensUsed = 0;

        for await (const chunk of aiService.generateStreamResponse(messages)) {
          if (chunk.done) {
            tokensUsed = chunk.tokensUsed;
            break;
          }
          fullResponse += chunk.content;
          io.to(`user:${socket.userId}`).emit('streamChunk', {
            conversationId,
            content: chunk.content,
            tempId,
          });
        }

        const assistantMessage = await Message.create({
          conversationId,
          userId: socket.userId,
          role: 'assistant',
          content: fullResponse,
          status: 'delivered',
          metadata: {
            tokensUsed,
            model: aiService.model,
          },
        });

        conversation.lastMessageAt = new Date();
        await conversation.save();

        io.to(`user:${socket.userId}`).emit('messageComplete', {
          message: assistantMessage,
          conversationId,
        });

      } catch (error) {
        console.error('Socket message error:', error);
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('stopGeneration', (data) => {
      io.to(`user:${socket.userId}`).emit('generationStopped', data);
    });

    socket.on('regenerateMessage', async (data) => {
      try {
        const { messageId } = data;

        const message = await Message.findById(messageId).populate('conversationId');

        if (!message || message.conversationId.userId.toString() !== socket.userId) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        const previousMessages = await Message.find({
          conversationId: message.conversationId._id,
          createdAt: { $lt: message.createdAt },
        }).sort({ createdAt: 1 });

        const messages = aiService.buildConversationContext(
          aiService.getDefaultSystemPrompt(),
          previousMessages,
          ''
        );

        let fullResponse = '';
        let tokensUsed = 0;

        for await (const chunk of aiService.generateStreamResponse(messages)) {
          if (chunk.done) {
            tokensUsed = chunk.tokensUsed;
            break;
          }
          fullResponse += chunk.content;
          io.to(`user:${socket.userId}`).emit('streamChunk', {
            conversationId: message.conversationId._id,
            content: chunk.content,
            regenerating: true,
            originalMessageId: messageId,
          });
        }

        message.content = fullResponse;
        message.metadata.tokensUsed = tokensUsed;
        await message.save();

        io.to(`user:${socket.userId}`).emit('messageRegenerated', {
          message,
        });

      } catch (error) {
        console.error('Socket regenerate error:', error);
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
      userSockets.delete(socket.userId);
    });
  });
};

export const getUserSocketId = (userId) => {
  return userSockets.get(userId);
};

export const sendToUser = (io, userId, event, data) => {
  const socketId = userSockets.get(userId);
  if (socketId) {
    io.to(socketId).emit(event, data);
  }
};