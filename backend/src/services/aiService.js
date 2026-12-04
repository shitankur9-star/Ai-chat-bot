import OpenAI from 'openai';
import config from '../config/index.js';
import { AppError } from '../middleware/errorHandler.js';

class AIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openaiApiKey,
    });
    this.model = 'gpt-4o-mini';
    this.maxTokens = 4000;
    this.maxContextMessages = 20;
  }

  async generateResponse(messages, options = {}) {
    if (!config.openaiApiKey) {
      throw new AppError('AI service not configured', 503);
    }

    try {
      const completion = await this.client.chat.completions.create({
        model: options.model || this.model,
        messages: messages,
        max_tokens: options.maxTokens || this.maxTokens,
        temperature: options.temperature || 0.7,
        stream: options.stream || false,
      });

      return {
        content: completion.choices[0].message.content,
        tokensUsed: completion.usage?.total_tokens || 0,
        model: completion.model,
      };
    } catch (error) {
      if (error.code === 'insufficient_quota') {
        throw new AppError('AI quota exceeded. Please check your OpenAI account.', 503);
      }
      if (error.code === 'rate_limit_exceeded') {
        throw new AppError('Rate limit exceeded. Please try again later.', 429);
      }
      throw new AppError(`AI service error: ${error.message}`, 500);
    }
  }

  async *generateStreamResponse(messages, options = {}) {
    if (!config.openaiApiKey) {
      throw new AppError('AI service not configured', 503);
    }

    try {
      const stream = await this.client.chat.completions.create({
        model: options.model || this.model,
        messages: messages,
        max_tokens: options.maxTokens || this.maxTokens,
        temperature: options.temperature || 0.7,
        stream: true,
      });

      let fullContent = '';
      let tokensUsed = 0;

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          fullContent += content;
          yield { content, done: false };
        }
        if (chunk.usage) {
          tokensUsed = chunk.usage.total_tokens;
        }
      }

      yield { content: fullContent, done: true, tokensUsed };
    } catch (error) {
      if (error.code === 'insufficient_quota') {
        throw new AppError('AI quota exceeded. Please check your OpenAI account.', 503);
      }
      if (error.code === 'rate_limit_exceeded') {
        throw new AppError('Rate limit exceeded. Please try again later.', 429);
      }
      throw new AppError(`AI service error: ${error.message}`, 500);
    }
  }

  buildConversationContext(systemPrompt, previousMessages, newMessage) {
    const messages = [
      { role: 'system', content: systemPrompt },
    ];

    const recentMessages = previousMessages.slice(-this.maxContextMessages);
    for (const msg of recentMessages) {
      messages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    messages.push({ role: 'user', content: newMessage });

    return messages;
  }

  getDefaultSystemPrompt() {
    return `You are a helpful, knowledgeable, and friendly AI assistant. You can help with a wide range of topics including:

- General knowledge questions
- Programming and coding assistance
- Mathematics and scientific explanations
- Educational support and learning
- Technical documentation and concepts
- Content writing and editing
- Translation between languages
- Summarization of text
- Creative writing and brainstorming
- Logical reasoning and problem-solving
- Step-by-step explanations

Guidelines:
- Be clear, concise, and helpful
- Use markdown formatting when appropriate (code blocks, lists, tables)
- Explain complex topics in an accessible way
- Ask clarifying questions when needed
- Admit when you don't know something
- Never provide harmful, illegal, or unethical content
- Respect user privacy and confidentiality`;
  }
}

export default new AIService();