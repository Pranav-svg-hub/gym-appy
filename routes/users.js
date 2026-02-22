const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Plan = require('../models/Plan');
const { protect, canAccessUser } = require('../middleware/auth');
const { calculateFitnessProfile } = require('../utils/fitnessCalculations');
const { generateWorkoutPlan, getWorkoutSummary } = require('../utils/workoutGenerator');
const { generateDietPlan, getDietPlanSummary } = require('../utils/dietGenerator');

const router = express.Router();

/**
 * @route   GET /api/users/fitness-calculations
 * @desc    Get user's fitness calculations (BMR, TDEE, macros)
 * @access  Private
 */
router.get('/fitness-calculations', protect, async (req, res) => {
  try {
    const user = req.user;
    
    // Calculate fitness profile
    const fitnessProfile = calculateFitnessProfile(user);
    
    res.json({
      success: true,
      data: fitnessProfile
    });

  } catch (error) {
    console.error('Fitness calculations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error calculating fitness profile',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   POST /api/users/generate-plan
 * @desc    Generate personalized workout and diet plan
 * @access  Private
 */
router.post('/generate-plan', protect, async (req, res) => {
  try {
    const user = req.user;
    
    // Calculate fitness profile
    const fitnessProfile = calculateFitnessProfile(user);
    
    // Generate workout plan
    const workoutPlan = generateWorkoutPlan(user);
    const workoutSummary = getWorkoutSummary(workoutPlan);
    
    // Generate diet plan
    const dietPlan = generateDietPlan(user, fitnessProfile.macros, fitnessProfile.waterIntake);
    const dietSummary = getDietPlanSummary(dietPlan);
    
    // Create new plan document
    const newPlan = new Plan({
      userId: user._id,
      calories: fitnessProfile.calories,
      protein: fitnessProfile.macros.protein,
      carbs: fitnessProfile.macros.carbs,
      fats: fitnessProfile.macros.fats,
      workoutPlan: workoutPlan,
      dietPlan: {
        meals: dietPlan.meals,
        waterIntake: dietPlan.waterIntake,
        preWorkoutMeal: dietPlan.preWorkoutMeal,
        postWorkoutMeal: dietPlan.postWorkoutMeal
      },
      planType: user.goal,
      isActive: true
    });
    
    // Deactivate previous plans
    await Plan.updateMany(
      { userId: user._id, isActive: true },
      { isActive: false }
    );
    
    // Save new plan
    await newPlan.save();
    
    res.status(201).json({
      success: true,
      message: 'Plan generated successfully',
      data: {
        plan: newPlan,
        fitnessProfile,
        workoutSummary,
        dietSummary
      }
    });

  } catch (error) {
    console.error('Generate plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating plan',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   GET /api/users/plans
 * @desc    Get user's plans
 * @access  Private
 */
router.get('/plans', protect, async (req, res) => {
  try {
    const user = req.user;
    const { page = 1, limit = 10, active = false } = req.query;
    
    const query = { userId: user._id };
    if (active === 'true') {
      query.isActive = true;
    }
    
    const plans = await Plan.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'name email');
    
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
    console.error('Get plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching plans',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   GET /api/users/plans/:planId
 * @desc    Get specific plan
 * @access  Private
 */
router.get('/plans/:planId', protect, async (req, res) => {
  try {
    const { planId } = req.params;
    
    const plan = await Plan.findById(planId).populate('userId', 'name email');
    
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      });
    }
    
    // Check if user owns this plan or is admin
    if (plan.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    res.json({
      success: true,
      data: { plan }
    });

  } catch (error) {
    console.error('Get plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching plan',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   PUT /api/users/plans/:planId/activate
 * @desc    Activate a specific plan
 * @access  Private
 */
router.put('/plans/:planId/activate', protect, async (req, res) => {
  try {
    const { planId } = req.params;
    
    const plan = await Plan.findById(planId);
    
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      });
    }
    
    // Check if user owns this plan
    if (plan.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    // Deactivate all other plans for this user
    await Plan.updateMany(
      { userId: req.user._id, isActive: true },
      { isActive: false }
    );
    
    // Activate this plan
    plan.isActive = true;
    await plan.save();
    
    res.json({
      success: true,
      message: 'Plan activated successfully',
      data: { plan }
    });

  } catch (error) {
    console.error('Activate plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error activating plan',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   DELETE /api/users/plans/:planId
 * @desc    Delete a plan
 * @access  Private
 */
router.delete('/plans/:planId', protect, async (req, res) => {
  try {
    const { planId } = req.params;
    
    const plan = await Plan.findById(planId);
    
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      });
    }
    
    // Check if user owns this plan
    if (plan.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    await Plan.findByIdAndDelete(planId);
    
    res.json({
      success: true,
      message: 'Plan deleted successfully'
    });

  } catch (error) {
    console.error('Delete plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting plan',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   POST /api/users/weight-history
 * @desc    Add weight entry to user's history
 * @access  Private
 */
router.post('/weight-history', [
  protect,
  body('weight')
    .isFloat({ min: 30, max: 300 })
    .withMessage('Weight must be between 30 and 300 kg')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { weight } = req.body;
    const user = req.user;
    
    // Add weight to history
    await user.addWeightHistory(weight);
    
    res.json({
      success: true,
      message: 'Weight added successfully',
      data: {
        weight,
        date: new Date(),
        bmi: user.calculateBMI()
      }
    });

  } catch (error) {
    console.error('Add weight history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding weight',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   GET /api/users/weight-history
 * @desc    Get user's weight history
 * @access  Private
 */
router.get('/weight-history', protect, async (req, res) => {
  try {
    const user = req.user;
    const { limit = 30 } = req.query;
    
    // Get weight history (most recent first)
    const weightHistory = user.weightHistory
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, parseInt(limit));
    
    res.json({
      success: true,
      data: {
        weightHistory,
        currentWeight: user.weight,
        currentBMI: user.calculateBMI(),
        totalEntries: user.weightHistory.length
      }
    });

  } catch (error) {
    console.error('Get weight history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching weight history',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/**
 * @route   GET /api/users/dashboard
 * @desc    Get user dashboard data
 * @access  Private
 */
router.get('/dashboard', protect, async (req, res) => {
  try {
    const user = req.user;
    
    // Get fitness profile
    const fitnessProfile = calculateFitnessProfile(user);
    
    // Get active plan
    const activePlan = await Plan.findOne({ 
      userId: user._id, 
      isActive: true 
    }).populate('userId', 'name email');
    
    // Get recent weight history
    const recentWeightHistory = user.weightHistory
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);
    
    // Get plan statistics
    const totalPlans = await Plan.countDocuments({ userId: user._id });
    
    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          email: user.email,
          goal: user.goal,
          experience: user.experience,
          currentWeight: user.weight,
          currentBMI: user.calculateBMI(),
          bmiCategory: fitnessProfile.bmiCategory
        },
        fitnessProfile,
        activePlan,
        recentWeightHistory,
        stats: {
          totalPlans,
          weightHistoryEntries: user.weightHistory.length
        }
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
