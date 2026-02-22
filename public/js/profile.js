// Profile JavaScript for GymPlan Pro

const profile = {
  currentUser: null,
  fitnessProfile: null,

  init() {
    this.loadProfileData();
    this.setupEventListeners();
  },

  async loadProfileData() {
    try {
      // Load user profile
      const userResponse = await utils.request('/auth/me');
      if (userResponse.success) {
        this.currentUser = userResponse.data.user;
        this.updateProfileUI();
      }

      // Load fitness calculations
      const fitnessResponse = await utils.request('/users/fitness-calculations');
      if (fitnessResponse.success) {
        this.fitnessProfile = fitnessResponse.data;
        this.updateFitnessUI();
      }

      // Load weight history
      this.loadWeightHistory();
    } catch (error) {
      utils.showAlert('Failed to load profile data', 'error');
      console.error('Profile data error:', error);
    }
  },

  updateProfileUI() {
    if (!this.currentUser) return;

    // Personal Information
    document.getElementById('profileName').textContent = this.currentUser.name;
    document.getElementById('profileEmail').textContent = this.currentUser.email;
    document.getElementById('profileAge').textContent = this.currentUser.age;
    document.getElementById('profileGender').textContent = 
      this.currentUser.gender.charAt(0).toUpperCase() + this.currentUser.gender.slice(1);

    // Physical Stats
    document.getElementById('profileHeight').textContent = `${this.currentUser.height} cm`;
    document.getElementById('profileWeight').textContent = `${this.currentUser.weight} kg`;
    
    const bmi = this.calculateBMI(this.currentUser.weight, this.currentUser.height);
    document.getElementById('profileBMI').textContent = bmi;
    document.getElementById('profileBMICategory').textContent = this.getBMICategory(bmi);

    // Fitness Preferences
    document.getElementById('profileActivityLevel').textContent = 
      utils.getActivityLevelText(this.currentUser.activityLevel);
    document.getElementById('profileGoal').textContent = 
      utils.getGoalText(this.currentUser.goal);
    document.getElementById('profileExperience').textContent = 
      utils.getExperienceText(this.currentUser.experience);
    document.getElementById('profileDaysPerWeek').textContent = `${this.currentUser.daysPerWeek} days`;
  },

  updateFitnessUI() {
    if (!this.fitnessProfile) return;

    document.getElementById('profileBMR').textContent = `${this.fitnessProfile.bmr} cal/day`;
    document.getElementById('profileTDEE').textContent = `${this.fitnessProfile.tdee} cal/day`;
    document.getElementById('profileCalories').textContent = `${this.fitnessProfile.calories} cal/day`;
    document.getElementById('profileWaterIntake').textContent = `${this.fitnessProfile.waterIntake} ml/day`;
  },

  async loadWeightHistory() {
    try {
      const response = await utils.request('/users/weight-history');
      if (response.success) {
        this.displayWeightHistory(response.data.weightHistory);
      }
    } catch (error) {
      console.error('Weight history error:', error);
    }
  },

  displayWeightHistory(weightHistory) {
    const container = document.getElementById('weightHistoryContent');
    
    if (!weightHistory || weightHistory.length === 0) {
      container.innerHTML = '<p>No weight history available</p>';
      return;
    }

    let html = '<div class="weight-history-list">';
    
    weightHistory.slice(0, 10).forEach(entry => {
      const bmi = this.calculateBMI(entry.weight, this.currentUser.height);
      html += `
        <div class="weight-entry">
          <div class="weight-date">${utils.formatDate(entry.date)}</div>
          <div class="weight-value">${utils.formatWeight(entry.weight)}</div>
          <div class="weight-bmi">BMI: ${bmi}</div>
        </div>
      `;
    });
    
    html += '</div>';
    
    if (weightHistory.length > 10) {
      html += `<p class="weight-history-more">Showing last 10 entries of ${weightHistory.length} total</p>`;
    }
    
    container.innerHTML = html;
  },

  calculateBMI(weight, height) {
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  },

  getBMICategory(bmi) {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal weight';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  },

  setupEventListeners() {
    // Edit buttons
    document.getElementById('editProfileBtn')?.addEventListener('click', () => this.showEditModal('profile'));
    document.getElementById('editStatsBtn')?.addEventListener('click', () => this.showEditModal('stats'));
    document.getElementById('editFitnessBtn')?.addEventListener('click', () => this.showEditModal('fitness'));
    
    // Refresh calculations
    document.getElementById('refreshCalculationsBtn')?.addEventListener('click', () => this.refreshCalculations());
    
    // Add weight
    document.getElementById('addWeightBtn')?.addEventListener('click', () => this.showWeightModal());
    
    // Security settings
    document.getElementById('changePasswordBtn')?.addEventListener('click', () => this.showPasswordModal());
    document.getElementById('deleteAccountBtn')?.addEventListener('click', () => this.confirmDeleteAccount());

    // Setup modals
    this.setupModals();
  },

  setupModals() {
    // Edit modal
    const editModal = document.getElementById('editModal');
    const closeEditModal = document.getElementById('closeModal');
    const editForm = document.getElementById('editForm');

    if (closeEditModal) {
      closeEditModal.addEventListener('click', () => this.hideEditModal());
    }

    if (editModal) {
      editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
          this.hideEditModal();
        }
      });
    }

    if (editForm) {
      editForm.addEventListener('submit', (e) => this.handleEditSubmit(e));
    }

    // Password modal
    const passwordModal = document.getElementById('passwordModal');
    const closePasswordModal = document.getElementById('closePasswordModal');
    const passwordForm = document.getElementById('passwordForm');

    if (closePasswordModal) {
      closePasswordModal.addEventListener('click', () => this.hidePasswordModal());
    }

    if (passwordModal) {
      passwordModal.addEventListener('click', (e) => {
        if (e.target === passwordModal) {
          this.hidePasswordModal();
        }
      });
    }

    if (passwordForm) {
      passwordForm.addEventListener('submit', (e) => this.handlePasswordSubmit(e));
    }

    // Weight modal
    const weightModal = document.getElementById('weightModal');
    const closeWeightModal = document.getElementById('closeWeightModal');
    const weightForm = document.getElementById('weightForm');

    if (closeWeightModal) {
      closeWeightModal.addEventListener('click', () => this.hideWeightModal());
    }

    if (weightModal) {
      weightModal.addEventListener('click', (e) => {
        if (e.target === weightModal) {
          this.hideWeightModal();
        }
      });
    }

    if (weightForm) {
      weightForm.addEventListener('submit', (e) => this.handleWeightSubmit(e));
    }
  },

  showEditModal(type) {
    const modal = document.getElementById('editModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    let title = '';
    let body = '';

    switch (type) {
      case 'profile':
        title = 'Edit Personal Information';
        body = `
          <div class="form-group">
            <label for="editName">Name</label>
            <input type="text" id="editName" value="${this.currentUser.name}" required>
          </div>
          <div class="form-group">
            <label for="editEmail">Email</label>
            <input type="email" id="editEmail" value="${this.currentUser.email}" required>
          </div>
        `;
        break;
      
      case 'stats':
        title = 'Edit Physical Stats';
        body = `
          <div class="form-row">
            <div class="form-group">
              <label for="editAge">Age</label>
              <input type="number" id="editAge" value="${this.currentUser.age}" min="13" max="100" required>
            </div>
            <div class="form-group">
              <label for="editGender">Gender</label>
              <select id="editGender" required>
                <option value="male" ${this.currentUser.gender === 'male' ? 'selected' : ''}>Male</option>
                <option value="female" ${this.currentUser.gender === 'female' ? 'selected' : ''}>Female</option>
                <option value="other" ${this.currentUser.gender === 'other' ? 'selected' : ''}>Other</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="editHeight">Height (cm)</label>
              <input type="number" id="editHeight" value="${this.currentUser.height}" min="100" max="250" required>
            </div>
            <div class="form-group">
              <label for="editWeight">Weight (kg)</label>
              <input type="number" id="editWeight" value="${this.currentUser.weight}" min="30" max="300" step="0.1" required>
            </div>
          </div>
        `;
        break;
      
      case 'fitness':
        title = 'Edit Fitness Preferences';
        body = `
          <div class="form-group">
            <label for="editActivityLevel">Activity Level</label>
            <select id="editActivityLevel" required>
              <option value="sedentary" ${this.currentUser.activityLevel === 'sedentary' ? 'selected' : ''}>Sedentary</option>
              <option value="lightly_active" ${this.currentUser.activityLevel === 'lightly_active' ? 'selected' : ''}>Lightly Active</option>
              <option value="moderately_active" ${this.currentUser.activityLevel === 'moderately_active' ? 'selected' : ''}>Moderately Active</option>
              <option value="very_active" ${this.currentUser.activityLevel === 'very_active' ? 'selected' : ''}>Very Active</option>
              <option value="extremely_active" ${this.currentUser.activityLevel === 'extremely_active' ? 'selected' : ''}>Extremely Active</option>
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="editGoal">Goal</label>
              <select id="editGoal" required>
                <option value="fat_loss" ${this.currentUser.goal === 'fat_loss' ? 'selected' : ''}>Fat Loss</option>
                <option value="muscle_gain" ${this.currentUser.goal === 'muscle_gain' ? 'selected' : ''}>Muscle Gain</option>
                <option value="recomposition" ${this.currentUser.goal === 'recomposition' ? 'selected' : ''}>Body Recomposition</option>
              </select>
            </div>
            <div class="form-group">
              <label for="editExperience">Experience</label>
              <select id="editExperience" required>
                <option value="beginner" ${this.currentUser.experience === 'beginner' ? 'selected' : ''}>Beginner</option>
                <option value="intermediate" ${this.currentUser.experience === 'intermediate' ? 'selected' : ''}>Intermediate</option>
                <option value="advanced" ${this.currentUser.experience === 'advanced' ? 'selected' : ''}>Advanced</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="editDaysPerWeek">Training Days Per Week</label>
            <select id="editDaysPerWeek" required>
              <option value="1" ${this.currentUser.daysPerWeek === 1 ? 'selected' : ''}>1 day</option>
              <option value="2" ${this.currentUser.daysPerWeek === 2 ? 'selected' : ''}>2 days</option>
              <option value="3" ${this.currentUser.daysPerWeek === 3 ? 'selected' : ''}>3 days</option>
              <option value="4" ${this.currentUser.daysPerWeek === 4 ? 'selected' : ''}>4 days</option>
              <option value="5" ${this.currentUser.daysPerWeek === 5 ? 'selected' : ''}>5 days</option>
              <option value="6" ${this.currentUser.daysPerWeek === 6 ? 'selected' : ''}>6 days</option>
              <option value="7" ${this.currentUser.daysPerWeek === 7 ? 'selected' : ''}>7 days</option>
            </select>
          </div>
        `;
        break;
    }

    modalTitle.textContent = title;
    modalBody.innerHTML = body;
    modal.style.display = 'block';
  },

  hideEditModal() {
    document.getElementById('editModal').style.display = 'none';
  },

  async handleEditSubmit(e) {
    e.preventDefault();
    
    const formData = {};
    
    // Collect all form data
    const inputs = e.target.querySelectorAll('input, select');
    inputs.forEach(input => {
      if (input.id.startsWith('edit')) {
        const fieldName = input.id.replace('edit', '').toLowerCase();
        let value = input.value;
        
        // Convert numeric fields
        if (['age', 'height', 'weight', 'daysperweek'].includes(fieldName)) {
          value = parseFloat(value);
        }
        
        formData[fieldName] = value;
      }
    });

    try {
      const response = await utils.request('/auth/me', {
        method: 'PUT',
        body: JSON.stringify(formData)
      });

      if (response.success) {
        utils.showAlert('Profile updated successfully!', 'success');
        this.hideEditModal();
        // Reload profile data
        setTimeout(() => this.loadProfileData(), 500);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to update profile', 'error');
    }
  },

  showPasswordModal() {
    document.getElementById('passwordModal').style.display = 'block';
  },

  hidePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
    document.getElementById('passwordForm').reset();
  },

  async handlePasswordSubmit(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword !== confirmPassword) {
      utils.showAlert('Passwords do not match', 'error');
      return;
    }

    try {
      const response = await utils.request('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      if (response.success) {
        utils.showAlert('Password changed successfully!', 'success');
        this.hidePasswordModal();
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to change password', 'error');
    }
  },

  showWeightModal() {
    document.getElementById('weightModal').style.display = 'block';
    document.getElementById('weightInput').focus();
  },

  hideWeightModal() {
    document.getElementById('weightModal').style.display = 'none';
    document.getElementById('weightForm').reset();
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
        // Reload profile data
        setTimeout(() => this.loadProfileData(), 500);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to add weight', 'error');
    }
  },

  async refreshCalculations() {
    try {
      const response = await utils.request('/users/fitness-calculations');
      if (response.success) {
        this.fitnessProfile = response.data;
        this.updateFitnessUI();
        utils.showAlert('Calculations refreshed!', 'success');
      }
    } catch (error) {
      utils.showAlert('Failed to refresh calculations', 'error');
    }
  },

  confirmDeleteAccount() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      this.deleteAccount();
    }
  },

  async deleteAccount() {
    try {
      const response = await utils.request('/users/me', {
        method: 'DELETE'
      });

      if (response.success) {
        utils.showAlert('Account deleted successfully', 'success');
        setTimeout(() => {
          utils.logout();
        }, 1500);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to delete account', 'error');
    }
  }
};

// Initialize profile when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname === '/profile') {
    profile.init();
  }
});
