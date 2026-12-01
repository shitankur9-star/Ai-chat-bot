/**
 * Socket.io Real-Time Chat Service
 * 
 * Manages WebSocket connections, room membership per conversation,
 * live message broadcasting, typing indicators, and token streaming.
 */

const jwt = require('jsonwebtoken');
const config = require('../config/config');
const storageService = require('./storageService');
const aiService = require('./aiService');

const initSocket = (io) => {
  // Socket.io JWT Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      
      if (!token) {
        // Allow unauthenticated connection or reject
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, config.jwtSecret);
      const user = await storageService.findUserById(decoded.id);

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error(`Authentication failed: ${err.message}`));
    }
  });

  io.on('connection', (socket) => {
    console.log(`\x1b[35m⚡ Socket connected: ${socket.id} (User: ${socket.user?.name || 'Anonymous'})\x1b[0m`);

    // Join conversation room
    socket.on('join_conversation', ({ conversationId }) => {
      if (conversationId) {
        const roomName = `conv_${conversationId}`;
        socket.join(roomName);
      }
    });

    // Leave conversation room
    socket.on('leave_conversation', ({ conversationId }) => {
      if (conversationId) {
        const roomName = `conv_${conversationId}`;
        socket.leave(roomName);
      }
    });

    // Handle incoming chat message from client
    socket.on('send_message', async (data) => {
      const { conversationId, content } = data;

      if (!content || !content.trim()) return;

      try {
        let activeConvId = conversationId;

        // Auto-create conversation if none supplied
        if (!activeConvId) {
          const title = content.slice(0, 30) + (content.length > 30 ? '...' : '');
          const newConv = await storageService.createConversation({
            userId: socket.user._id,
            title,
            botSettings: socket.user.preferences
          });
          activeConvId = newConv._id;
          socket.emit('conversation_created', newConv);
          socket.join(`conv_${activeConvId}`);
        }

        const roomName = `conv_${activeConvId}`;

        // 1. Save user message to database
        const savedUserMsg = await storageService.createMessage({
          conversationId: activeConvId,
          sender: 'user',
          content: content.trim()
        });

        // 2. Broadcast user message immediately
        io.to(roomName).emit('new_message', {
          conversationId: activeConvId,
          message: savedUserMsg
        });

        // 3. Emit AI typing indicator
        io.to(roomName).emit('ai_typing', {
          conversationId: activeConvId,
          isTyping: true
        });

        // 4. Retrieve conversation history for context
        const allMessages = await storageService.getMessagesByConversation(activeConvId);

        // 5. Stream AI response token-by-token
        let accumulatedText = '';

        await aiService.streamResponse({
          messages: allMessages,
          userPreferences: socket.user.preferences,
          onChunk: (chunk) => {
            accumulatedText += chunk;
            io.to(roomName).emit('ai_chunk', {
              conversationId: activeConvId,
              chunk,
              accumulated: accumulatedText
            });
          },
          onComplete: async (result) => {
            // Save completed AI message in database
            const savedAiMsg = await storageService.createMessage({
              conversationId: activeConvId,
              sender: 'assistant',
              content: result.content,
              model: result.model,
              tokensUsed: result.tokensUsed
            });

            // Turn off typing indicator & emit final message
            io.to(roomName).emit('ai_typing', {
              conversationId: activeConvId,
              isTyping: false
            });

            io.to(roomName).emit('ai_response_complete', {
              conversationId: activeConvId,
              message: savedAiMsg
            });
          },
          onError: (err) => {
            console.error('[Socket AI Error]:', err);
            io.to(roomName).emit('ai_typing', {
              conversationId: activeConvId,
              isTyping: false
            });
            io.to(roomName).emit('error', {
              message: 'Failed to generate AI response. Please try again.'
            });
          }
        });
      } catch (err) {
        console.error('[Socket send_message error]:', err);
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`\x1b[90m⚡ Socket disconnected: ${socket.id}\x1b[0m`);
    });
  });
};

module.exports = { initSocket };
