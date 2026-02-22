const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  calories: {
    type: Number,
    required: [true, 'Daily calories are required'],
    min: [800, 'Calories cannot be less than 800'],
    max: [5000, 'Calories cannot exceed 5000']
  },
  protein: {
    type: Number,
    required: [true, 'Protein amount is required'],
    min: [50, 'Protein cannot be less than 50g'],
    max: [500, 'Protein cannot exceed 500g']
  },
  carbs: {
    type: Number,
    required: [true, 'Carbs amount is required'],
    min: [50, 'Carbs cannot be less than 50g'],
    max: [1000, 'Carbs cannot exceed 1000g']
  },
  fats: {
    type: Number,
    required: [true, 'Fats amount is required'],
    min: [20, 'Fats cannot be less than 20g'],
    max: [300, 'Fats cannot exceed 300g']
  },
  workoutPlan: [{
    day: {
      type: String,
      required: true
    },
    exercises: [{
      name: {
        type: String,
        required: true
      },
      sets: {
        type: Number,
        required: true,
        min: 1,
        max: 10
      },
      reps: {
        type: String,
        required: true
      },
      rest: {
        type: String,
        required: true
      },
      notes: {
        type: String
      }
    }]
  }],
  dietPlan: {
    meals: [{
      name: {
        type: String,
        required: true
      },
      foods: [{
        name: {
          type: String,
          required: true
        },
        amount: {
          type: String,
          required: true
        },
        calories: {
          type: Number,
          required: true
        },
        protein: {
          type: Number,
          default: 0
        },
        carbs: {
          type: Number,
          default: 0
        },
        fats: {
          type: Number,
          default: 0
        }
      }]
    }],
    waterIntake: {
      type: Number,
      required: true,
      min: [1000, 'Water intake should be at least 1000ml'],
      max: [10000, 'Water intake should not exceed 10000ml']
    },
    preWorkoutMeal: {
      type: String,
      required: true
    },
    postWorkoutMeal: {
      type: String,
      required: true
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  planType: {
    type: String,
    enum: ['fat_loss', 'muscle_gain', 'recomposition'],
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
planSchema.index({ userId: 1, isActive: 1 });
planSchema.index({ createdAt: -1 });

// Method to get total macros
planSchema.methods.getTotalMacros = function() {
  return {
    calories: this.calories,
    protein: this.protein,
    carbs: this.carbs,
    fats: this.fats
  };
};

// Method to get macro percentages
planSchema.methods.getMacroPercentages = function() {
  const proteinCalories = this.protein * 4;
  const carbsCalories = this.carbs * 4;
  const fatsCalories = this.fats * 9;
  const totalCalories = this.calories;

  return {
    protein: ((proteinCalories / totalCalories) * 100).toFixed(1),
    carbs: ((carbsCalories / totalCalories) * 100).toFixed(1),
    fats: ((fatsCalories / totalCalories) * 100).toFixed(1)
  };
};

// Remove sensitive data when converting to JSON
planSchema.methods.toJSON = function() {
  const planObject = this.toObject();
  return planObject;
};

module.exports = mongoose.model('Plan', planSchema);
