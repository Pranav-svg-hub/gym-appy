/**
 * Workout plan generator based on user goals, experience level, and training frequency
 */

// Exercise database with different categories
const EXERCISE_DATABASE = {
  chest: [
    { name: 'Bench Press', sets: 4, reps: '8-12', rest: '90s', notes: 'Focus on controlled movement' },
    { name: 'Incline Dumbbell Press', sets: 3, reps: '10-15', rest: '60s', notes: 'Upper chest focus' },
    { name: 'Push-ups', sets: 3, reps: 'AMRAP', rest: '60s', notes: 'Bodyweight exercise' },
    { name: 'Cable Flyes', sets: 3, reps: '12-15', rest: '60s', notes: 'Isolation movement' },
    { name: 'Dips', sets: 3, reps: '8-12', rest: '90s', notes: 'Chest and triceps' }
  ],
  back: [
    { name: 'Pull-ups', sets: 4, reps: 'AMRAP', rest: '90s', notes: 'Wide grip for back width' },
    { name: 'Bent Over Rows', sets: 4, reps: '8-12', rest: '90s', notes: 'Barbell rows for thickness' },
    { name: 'Lat Pulldowns', sets: 3, reps: '10-15', rest: '60s', notes: 'Machine alternative' },
    { name: 'Seated Cable Rows', sets: 3, reps: '10-15', rest: '60s', notes: 'Middle back focus' },
    { name: 'Face Pulls', sets: 3, reps: '15-20', rest: '45s', notes: 'Rear delts and posture' }
  ],
  shoulders: [
    { name: 'Overhead Press', sets: 4, reps: '8-12', rest: '90s', notes: 'Standing or seated' },
    { name: 'Lateral Raises', sets: 3, reps: '12-15', rest: '60s', notes: 'Side delts focus' },
    { name: 'Front Raises', sets: 3, reps: '12-15', rest: '60s', notes: 'Front delts' },
    { name: 'Reverse Pec Deck', sets: 3, reps: '15-20', rest: '45s', notes: 'Rear delts' },
    { name: 'Shrugs', sets: 4, reps: '12-15', rest: '60s', notes: 'Trapezius development' }
  ],
  legs: [
    { name: 'Squats', sets: 4, reps: '8-12', rest: '120s', notes: 'King of leg exercises' },
    { name: 'Deadlifts', sets: 3, reps: '5-8', rest: '180s', notes: 'Full body compound' },
    { name: 'Leg Press', sets: 3, reps: '10-15', rest: '90s', notes: 'Machine alternative' },
    { name: 'Lunges', sets: 3, reps: '10-12 each', rest: '60s', notes: 'Unilateral movement' },
    { name: 'Leg Curls', sets: 3, reps: '12-15', rest: '60s', notes: 'Hamstrings' },
    { name: 'Leg Extensions', sets: 3, reps: '12-15', rest: '60s', notes: 'Quadriceps' },
    { name: 'Calf Raises', sets: 4, reps: '15-20', rest: '45s', notes: 'Calves development' }
  ],
  arms: [
    { name: 'Barbell Curls', sets: 3, reps: '10-15', rest: '60s', notes: 'Biceps mass builder' },
    { name: 'Tricep Pushdowns', sets: 3, reps: '10-15', rest: '60s', notes: 'Triceps isolation' },
    { name: 'Hammer Curls', sets: 3, reps: '10-15', rest: '60s', notes: 'Brachialis development' },
    { name: 'Skull Crushers', sets: 3, reps: '10-15', rest: '60s', notes: 'Triceps long head' },
    { name: 'Concentration Curls', sets: 3, reps: '12-15', rest: '45s', notes: 'Biceps peak' }
  ],
  core: [
    { name: 'Plank', sets: 3, reps: '30-60s', rest: '30s', notes: 'Core stability' },
    { name: 'Crunches', sets: 3, reps: '15-20', rest: '45s', notes: 'Upper abs' },
    { name: 'Leg Raises', sets: 3, reps: '15-20', rest: '45s', notes: 'Lower abs' },
    { name: 'Russian Twists', sets: 3, reps: '20-30', rest: '45s', notes: 'Obliques' },
    { name: 'Hanging Leg Raises', sets: 3, reps: '10-15', rest: '60s', notes: 'Advanced core' }
  ]
};

// Workout templates based on experience and goals
const WORKOUT_TEMPLATES = {
  beginner: {
    '3_days': {
      type: 'Full Body',
      schedule: ['Monday', 'Wednesday', 'Friday'],
      exercises: [
        { day: 'Day 1', muscleGroups: ['chest', 'back', 'legs', 'core'] },
        { day: 'Day 2', muscleGroups: ['chest', 'back', 'legs', 'core'] },
        { day: 'Day 3', muscleGroups: ['chest', 'back', 'legs', 'core'] }
      ]
    }
  },
  intermediate: {
    '3_days': {
      type: 'Push Pull Legs',
      schedule: ['Monday', 'Wednesday', 'Friday'],
      exercises: [
        { day: 'Push Day', muscleGroups: ['chest', 'shoulders', 'triceps'] },
        { day: 'Pull Day', muscleGroups: ['back', 'biceps'] },
        { day: 'Leg Day', muscleGroups: ['legs', 'core'] }
      ]
    },
    '4_days': {
      type: 'Upper Lower Split',
      schedule: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
      exercises: [
        { day: 'Upper Body A', muscleGroups: ['chest', 'back', 'shoulders'] },
        { day: 'Lower Body A', muscleGroups: ['legs', 'core'] },
        { day: 'Upper Body B', muscleGroups: ['chest', 'back', 'arms'] },
        { day: 'Lower Body B', muscleGroups: ['legs', 'core'] }
      ]
    }
  },
  advanced: {
    '5_days': {
      type: 'Bro Split',
      schedule: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      exercises: [
        { day: 'Chest Day', muscleGroups: ['chest'] },
        { day: 'Back Day', muscleGroups: ['back'] },
        { day: 'Leg Day', muscleGroups: ['legs'] },
        { day: 'Shoulder Day', muscleGroups: ['shoulders'] },
        { day: 'Arm Day', muscleGroups: ['arms', 'core'] }
      ]
    },
    '6_days': {
      type: 'Push Pull Legs 2x',
      schedule: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      exercises: [
        { day: 'Push Day A', muscleGroups: ['chest', 'shoulders', 'triceps'] },
        { day: 'Pull Day A', muscleGroups: ['back', 'biceps'] },
        { day: 'Leg Day A', muscleGroups: ['legs', 'core'] },
        { day: 'Push Day B', muscleGroups: ['chest', 'shoulders', 'triceps'] },
        { day: 'Pull Day B', muscleGroups: ['back', 'biceps'] },
        { day: 'Leg Day B', muscleGroups: ['legs', 'core'] }
      ]
    }
  }
};

/**
 * Get exercises for specific muscle groups
 * @param {Array} muscleGroups - Array of muscle group names
 * @param {string} experience - User experience level
 * @returns {Array} Array of exercises
 */
const getExercisesForMuscleGroups = (muscleGroups, experience) => {
  const exercises = [];
  
  muscleGroups.forEach(group => {
    const groupExercises = EXERCISE_DATABASE[group] || [];
    
    // Adjust exercise selection based on experience
    let exercisesToAdd = [];
    if (experience === 'beginner') {
      // Beginners get fewer, more basic exercises
      exercisesToAdd = groupExercises.slice(0, 2);
      // Adjust reps and sets for beginners
      exercisesToAdd = exercisesToAdd.map(exercise => ({
        ...exercise,
        sets: Math.min(exercise.sets, 3),
        reps: exercise.reps === 'AMRAP' ? '5-10' : exercise.reps.includes('15-20') ? '8-12' : exercise.reps
      }));
    } else if (experience === 'intermediate') {
      exercisesToAdd = groupExercises.slice(0, 3);
    } else {
      // Advanced users get more exercises
      exercisesToAdd = groupExercises.slice(0, 4);
      // Increase volume for advanced
      exercisesToAdd = exercisesToAdd.map(exercise => ({
        ...exercise,
        sets: Math.min(exercise.sets + 1, 5)
      }));
    }
    
    exercises.push(...exercisesToAdd);
  });
  
  return exercises;
};

/**
 * Generate workout plan based on user profile
 * @param {Object} userProfile - User profile data
 * @returns {Array} Generated workout plan
 */
const generateWorkoutPlan = (userProfile) => {
  const { experience, daysPerWeek, goal } = userProfile;
  
  // Get appropriate template
  const templates = WORKOUT_TEMPLATES[experience];
  if (!templates) {
    throw new Error(`No templates available for ${experience} level`);
  }
  
  // Find the best template for the requested days
  const availableDays = Object.keys(templates).map(key => parseInt(key.split('_')[0]));
  const bestDays = availableDays.find(days => days >= daysPerWeek) || Math.max(...availableDays);
  const templateKey = `${bestDays}_days`;
  const template = templates[templateKey];
  
  if (!template) {
    throw new Error(`No ${templateKey} template available for ${experience} level`);
  }
  
  // Generate workout plan
  const workoutPlan = [];
  
  template.exercises.forEach((dayPlan, index) => {
    const exercises = getExercisesForMuscleGroups(dayPlan.muscleGroups, experience);
    
    // Adjust exercises based on goal
    const adjustedExercises = exercises.map(exercise => {
      let adjustedExercise = { ...exercise };
      
      if (goal === 'fat_loss') {
        // Higher reps, shorter rest for fat loss
        adjustedExercise.reps = exercise.reps === 'AMRAP' ? '12-20' : 
                               exercise.reps.includes('8-12') ? '12-15' : 
                               exercise.reps.includes('10-15') ? '15-20' : exercise.reps;
        adjustedExercise.rest = exercise.rest === '90s' ? '60s' :
                               exercise.rest === '120s' ? '90s' :
                               exercise.rest === '180s' ? '120s' : exercise.rest;
      } else if (goal === 'muscle_gain') {
        // Lower reps, longer rest for muscle gain
        adjustedExercise.reps = exercise.reps === 'AMRAP' ? '6-10' :
                               exercise.reps.includes('12-15') ? '8-12' :
                               exercise.reps.includes('15-20') ? '10-15' : exercise.reps;
        adjustedExercise.rest = exercise.rest === '60s' ? '90s' :
                               exercise.rest === '45s' ? '60s' : exercise.rest;
      }
      
      // Add progressive overload note
      adjustedExercise.notes = `${exercise.notes}. Progressive overload: increase weight when you can complete all sets and reps with good form.`;
      
      return adjustedExercise;
    });
    
    workoutPlan.push({
      day: template.schedule[index] || `Day ${index + 1}`,
      workoutType: dayPlan.day,
      exercises: adjustedExercises
    });
  });
  
  return workoutPlan;
};

/**
 * Get workout summary
 * @param {Array} workoutPlan - Generated workout plan
 * @returns {Object} Workout summary statistics
 */
const getWorkoutSummary = (workoutPlan) => {
  const totalExercises = workoutPlan.reduce((sum, day) => sum + day.exercises.length, 0);
  const totalSets = workoutPlan.reduce((sum, day) => 
    sum + day.exercises.reduce((daySum, exercise) => daySum + exercise.sets, 0), 0);
  
  const muscleGroupsWorked = new Set();
  workoutPlan.forEach(day => {
    day.exercises.forEach(exercise => {
      // Extract muscle group from exercise name (simplified)
      if (exercise.name.toLowerCase().includes('bench') || exercise.name.toLowerCase().includes('press') && !exercise.name.toLowerCase().includes('overhead')) {
        muscleGroupsWorked.add('Chest');
      }
      if (exercise.name.toLowerCase().includes('pull') || exercise.name.toLowerCase().includes('row')) {
        muscleGroupsWorked.add('Back');
      }
      if (exercise.name.toLowerCase().includes('squat') || exercise.name.toLowerCase().includes('leg')) {
        muscleGroupsWorked.add('Legs');
      }
      if (exercise.name.toLowerCase().includes('curl') || exercise.name.toLowerCase().includes('bicep')) {
        muscleGroupsWorked.add('Arms');
      }
    });
  });
  
  return {
    totalDays: workoutPlan.length,
    totalExercises,
    totalSets,
    muscleGroupsWorked: Array.from(muscleGroupsWorked),
    estimatedWorkoutTime: totalSets * 2 // Rough estimate: 2 minutes per set including rest
  };
};

module.exports = {
  generateWorkoutPlan,
  getWorkoutSummary,
  EXERCISE_DATABASE,
  WORKOUT_TEMPLATES
};
