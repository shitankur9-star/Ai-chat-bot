/**
 * AI Integration Service
 * 
 * Supports OpenAI GPT models with streaming and conversational context.
 * Includes tone personalization (casual, professional, creative, coding, concise)
 * and an intelligent local conversational engine fallback if OPENAI_API_KEY
 * is not yet provided.
 */

const OpenAI = require('openai');
const config = require('../config/config');

// Bounded TTL request cache for repeated queries (Day 10 optimization)
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const CACHE_MAX_ENTRIES = 200;
const responseCache = new Map();
const cacheMetrics = { hits: 0, misses: 0 };

const buildCacheKey = ({ messages, botName, tone, customPrompt }) => {
  const recent = (messages || [])
    .slice(-4)
    .map((m) => `${m.sender}:${String(m.content || '').trim().toLowerCase()}`)
    .join('|');
  return `${botName}::${tone}::${customPrompt}::${recent}`;
};

const getCachedResponse = (key) => {
  const entry = responseCache.get(key);
  if (!entry) {
    cacheMetrics.misses += 1;
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    cacheMetrics.misses += 1;
    return null;
  }
  cacheMetrics.hits += 1;
  return entry.value;
};

const setCachedResponse = (key, value) => {
  if (responseCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS
  });
};

let openaiClient = null;
if (config.openaiApiKey) {
  try {
    openaiClient = new OpenAI({ apiKey: config.openaiApiKey });
  } catch (err) {
    console.warn('[AI Service] Failed to initialize OpenAI client:', err.message);
  }
}

/**
 * Generate system prompt based on user tone and bot settings
 */
const getSystemPrompt = (botName = 'Nova AI', tone = 'casual', customPrompt = '') => {
  const toneGuides = {
    casual: 'Friendly, warm, conversational, and approachable, using natural language and helpful emojis where appropriate.',
    professional: 'Polite, clear, structured, objective, and executive-level clarity.',
    creative: 'Imaginative, engaging, expressive, and thought-provoking with vivid analogies.',
    coding: 'Expert software engineer. Always provide clean, commented code snippets, explain time/space complexity, and follow best design patterns.',
    concise: 'Extremely direct and efficient. No fluff, bullet points where possible, answering the question in minimal sentences.'
  };

  const selectedTone = toneGuides[tone] || toneGuides.casual;

  return `You are ${botName}, a helpful and intelligent AI conversational assistant.
Your communication tone is: ${selectedTone}
${customPrompt ? `Special user instructions: ${customPrompt}` : ''}

Formatting rules:
- Always format code blocks with triple backticks and the language name (e.g., \`\`\`javascript).
- Use clear markdown headers (##, ###) and bullet lists when organizing complex explanations.
- Be accurate, respectful, and helpful.`;
};

/**
 * Smart contextual offline response generator
 * Used when OPENAI_API_KEY is not provided or API quota is exceeded
 */
const generateLocalSmartResponse = (userMessage, tone = 'casual', botName = 'Nova AI') => {
  const query = userMessage.toLowerCase().trim();

  // Greeting
  if (/^(hi|hello|hey|greetings|good morning|good evening)/i.test(query)) {
    return `Hello! 👋 I'm **${botName}**, your AI assistant. How can I help you today? Whether you want to write code, brainstorm ideas, analyze data, or just chat, I'm ready!`;
  }

  // Who are you / about
  if (/who are you|what is your name|what can you do/i.test(query)) {
    return `I am **${botName}**, an AI chatbot built with **Next.js**, **Tailwind CSS**, **Node.js**, **Express**, **Socket.io**, and **MongoDB**.

Here are some things I can do for you:
1. 💡 **Answer Questions**: From technical explanations to general knowledge.
2. 💻 **Coding Assistance**: Write, debug, and explain algorithms and code snippets.
3. 📝 **Creative & Professional Writing**: Draft emails, summaries, and essays in customizable tones.
4. ⚡ **Real-time Interaction**: Instant streaming responses via WebSockets.`;
  }

  // Code / technical questions
  if (/code|javascript|python|react|express|mongodb|socket\.io|next\.js|function|api/i.test(query)) {
    return `Here is a clean implementation example based on your question:

\`\`\`javascript
// Example: Real-time Socket.io Event Handler in Node.js
const handleUserMessage = async (socket, data) => {
  const { conversationId, message } = data;
  
  // 1. Save user message to database
  const savedUserMsg = await db.saveMessage({
    conversationId,
    sender: 'user',
    content: message,
    timestamp: new Date()
  });

  // 2. Stream AI response chunks back to client
  socket.emit('ai_typing', { status: true });
  
  // 3. Complete response delivery
  socket.emit('message_received', {
    conversationId,
    reply: "Response delivered in real-time!"
  });
};
\`\`\`

> 💡 **Tip:** In this project, the frontend communicates with the backend via bidirectional WebSockets for zero latency!`;
  }

  // Project architecture / internship overview
  if (/internship|architecture|tech stack|how does this work/i.test(query)) {
    return `### 🏛️ System Architecture Overview

This application is built with a decoupled client-server architecture:

- **Frontend (Next.js + Tailwind CSS)**:
  - Responsive ChatGPT-style UI with Dark/Light theme switching
  - Real-time Socket.io client for token-by-token streaming
  - Conversation history, Markdown parsing & code highlighting
  - Personalization settings & Response rating system

- **Backend (Node.js + Express.js + Socket.io)**:
  - JWT Authentication & BCrypt password encryption
  - Mongoose MongoDB database integration (with seamless memory fallback)
  - OpenAI GPT API service with prompt personalization
  - Admin analytics endpoints and rate-limiting security`;
  }

  // Default intelligent contextual response
  return `Thank you for your message! 

Regarding **"${userMessage}"**:

Here are key points to consider:
1. **Core Concept**: It's important to break down the problem into smaller, modular components.
2. **Best Practice**: Keep your architecture clean, maintain high test coverage, and handle edge cases gracefully.
3. **Execution**: Implement step-by-step validation and measure performance using analytics.

*(Note: Operating in local demonstration mode. Add your \`OPENAI_API_KEY\` to \`backend/.env\` to connect to live OpenAI GPT-4o models!)*`;
};

const aiService = {
  getCacheStats() {
    return {
      size: responseCache.size,
      hits: cacheMetrics.hits,
      misses: cacheMetrics.misses
    };
  },

  /**
   * Generate AI response using OpenAI or fallback
   */
  async generateResponse({ messages, userPreferences = {}, botSettings = {} }) {
    const botName = botSettings.botName || userPreferences.botName || 'Nova AI';
    const tone = botSettings.tone || userPreferences.tone || 'casual';
    const customPrompt = userPreferences.customPrompt || '';

    const cacheKey = buildCacheKey({ messages, botName, tone, customPrompt });
    const cached = getCachedResponse(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }

    const systemMessage = {
      role: 'system',
      content: getSystemPrompt(botName, tone, customPrompt)
    };

    // If OpenAI API key is available, call OpenAI
    if (openaiClient && config.openaiApiKey) {
      try {
        const formattedMessages = [
          systemMessage,
          ...messages.slice(-10).map(m => ({
            role: m.sender === 'user' ? 'user' : 'assistant',
            content: m.content
          }))
        ];

        const completion = await openaiClient.chat.completions.create({
          model: config.openaiModel,
          messages: formattedMessages,
          temperature: tone === 'creative' ? 0.9 : tone === 'coding' ? 0.2 : 0.7,
          max_tokens: 1000
        });

        const replyContent = completion.choices[0]?.message?.content || 'No response generated.';
        const tokensUsed = completion.usage?.total_tokens || 0;

        const result = {
          content: replyContent,
          model: config.openaiModel,
          tokensUsed
        };
        setCachedResponse(cacheKey, result);
        return result;
      } catch (err) {
        console.warn(`[AI Service] OpenAI call error: ${err.message}. Falling back to smart engine.`);
      }
    }

    // Fallback: Smart local engine
    const lastUserMessage = messages.filter(m => m.sender === 'user').pop()?.content || '';
    const fallbackResponse = generateLocalSmartResponse(lastUserMessage, tone, botName);

    const result = {
      content: fallbackResponse,
      model: 'smart-local-v1',
      tokensUsed: Math.ceil(fallbackResponse.length / 4)
    };
    setCachedResponse(cacheKey, result);
    return result;
  },

  /**
   * Stream response token-by-token via Socket.io callback
   */
  async streamResponse({ messages, userPreferences = {}, botSettings = {}, onChunk, onComplete, onError }) {
    const botName = botSettings.botName || userPreferences.botName || 'Nova AI';
    const tone = botSettings.tone || userPreferences.tone || 'casual';
    const customPrompt = userPreferences.customPrompt || '';

    const cacheKey = buildCacheKey({ messages, botName, tone, customPrompt });
    const cached = getCachedResponse(cacheKey);
    if (cached) {
      const words = cached.content.split(' ');
      let accumulated = '';
      let index = 0;
      const interval = setInterval(() => {
        if (index < words.length) {
          const chunk = (index === 0 ? '' : ' ') + words[index];
          accumulated += chunk;
          onChunk(chunk);
          index++;
        } else {
          clearInterval(interval);
          onComplete({ ...cached, cached: true });
        }
      }, 20);
      return;
    }

    // If OpenAI is configured and available
    if (openaiClient && config.openaiApiKey) {
      try {
        const systemMessage = {
          role: 'system',
          content: getSystemPrompt(botName, tone, customPrompt)
        };

        const formattedMessages = [
          systemMessage,
          ...messages.slice(-10).map(m => ({
            role: m.sender === 'user' ? 'user' : 'assistant',
            content: m.content
          }))
        ];

        const stream = await openaiClient.chat.completions.create({
          model: config.openaiModel,
          messages: formattedMessages,
          temperature: tone === 'creative' ? 0.9 : tone === 'coding' ? 0.2 : 0.7,
          max_tokens: 1000,
          stream: true
        });

        let fullContent = '';
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta?.content || '';
          if (delta) {
            fullContent += delta;
            onChunk(delta);
          }
        }

        const result = {
          content: fullContent,
          model: config.openaiModel,
          tokensUsed: Math.ceil(fullContent.length / 4)
        };
        setCachedResponse(cacheKey, result);
        onComplete(result);
        return;
      } catch (err) {
        console.warn(`[AI Service Stream] OpenAI streaming error: ${err.message}. Using simulated stream.`);
      }
    }

    // Simulated streaming using the smart engine for smooth UX
    try {
      const lastUserMessage = messages.filter(m => m.sender === 'user').pop()?.content || '';
      const text = generateLocalSmartResponse(lastUserMessage, tone, botName);
      
      // Stream in natural word chunks with slight delay
      const words = text.split(' ');
      let accumulated = '';
      
      let index = 0;
      const interval = setInterval(() => {
        if (index < words.length) {
          const chunk = (index === 0 ? '' : ' ') + words[index];
          accumulated += chunk;
          onChunk(chunk);
          index++;
        } else {
          clearInterval(interval);
          const result = {
            content: accumulated,
            model: 'smart-local-v1',
            tokensUsed: Math.ceil(accumulated.length / 4)
          };
          setCachedResponse(cacheKey, result);
          onComplete(result);
        }
      }, 35);
    } catch (err) {
      if (onError) onError(err);
    }
  }
};

module.exports = aiService;
