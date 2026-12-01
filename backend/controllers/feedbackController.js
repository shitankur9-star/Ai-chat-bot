const storageService = require('../services/storageService');

/**
 * @route   POST /api/feedback
 * @desc    Submit detailed feedback and rating for an AI response
 * @access  Private
 */
const submitFeedback = async (req, res, next) => {
  try {
    const { conversationId, messageId, rating, tag, comment } = req.body;

    if (!conversationId || !messageId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Please provide conversationId, messageId, and a rating (1-5).'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5 stars.'
      });
    }

    // Record in feedback table
    const feedback = await storageService.createFeedback({
      userId: req.user._id,
      conversationId,
      messageId,
      rating,
      tag: tag || 'helpful',
      comment: comment || ''
    });

    // Also update message model with rating and feedback note
    await storageService.updateMessageReaction(messageId, {
      rating,
      feedback: comment
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully. Thank you!',
      feedback
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitFeedback
};
