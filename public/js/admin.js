// Admin Dashboard JavaScript for GymPlan Pro

const admin = {
  charts: {},
  stats: null,
  users: [],
  currentPage: 1,
  filters: {
    search: '',
    goal: '',
    experience: ''
  },

  init() {
    this.loadStats();
    this.loadUsers();
    this.setupEventListeners();
  },

  async loadStats() {
    try {
      const response = await utils.request('/admin/stats');
      if (response.success) {
        this.stats = response.data;
        this.updateStatsUI();
        this.initializeCharts();
      }
    } catch (error) {
      utils.showAlert('Failed to load admin statistics', 'error');
      console.error('Admin stats error:', error);
    }
  },

  updateStatsUI() {
    if (!this.stats) return;

    document.getElementById('totalUsers').textContent = this.stats.users.total;
    document.getElementById('totalPlans').textContent = this.stats.plans.total;
    document.getElementById('recentUsers').textContent = this.stats.users.recent;
    document.getElementById('activePlans').textContent = this.stats.plans.active;
  },

  initializeCharts() {
    this.initializeUsersByGoalChart();
    this.initializePlansByGoalChart();
    this.initializeUsersByExperienceChart();
  },

  initializeUsersByGoalChart() {
    const ctx = document.getElementById('usersByGoalChart');
    if (!ctx || !this.stats.users.byGoal) return;

    const goalData = this.stats.users.byGoal;
    
    this.charts.usersByGoal = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: goalData.map(item => utils.getGoalText(item._id)),
        datasets: [{
          data: goalData.map(item => item.count),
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

  initializePlansByGoalChart() {
    const ctx = document.getElementById('plansByGoalChart');
    if (!ctx || !this.stats.plans.byGoal) return;

    const goalData = this.stats.plans.byGoal;
    
    this.charts.plansByGoal = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: goalData.map(item => utils.getGoalText(item._id)),
        datasets: [{
          label: 'Plans',
          data: goalData.map(item => item.count),
          backgroundColor: '#ff6b35',
          borderWidth: 0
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
            beginAtZero: true,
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

  initializeUsersByExperienceChart() {
    const ctx = document.getElementById('usersByExperienceChart');
    if (!ctx || !this.stats.users.byExperience) return;

    const expData = this.stats.users.byExperience;
    
    this.charts.usersByExperience = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: expData.map(item => utils.getExperienceText(item._id)),
        datasets: [{
          data: expData.map(item => item.count),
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

  async loadUsers(page = 1) {
    try {
      const params = new URLSearchParams({
        page: page,
        limit: 10,
        ...this.filters
      });

      const response = await utils.request(`/admin/users?${params}`);
      if (response.success) {
        this.users = response.data.users;
        this.currentPage = response.data.pagination.page;
        this.updateUsersTable();
        this.updatePagination(response.data.pagination);
      }
    } catch (error) {
      utils.showAlert('Failed to load users', 'error');
      console.error('Admin users error:', error);
    }
  },

  updateUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    
    if (!this.users || this.users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="loading-row">No users found</td></tr>';
      return;
    }

    let html = '';
    
    this.users.forEach(user => {
      html += `
        <tr>
          <td>${user.name}</td>
          <td>${user.email}</td>
          <td>${utils.getGoalText(user.goal)}</td>
          <td>${utils.getExperienceText(user.experience)}</td>
          <td>${user.weight} kg</td>
          <td>${utils.formatDate(user.createdAt)}</td>
          <td>
            <button class="btn btn-small" onclick="admin.viewUser('${user._id}')">View</button>
            <button class="btn btn-small" onclick="admin.editUser('${user._id}')">Edit</button>
            <button class="btn btn-small btn-danger" onclick="admin.deleteUser('${user._id}')">Delete</button>
          </td>
        </tr>
      `;
    });
    
    tbody.innerHTML = html;
  },

  updatePagination(pagination) {
    const container = document.getElementById('pagination');
    let html = '';

    // Previous button
    if (pagination.page > 1) {
      html += `<button onclick="admin.loadUsers(${pagination.page - 1})">Previous</button>`;
    }

    // Page numbers
    for (let i = 1; i <= pagination.pages; i++) {
      const active = i === pagination.page ? 'active' : '';
      html += `<button class="${active}" onclick="admin.loadUsers(${i})">${i}</button>`;
    }

    // Next button
    if (pagination.page < pagination.pages) {
      html += `<button onclick="admin.loadUsers(${pagination.page + 1})">Next</button>`;
    }

    container.innerHTML = html;
  },

  setupEventListeners() {
    // Search and filters
    document.getElementById('searchUsers')?.addEventListener('input', (e) => {
      this.filters.search = e.target.value;
      this.debounceSearch();
    });

    document.getElementById('filterGoal')?.addEventListener('change', (e) => {
      this.filters.goal = e.target.value;
      this.loadUsers(1);
    });

    document.getElementById('filterExperience')?.addEventListener('change', (e) => {
      this.filters.experience = e.target.value;
      this.loadUsers(1);
    });

    // Quick actions
    document.getElementById('createAdminBtn')?.addEventListener('click', () => this.showCreateAdminModal());
    document.getElementById('refreshStatsBtn')?.addEventListener('click', () => this.refreshStats());
    document.getElementById('exportDataBtn')?.addEventListener('click', () => this.exportData());

    // Setup modals
    this.setupModals();
  },

  setupModals() {
    // User details modal
    const userModal = document.getElementById('userModal');
    const closeUserModal = document.getElementById('closeUserModal');

    if (closeUserModal) {
      closeUserModal.addEventListener('click', () => this.hideUserModal());
    }

    if (userModal) {
      userModal.addEventListener('click', (e) => {
        if (e.target === userModal) {
          this.hideUserModal();
        }
      });
    }

    // Edit user modal
    const editUserModal = document.getElementById('editUserModal');
    const closeEditUserModal = document.getElementById('closeEditUserModal');
    const editUserForm = document.getElementById('editUserForm');

    if (closeEditUserModal) {
      closeEditUserModal.addEventListener('click', () => this.hideEditUserModal());
    }

    if (editUserModal) {
      editUserModal.addEventListener('click', (e) => {
        if (e.target === editUserModal) {
          this.hideEditUserModal();
        }
      });
    }

    if (editUserForm) {
      editUserForm.addEventListener('submit', (e) => this.handleEditUserSubmit(e));
    }

    // Create admin modal
    const createAdminModal = document.getElementById('createAdminModal');
    const closeCreateAdminModal = document.getElementById('closeCreateAdminModal');
    const createAdminForm = document.getElementById('createAdminForm');

    if (closeCreateAdminModal) {
      closeCreateAdminModal.addEventListener('click', () => this.hideCreateAdminModal());
    }

    if (createAdminModal) {
      createAdminModal.addEventListener('click', (e) => {
        if (e.target === createAdminModal) {
          this.hideCreateAdminModal();
        }
      });
    }

    if (createAdminForm) {
      createAdminForm.addEventListener('submit', (e) => this.handleCreateAdminSubmit(e));
    }
  },

  debounceSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.loadUsers(1);
    }, 500);
  },

  async viewUser(userId) {
    try {
      const response = await utils.request(`/admin/users/${userId}`);
      if (response.success) {
        this.showUserDetails(response.data);
      }
    } catch (error) {
      utils.showAlert('Failed to load user details', 'error');
    }
  },

  showUserDetails(data) {
    const { user, plans, totalPlans } = data;
    
    let html = `
      <div class="user-details">
        <h4>${user.name}</h4>
        <div class="user-info-grid">
          <div class="info-item">
            <label>Email:</label>
            <span>${user.email}</span>
          </div>
          <div class="info-item">
            <label>Age:</label>
            <span>${user.age}</span>
          </div>
          <div class="info-item">
            <label>Gender:</label>
            <span>${user.gender}</span>
          </div>
          <div class="info-item">
            <label>Height:</label>
            <span>${user.height} cm</span>
          </div>
          <div class="info-item">
            <label>Weight:</label>
            <span>${user.weight} kg</span>
          </div>
          <div class="info-item">
            <label>Goal:</label>
            <span>${utils.getGoalText(user.goal)}</span>
          </div>
          <div class="info-item">
            <label>Experience:</label>
            <span>${utils.getExperienceText(user.experience)}</span>
          </div>
          <div class="info-item">
            <label>Role:</label>
            <span>${user.role}</span>
          </div>
          <div class="info-item">
            <label>Joined:</label>
            <span>${utils.formatDate(user.createdAt)}</span>
          </div>
          <div class="info-item">
            <label>Total Plans:</label>
            <span>${totalPlans}</span>
          </div>
        </div>
        
        <h5>Recent Plans</h5>
        <div class="user-plans">
    `;

    if (plans.length > 0) {
      plans.forEach(plan => {
        html += `
          <div class="plan-item">
            <div class="plan-info">
              <strong>${utils.getGoalText(plan.planType)}</strong>
              <span>${plan.calories} cal/day</span>
              <span>${utils.formatDate(plan.createdAt)}</span>
              <span class="plan-status ${plan.isActive ? 'active' : 'inactive'}">
                ${plan.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        `;
      });
    } else {
      html += '<p>No plans created</p>';
    }

    html += `
        </div>
      </div>
    `;

    document.getElementById('userModalBody').innerHTML = html;
    document.getElementById('userModal').style.display = 'block';
  },

  hideUserModal() {
    document.getElementById('userModal').style.display = 'none';
  },

  async editUser(userId) {
    try {
      const response = await utils.request(`/admin/users/${userId}`);
      if (response.success) {
        this.showEditUserForm(response.data.user);
      }
    } catch (error) {
      utils.showAlert('Failed to load user for editing', 'error');
    }
  },

  showEditUserForm(user) {
    const formBody = document.getElementById('editUserFormBody');
    
    const html = `
      <div class="form-group">
        <label for="editUserName">Name</label>
        <input type="text" id="editUserName" value="${user.name}" required>
      </div>
      <div class="form-group">
        <label for="editUserEmail">Email</label>
        <input type="email" id="editUserEmail" value="${user.email}" required>
      </div>
      <div class="form-group">
        <label for="editUserRole">Role</label>
        <select id="editUserRole" required>
          <option value="user" ${user.role === 'user' ? 'selected' : ''}>User</option>
          <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="editUserAge">Age</label>
          <input type="number" id="editUserAge" value="${user.age}" min="13" max="100" required>
        </div>
        <div class="form-group">
          <label for="editUserGender">Gender</label>
          <select id="editUserGender" required>
            <option value="male" ${user.gender === 'male' ? 'selected' : ''}>Male</option>
            <option value="female" ${user.gender === 'female' ? 'selected' : ''}>Female</option>
            <option value="other" ${user.gender === 'other' ? 'selected' : ''}>Other</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="editUserHeight">Height (cm)</label>
          <input type="number" id="editUserHeight" value="${user.height}" min="100" max="250" required>
        </div>
        <div class="form-group">
          <label for="editUserWeight">Weight (kg)</label>
          <input type="number" id="editUserWeight" value="${user.weight}" min="30" max="300" step="0.1" required>
        </div>
      </div>
      <div class="form-group">
        <label for="editUserGoal">Goal</label>
        <select id="editUserGoal" required>
          <option value="fat_loss" ${user.goal === 'fat_loss' ? 'selected' : ''}>Fat Loss</option>
          <option value="muscle_gain" ${user.goal === 'muscle_gain' ? 'selected' : ''}>Muscle Gain</option>
          <option value="recomposition" ${user.goal === 'recomposition' ? 'selected' : ''}>Body Recomposition</option>
        </select>
      </div>
      <input type="hidden" id="editUserId" value="${user._id}">
    `;

    formBody.innerHTML = html;
    document.getElementById('editUserModal').style.display = 'block';
  },

  hideEditUserModal() {
    document.getElementById('editUserModal').style.display = 'none';
  },

  async handleEditUserSubmit(e) {
    e.preventDefault();
    
    const userId = document.getElementById('editUserId').value;
    const formData = {
      name: document.getElementById('editUserName').value,
      email: document.getElementById('editUserEmail').value,
      role: document.getElementById('editUserRole').value,
      age: parseInt(document.getElementById('editUserAge').value),
      gender: document.getElementById('editUserGender').value,
      height: parseFloat(document.getElementById('editUserHeight').value),
      weight: parseFloat(document.getElementById('editUserWeight').value),
      goal: document.getElementById('editUserGoal').value
    };

    try {
      const response = await utils.request(`/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(formData)
      });

      if (response.success) {
        utils.showAlert('User updated successfully!', 'success');
        this.hideEditUserModal();
        this.loadUsers(this.currentPage);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to update user', 'error');
    }
  },

  async deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await utils.request(`/admin/users/${userId}`, {
        method: 'DELETE'
      });

      if (response.success) {
        utils.showAlert('User deleted successfully!', 'success');
        this.loadUsers(this.currentPage);
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to delete user', 'error');
    }
  },

  showCreateAdminModal() {
    document.getElementById('createAdminModal').style.display = 'block';
  },

  hideCreateAdminModal() {
    document.getElementById('createAdminModal').style.display = 'none';
    document.getElementById('createAdminForm').reset();
  },

  async handleCreateAdminSubmit(e) {
    e.preventDefault();
    
    const formData = {
      name: document.getElementById('adminName').value,
      email: document.getElementById('adminEmail').value,
      password: document.getElementById('adminPassword').value
    };

    try {
      const response = await utils.request('/admin/create-admin', {
        method: 'POST',
        body: JSON.stringify(formData)
      });

      if (response.success) {
        utils.showAlert('Admin user created successfully!', 'success');
        this.hideCreateAdminModal();
        this.loadStats();
      }
    } catch (error) {
      utils.showAlert(error.message || 'Failed to create admin', 'error');
    }
  },

  async refreshStats() {
    await this.loadStats();
    utils.showAlert('Statistics refreshed!', 'success');
  },

  exportData() {
    // Simple CSV export for users
    let csv = 'Name,Email,Goal,Experience,Weight,Joined\n';
    
    this.users.forEach(user => {
      csv += `"${user.name}","${user.email}","${utils.getGoalText(user.goal)}","${utils.getExperienceText(user.experience)}","${user.weight}","${utils.formatDate(user.createdAt)}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    utils.showAlert('Data exported successfully!', 'success');
  }
};

// Initialize admin dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname === '/admin') {
    admin.init();
  }
});
