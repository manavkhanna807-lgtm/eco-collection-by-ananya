export function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  toast.innerHTML = `<span style="font-weight:700;font-size:1.1rem">${icons[type] || '✓'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

export function openModal(title, bodyHTML, footerHTML = '') {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHTML;
  document.getElementById('modalFooter').innerHTML = footerHTML;
  document.getElementById('modalOverlay').classList.add('open');
}

export function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

export function statusBadge(status) {
  const map = {
    scheduled: 'badge-info',
    'in-progress': 'badge-warning',
    active: 'badge-warning',
    completed: 'badge-success',
    resolved: 'badge-success',
    open: 'badge-danger',
    'needs-collection': 'badge-danger',
    available: 'badge-success',
    'on-route': 'badge-warning',
    maintenance: 'badge-neutral',
  };
  const cls = map[status] || 'badge-neutral';
  const label = status.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  return `<span class="badge ${cls}">${label}</span>`;
}

export function priorityBadge(priority) {
  const map = { high: 'badge-danger', medium: 'badge-warning', low: 'badge-info' };
  return `<span class="badge ${map[priority] || 'badge-neutral'}">${priority.charAt(0).toUpperCase() + priority.slice(1)}</span>`;
}

export function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function fillBar(level, color) {
  const c = level > 80 ? 'var(--danger)' : level > 60 ? 'var(--warning)' : 'var(--accent)';
  return `<div class="progress-bar"><div class="progress-fill" style="width:${level}%;background:${color || c}"></div></div>`;
}

export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
