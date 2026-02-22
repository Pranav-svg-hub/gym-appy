// Dashboard JavaScript for GymPlan Pro

const dashboard = {
  charts: {},
  currentUser: null,
  dashboardData: null,

  init() {
    this.loadDashboardData();
    this.setupEventListeners();
  },

  async loadDashboardData() {
    try {
      const response = await utils.request('/users/dashboard');
      if (response.success) {
        this.dashboardData = response.data;
        this.currentUser = response.data.user;
        this.updateUI();
        this.initializeCharts();
      }
    } catch (error) {
      utils.showAlert('Failed to load dashboard data', 'error');
      console.error('Dashboard data error:', error);
    }
  },

  updateUI() {
    if (!this.dashboardData) return;

    // Update user info
    document.getElementById('userName').textContent = this.currentUser.name;
    document.getElementById('currentGoal').textContent = utils.getGoalText(this.currentUser.goal);
    document.getElementById('currentWeight').textContent = this.currentUser.currentWeight;
    document.getElementById('currentBMI').textContent = this.currentUser.currentBMI;

    // Update fitness profile
    if (this.dashboardData.fitnessProfile) {
      const fp = this.dashboardData.fitnessProfile;
      document.getElementById('dailyCalories').textContent = fp.calories;
      document.getElementById('proteinGrams').textContent = `${fp.macros.protein}g`;
      document.getElementById('carbsGrams').textContent = `${fp.macros.carbs}g`;
      document.getElementById('fatsGrams').textContent = `${fp.macros.fats}g`;
    }

    // Update active plan
    this.updateActivePlan();
  },

  updateActivePlan() {
    const activePlan = this.dashboardData.activePlan;
    const planContent = document.getElementById('activePlanContent');
    
    if (activePlan) {
      planContent.innerHTML = `
        <div class="plan-summary">
          <h4>${utils.getGoalText(activePlan.planType)} Plan</h4>
          <p><strong>Calories:</strong> ${activePlan.calories} cal/day</p>
          <p><strong>Workout Days:</strong> ${activePlan.workoutPlan.length}</p>
          <p><strong>Created:</strong> ${utils.formatDate(activePlan.createdAt)}</p>
          <button class="btn btn-secondary" onclick="dashboard.viewPlanDetails('${activePlan._id}')">
            View Full Plan
          </button>
        </div>
      `;
    } else {
      planContent.innerHTML = `
        <p id="noActivePlan">No active plan. Generate your first personalized plan!</p>
      `;
    }
  },

  initializeCharts() {
    this.initializeWeightChart();
    this.initializeMacroChart();
  },

  initializeWeightChart() {
    const ctx = document.getElementById('weightChart');
    if (!ctx || !this.dashboardData.recentWeightHistory) return;

    const weightHistory = this.dashboardData.recentWeightHistory.slice().reverse();
    
    this.charts.weight = new Chart(ctx, {
      type: 'line',
      data: {
        labels: weightHistory.map(entry => utils.formatDate(entry.date)),
        datasets: [{
          label: 'Weight (kg)',
          data: weightHistory.map(entry => entry.weight),
          borderColor: '#ff6b35',
          backgroundColor: 'rgba(255, 107, 53, 0.1)',
          borderWidth: 2,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            grid: {
              color: '#333333'
            },
            ticks: {
              color: '#b0b0b0'
            }
          },
          x: {
            grid: {
              color: '#333333'
            },
            ticks: {
              color: '#b0b0b0'
            }
          }
        }
      }
    });
  },

  initializeMacroChart() {
    const ctx = document.getElementById('macroChart');
    if (!ctx || !this.dashboardData.fitnessProfile) return;

    const macros = this.dashboardData.fitnessProfile.macros;
    
    this.charts.macro = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Protein', 'Carbs', 'Fats'],
        datasets: [{
          data: [macros.protein, macros.carbs, macros.fats],
          backgroundColor: [
            '#ff6b35',
            '#f7931e',
            '#4caf50'
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#b0b0b0'
            }
          }
        }
      }
    });
  },

  setupEventListeners() {
    // Add weight button
    const addWeightBtn = document.getElementById('addWeightBtn');
    if (addWeightBtn) {
      addWeightBtn.addEventListener('click', () => this.showWeightModal());
    }

    // Generate plan button
    const generatePlanBtn = document.getElementById('generatePlanBtn');
    if (generatePlanBtn) {
      generatePlanBtn.addEventListener('click', () => this.generateNewPlan());
    }

    // Quick action buttons
    const viewPlansBtn = document.getElementById('viewPlansBtn');
    if (viewPlansBtn) {
      viewPlansBtn.addEventListener('click', () => this.viewAllPlans());
    }

    const updateProfileBtn = document.getElementById('updateProfileBtn');
    if (updateProfileBtn) {
      updateProfileBtn.addEventListener('click', () => {
        window.location.href = '/profile';
      });
    }

    const viewWorkoutBtn = document.getElementById('viewWorkoutBtn');
    if (viewWorkoutBtn) {
      viewWorkoutBtn.addEventListener('click', () => this.viewWorkout());
    }

    const viewDietBtn = document.getElementById('viewDietBtn');
    if (viewDietBtn) {
      viewDietBtn.addEventListener('click', () => this.viewDiet());
    }

    // Weight modal
    this.setupWeightModal();
  },

  setupWeightModal() {
    const modal = document.getElementById('weightModal');
    const closeBtn = document.getElementById('closeWeightModal');
    const form = document.getElementById('weightForm');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.hideWeightModal());
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.hideWeightModal();
        }
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => this.handleWeightSubmit(e));
    }
  },

  showWeightModal() {
    const modal = document.getElementById('weightModal');
    if (modal) {
      modal.style.display = 'block';
      document.getElementById('weightInput').focus();
    }
  },

  hideWeightModal() {
    const modal = document.getElementById('weightModal');
    if (modal) {
      modal.style.display = 'none';
      document.getElementById('weightForm').reset();
    }
  },

  async handleWeightSubmit(e) {
    e.preventDefault();
    
    const weight = parseFloat(document.getElementById('weightInput').value);
    
    try {
      const response = await utils.request('/users/weight-history', {
        method: 'POST',
        body: JSON.stringify({ weight })
      });

      if (response.success) {
        utils.showAlert('Weight added successfully!', 'success');
        this.hideWeightModal();
        // Reload dashboard data to update charts
        setTimeout(() => this.loadDashboardData(), 500);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to add weight', 'error');
    }
  },

  async generateNewPlan() {
    try {
      utils.showAlert('Generating your personalized plan...', 'info');
      
      const response = await utils.request('/users/generate-plan', {
        method: 'POST'
      });

      if (response.success) {
        utils.showAlert('Plan generated successfully!', 'success');
        // Reload dashboard data to show new plan
        setTimeout(() => this.loadDashboardData(), 500);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to generate plan', 'error');
    }
  },

  viewPlanDetails(planId) {
    // Store plan ID and redirect to a detailed view
    localStorage.setItem('viewPlanId', planId);
    // For now, just show an alert
    utils.showAlert('Plan details view coming soon!', 'info');
  },

  viewAllPlans() {
    // Redirect to plans page or show modal
    utils.showAlert('All plans view coming soon!', 'info');
  },

  viewWorkout() {
    if (this.dashboardData.activePlan) {
      // Show workout details
      const workout = this.dashboardData.activePlan.workoutPlan;
      let workoutHtml = '<h4>Your Workout Plan</h4>';
      
      workout.forEach(day => {
        workoutHtml += `<div class="workout-day">
          <h5>${day.day}</h5>
          <ul>`;
        
        day.exercises.forEach(exercise => {
          workoutHtml += `<li><strong>${exercise.name}</strong> - ${exercise.sets} sets × ${exercise.reps} reps</li>`;
        });
        
        workoutHtml += '</ul></div>';
      });
      
      utils.showAlert(workoutHtml, 'info');
    } else {
      utils.showAlert('No active workout plan. Generate a plan first!', 'warning');
    }
  },

  viewDiet() {
    if (this.dashboardData.activePlan) {
      // Show diet details
      const diet = this.dashboardData.activePlan.dietPlan;
      let dietHtml = '<h4>Your Diet Plan</h4>';
      
      diet.meals.forEach(meal => {
        dietHtml += `<div class="diet-meal">
          <h5>${meal.name}</h5>
          <ul>`;
        
        meal.foods.forEach(food => {
          dietHtml += `<li>${food.name} - ${food.amount}</li>`;
        });
        
        dietHtml += '</ul></div>';
      });
      
      dietHtml += `<p><strong>Water Intake:</strong> ${diet.waterIntake}ml/day</p>`;
      dietHtml += `<p><strong>Pre-workout:</strong> ${diet.preWorkoutMeal}</p>`;
      dietHtml += `<p><strong>Post-workout:</strong> ${diet.postWorkoutMeal}</p>`;
      
      utils.showAlert(dietHtml, 'info');
    } else {
      utils.showAlert('No active diet plan. Generate a plan first!', 'warning');
    }
  }
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname === '/dashboard') {
    dashboard.init();
  }
});
