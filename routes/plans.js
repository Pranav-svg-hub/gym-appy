const express = require('express');
const Plan = require('../models/Plan');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/plans
 * @desc    Get all plans (admin only)
 * @access  Private (Admin)
 */
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 20, goal, userId } = req.query;
    
    const query = {};
    if (goal) query.planType = goal;
    if (userId) query.userId = userId;
    
    const plans = await Plan.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Plan.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        plans,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching plans',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   GET /api/plans/stats
 * @desc    Get plan statistics (admin only)
 * @access  Private (Admin)
 */
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalPlans = await Plan.countDocuments();
    const activePlans = await Plan.countDocuments({ isActive: true });
    
    // Plans by goal
    const plansByGoal = await Plan.aggregate([
      {
        $group: {
          _id: '$planType',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Plans created in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentPlans = await Plan.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    res.json({
      success: true,
      data: {
        totalPlans,
        activePlans,
        inactivePlans: totalPlans - activePlans,
        recentPlans,
        plansByGoal
      }
    });

  } catch (error) {
    console.error('Get plan stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching plan statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
