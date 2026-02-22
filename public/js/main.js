// Main JavaScript file for GymPlan Pro

// API Base URL
const API_BASE = '/api';

// Utility functions
const utils = {
  // Get token from localStorage
  getToken() {
    return localStorage.getItem('token');
  },

  // Set token in localStorage
  setToken(token) {
    localStorage.setItem('token', token);
  },

  // Remove token from localStorage
  removeToken() {
    localStorage.removeItem('token');
  },

  // Get user data from localStorage
  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Set user data in localStorage
  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Clear all auth data
  clearAuth() {
    this.removeToken();
    localStorage.removeItem('user');
  },

  // Make API request
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const token = this.getToken();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add authorization header if token exists
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  },

  // Show alert message
  showAlert(message, type = 'info', containerId = 'alertContainer') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    container.appendChild(alert);

    // Auto remove after 5 seconds
    setTimeout(() => {
      if (alert.parentNode) {
        alert.parentNode.removeChild(alert);
      }
    }, 5000);
  },

  // Format date
  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  // Format weight
  formatWeight(weight) {
    return `${parseFloat(weight).toFixed(1)} kg`;
  },

  // Get goal display text
  getGoalText(goal) {
    const goals = {
      fat_loss: 'Fat Loss',
      muscle_gain: 'Muscle Gain',
      recomposition: 'Body Recomposition'
    };
    return goals[goal] || goal;
  },

  // Get experience display text
  getExperienceText(experience) {
    const experiences = {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced'
    };
    return experiences[experience] || experience;
  },

  // Get activity level display text
  getActivityLevelText(level) {
    const levels = {
      sedentary: 'Sedentary',
      lightly_active: 'Lightly Active',
      moderately_active: 'Moderately Active',
      very_active: 'Very Active',
      extremely_active: 'Extremely Active'
    };
    return levels[level] || level;
  },

  // Toggle button loading state
  setButtonLoading(buttonId, loading = true) {
    const button = document.getElementById(buttonId);
    if (!button) return;

    const btnText = button.querySelector('.btn-text');
    const btnLoader = button.querySelector('.btn-loader');

    if (loading) {
      button.disabled = true;
      if (btnText) btnText.style.display = 'none';
      if (btnLoader) btnLoader.style.display = 'inline-block';
    } else {
      button.disabled = false;
      if (btnText) btnText.style.display = 'inline-block';
      if (btnLoader) btnLoader.style.display = 'none';
    }
  },

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getToken();
  },

  // Redirect to login if not authenticated
  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = '/login';
      return false;
    }
    return true;
  },

  // Logout user
  logout() {
    this.clearAuth();
    window.location.href = '/login';
  }
};

// Navigation functionality
const navigation = {
  init() {
    this.setupMobileMenu();
    this.setupActiveLinks();
  },

  setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
      hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
      });

      // Close menu when clicking on a link
      document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          navMenu.classList.remove('active');
        });
      });
    }
  },

  setupActiveLinks() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
      if (link.getAttribute('href') === currentPath) {
        link.classList.add('active');
      }
    });
  }
};

// Form validation
const validation = {
  // Validate email
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validate password
  isValidPassword(password) {
    return password && password.length >= 6;
  },

  // Validate required fields
  validateRequired(formData, requiredFields) {
    const errors = {};

    requiredFields.forEach(field => {
      if (!formData[field] || formData[field].trim() === '') {
        errors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
      }
    });

    return errors;
  },

  // Show field errors
  showFieldErrors(errors) {
    Object.keys(errors).forEach(field => {
      const errorElement = document.getElementById(`${field}Error`);
      if (errorElement) {
        errorElement.textContent = errors[field];
      }
    });
  },

  // Clear field errors
  clearFieldErrors(fields) {
    fields.forEach(field => {
      const errorElement = document.getElementById(`${field}Error`);
      if (errorElement) {
        errorElement.textContent = '';
      }
    });
  }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  navigation.init();

  // Setup logout buttons
  const logoutButtons = document.querySelectorAll('#logoutBtn');
  logoutButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      utils.logout();
    });
  });

  // Check authentication on protected pages
  const protectedPages = ['/dashboard', '/profile', '/admin'];
  if (protectedPages.includes(window.location.pathname)) {
    utils.requireAuth();
  }
});

// Export utilities for use in other files
window.utils = utils;
window.validation = validation;
