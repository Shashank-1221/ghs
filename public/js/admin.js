/**
 * GHS PHOTOGRAPHY - Admin Control Center Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const authSection = document.getElementById('authSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
  const forgotPasswordForm = document.getElementById('forgotPasswordForm');
  const forgotPasswordFeedback = document.getElementById('forgotPasswordFeedback');
  const resetPasswordForm = document.getElementById('resetPasswordForm');
  const resetPasswordFeedback = document.getElementById('resetPasswordFeedback');
  const logoutBtn = document.getElementById('logoutBtn');

  // Dashboard Tabs
  const tabButtons = document.querySelectorAll('.admin-tab-btn');
  const tabPanes = document.querySelectorAll('.admin-tab-pane');

  // Inquiries Elements
  const inquiriesTableBody = document.getElementById('inquiriesTableBody');
  const inquiriesCount = document.getElementById('inquiriesCount');
  const inquiryFilter = document.getElementById('inquiryFilter');

  // Media Manager Elements
  const mediaGrid = document.getElementById('adminMediaGrid');
  const addMediaForm = document.getElementById('addMediaForm');
  const mediaFileInput = document.getElementById('mediaFileInput');
  const mediaSrcInput = document.getElementById('mediaSrcInput');
  const uploadStatus = document.getElementById('uploadStatus');

  // Settings Elements
  const settingsForm = document.getElementById('studioSettingsForm');
  const settingsFeedback = document.getElementById('settingsFeedback');

  // State
  let inquiriesList = [];
  let mediaList = [];
  let studioData = {};

  // Check login state
  const resetToken = new URLSearchParams(window.location.hash.slice(1)).get('reset');
  const token = localStorage.getItem('ghs_admin_token');
  if (resetToken) {
    localStorage.removeItem('ghs_admin_token');
    showResetPassword();
  } else if (token) {
    showDashboard();
  } else {
    showLogin();
  }

  // --- Auth Handlers ---
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.style.display = 'none';
    loginError.className = 'form-feedback error';
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials');

      localStorage.setItem('ghs_admin_token', data.token);
      showDashboard();
    } catch (err) {
      loginError.textContent = err.message;
      loginError.style.display = 'block';
    }
  });

  forgotPasswordBtn.addEventListener('click', () => {
    document.getElementById('forgotPasswordEmail').value =
      document.getElementById('adminEmail').value.trim();
    loginForm.style.display = 'none';
    forgotPasswordFeedback.style.display = 'none';
    forgotPasswordForm.style.display = 'block';
  });

  document.getElementById('backToLoginBtn').addEventListener('click', showLogin);

  forgotPasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    forgotPasswordFeedback.style.display = 'none';

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('forgotPasswordEmail').value.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to request a password reset');

      forgotPasswordFeedback.textContent = data.message;
      forgotPasswordFeedback.className = 'form-feedback success';
      forgotPasswordFeedback.style.display = 'block';
    } catch (err) {
      forgotPasswordFeedback.textContent = err.message;
      forgotPasswordFeedback.className = 'form-feedback error';
      forgotPasswordFeedback.style.display = 'block';
    }
  });

  resetPasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    resetPasswordFeedback.style.display = 'none';

    const newPassword = document.getElementById('resetNewPassword').value;
    const confirmPassword = document.getElementById('resetConfirmPassword').value;
    if (newPassword !== confirmPassword) {
      resetPasswordFeedback.textContent = 'The passwords do not match.';
      resetPasswordFeedback.className = 'form-feedback error';
      resetPasswordFeedback.style.display = 'block';
      return;
    }

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: new URLSearchParams(window.location.hash.slice(1)).get('reset'),
          newPassword
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to change password');

      history.replaceState(null, '', window.location.pathname + window.location.search);
      resetPasswordForm.style.display = 'none';
      showLogin();
      loginError.textContent = data.message;
      loginError.className = 'form-feedback success';
      loginError.style.display = 'block';
    } catch (err) {
      resetPasswordFeedback.textContent = err.message;
      resetPasswordFeedback.className = 'form-feedback error';
      resetPasswordFeedback.style.display = 'block';
    }
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('ghs_admin_token');
    showLogin();
  });

  function showLogin() {
    authSection.style.display = 'flex';
    dashboardSection.style.display = 'none';
    logoutBtn.style.display = 'none';
    loginForm.style.display = 'block';
    forgotPasswordForm.style.display = 'none';
    resetPasswordForm.style.display = 'none';
  }

  function showResetPassword() {
    authSection.style.display = 'flex';
    dashboardSection.style.display = 'none';
    loginForm.style.display = 'none';
    forgotPasswordForm.style.display = 'none';
    resetPasswordForm.style.display = 'block';
    logoutBtn.style.display = 'none';
  }

  function showDashboard() {
    authSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    logoutBtn.style.display = 'inline-flex';
    loadInquiries();
    loadMedia();
    loadStudioSettings();
  }

  function adminFetch(url, options = {}) {
    const headers = new Headers(options.headers || {});
    const adminToken = localStorage.getItem('ghs_admin_token');
    if (adminToken) headers.set('Authorization', `Bearer ${adminToken}`);
    return fetch(url, { ...options, headers });
  }

  // --- Tab Switching ---
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(btn.dataset.tab);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // --- 1. Inquiries Management ---
  async function loadInquiries() {
    try {
      const res = await adminFetch('/api/inquiries');
      if (!res.ok) throw new Error('Failed to load inquiries');
      inquiriesList = await res.json();
      renderInquiries();
    } catch (err) {
      console.error(err);
    }
  }

  function renderInquiries() {
    const filter = inquiryFilter ? inquiryFilter.value : 'all';
    const filtered = filter === 'all'
      ? inquiriesList
      : inquiriesList.filter(item => item.status.toLowerCase() === filter.toLowerCase());

    if (inquiriesCount) inquiriesCount.textContent = `(${filtered.length})`;

    if (filtered.length === 0) {
      inquiriesTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 4rem 2rem; color: #7a6b63; font-size: 0.92rem;">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📥</div>
            <strong>No client booking inquiries yet.</strong>
            <div style="font-size: 0.8rem; color: #9a887e; margin-top: 0.3rem;">
              Real submissions from your live website booking form will appear here in real time.
            </div>
          </td>
        </tr>
      `;
      return;
    }

    inquiriesTableBody.innerHTML = filtered.map(item => {
      const dateStr = item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
      }) : '-';

      const cleanWa = (item.whatsapp || item.phone || '').replace(/[^0-9]/g, '');

      return `
        <tr>
          <td>
            <strong>${escapeHtml(item.name)}</strong>
            <div style="font-size: 0.75rem; color: #777;">${dateStr}</div>
          </td>
          <td>
            <div><a href="tel:${item.phone}" style="color: #ccc; text-decoration: none;">📞 ${escapeHtml(item.phone)}</a></div>
            <div style="font-size: 0.8rem;"><a href="mailto:${item.email}" style="color: #999; text-decoration: none;">✉️ ${escapeHtml(item.email)}</a></div>
          </td>
          <td>
            <span class="admin-badge badge-service">${escapeHtml(item.service)}</span>
            <div style="font-size: 0.78rem; color: #888; margin-top: 0.2rem;">${escapeHtml(item.destination || 'Global')}</div>
          </td>
          <td>${item.eventDate || '<em style="color:#666;">Not specified</em>'}</td>
          <td>
            <select class="admin-status-select status-${(item.status || 'new').toLowerCase()}" data-id="${item.id}">
              <option value="New" ${item.status === 'New' ? 'selected' : ''}>New</option>
              <option value="Contacted" ${item.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
              <option value="Booked" ${item.status === 'Booked' ? 'selected' : ''}>Booked</option>
            </select>
          </td>
          <td>
            <div style="max-width: 250px; font-size: 0.82rem; color: #aaa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(item.message || '')}">
              ${escapeHtml(item.message || 'No additional message')}
            </div>
          </td>
          <td>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              ${cleanWa ? `
                <a href="https://wa.me/${cleanWa}?text=Hi%20${encodeURIComponent(item.name)},%20this%20is%20Ganapathi%20Naik%20from%20GHS%20Photography%20regarding%20your%20inquiry%20for%20${encodeURIComponent(item.service)}." 
                   target="_blank" 
                   class="btn-admin-icon" 
                   title="WhatsApp Client">
                   💬
                </a>
              ` : ''}
              <button class="btn-admin-icon btn-danger delete-inquiry-btn" data-id="${item.id}" title="Delete Inquiry">
                🗑️
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Status change listener
    document.querySelectorAll('.admin-status-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = sel.dataset.id;
        const newStatus = sel.value;
        try {
          await adminFetch(`/api/inquiries/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
          });
          loadInquiries();
        } catch (err) {
          alert('Failed to update inquiry status');
        }
      });
    });

    // Delete inquiry listener
    document.querySelectorAll('.delete-inquiry-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Are you sure you want to delete this inquiry?')) return;
        const id = btn.dataset.id;
        try {
          await adminFetch(`/api/inquiries/${id}`, { method: 'DELETE' });
          loadInquiries();
        } catch (err) {
          alert('Failed to delete inquiry');
        }
      });
    });
  }

  if (inquiryFilter) {
    inquiryFilter.addEventListener('change', renderInquiries);
  }

  // --- 2. Portfolio Media Manager ---
  async function loadMedia() {
    try {
      const res = await fetch('/api/media');
      if (!res.ok) throw new Error('Failed to load media');
      mediaList = await res.json();
      renderAdminMedia();
    } catch (err) {
      console.error(err);
    }
  }

  function renderAdminMedia() {
    if (mediaList.length === 0) {
      mediaGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem; color: #777;">
          No portfolio media items uploaded yet.
        </div>
      `;
      return;
    }

    mediaGrid.innerHTML = mediaList.map(item => `
      <div class="admin-media-card">
        <img src="${item.thumb || item.src}" alt="${escapeHtml(item.title)}">
        <div class="admin-media-badge">${item.category}</div>
        <div class="admin-media-type">${item.type.toUpperCase()}</div>
        <div class="admin-media-info">
          <div style="font-weight: 600; color: #fff; margin-bottom: 0.2rem;">${escapeHtml(item.title)}</div>
          <div style="font-size: 0.78rem; color: #888;">${escapeHtml(item.caption || '')}</div>
          <div style="margin-top: 0.8rem; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.72rem; color: #d4af37;">${item.featured ? '★ Featured' : ''}</span>
            <button class="btn-admin-sm btn-danger delete-media-btn" data-id="${item.id}">Delete</button>
          </div>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('.delete-media-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Are you sure you want to delete this media item?')) return;
        const id = btn.dataset.id;
        try {
          await adminFetch(`/api/media/${id}`, { method: 'DELETE' });
          loadMedia();
        } catch (err) {
          alert('Failed to delete media');
        }
      });
    });
  }

  // File Upload Helper
  if (mediaFileInput) {
    mediaFileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      uploadStatus.textContent = 'Uploading file to server...';
      uploadStatus.style.display = 'block';

      const formData = new FormData();
      formData.append('mediaFile', file);

      try {
        const res = await adminFetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');

        mediaSrcInput.value = data.fileUrl;
        document.getElementById('mediaTypeSelect').value = data.type;
        uploadStatus.textContent = 'Upload successful! File source filled.';
        uploadStatus.style.color = '#81c784';
      } catch (err) {
        uploadStatus.textContent = err.message;
        uploadStatus.style.color = '#ef9a9a';
      }
    });
  }

  // Add Media Submit
  addMediaForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(addMediaForm);

    const payload = {
      title: formData.get('title'),
      category: formData.get('category'),
      type: formData.get('type'),
      src: formData.get('src'),
      caption: formData.get('caption'),
      featured: formData.get('featured') === 'on'
    };

    try {
      const res = await adminFetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save media');

      addMediaForm.reset();
      uploadStatus.style.display = 'none';
      loadMedia();
      alert('Media asset successfully added to portfolio!');
    } catch (err) {
      alert(err.message);
    }
  });

  // --- 3. Studio Settings ---
  async function loadStudioSettings() {
    try {
      const res = await fetch('/api/studio');
      if (!res.ok) return;
      studioData = await res.json();

      document.getElementById('settingPrimaryPhone').value = studioData.primaryPhone || '';
      document.getElementById('settingAltPhone').value = (studioData.phones && studioData.phones[1]) || '';
      document.getElementById('settingWhatsapp').value = studioData.whatsapp || '';
      document.getElementById('settingEmail').value = studioData.email || '';
      document.getElementById('settingInstagram').value = studioData.instagram || '';
      document.getElementById('settingTagline').value = studioData.tagline || '';
      document.getElementById('settingPhilosophy').value = studioData.philosophy || '';
    } catch (err) {
      console.error(err);
    }
  }

  settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    settingsFeedback.style.display = 'none';

    const pPhone = document.getElementById('settingPrimaryPhone').value;
    const aPhone = document.getElementById('settingAltPhone').value;

    const payload = {
      primaryPhone: pPhone,
      phones: [pPhone, aPhone].filter(Boolean),
      whatsapp: document.getElementById('settingWhatsapp').value,
      email: document.getElementById('settingEmail').value,
      instagram: document.getElementById('settingInstagram').value,
      tagline: document.getElementById('settingTagline').value,
      philosophy: document.getElementById('settingPhilosophy').value
    };

    try {
      const res = await adminFetch('/api/studio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update settings');

      settingsFeedback.textContent = 'Studio contact details & brand narrative updated successfully!';
      settingsFeedback.className = 'form-feedback success';
      settingsFeedback.style.display = 'block';
    } catch (err) {
      settingsFeedback.textContent = err.message;
      settingsFeedback.className = 'form-feedback error';
      settingsFeedback.style.display = 'block';
    }
  });

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
});
