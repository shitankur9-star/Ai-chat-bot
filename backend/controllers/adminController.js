const storageService = require('../services/storageService');
const aiService = require('../services/aiService');
const { isMongoActive } = require('../config/db');
const config = require('../config/config');

/**
 * @route   GET /api/admin/analytics
 * @desc    Get dashboard metrics, usage stats, and feedback logs
 * @access  Private (Admin only)
 */
const getAnalytics = async (req, res, next) => {
  try {
    const overview = await storageService.getAnalyticsOverview();
    const cacheStats = aiService.getCacheStats();

    res.status(200).json({
      success: true,
      data: {
        ...overview,
        systemStatus: {
          database: isMongoActive() ? 'MongoDB Atlas / Connected' : 'In-Memory DB Active',
          aiProvider: config.openaiApiKey ? `OpenAI (${config.openaiModel})` : 'Smart Local AI Engine',
          cacheHits: cacheStats.hits,
          cacheEntries: cacheStats.size,
          uptime: process.uptime(),
          nodeVersion: process.version,
          environment: config.nodeEnv
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalytics
};
