/**
 * Fitness calculation utilities for BMR, TDEE, and macronutrients
 * Using Mifflin-St Jeor Formula for BMR calculation
 */

// Activity level multipliers for TDEE calculation
const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,           // Little or no exercise
  lightly_active: 1.375,    // Light exercise/sports 1-3 days/week
  moderately_active: 1.55,  // Moderate exercise/sports 3-5 days/week
  very_active: 1.725,       // Hard exercise/sports 6-7 days a week
  extremely_active: 1.9     // Very hard exercise/sports & physical job
};

/**
 * Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor Formula
 * @param {Object} userData - User data containing age, gender, height, weight
 * @returns {number} BMR in calories
 */
const calculateBMR = (userData) => {
  const { age, gender, height, weight } = userData;
  
  if (gender === 'male') {
    return Math.round((10 * weight) + (6.25 * height) - (5 * age) + 5);
  } else {
    return Math.round((10 * weight) + (6.25 * height) - (5 * age) - 161);
  }
};

/**
 * Calculate Total Daily Energy Expenditure (TDEE)
 * @param {number} bmr - Basal Metabolic Rate
 * @param {string} activityLevel - Activity level from user data
 * @returns {number} TDEE in calories
 */
const calculateTDEE = (bmr, activityLevel) => {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  if (!multiplier) {
    throw new Error('Invalid activity level');
  }
  return Math.round(bmr * multiplier);
};

/**
 * Calculate daily calories based on goal
 * @param {number} tdee - Total Daily Energy Expenditure
 * @param {string} goal - User's fitness goal
 * @returns {number} Adjusted daily calories
 */
const calculateDailyCalories = (tdee, goal) => {
  switch (goal) {
    case 'fat_loss':
      return Math.round(tdee - 500); // 500 calorie deficit for fat loss
    case 'muscle_gain':
      return Math.round(tdee + 300); // 300 calorie surplus for muscle gain
    case 'recomposition':
      return Math.round(tdee); // Maintenance calories for recomp
    default:
      return tdee;
  }
};

/**
 * Calculate macronutrient requirements
 * @param {Object} userData - User data including weight and goal
 * @param {number} calories - Daily calorie target
 * @returns {Object} Macronutrient breakdown in grams
 */
const calculateMacronutrients = (userData, calories) => {
  const { weight, goal } = userData;
  
  // Protein: 2g per kg bodyweight (adjusted for goal)
  let protein = Math.round(weight * 2);
  
  // Adjust protein based on goal
  if (goal === 'fat_loss') {
    protein = Math.round(weight * 2.2); // Higher protein for fat loss
  } else if (goal === 'muscle_gain') {
    protein = Math.round(weight * 2.2); // Higher protein for muscle gain
  }
  
  // Fats: 25% of calories
  const fatCalories = Math.round(calories * 0.25);
  const fats = Math.round(fatCalories / 9); // 9 calories per gram of fat
  
  // Remaining calories go to carbs
  const proteinCalories = protein * 4; // 4 calories per gram of protein
  const remainingCalories = calories - proteinCalories - fatCalories;
  const carbs = Math.round(remainingCalories / 4); // 4 calories per gram of carbs
  
  return {
    protein: Math.max(protein, 50), // Minimum 50g protein
    carbs: Math.max(carbs, 50),    // Minimum 50g carbs
    fats: Math.max(fats, 20)       // Minimum 20g fats
  };
};

/**
 * Calculate BMI
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @returns {number} BMI value
 */
const calculateBMI = (weight, height) => {
  const heightInMeters = height / 100;
  return (weight / (heightInMeters * heightInMeters)).toFixed(2);
};

/**
 * Get BMI category
 * @param {number} bmi - BMI value
 * @returns {string} BMI category
 */
const getBMICategory = (bmi) => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

/**
 * Calculate water intake recommendation
 * @param {number} weight - Weight in kg
 * @param {string} activityLevel - Activity level
 * @returns {number} Water intake in ml
 */
const calculateWaterIntake = (weight, activityLevel) => {
  // Base water intake: 35ml per kg bodyweight
  let waterIntake = weight * 35;
  
  // Adjust for activity level
  const activityMultiplier = {
    sedentary: 1,
    lightly_active: 1.1,
    moderately_active: 1.2,
    very_active: 1.3,
    extremely_active: 1.4
  };
  
  waterIntake *= activityMultiplier[activityLevel] || 1;
  
  return Math.round(waterIntake);
};

/**
 * Complete fitness calculation
 * @param {Object} userData - Complete user profile data
 * @returns {Object} Complete fitness calculations
 */
const calculateFitnessProfile = (userData) => {
  try {
    // Calculate BMR
    const bmr = calculateBMR(userData);
    
    // Calculate TDEE
    const tdee = calculateTDEE(bmr, userData.activityLevel);
    
    // Calculate daily calories based on goal
    const calories = calculateDailyCalories(tdee, userData.goal);
    
    // Calculate macronutrients
    const macros = calculateMacronutrients(userData, calories);
    
    // Calculate BMI
    const bmi = calculateBMI(userData.weight, userData.height);
    const bmiCategory = getBMICategory(bmi);
    
    // Calculate water intake
    const waterIntake = calculateWaterIntake(userData.weight, userData.activityLevel);
    
    return {
      bmr,
      tdee,
      calories,
      macros,
      bmi,
      bmiCategory,
      waterIntake,
      calculations: {
        activityMultiplier: ACTIVITY_MULTIPLIERS[userData.activityLevel],
        calorieAdjustment: calories - tdee
      }
    };
  } catch (error) {
    throw new Error(`Fitness calculation error: ${error.message}`);
  }
};

module.exports = {
  calculateBMR,
  calculateTDEE,
  calculateDailyCalories,
  calculateMacronutrients,
  calculateBMI,
  getBMICategory,
  calculateWaterIntake,
  calculateFitnessProfile,
  ACTIVITY_MULTIPLIERS
};
