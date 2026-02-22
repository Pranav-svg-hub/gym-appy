/**
 * Diet plan generator based on user goals, macros, and preferences
 */

// Food database with nutritional information
const FOOD_DATABASE = {
  proteins: [
    { name: 'Chicken Breast', amount: '100g', calories: 165, protein: 31, carbs: 0, fats: 3.6 },
    { name: 'Salmon', amount: '100g', calories: 208, protein: 20, carbs: 0, fats: 13 },
    { name: 'Eggs', amount: '2 large', calories: 155, protein: 12, carbs: 1, fats: 11 },
    { name: 'Greek Yogurt', amount: '200g', calories: 146, protein: 20, carbs: 8, fats: 4 },
    { name: 'Tuna', amount: '100g', calories: 144, protein: 30, carbs: 0, fats: 1 },
    { name: 'Lean Beef', amount: '100g', calories: 250, protein: 26, carbs: 0, fats: 15 },
    { name: 'Whey Protein', amount: '1 scoop', calories: 120, protein: 25, carbs: 3, fats: 1 },
    { name: 'Cottage Cheese', amount: '200g', calories: 180, protein: 24, carbs: 6, fats: 5 }
  ],
  carbs: [
    { name: 'Brown Rice', amount: '100g cooked', calories: 111, protein: 2.6, carbs: 23, fats: 0.9 },
    { name: 'Sweet Potato', amount: '200g', calories: 180, protein: 4, carbs: 41, fats: 0.3 },
    { name: 'Oats', amount: '50g dry', calories: 190, protein: 6.5, carbs: 32, fats: 3.5 },
    { name: 'Quinoa', amount: '100g cooked', calories: 120, protein: 4.4, carbs: 21, fats: 1.9 },
    { name: 'Whole Wheat Bread', amount: '2 slices', calories: 160, protein: 6, carbs: 30, fats: 2 },
    { name: 'Pasta', amount: '100g cooked', calories: 131, protein: 5, carbs: 25, fats: 1.1 },
    { name: 'Banana', amount: '1 medium', calories: 105, protein: 1.3, carbs: 27, fats: 0.4 },
    { name: 'Apple', amount: '1 medium', calories: 95, protein: 0.5, carbs: 25, fats: 0.3 }
  ],
  fats: [
    { name: 'Avocado', amount: '100g', calories: 160, protein: 2, carbs: 9, fats: 15 },
    { name: 'Almonds', amount: '30g', calories: 170, protein: 6, carbs: 6, fats: 15 },
    { name: 'Olive Oil', amount: '1 tbsp', calories: 120, protein: 0, carbs: 0, fats: 14 },
    { name: 'Peanut Butter', amount: '2 tbsp', calories: 190, protein: 8, carbs: 6, fats: 16 },
    { name: 'Chia Seeds', amount: '1 tbsp', calories: 60, protein: 2, carbs: 5, fats: 4 },
    { name: 'Walnuts', amount: '30g', calories: 200, protein: 5, carbs: 4, fats: 20 }
  ],
  vegetables: [
    { name: 'Broccoli', amount: '100g', calories: 34, protein: 2.8, carbs: 7, fats: 0.4 },
    { name: 'Spinach', amount: '100g', calories: 23, protein: 2.9, carbs: 3.6, fats: 0.4 },
    { name: 'Mixed Vegetables', amount: '200g', calories: 80, protein: 4, carbs: 16, fats: 0.5 },
    { name: 'Tomato', amount: '1 medium', calories: 22, protein: 1.1, carbs: 4.8, fats: 0.2 },
    { name: 'Cucumber', amount: '1 medium', calories: 45, protein: 2, carbs: 11, fats: 0.3 }
  ]
};

// Meal templates
const MEAL_TEMPLATES = {
  breakfast: {
    name: 'Breakfast',
    requiredMacros: { protein: 0.25, carbs: 0.3, fats: 0.25 },
    foodOptions: ['proteins', 'carbs', 'fats']
  },
  lunch: {
    name: 'Lunch',
    requiredMacros: { protein: 0.3, carbs: 0.3, fats: 0.25 },
    foodOptions: ['proteins', 'carbs', 'vegetables', 'fats']
  },
  dinner: {
    name: 'Dinner',
    requiredMacros: { protein: 0.35, carbs: 0.25, fats: 0.3 },
    foodOptions: ['proteins', 'carbs', 'vegetables', 'fats']
  },
  snack1: {
    name: 'Morning Snack',
    requiredMacros: { protein: 0.05, carbs: 0.1, fats: 0.1 },
    foodOptions: ['proteins', 'carbs', 'fats']
  },
  snack2: {
    name: 'Afternoon Snack',
    requiredMacros: { protein: 0.05, carbs: 0.05, fats: 0.1 },
    foodOptions: ['proteins', 'carbs', 'fats']
  }
};

/**
 * Select random food from a category
 * @param {Array} foodArray - Array of foods to choose from
 * @returns {Object} Selected food item
 */
const selectRandomFood = (foodArray) => {
  return foodArray[Math.floor(Math.random() * foodArray.length)];
};

/**
 * Calculate macro distribution for a meal
 * @param {Object} targetMacros - Target macros for the day
 * @param {Object} mealTemplate - Meal template with macro percentages
 * @returns {Object} Macros for this meal
 */
const calculateMealMacros = (targetMacros, mealTemplate) => {
  return {
    protein: Math.round(targetMacros.protein * mealTemplate.requiredMacros.protein),
    carbs: Math.round(targetMacros.carbs * mealTemplate.requiredMacros.carbs),
    fats: Math.round(targetMacros.fats * mealTemplate.requiredMacros.fats)
  };
};

/**
 * Generate foods for a meal based on target macros
 * @param {Object} targetMacros - Target macros for this meal
 * @param {Array} foodCategories - Categories to choose foods from
 * @returns {Array} Array of food items for the meal
 */
const generateMealFoods = (targetMacros, foodCategories) => {
  const foods = [];
  let remainingMacros = { ...targetMacros };
  
  foodCategories.forEach(category => {
    if (category === 'vegetables') {
      // Always add vegetables if category is included
      const vegetable = selectRandomFood(FOOD_DATABASE.vegetables);
      foods.push(vegetable);
      return;
    }
    
    const categoryFoods = FOOD_DATABASE[category];
    if (!categoryFoods) return;
    
    // Try to fill remaining macros with foods from this category
    let attempts = 0;
    while (attempts < 3 && (remainingMacros.protein > 0 || remainingMacros.carbs > 0 || remainingMacros.fats > 0)) {
      const food = selectRandomFood(categoryFoods);
      
      // Check if this food fits within remaining macros
      if (food.protein <= remainingMacros.protein + 10 && 
          food.carbs <= remainingMacros.carbs + 10 && 
          food.fats <= remainingMacros.fats + 10) {
        
        foods.push(food);
        
        // Subtract food macros from remaining
        remainingMacros.protein -= food.protein;
        remainingMacros.carbs -= food.carbs;
        remainingMacros.fats -= food.fats;
        
        // Ensure we don't go negative
        remainingMacros.protein = Math.max(0, remainingMacros.protein);
        remainingMacros.carbs = Math.max(0, remainingMacros.carbs);
        remainingMacros.fats = Math.max(0, remainingMacros.fats);
      }
      
      attempts++;
    }
  });
  
  return foods;
};

/**
 * Generate pre-workout meal recommendation
 * @param {string} goal - User's fitness goal
 * @returns {string} Pre-workout meal recommendation
 */
const generatePreWorkoutMeal = (goal) => {
  const preWorkoutMeals = {
    fat_loss: 'Light meal 1-2 hours before workout: Banana with almond butter, or Greek yogurt with berries',
    muscle_gain: 'Balanced meal 2-3 hours before workout: Chicken breast with rice and vegetables, or oatmeal with protein powder',
    recombination: 'Moderate meal 1-2 hours before workout: Apple with peanut butter, or protein shake with banana'
  };
  
  return preWorkoutMeals[goal] || preWorkoutMeals.recomposition;
};

/**
 * Generate post-workout meal recommendation
 * @param {string} goal - User's fitness goal
 * @returns {string} Post-workout meal recommendation
 */
const generatePostWorkoutMeal = (goal) => {
  const postWorkoutMeals = {
    fat_loss: 'Protein-focused meal within 1 hour: Protein shake with water, or grilled chicken salad',
    muscle_gain: 'High protein and carbs within 1 hour: Protein shake with banana, or chicken breast with sweet potato',
    recombination: 'Balanced protein and carbs within 1 hour: Protein shake with berries, or turkey sandwich'
  };
  
  return postWorkoutMeals[goal] || postWorkoutMeals.recomposition;
};

/**
 * Generate complete diet plan
 * @param {Object} userProfile - User profile data
 * @param {Object} targetMacros - Target macros for the day
 * @param {number} waterIntake - Daily water intake recommendation
 * @returns {Object} Complete diet plan
 */
const generateDietPlan = (userProfile, targetMacros, waterIntake) => {
  const { goal } = userProfile;
  
  // Generate meals
  const meals = [];
  const mealOrder = ['breakfast', 'snack1', 'lunch', 'snack2', 'dinner'];
  
  mealOrder.forEach(mealType => {
    const template = MEAL_TEMPLATES[mealType];
    if (!template) return;
    
    const mealMacros = calculateMealMacros(targetMacros, template);
    const foods = generateMealFoods(mealMacros, template.foodOptions);
    
    // Calculate actual meal totals
    const mealTotals = foods.reduce((totals, food) => ({
      calories: totals.calories + food.calories,
      protein: totals.protein + food.protein,
      carbs: totals.carbs + food.carbs,
      fats: totals.fats + food.fats
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
    
    meals.push({
      name: template.name,
      foods: foods,
      totals: mealTotals
    });
  });
  
  // Calculate daily totals
  const dailyTotals = meals.reduce((totals, meal) => ({
    calories: totals.calories + meal.totals.calories,
    protein: totals.protein + meal.totals.protein,
    carbs: totals.carbs + meal.totals.carbs,
    fats: totals.fats + meal.totals.fats
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  
  // Generate workout nutrition recommendations
  const preWorkoutMeal = generatePreWorkoutMeal(goal);
  const postWorkoutMeal = generatePostWorkoutMeal(goal);
  
  return {
    meals: meals,
    dailyTotals: dailyTotals,
    targetMacros: targetMacros,
    waterIntake: waterIntake,
    preWorkoutMeal: preWorkoutMeal,
    postWorkoutMeal: postWorkoutMeal,
    notes: [
      'Adjust portion sizes based on your actual progress',
      'Drink water throughout the day, not all at once',
      'Prefer whole foods over supplements when possible',
      'Listen to your body and adjust as needed'
    ]
  };
};

/**
 * Get diet plan summary
 * @param {Object} dietPlan - Generated diet plan
 * @returns {Object} Diet plan summary
 */
const getDietPlanSummary = (dietPlan) => {
  const { dailyTotals, targetMacros } = dietPlan;
  
  const accuracy = {
    calories: Math.round((dailyTotals.calories / targetMacros.calories) * 100),
    protein: Math.round((dailyTotals.protein / targetMacros.protein) * 100),
    carbs: Math.round((dailyTotals.carbs / targetMacros.carbs) * 100),
    fats: Math.round((dailyTotals.fats / targetMacros.fats) * 100)
  };
  
  return {
    totalMeals: dietPlan.meals.length,
    dailyTotals,
    targetMacros,
    accuracy,
    waterIntake: dietPlan.waterIntake
  };
};

module.exports = {
  generateDietPlan,
  getDietPlanSummary,
  FOOD_DATABASE,
  MEAL_TEMPLATES
};
