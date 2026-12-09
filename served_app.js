const BASE_URL = (window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : 'http://127.0.0.1:5000';
let currentUser = loadCurrentUser();
const sections = [
  'loginSection',
  'registerSection',
  'dashboardPanel',
  'requestPanel',
  'donorPanel',
  'leaderboardPanel',
  'feedbackPanel',
  'profilePanel',
  'helpPanel',
  'adminPanel'
];

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loginButton').addEventListener('click', loginUser);
  document.getElementById('registerButton').addEventListener('click', registerUser);
  document.getElementById('requestButton').addEventListener('click', submitRequest);
  document.getElementById('feedbackButton').addEventListener('click', submitFeedback);
  refreshSession();
});

function loadCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('bloodDashboardUser')) || null;
  } catch (error) {
    localStorage.removeItem('bloodDashboardUser');
    return null;
  }
}

function refreshSession() {
  currentUser = loadCurrentUser();
  const sessionInfo = document.getElementById('sessionInfo');
  if (currentUser) {
    sessionInfo.textContent = `Signed in as ${currentUser.name} (${currentUser.role})`;
    document.getElementById('sideNav').classList.remove('hidden');
    if (currentUser.role === 'admin') {
      showSection('adminPanel');
      loadAdminPanel();
    } else {
      showSection('dashboardPanel');
      loadUserDashboard();
      renderProfile();
    }
  } else {
    sessionInfo.textContent = '';
    document.getElementById('sideNav').classList.add('hidden');
    showSection('loginSection');
  }
}

function showSection(id) {
  sections.forEach(section => {
    const node = document.getElementById(section);
    if (!node) return;
    node.classList.toggle('hidden', section !== id);
  });
  clearMessages();
  if (id === 'dashboardPanel' && currentUser?.role !== 'admin') {
    loadUserDashboard();
  }
  if (id === 'donorPanel') {
    loadDonorDirectory();
  }
  if (id === 'leaderboardPanel') {
    loadLeaderboard();
  }
}

function clearMessages() {
  document.querySelectorAll('.message').forEach(item => {
    item.textContent = '';
    item.classList.remove('error');
  });
}

function showErrorMessage(id, message) {
  const messageEl = document.getElementById(id);
  if (!messageEl) return;
  messageEl.textContent = message;
  messageEl.classList.add('error');
}

function showInfoMessage(id, message) {
  const messageEl = document.getElementById(id);
  if (!messageEl) return;
  messageEl.textContent = message;
  messageEl.classList.remove('error');
}

async function loginUser() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const messageElId = 'loginMessage';

  try {
    const response = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({username, password})
    });
    const data = await response.json();
    if (!data.success) {
      showErrorMessage(messageElId, data.message || 'Login failed');
      return;
    }
    currentUser = data.user;
    localStorage.setItem('bloodDashboardUser', JSON.stringify(currentUser));
    showInfoMessage(messageElId, '');
    refreshSession();
  } catch (error) {
    showErrorMessage(messageElId, 'Cannot connect to backend. Start the Flask server and reload the page.');
    console.error('Login error:', error);
  }
}

async function registerUser() {
  const payload = {
    username: document.getElementById('registerUsername').value.trim(),
    password: document.getElementById('registerPassword').value.trim(),
    name: document.getElementById('registerName').value.trim(),
    blood_group: document.getElementById('registerGroup').value,
    contact: document.getElementById('registerContact').value.trim(),
    age: document.getElementById('registerAge').value,
    health_status: document.getElementById('registerHealth').value.trim(),
    address: document.getElementById('registerAddress').value.trim()
  };
  const messageElId = 'registerMessage';

  try {
    const response = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!data.success) {
      showErrorMessage(messageElId, data.message || 'Registration failed');
      return;
    }
    currentUser = data.user;
    localStorage.setItem('bloodDashboardUser', JSON.stringify(currentUser));
    showInfoMessage(messageElId, '');
    refreshSession();
  } catch (error) {
    showErrorMessage(messageElId, 'Cannot connect to backend. Start the Flask server and reload the page.');
    console.error('Registration error:', error);
  }
}

function logout() {
  localStorage.removeItem('bloodDashboardUser');
  currentUser = null;
  refreshSession();
}

async function loadUserDashboard() {
  document.getElementById('welcomeText').textContent = `Hi ${currentUser.name}, track requests and donor alerts from your dashboard.`;
  try {
    const response = await fetch(`${BASE_URL}/admin/summary`);
    const data = await response.json();
    if (!data.success) return;
    
    // Populate stat cards
    document.getElementById('statTotal').textContent = data.summary.total_donors;
    document.getElementById('statAvailable').textContent = data.summary.available_donors;
    document.getElementById('statAlerts').textContent = data.summary.alerts_sent;
    document.getElementById('statFeedback').textContent = data.summary.feedback_count;
    
    // Populate counter cards with demo values
    document.getElementById('counterDonors').textContent = 100;
    document.getElementById('counterLives').textContent = '200+';
    document.getElementById('counterUnits').textContent = 100;
    document.getElementById('counterRequests').textContent = data.summary.alerts_sent || 0;
  } catch (error) {
    console.error('Dashboard load error:', error);
  }
}

async function submitRequest() {
  const payload = {
    blood_group: document.getElementById('requestBloodGroup').value,
    address: document.getElementById('requestAddress').value
  };
  const messageElId = 'requestMessage';

  try {
    const response = await fetch(`${BASE_URL}/request-emergency`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!data.success) {
      showErrorMessage(messageElId, data.message || 'Request failed');
      return;
    }
    showInfoMessage(messageElId, data.message || 'Donors matched successfully.');
    renderMatches(data.matches);
  } catch (error) {
    showErrorMessage(messageElId, 'Cannot connect to backend. Start the Flask server and reload the page.');
    console.error('Request error:', error);
  }
}

function renderMatches(matches) {
  const container = document.getElementById('requestResults');
  if (!matches || matches.length === 0) {
    container.innerHTML = '<p class="info">No available donors found for this request.</p>';
    return;
  }
  container.innerHTML = matches.map(donor => `
    <div class="match-card">
      <div class="match-header">
        <h3>${donor.name}</h3>
        <span class="badge">${donor.blood_group}</span>
      </div>
      <p>${donor.age} years • ${donor.health_status}</p>
      <p>Contact: ${donor.contact}</p>
      <p class="muted">Address: ${donor.address}</p>
      <button onclick="sendAlerts([${donor.id}])">Send Alert</button>
    </div>
  `).join('');
}

async function sendAlerts(donorIds) {
  const messageElId = 'requestMessage';

  try {
    const response = await fetch(`${BASE_URL}/send-alert`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({donor_ids: donorIds, message: 'Emergency blood request matched to your profile.'})
    });
    const data = await response.json();
    if (data.success) {
      showInfoMessage(messageElId, `Alert sent to ${data.sent.length} donor(s).`);
    } else {
      showErrorMessage(messageElId, 'Failed to send alerts.');
    }
  } catch (error) {
    showErrorMessage(messageElId, 'Cannot connect to backend. Start the Flask server and reload the page.');
    console.error('Alert send error:', error);
  }
}

async function loadDonorDirectory() {
  try {
    const response = await fetch(`${BASE_URL}/donors`);
    const donors = await response.json();
    const tbody = document.getElementById('donorTableBody');
    if (!tbody) {
      console.error('donorTableBody element not found');
      return;
    }
    tbody.innerHTML = donors.map(donor => `
      <tr>
        <td>${donor.id}</td>
        <td>${donor.name}</td>
        <td>${donor.blood_group}</td>
        <td>${donor.age}</td>
        <td>${donor.contact}</td>
        <td>${donor.health_status}</td>
        <td>${donor.address}</td>
        <td>${donor.last_active || 'Never'}</td>
        <td>${donor.available ? 'Yes' : 'No'}</td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Donor directory error:', error);
    const tbody = document.getElementById('donorTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="9"><p class="info">Unable to load donors. Make sure the backend is running.</p></td></tr>';
    }
  }
}

async function loadLeaderboard() {
  try {
    const response = await fetch(`${BASE_URL}/donors`);
    const donors = await response.json();
    
    // Sort donors by some metric (e.g., donation history or availability)
    const topDonors = donors
      .filter(d => d.available)
      .sort((a, b) => (b.donation_history || 0) - (a.donation_history || 0))
      .slice(0, 10);
    
    const leaderboardDiv = document.getElementById('donorLeaderboard');
    if (!leaderboardDiv) return;
    
    if (topDonors.length === 0) {
      leaderboardDiv.innerHTML = '<p class="info">No active donors in the leaderboard yet.</p>';
      return;
    }
    
    leaderboardDiv.innerHTML = topDonors.map((donor, index) => `
      <div class="leaderboard-item" style="padding: 12px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 18px; font-weight: bold; color: #d4a574;">#${index + 1}</span>
          <div>
            <strong>${donor.name}</strong>
            <p style="margin: 0; font-size: 12px; color: #666;">${donor.blood_group} • ${donor.age} years</p>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 14px; color: #d4a574;">⭐ ${donor.donation_history || 0} donations</div>
          <div style="font-size: 12px; color: #999;">${donor.address}</div>
        </div>
      </div>
    `).join('');
    
    // Load AI recommendation
    const aiText = topDonors[0] ? `Based on availability and donation history, ${topDonors[0].name} is recommended as the best active donor.` : 'No recommendations available.';
    document.getElementById('aiRecommendationText').textContent = aiText;
  } catch (error) {
    console.error('Leaderboard load error:', error);
    document.getElementById('donorLeaderboard').innerHTML = '<p class="info">Unable to load leaderboard. Make sure the backend is running.</p>';
  }
}

async function submitFeedback() {
  const message = document.getElementById('feedbackText').value.trim();
  const messageElId = 'feedbackMessage';

  try {
    const response = await fetch(`${BASE_URL}/feedback`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({sender: currentUser?.name || 'Guest', message})
    });
    const data = await response.json();
    showInfoMessage(messageElId, data.message || '');
    if (!data.success) {
      return;
    }
    document.getElementById('feedbackText').value = '';
  } catch (error) {
    showErrorMessage(messageElId, 'Cannot connect to backend. Start the Flask server and reload the page.');
    console.error('Feedback error:', error);
  }
}

async function loadAdminPanel() {
  const response = await fetch(`${BASE_URL}/admin/summary`);
  const data = await response.json();
  if (!data.success) return;
  document.getElementById('adminTotal').textContent = data.summary.total_donors;
  document.getElementById('adminAvailable').textContent = data.summary.available_donors;
  document.getElementById('adminFeedback').textContent = data.summary.feedback_count;
  const donorsResponse = await fetch(`${BASE_URL}/donors`);
  const donorsData = await donorsResponse.json();
  const content = document.getElementById('adminSectionContent');
  content.innerHTML = `
    <div class="admin-panel-grid">
      <div class="admin-group">
        <h3>Recent Alerts</h3>
        ${data.notifications.length ? data.notifications.map(alert => `
          <div class="admin-card">
            <p><strong>${alert.donor_name}</strong> (${alert.contact})</p>
            <p>${alert.message}</p>
            <p class="muted">Sent at ${new Date(alert.sent_at).toLocaleString()}</p>
          </div>
        `).join('') : '<p class="info">No alerts have been sent yet.</p>'}
      </div>
      <div class="admin-group">
        <h3>Feedback</h3>
        ${data.feedback.length ? data.feedback.map(item => `
          <div class="admin-card">
            <p>${item.message}</p>
            <p class="muted">From ${item.sender} on ${new Date(item.created_at).toLocaleString()}</p>
          </div>
        `).join('') : '<p class="info">No feedback messages yet.</p>'}
      </div>
    </div>
    <div class="admin-group">
      <h3>Donor Records</h3>
      ${donorsData.length ? donorsData.map(donor => `
        <div class="admin-card admin-donor-card">
          <div class="admin-donor-header">
            <strong>${donor.name}</strong>
            <button onclick="updateDonor(${donor.id})">Save</button>
          </div>
          <div class="admin-field-grid">
            <label>Name<input id="donor-name-${donor.id}" value="${donor.name}" /></label>
            <label>Blood<select id="donor-blood-${donor.id}"><option${donor.blood_group === 'O+' ? ' selected' : ''}>O+</option><option${donor.blood_group === 'A+' ? ' selected' : ''}>A+</option><option${donor.blood_group === 'B+' ? ' selected' : ''}>B+</option><option${donor.blood_group === 'AB+' ? ' selected' : ''}>AB+</option><option${donor.blood_group === 'O-' ? ' selected' : ''}>O-</option></select></label>
            <label>Age<input id="donor-age-${donor.id}" type="number" value="${donor.age}" /></label>
            <label>Contact<input id="donor-contact-${donor.id}" value="${donor.contact}" /></label>
            <label>Health<input id="donor-health-${donor.id}" value="${donor.health_status}" /></label>
            <label>Address<input id="donor-address-${donor.id}" value="${donor.address}" /></label>
            <label>Available<select id="donor-available-${donor.id}"><option value="1"${donor.available ? ' selected' : ''}>Available</option><option value="0"${donor.available ? '' : ' selected'}>Busy</option></select></label>
          </div>
        </div>
      `).join('') : '<p class="info">No donor records available.</p>'}
    </div>
  `;
}

async function updateDonor(id) {
  const payload = {
    id,
    name: document.getElementById(`donor-name-${id}`).value.trim(),
    blood_group: document.getElementById(`donor-blood-${id}`).value,
    age: document.getElementById(`donor-age-${id}`).value,
    contact: document.getElementById(`donor-contact-${id}`).value.trim(),
    health_status: document.getElementById(`donor-health-${id}`).value.trim(),
    address: document.getElementById(`donor-address-${id}`).value.trim(),
    available: document.getElementById(`donor-available-${id}`).value
  };
  const response = await fetch(`${BASE_URL}/admin/update-donor`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (data.success) {
    alert('Donor record updated successfully.');
    loadAdminPanel();
  } else {
    alert(data.message || 'Failed to update donor record.');
  }
}

function renderProfile() {
  if (!currentUser) return;
  document.getElementById('profileName').textContent = currentUser.name || '--';
  document.getElementById('profileRole').textContent = currentUser.role || '--';
  document.getElementById('profileBlood').textContent = currentUser.blood_group || '--';
  document.getElementById('profileContact').textContent = currentUser.contact || '--';
  document.getElementById('profileAge').textContent = currentUser.age || '--';
  document.getElementById('profileHealth').textContent = currentUser.health_status || '--';
  document.getElementById('profileAddress').textContent = currentUser.address || '--';
}

async function submitWearableData() {
  const payload = {
    donor_id: currentUser?.id,
    contact: currentUser?.contact,
    pulse: document.getElementById('wearablePulse').value,
    bp: document.getElementById('wearableBP').value,
    temperature: document.getElementById('wearableTemp').value,
    device_status: document.getElementById('wearableStatus').value
  };
  const messageElId = 'wearableMessage';

  try {
    const response = await fetch(`${BASE_URL}/iot/vitals`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data.success) {
      showInfoMessage(messageElId, 'Wearable data submitted successfully.');
    } else {
      showErrorMessage(messageElId, data.message || 'Failed to submit wearable data.');
    }
  } catch (error) {
    showErrorMessage(messageElId, 'Cannot connect to backend. Start the Flask server and reload the page.');
    console.error('Wearable data error:', error);
  }
}
