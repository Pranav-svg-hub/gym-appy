// Authentication JavaScript for GymPlan Pro

// Login functionality
const login = {
  init() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', this.handleLogin.bind(this));
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    
    const formData = {
      email: document.getElementById('email').value,
      password: document.getElementById('password').value
    };

    // Clear previous errors
    validation.clearFieldErrors(['email', 'password']);

    try {
      utils.setButtonLoading('loginBtn', true);

      const response = await utils.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      if (response.success) {
        // Store token and user data
        utils.setToken(response.data.token);
        utils.setUser(response.data.user);

        // Show success message
        utils.showAlert('Login successful! Redirecting...', 'success', 'loginAlert');

        // Redirect to dashboard
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1500);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Login failed', 'error', 'loginAlert');
    } finally {
      utils.setButtonLoading('loginBtn', false);
    }
  }
};

// Registration functionality
const register = {
  init() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
      registerForm.addEventListener('submit', this.handleRegister.bind(this));
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    
    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      password: document.getElementById('password').value,
      age: parseInt(document.getElementById('age').value),
      gender: document.getElementById('gender').value,
      height: parseFloat(document.getElementById('height').value),
      weight: parseFloat(document.getElementById('weight').value),
      activityLevel: document.getElementById('activityLevel').value,
      goal: document.getElementById('goal').value,
      experience: document.getElementById('experience').value,
      daysPerWeek: parseInt(document.getElementById('daysPerWeek').value)
    };

    // Clear previous errors
    validation.clearFieldErrors([
      'name', 'email', 'password', 'age', 'gender', 
      'height', 'weight', 'activityLevel', 'goal', 
      'experience', 'daysPerWeek'
    ]);

    try {
      utils.setButtonLoading('registerBtn', true);

      const response = await utils.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      if (response.success) {
        // Store token and user data
        utils.setToken(response.data.token);
        utils.setUser(response.data.user);

        // Show success message
        utils.showAlert('Registration successful! Redirecting...', 'success', 'registerAlert');

        // Redirect to dashboard
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1500);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Registration failed', 'error', 'registerAlert');
    } finally {
      utils.setButtonLoading('registerBtn', false);
    }
  }
};

// Initialize auth functionality
document.addEventListener('DOMContentLoaded', () => {
  login.init();
  register.init();
});
