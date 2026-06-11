import { statusBadge, formatDate, fillBar, escapeHtml, priorityBadge } from './utils.js';
import { getCityStats, calculateFine } from './storage.js';

/* ===== HOME ===== */
export function renderHome(data) {
  const stats = getCityStats(data);
  return `
    <section class="hero">
      <div class="hero-content">
        <div class="hero-badge">🌿 Python-Based Waste Management System</div>
        <h2>Waste Collection <span>Management</span> System</h2>
        <p>A comprehensive application for cities, towns, residential societies, and smart cities — tracking households, vehicles, schedules, sanitation workers, waste categories, and billing.</p>
        <div class="hero-actions">
          <a href="#residents" class="btn btn-primary" data-nav="residents">Register Resident</a>
          <a href="#schedule" class="btn btn-secondary" data-nav="schedule">Schedule Collection</a>
        </div>
      </div>
    </section>
    <div class="grid grid-4 page-section">
      ${statCard('green', stats.totalResidents, 'Registered Residents', '↑ Households & Commercial')}
      ${statCard('blue', stats.totalWorkers, 'Sanitation Workers', `${stats.workersPresent} present today`)}
      ${statCard('orange', stats.totalVehicles, 'Collection Vehicles', `${data.vehicles.filter(v => v.status === 'on-route').length} on route`)}
      ${statCard('purple', '₹' + stats.totalRevenue, 'Total Revenue', `${stats.pendingBills} pending bills`)}
    </div>
    <div class="page-section">
      <h3 class="section-title">System Objectives</h3>
      <div class="concept-grid">
        ${objective('Register households & commercial establishments')}
        ${objective('Manage waste collection schedules')}
        ${objective('Track collection vehicles')}
        ${objective('Monitor sanitation workers')}
        ${objective('Categorize waste types')}
        ${objective('Generate collection reports')}
        ${objective('Manage billing & payments')}
        ${objective('Store & retrieve records using files')}
      </div>
    </div>
    <div class="grid grid-2 page-section">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Recent Collections</h3></div>
        <div class="table-wrap"><table>
          <thead><tr><th>ID</th><th>Resident</th><th>Type</th><th>Qty (kg)</th><th>Status</th></tr></thead>
          <tbody>${data.collections.slice(0, 5).map(c => {
            const r = data.residents.find(x => x.resident_id === c.resident_id);
            return `<tr><td><strong style="color:var(--accent-light)">${c.collection_id}</strong></td><td>${escapeHtml(r?.name || c.resident_id)}</td><td>${c.waste_type}</td><td>${c.quantity}</td><td>${statusBadge(c.status)}</td></tr>`;
          }).join('')}</tbody>
        </table></div>
      </div>
      <div class="card">
        <div class="card-header"><h3 class="card-title">Pending Bills</h3></div>
        ${data.bills.filter(b => b.payment_status !== 'paid').map(b => {
          const r = data.residents.find(x => x.resident_id === b.resident_id);
          const fine = calculateFine(b);
          return `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border)">
            <div><strong>${b.bill_id}</strong><br><span style="font-size:0.8rem;color:var(--text-muted)">${escapeHtml(r?.name || '')}</span></div>
            <div style="text-align:right"><strong>₹${b.amount + fine}</strong>${fine ? `<br><span style="font-size:0.75rem;color:var(--danger)">+₹${fine} fine</span>` : ''}<br>${statusBadge(b.payment_status)}</div>
          </div>`;
        }).join('') || '<p style="color:var(--text-muted);padding:16px">All bills paid ✓</p>'}
      </div>
    </div>
    <div class="page-section">
      <h3 class="section-title">Quick Actions</h3>
      <div class="quick-actions">
        ${quickAction('residents', 'Register Resident', 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 108 0M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75')}
        ${quickAction('workers', 'Add Worker', 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 7a4 4 0 108 0M19 8v6M22 11h-6')}
        ${quickAction('vehicles', 'Register Vehicle', 'M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 18.5a2.5 2.5 0 110-5M18.5 18.5a2.5 2.5 0 110-5')}
        ${quickAction('schedule', 'Schedule Collection', 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18')}
        ${quickAction('billing', 'Generate Bill', 'M1 4h22v16H1zM1 10h22')}
        ${quickAction('reports', 'Generate Report', 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6')}
      </div>
    </div>`;
}

function statCard(color, value, label, change) {
  return `<div class="card stat-card ${color}"><div class="stat-value">${value}</div><div class="stat-label">${label}</div><div class="stat-change up">${change}</div></div>`;
}
function objective(text) { return `<div class="concept-chip"><strong>✓ Objective</strong>${text}</div>`; }
function quickAction(page, label, path) {
  return `<a href="#${page}" class="quick-action" data-nav="${page}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${path}"/></svg><span>${label}</span></a>`;
}

/* ===== DASHBOARD ===== */
export function renderDashboard(data) {
  const stats = getCityStats(data);
  return `
    <div class="grid grid-4 page-section">
      ${statCard('green', stats.totalWasteCollected + ' kg', 'Total Waste Collected', 'All zones')}
      ${statCard('blue', stats.activeSchedules, 'Active Schedules', 'In progress')}
      ${statCard('orange', stats.pendingBills, 'Pending Bills', 'Requires action')}
      ${statCard('purple', stats.workersPresent + '/' + stats.totalWorkers, 'Worker Attendance', 'Present today')}
    </div>
    <div class="grid grid-2 page-section">
      <div class="card"><div class="card-header"><h3 class="card-title">Waste by Category</h3></div><div class="chart-container"><canvas id="wasteChart"></canvas></div></div>
      <div class="card"><div class="card-header"><h3 class="card-title">Collection Status</h3></div><div class="chart-container"><canvas id="statusChart"></canvas></div></div>
    </div>
    <div class="grid grid-2 page-section">
      <div class="card"><div class="card-header"><h3 class="card-title">Vehicle Fuel Levels</h3></div><div class="chart-container"><canvas id="fuelChart"></canvas></div></div>
      <div class="card"><div class="card-header"><h3 class="card-title">Monthly Revenue Trend</h3></div><div class="chart-container"><canvas id="revenueChart"></canvas></div></div>
    </div>`;
}

export function initDashboardCharts(data) {
  if (typeof Chart === 'undefined') return;
  
  // Register active charts globally to allow safe destruction when switching themes/navigating
  window.activeCharts = window.activeCharts || {};

  const safeNewChart = (canvasId, config) => {
    if (window.activeCharts[canvasId]) {
      window.activeCharts[canvasId].destroy();
    }
    const canvas = document.getElementById(canvasId);
    if (canvas) {
      window.activeCharts[canvasId] = new Chart(canvas, config);
    }
  };

  const byType = {};
  data.collections.filter(c => c.status === 'completed').forEach(c => { byType[c.waste_type] = (byType[c.waste_type] || 0) + c.quantity; });
  safeNewChart('wasteChart', { type: 'doughnut', data: { labels: Object.keys(byType), datasets: [{ data: Object.values(byType), backgroundColor: ['#2ecc71','#3498db','#f39c12','#9b59b6','#e74c3c'], borderWidth: 0 }] }, options: chartOpts(false) });

  const statuses = { scheduled: 0, 'in-progress': 0, completed: 0 };
  data.collections.forEach(c => { statuses[c.status] = (statuses[c.status] || 0) + 1; });
  safeNewChart('statusChart', { type: 'bar', data: { labels: Object.keys(statuses), datasets: [{ data: Object.values(statuses), backgroundColor: ['#3498db','#f39c12','#2ecc71'], borderRadius: 6 }] }, options: chartOpts(true) });

  const sorted = [...data.vehicles].sort((a, b) => a.fuel_level - b.fuel_level);
  safeNewChart('fuelChart', { type: 'bar', data: { labels: sorted.map(v => v.vehicle_id), datasets: [{ label: 'Fuel %', data: sorted.map(v => v.fuel_level), backgroundColor: sorted.map(v => v.fuel_level < 30 ? '#e74c3c' : '#2ecc71'), borderRadius: 6 }] }, options: chartOpts(true) });

  safeNewChart('revenueChart', { type: 'line', data: { labels: ['Jan','Feb','Mar','Apr','May','Jun'], datasets: [{ label: 'Revenue ₹', data: [42000, 45000, 43500, 48000, 46500, 52000], borderColor: '#2ecc71', backgroundColor: 'rgba(46,204,113,0.1)', fill: true, tension: 0.4 }] }, options: chartOpts(true) });
}

function chartOpts(showLegend) {
  const isLight = document.body.classList.contains('light-theme');
  const textColor = isLight ? '#3d524c' : '#94a3a8';
  const gridColor = isLight ? 'rgba(0, 0, 0, 0.05)' : 'rgba(46,204,113,0.06)';

  return { 
    responsive: true, 
    maintainAspectRatio: false, 
    scales: showLegend ? { 
      y: { 
        grid: { color: gridColor }, 
        ticks: { color: textColor } 
      }, 
      x: { 
        grid: { display: false }, 
        ticks: { color: textColor } 
      } 
    } : undefined, 
    plugins: { 
      legend: { 
        display: showLegend, 
        labels: { color: textColor } 
      } 
    } 
  };
}

/* ===== RESIDENTS ===== */
export function renderResidents(data) {
  return `
    <div class="info-banner"><strong>Resident Management</strong> — Register households & commercial establishments, update info, search records (recursive search), and view collection history.</div>
    <div class="tabs" id="residentTabs">
      <button class="tab-btn active" data-tab="reg">Register Resident</button>
      <button class="tab-btn" data-tab="list">View & Search</button>
      <button class="tab-btn" data-tab="history">Collection History</button>
    </div>
    <div class="tab-panel active" id="tab-reg">
      <div class="card" style="max-width:640px">
        <form id="residentForm">
          <div class="form-row">
            <div class="form-group"><label>Full Name</label><input type="text" id="resName" class="form-control" required placeholder="Resident name" /></div>
            <div class="form-group"><label>Contact Number</label><input type="tel" id="resContact" class="form-control" required pattern="[0-9]{10}" placeholder="10-digit number" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>House / Unit Number</label><input type="text" id="resHouse" class="form-control" required placeholder="H-42" /></div>
            <div class="form-group"><label>Type</label><select id="resType" class="form-control"><option value="household">Household</option><option value="commercial">Commercial</option></select></div>
          </div>
          <div class="form-group"><label>Address</label><input type="text" id="resAddress" class="form-control" required placeholder="Full address" /></div>
          <div class="form-group"><label>Area / Zone</label><select id="resArea" class="form-control"><option value="Zone A">Zone A — North</option><option value="Zone B">Zone B — Central</option><option value="Zone C">Zone C — South</option></select></div>
          <button type="submit" class="btn btn-primary">Register Resident</button>
        </form>
      </div>
    </div>
    <div class="tab-panel" id="tab-list">
      <div class="toolbar">
        <div class="search-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="residentSearch" class="form-control" placeholder="Search by name, ID, address (recursive search)..." /></div>
      </div>
      <div class="card"><div class="table-wrap"><table>
        <thead><tr><th>ID</th><th>Name</th><th>Type</th><th>Contact</th><th>Area</th><th>Actions</th></tr></thead>
        <tbody id="residentTableBody">${residentRows(data.residents)}</tbody>
      </table></div></div>
    </div>
    <div class="tab-panel" id="tab-history">
      <div class="form-group" style="max-width:300px"><label>Select Resident</label>
        <select id="historyResident" class="form-control">${data.residents.map(r => `<option value="${r.resident_id}">${r.name} (${r.resident_id})</option>`).join('')}</select>
      </div>
      <div class="card" id="historyContent">${renderResidentHistory(data, data.residents[0]?.resident_id)}</div>
    </div>`;
}

export function residentRows(residents) {
  return residents.map(r => `<tr data-id="${r.resident_id}">
    <td><strong style="color:var(--accent-light)">${r.resident_id}</strong></td>
    <td>${escapeHtml(r.name)}</td>
    <td><span class="badge badge-info">${r.type}</span></td>
    <td>${r.contact_number}</td>
    <td>${r.area}</td>
    <td><button class="btn btn-sm btn-secondary edit-resident" data-id="${r.resident_id}">Edit</button>
        <button class="btn btn-sm btn-danger delete-resident" data-id="${r.resident_id}">Delete</button></td>
  </tr>`).join('');
}

export function renderResidentHistory(data, residentId) {
  const r = data.residents.find(x => x.resident_id === residentId);
  if (!r) return '<p class="empty-state">No resident selected</p>';
  const history = r.waste_history?.length ? r.waste_history : data.collections.filter(c => c.resident_id === residentId);
  if (!history.length) return `<p style="color:var(--text-muted)">No collection history for <strong>${escapeHtml(r.name)}</strong></p>`;
  return `<h4 style="margin-bottom:16px">${escapeHtml(r.name)} — Collection History</h4>
    <div class="table-wrap"><table><thead><tr><th>Collection ID</th><th>Date</th><th>Waste Type</th><th>Quantity (kg)</th></tr></thead>
    <tbody>${history.map(h => `<tr><td>${h.collection_id}</td><td>${formatDate(h.date || h.collection_date)}</td><td>${h.waste_type}</td><td>${h.quantity} kg</td></tr>`).join('')}</tbody></table></div>`;
}

/* ===== WORKERS ===== */
export function renderWorkers(data) {
  const today = new Date().toISOString().split('T')[0];
  return `
    <div class="info-banner"><strong>Worker Management</strong> — Register sanitation workers, assign collection areas, track attendance, and monitor performance.</div>
    <div class="tabs" id="workerTabs">
      <button class="tab-btn active" data-tab="wreg">Register Worker</button>
      <button class="tab-btn" data-tab="wlist">All Workers</button>
      <button class="tab-btn" data-tab="wattend">Attendance</button>
      <button class="tab-btn" data-tab="wperf">Performance</button>
    </div>
    <div class="tab-panel active" id="tab-wreg">
      <div class="card" style="max-width:640px">
        <form id="workerForm">
          <div class="form-row">
            <div class="form-group"><label>Name</label><input type="text" id="wrkName" class="form-control" required /></div>
            <div class="form-group"><label>Contact</label><input type="tel" id="wrkContact" class="form-control" required pattern="[0-9]{10}" /></div>
          </div>
          <div class="form-group"><label>Address</label><input type="text" id="wrkAddress" class="form-control" required /></div>
          <div class="form-group"><label>Assigned Area</label><select id="wrkArea" class="form-control"><option value="Zone A">Zone A</option><option value="Zone B">Zone B</option><option value="Zone C">Zone C</option></select></div>
          <button type="submit" class="btn btn-primary">Register Worker</button>
        </form>
      </div>
    </div>
    <div class="tab-panel" id="tab-wlist">
      <div class="grid grid-2">${data.workers.map(w => `
        <div class="card fleet-card" style="flex-direction:column;align-items:stretch">
          <div style="display:flex;gap:16px;align-items:center">
            <div class="fleet-avatar" style="background:rgba(46,204,113,0.15);color:var(--accent)">${w.name.charAt(0)}</div>
            <div class="fleet-info"><h4>${escapeHtml(w.name)}</h4><p>${w.worker_id} · ${w.contact_number}</p></div>
            <span class="badge badge-success">${w.performance_score}%</span>
          </div>
          <div style="margin-top:12px;font-size:0.85rem;color:var(--text-muted)">
            <strong style="color:var(--text-secondary)">Area:</strong> ${w.assigned_area} · <strong style="color:var(--text-secondary)">Address:</strong> ${escapeHtml(w.address)}
          </div>
          <div style="display:flex;gap:8px;margin-top:12px">
            <button class="btn btn-sm btn-secondary assign-area" data-id="${w.worker_id}">Assign Area</button>
            <button class="btn btn-sm btn-secondary mark-attendance" data-id="${w.worker_id}">Mark Attendance</button>
          </div>
        </div>`).join('')}
      </div>
    </div>
    <div class="tab-panel" id="tab-wattend">
      <div class="card"><div class="table-wrap"><table>
        <thead><tr><th>Worker</th><th>Area</th><th>Today (${today})</th><th>Last 3 Days</th><th>Action</th></tr></thead>
        <tbody>${data.workers.map(w => {
          const todayAtt = w.attendance.find(a => a.date === today);
          const recent = w.attendance.slice(-3).map(a => `<span class="badge ${a.status === 'present' ? 'badge-success' : 'badge-danger'}" style="margin:2px">${a.date.slice(5)}: ${a.status}</span>`).join('');
          return `<tr><td>${escapeHtml(w.name)}</td><td>${w.assigned_area}</td><td>${todayAtt ? statusBadge(todayAtt.status === 'present' ? 'completed' : 'open') : statusBadge('scheduled')}</td><td>${recent || '—'}</td>
            <td><button class="btn btn-sm btn-primary mark-attendance" data-id="${w.worker_id}">Mark</button></td></tr>`;
        }).join('')}</tbody>
      </table></div></div>
    </div>
    <div class="tab-panel" id="tab-wperf">
      <div class="card"><div class="table-wrap"><table>
        <thead><tr><th>Worker</th><th>Area</th><th>Performance</th><th>Attendance Rate</th><th>Rating</th></tr></thead>
        <tbody>${[...data.workers].sort((a, b) => b.performance_score - a.performance_score).map(w => {
          const rate = w.attendance.length ? Math.round(w.attendance.filter(a => a.status === 'present').length / w.attendance.length * 100) : 0;
          return `<tr><td>${escapeHtml(w.name)}</td><td>${w.assigned_area}</td><td>${fillBar(w.performance_score)}</td><td>${rate}%</td>
            <td>${w.performance_score >= 95 ? '🌟 Excellent' : w.performance_score >= 85 ? '✓ Good' : '⚠ Needs Improvement'}</td></tr>`;
        }).join('')}</tbody>
      </table></div></div>
    </div>`;
}

/* ===== VEHICLES ===== */
export function renderVehicles(data) {
  return `
    <div class="info-banner"><strong>Vehicle Management</strong> — Register vehicles, assign routes, track fuel levels, and monitor availability.</div>
    <div class="tabs" id="vehicleTabs">
      <button class="tab-btn active" data-tab="vreg">Register Vehicle</button>
      <button class="tab-btn" data-tab="vlist">All Vehicles</button>
      <button class="tab-btn" data-tab="vfuel">Fuel Tracking</button>
    </div>
    <div class="tab-panel active" id="tab-vreg">
      <div class="card" style="max-width:640px">
        <form id="vehicleForm">
          <div class="form-row">
            <div class="form-group"><label>Vehicle Number</label><input type="text" id="vehNumber" class="form-control" required placeholder="MH-12-AB-1234" /></div>
            <div class="form-group"><label>Vehicle Type</label><select id="vehType" class="form-control"><option>Compactor Truck</option><option>Recycling Truck</option><option>Mini Collection Van</option></select></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Driver Name</label><input type="text" id="vehDriver" class="form-control" required /></div>
            <div class="form-group"><label>Capacity</label><input type="text" id="vehCapacity" class="form-control" value="12 tons" /></div>
          </div>
          <div class="form-group"><label>Fuel Level (%)</label><input type="number" id="vehFuel" class="form-control" min="0" max="100" value="100" /></div>
          <button type="submit" class="btn btn-primary">Register Vehicle</button>
        </form>
      </div>
    </div>
    <div class="tab-panel" id="tab-vlist">
      <div class="grid grid-2">${data.vehicles.map(v => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;margin-bottom:12px">
            <div><h4 style="font-family:var(--font-display)">${v.vehicle_id}</h4><p style="font-size:0.8rem;color:var(--text-muted)">${v.vehicle_number}</p></div>
            ${statusBadge(v.status === 'on-route' ? 'in-progress' : v.status === 'available' ? 'completed' : 'open')}
          </div>
          <div style="font-size:0.85rem;color:var(--text-muted);display:grid;gap:4px;margin-bottom:12px">
            <div><strong style="color:var(--text-secondary)">Type:</strong> ${v.type}</div>
            <div><strong style="color:var(--text-secondary)">Driver:</strong> ${escapeHtml(v.driver_name)}</div>
            <div><strong style="color:var(--text-secondary)">Route:</strong> ${v.assigned_route || 'Unassigned'}</div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-sm btn-secondary assign-route-veh" data-id="${v.vehicle_id}">Assign Route</button>
            <button class="btn btn-sm btn-secondary update-fuel" data-id="${v.vehicle_id}">Update Fuel</button>
            <button class="btn btn-sm btn-secondary update-veh-status" data-id="${v.vehicle_id}">Status</button>
          </div>
        </div>`).join('')}
      </div>
    </div>
    <div class="tab-panel" id="tab-vfuel">
      <div class="card">${[...data.vehicles].sort((a, b) => a.fuel_level - b.fuel_level).map(v => `
        <div style="margin-bottom:20px">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>${v.vehicle_id} — ${v.vehicle_number}</span><span style="font-weight:600;color:${v.fuel_level < 30 ? 'var(--danger)' : 'var(--accent)'}">${v.fuel_level}%</span></div>
          ${fillBar(v.fuel_level)}</div>`).join('')}</div>
    </div>`;
}

/* ===== SCHEDULE ===== */
export function renderSchedule(data) {
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  return `
    <div class="info-banner"><strong>Waste Collection Scheduling</strong> — Schedule collections, assign routes & vehicles, record daily collections.</div>
    <div class="grid grid-2">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Create Schedule</h3></div>
        <form id="scheduleForm">
          <div class="form-row">
            <div class="form-group"><label>Collection Date</label><input type="date" id="schedDate" class="form-control" min="${tomorrow.toISOString().split('T')[0]}" required /></div>
            <div class="form-group"><label>Time</label><select id="schedTime" class="form-control"><option value="08:00">08:00 AM</option><option value="09:30">09:30 AM</option><option value="11:00">11:00 AM</option><option value="13:00">01:00 PM</option></select></div>
          </div>
          <div class="form-group"><label>Area / Zone</label><select id="schedArea" class="form-control"><option value="Zone A">Zone A</option><option value="Zone B">Zone B</option><option value="Zone C">Zone C</option></select></div>
          <div class="form-row">
            <div class="form-group"><label>Assign Vehicle</label><select id="schedVehicle" class="form-control">${data.vehicles.filter(v => v.status !== 'maintenance').map(v => `<option value="${v.vehicle_id}">${v.vehicle_id} — ${v.vehicle_number}</option>`).join('')}</select></div>
            <div class="form-group"><label>Assign Worker</label><select id="schedWorker" class="form-control">${data.workers.map(w => `<option value="${w.worker_id}">${w.name} (${w.assigned_area})</option>`).join('')}</select></div>
          </div>
          <button type="submit" class="btn btn-primary">Create Schedule</button>
        </form>
        <hr style="border-color:var(--border);margin:24px 0" />
        <div class="card-header"><h3 class="card-title">Record Daily Collection</h3></div>
        <form id="recordCollectionForm">
          <div class="form-group"><label>Resident</label><select id="recResident" class="form-control">${data.residents.map(r => `<option value="${r.resident_id}">${r.name}</option>`).join('')}</select></div>
          <div class="form-row">
            <div class="form-group"><label>Waste Type</label><select id="recType" class="form-control">${data.wasteCategories.map(c => `<option>${c.category_name}</option>`).join('')}</select></div>
            <div class="form-group"><label>Quantity (kg)</label><input type="number" id="recQty" class="form-control" min="0" step="0.1" required /></div>
          </div>
          <button type="submit" class="btn btn-secondary">Record Collection</button>
        </form>
      </div>
      <div class="card">
        <div class="card-header"><h3 class="card-title">Active Schedules</h3></div>
        <div class="table-wrap"><table>
          <thead><tr><th>ID</th><th>Date</th><th>Area</th><th>Vehicle</th><th>Status</th><th></th></tr></thead>
          <tbody>${data.schedules.map(s => `<tr><td>${s.schedule_id}</td><td>${formatDate(s.collection_date)}</td><td>${s.area}</td><td>${s.assigned_vehicle}</td><td>${statusBadge(s.status)}</td>
            <td>${s.status !== 'completed' ? `<button class="btn btn-sm btn-primary complete-schedule" data-id="${s.schedule_id}">Complete</button>` : '—'}</td></tr>`).join('')}</tbody>
        </table></div>
      </div>
    </div>`;
}

/* ===== TRACK ===== */
export function renderTrack(data) {
  return `
    <div class="info-banner"><strong>Collection Tracking</strong> — View collection status by schedule ID or collection ID.</div>
    <div class="card" style="max-width:640px;margin:0 auto 28px">
      <form id="trackForm">
        <div class="form-group"><label>Schedule ID or Collection ID</label><input type="text" id="trackId" class="form-control" placeholder="SCH-001 or COL-001" required /></div>
        <button type="submit" class="btn btn-primary">Track Status</button>
      </form>
      <div id="trackResult"></div>
    </div>
    <div class="card">
      <div class="card-header"><h3 class="card-title">All Collections</h3>
        <div class="filter-tabs" id="collectionFilters">
          <button class="filter-tab active" data-filter="all">All</button>
          <button class="filter-tab" data-filter="scheduled">Scheduled</button>
          <button class="filter-tab" data-filter="completed">Completed</button>
        </div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>ID</th><th>Resident</th><th>Type</th><th>Qty</th><th>Date</th><th>Status</th></tr></thead>
        <tbody id="collectionTable">${collectionRows(data.collections, 'all')}</tbody>
      </table></div>
    </div>`;
}

export function collectionRows(collections, filter) {
  const list = filter === 'all' ? collections : collections.filter(c => c.status === filter);
  return list.map(c => `<tr><td><strong style="color:var(--accent-light)">${c.collection_id}</strong></td><td>${c.resident_id}</td><td>${c.waste_type}</td><td>${c.quantity} kg</td><td>${formatDate(c.collection_date)}</td><td>${statusBadge(c.status)}</td></tr>`).join('');
}

export function renderTrackResult(data, id) {
  const schedule = data.schedules.find(s => s.schedule_id === id);
  const collection = data.collections.find(c => c.collection_id === id);
  if (schedule) {
    const vehicle = data.vehicles.find(v => v.vehicle_id === schedule.assigned_vehicle);
    const worker = data.workers.find(w => w.worker_id === schedule.assigned_worker);
    const steps = ['Scheduled', 'In Progress', 'Completed'];
    const stepIdx = schedule.status === 'completed' ? 2 : schedule.status === 'in-progress' ? 1 : 0;
    return `<div class="track-result"><div class="track-id-display">${schedule.schedule_id}</div>
      <div class="grid grid-2" style="margin:16px 0"><div><small style="color:var(--text-muted)">Area</small><br><strong>${schedule.area}</strong></div>
      <div><small style="color:var(--text-muted)">Date</small><br><strong>${formatDate(schedule.collection_date)} ${schedule.time}</strong></div>
      <div><small style="color:var(--text-muted)">Vehicle</small><br><strong>${vehicle?.vehicle_number || schedule.assigned_vehicle}</strong></div>
      <div><small style="color:var(--text-muted)">Worker</small><br><strong>${worker?.name || schedule.assigned_worker}</strong></div></div>
      ${statusBadge(schedule.status)}<div class="timeline" style="margin-top:20px">${steps.map((s, i) => `<div class="timeline-item ${i <= stepIdx ? 'done' : ''} ${i === stepIdx && schedule.status === 'in-progress' ? 'active' : ''}"><div class="timeline-dot"></div><div class="timeline-text"><strong>${s}</strong></div></div>`).join('')}</div></div>`;
  }
  if (collection) {
    const resident = data.residents.find(r => r.resident_id === collection.resident_id);
    return `<div class="track-result"><div class="track-id-display">${collection.collection_id}</div>
      <div class="grid grid-2" style="margin:16px 0"><div><small style="color:var(--text-muted)">Resident</small><br><strong>${escapeHtml(resident?.name || collection.resident_id)}</strong></div>
      <div><small style="color:var(--text-muted)">Waste Type</small><br><strong>${collection.waste_type}</strong></div>
      <div><small style="color:var(--text-muted)">Quantity</small><br><strong>${collection.quantity} kg</strong></div>
      <div><small style="color:var(--text-muted)">Date</small><br><strong>${formatDate(collection.collection_date)}</strong></div></div>
      ${statusBadge(collection.status)}</div>`;
  }
  return `<div class="track-result empty-state"><h3>Not Found</h3><p>No schedule or collection found with ID "${escapeHtml(id)}"</p></div>`;
}

/* ===== ROUTES ===== */
export function renderRoutes(data) {
  return `
    <div class="info-banner"><strong>Route Assignment</strong> — Assign collection routes to vehicles. Route coordinates stored as fixed tuples.</div>
    <div class="grid grid-3 page-section">${data.routes.map(r => {
      const pct = Math.round((r.completed / r.stops) * 100);
      return `<div class="card"><h4 style="font-family:var(--font-display);margin-bottom:4px">${r.name}</h4><p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:12px">${r.id} · Coords: (${r.coordinates.join(', ')})</p>
        ${fillBar(pct, 'linear-gradient(90deg,var(--info),var(--accent))')}<p style="font-size:0.85rem;margin:12px 0;color:var(--text-muted)">${r.completed}/${r.stops} stops · ${r.distance}</p>
        <p style="font-size:0.85rem">Vehicle: ${r.vehicle} · Driver: ${escapeHtml(r.driver)}</p>
        <button class="btn btn-sm btn-secondary update-route" data-id="${r.id}" style="margin-top:12px;width:100%">Update Progress</button></div>`;
    }).join('')}</div>
    <div class="card"><div class="card-header"><h3 class="card-title">Route Map</h3></div>
      <div class="route-map"><svg viewBox="0 0 600 280"><path d="M50,140 Q150,60 250,120 T450,100 T550,160" fill="none" stroke="#2ecc71" stroke-width="3" stroke-dasharray="8,4"/>
        <circle class="route-point" cx="50" cy="140" r="6" fill="#2ecc71"/><circle class="route-point" cx="250" cy="120" r="6" fill="#f39c12"/><circle class="route-point" cx="550" cy="160" r="6" fill="#3498db"/>
        <text x="40" y="125" fill="#94a3a8" font-size="11">Zone A</text><text x="420" y="95" fill="#94a3a8" font-size="11">Zone B</text><text x="520" y="180" fill="#94a3a8" font-size="11">Zone C</text></svg></div></div>`;
}

/* ===== CATEGORIES ===== */
export function renderCategories(data) {
  const icons = { 'Dry Waste': '📦', 'Wet Waste': '🍃', 'Plastic Waste': '🥤', 'E-Waste': '💻', 'Biomedical Waste': '⚕️' };
  return `
    <div class="info-banner"><strong>Waste Category Management</strong> — Dry, Wet, Plastic, E-Waste, and Biomedical waste categories stored as a unique set.</div>
    <div class="card page-section" style="max-width:640px">
      <div class="card-header"><h3 class="card-title">Add Category</h3></div>
      <form id="categoryForm">
        <div class="form-row">
          <div class="form-group"><label>Category Name</label><input type="text" id="catName" class="form-control" required /></div>
          <div class="form-group"><label>Disposal Method</label><input type="text" id="catDisposal" class="form-control" required /></div>
        </div>
        <div class="form-group"><label>Description</label><textarea id="catDesc" class="form-control"></textarea></div>
        <button type="submit" class="btn btn-primary">Add Category</button>
      </form>
    </div>
    <div class="recycle-grid">${data.wasteCategories.map(c => `
      <div class="recycle-card"><div class="recycle-icon" style="background:rgba(46,204,113,0.15)">${icons[c.category_name] || '♻️'}</div>
        <h4>${escapeHtml(c.category_name)}</h4><p style="font-size:0.75rem;color:var(--accent);margin-bottom:6px">${escapeHtml(c.disposal_method)}</p>
        <p>${escapeHtml(c.description)}</p><p style="font-size:0.7rem;color:var(--text-muted);margin-top:8px">${c.category_id}</p></div>`).join('')}
    </div>`;
}

/* ===== BILLING ===== */
export function renderBilling(data) {
  const sorted = [...data.bills].sort((a, b) => b.amount - a.amount);
  return `
    <div class="info-banner"><strong>Billing & Payment Management</strong> — Monthly bill generation, payment tracking, fine calculation, and receipt generation.</div>
    <div class="tabs" id="billingTabs">
      <button class="tab-btn active" data-tab="bgen">Generate Bill</button>
      <button class="tab-btn" data-tab="blist">All Bills</button>
      <button class="tab-btn" data-tab="bpay">Make Payment</button>
    </div>
    <div class="tab-panel active" id="tab-bgen">
      <div class="card" style="max-width:480px">
        <form id="billForm">
          <div class="form-group"><label>Resident</label><select id="billResident" class="form-control">${data.residents.map(r => `<option value="${r.resident_id}">${r.name} (${r.type}) — ${r.resident_id}</option>`).join('')}</select></div>
          <div class="form-group"><label>Due Date</label><input type="date" id="billDue" class="form-control" required /></div>
          <p class="form-hint">Amount auto-calculated: Household ₹${data.monthlyRate.household} / Commercial ₹${data.monthlyRate.commercial}</p>
          <button type="submit" class="btn btn-primary">Generate Monthly Bill</button>
        </form>
      </div>
    </div>
    <div class="tab-panel" id="tab-blist">
      <div class="card"><div class="table-wrap"><table>
        <thead><tr><th>Bill ID</th><th>Resident</th><th>Amount</th><th>Fine</th><th>Due Date</th><th>Status</th><th>Receipt</th></tr></thead>
        <tbody>${sorted.map(b => {
          const r = data.residents.find(x => x.resident_id === b.resident_id);
          const fine = calculateFine(b);
          return `<tr><td>${b.bill_id}</td><td>${escapeHtml(r?.name || b.resident_id)}</td><td>₹${b.amount}</td><td>${fine ? '₹'+fine : '—'}</td><td>${formatDate(b.due_date)}</td><td>${statusBadge(b.payment_status === 'paid' ? 'completed' : b.payment_status === 'overdue' ? 'open' : 'scheduled')}</td>
            <td>${b.payment_status === 'paid' ? `<button class="btn btn-sm btn-secondary view-receipt" data-id="${b.bill_id}">Receipt</button>` : `<button class="btn btn-sm btn-primary pay-bill" data-id="${b.bill_id}">Pay</button>`}</td></tr>`;
        }).join('')}</tbody>
      </table></div></div>
    </div>
    <div class="tab-panel" id="tab-bpay">
      <div class="card" style="max-width:480px">
        <form id="paymentForm">
          <div class="form-group"><label>Bill ID</label><select id="payBillId" class="form-control">${data.bills.filter(b => b.payment_status !== 'paid').map(b => `<option value="${b.bill_id}">${b.bill_id} — ₹${b.amount}</option>`).join('')}</select></div>
          <div class="form-group"><label>Payment Amount (₹)</label><input type="number" id="payAmount" class="form-control" min="1" required /></div>
          <button type="submit" class="btn btn-primary">Process Payment</button>
        </form>
      </div>
    </div>`;
}

export function renderReceipt(data, billId) {
  const bill = data.bills.find(b => b.bill_id === billId);
  const resident = data.residents.find(r => r.resident_id === bill?.resident_id);
  if (!bill) return '<p>Bill not found</p>';
  return `<div class="receipt-box"><div style="text-align:center;margin-bottom:16px"><strong style="font-size:1.1rem">WASTE COLLECTION MANAGEMENT</strong><br>PAYMENT RECEIPT</div>
    Receipt No: ${bill.bill_id}<br>Date: ${bill.paid_date || new Date().toISOString().split('T')[0]}<br>Resident: ${escapeHtml(resident?.name || '')}<br>ID: ${bill.resident_id}<br>Address: ${escapeHtml(resident?.address || '')}<br>─────────────────────<br>
    Monthly Service Charge: ₹${bill.amount}<br>Fine: ₹${bill.fine || 0}<br><strong>TOTAL PAID: ₹${bill.amount + (bill.fine || 0)}</strong><br>─────────────────────<br>Status: PAID ✓<br><br>Thank you for your payment!</div>`;
}

/* ===== REPORTS ===== */
export function renderReports(data) {
  return `
    <div class="info-banner"><strong>Report Generation</strong> — Daily collection, monthly collection, worker performance, vehicle utilization, and revenue reports. Export as CSV.</div>
    <div class="grid grid-2 page-section">
      ${reportCard('daily', 'Daily Collection Report', 'Collections recorded today and pending items')}
      ${reportCard('monthly', 'Monthly Collection Report', 'All collections for the current month')}
      ${reportCard('worker', 'Worker Performance Report', 'Attendance and performance scores')}
      ${reportCard('vehicle', 'Vehicle Utilization Report', 'Fuel levels, routes, and status')}
      ${reportCard('revenue', 'Revenue Report', 'Billing, payments, and fines collected')}
    </div>
    <div class="card" id="reportOutput" style="display:none">
      <div class="card-header"><h3 class="card-title" id="reportTitle">Report</h3>
        <button class="btn btn-sm btn-secondary" id="exportCsvBtn">Export CSV</button></div>
      <div id="reportContent"></div>
    </div>
    ${data.generatedReports.length ? `<div class="card page-section"><h3 class="section-title">Previously Generated</h3>
      ${data.generatedReports.slice(-5).reverse().map(r => `<div style="padding:8px 0;border-bottom:1px solid var(--border);font-size:0.85rem">${r.report_id} — ${r.report_type} — ${formatDate(r.generated_date)}</div>`).join('')}</div>` : ''}`;
}

function reportCard(type, title, desc) {
  return `<div class="card" style="cursor:pointer" data-report="${type}"><h4 style="font-family:var(--font-display);margin-bottom:8px">${title}</h4><p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:12px">${desc}</p><button class="btn btn-sm btn-primary gen-report" data-type="${type}">Generate</button></div>`;
}

export function generateReportContent(data, type) {
  const today = new Date().toISOString().split('T')[0];
  const titles = { daily: 'Daily Collection Report', monthly: 'Monthly Collection Report', worker: 'Worker Performance Report', vehicle: 'Vehicle Utilization Report', revenue: 'Revenue Report' };
  let rows = [], headers = [], html = '';

  switch (type) {
    case 'daily':
      rows = data.collections.filter(c => c.collection_date === today || c.status === 'scheduled');
      headers = ['collection_id', 'resident_id', 'waste_type', 'quantity', 'status'];
      html = tableFromRows(rows, ['ID', 'Resident', 'Type', 'Qty (kg)', 'Status'], r => [r.collection_id, r.resident_id, r.waste_type, r.quantity, r.status]);
      break;
    case 'monthly':
      rows = data.collections;
      headers = ['collection_id', 'resident_id', 'waste_type', 'quantity', 'collection_date', 'status'];
      html = tableFromRows(rows, ['ID', 'Resident', 'Type', 'Qty', 'Date', 'Status'], r => [r.collection_id, r.resident_id, r.waste_type, r.quantity, r.collection_date, r.status]);
      break;
    case 'worker':
      rows = data.workers;
      headers = ['worker_id', 'name', 'assigned_area', 'performance_score'];
      html = tableFromRows(rows, ['ID', 'Name', 'Area', 'Performance', 'Attendance %'], w => {
        const rate = w.attendance.length ? Math.round(w.attendance.filter(a => a.status === 'present').length / w.attendance.length * 100) : 0;
        return [w.worker_id, w.name, w.assigned_area, w.performance_score + '%', rate + '%'];
      });
      break;
    case 'vehicle':
      rows = data.vehicles;
      headers = ['vehicle_id', 'vehicle_number', 'driver_name', 'fuel_level', 'status'];
      html = tableFromRows(rows, ['ID', 'Number', 'Driver', 'Fuel %', 'Status', 'Route'], v => [v.vehicle_id, v.vehicle_number, v.driver_name, v.fuel_level, v.status, v.assigned_route || '—']);
      break;
    case 'revenue':
      rows = data.bills;
      headers = ['bill_id', 'resident_id', 'amount', 'fine', 'payment_status'];
      html = tableFromRows(rows, ['Bill ID', 'Resident', 'Amount', 'Fine', 'Status', 'Due Date'], b => [b.bill_id, b.resident_id, '₹'+b.amount, '₹'+(b.fine||0), b.payment_status, b.due_date]);
      break;
  }
  return { title: titles[type], html, rows, headers, type };
}

function tableFromRows(rows, cols, mapFn) {
  return `<div class="table-wrap"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr>${mapFn(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* ===== DATA (Save/Load) ===== */
export function renderData(data) {
  const stats = getCityStats(data);
  return `
    <div class="info-banner"><strong>File Handling</strong> — Save and load records using JSON files. Export CSV reports for daily collections, monthly revenue, and vehicle reports.</div>
    <div class="grid grid-2 page-section">
      <div class="card"><h3 class="card-title" style="margin-bottom:16px">Save Data (JSON)</h3>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:16px">Export all system records — residents, workers, vehicles, schedules, collections, and billing — to a JSON file.</p>
        <button class="btn btn-primary" id="saveJsonBtn">💾 Save Data to JSON</button></div>
      <div class="card"><h3 class="card-title" style="margin-bottom:16px">Load Data (JSON)</h3>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:16px">Import previously saved JSON data. Handles file not found and invalid input exceptions.</p>
        <input type="file" id="loadJsonFile" accept=".json" style="display:none" />
        <button class="btn btn-secondary" id="loadJsonBtn">📂 Load Data from JSON</button></div>
      <div class="card"><h3 class="card-title" style="margin-bottom:16px">Export CSV Reports</h3>
        <div style="display:grid;gap:8px">
          <button class="btn btn-sm btn-secondary export-csv" data-type="collections">Daily Collection CSV</button>
          <button class="btn btn-sm btn-secondary export-csv" data-type="bills">Monthly Revenue CSV</button>
          <button class="btn btn-sm btn-secondary export-csv" data-type="vehicles">Vehicle Report CSV</button>
        </div></div>
      <div class="card"><h3 class="card-title" style="margin-bottom:16px">Current Data Summary</h3>
        <div style="display:grid;gap:8px;font-size:0.9rem;color:var(--text-secondary)">
          <div>Residents: <strong>${stats.totalResidents}</strong></div>
          <div>Workers: <strong>${stats.totalWorkers}</strong></div>
          <div>Vehicles: <strong>${stats.totalVehicles}</strong></div>
          <div>Schedules: <strong>${data.schedules.length}</strong></div>
          <div>Collections: <strong>${data.collections.length}</strong></div>
          <div>Bills: <strong>${data.bills.length}</strong></div>
          <div>Categories: <strong>${data.wasteCategories.length}</strong></div>
        </div>
        <button class="btn btn-danger btn-sm" id="resetDataBtn" style="margin-top:16px">Reset All Data</button></div>
    </div>`;
}

/* ===== ARCHITECTURE ===== */
export function renderArchitecture() {
  return `
    <div class="info-banner"><strong>System Architecture</strong> — Python-based OOP design with abstract classes, inheritance, polymorphism, encapsulation, and composition.</div>
    <div class="page-section"><h3 class="section-title">Class Hierarchy (OOP Design)</h3>
      <div class="class-diagram">
        <div class="class-box"><div class="class-box-header abstract">Person (Abstract Class)</div><div class="class-box-body">
          <strong>Attributes</strong><ul><li>person_id</li><li>name</li><li>contact_number</li><li>address</li></ul>
          <strong>Methods</strong><ul><li>display_details()</li><li>update_details()</li></ul></div></div>
        <div class="class-inherit">▲ inherits ▲</div>
        <div class="grid grid-2">
          <div class="class-box"><div class="class-box-header derived">Resident → Person</div><div class="class-box-body">
            <strong>Attributes</strong><ul><li>resident_id, house_number, waste_history</li></ul>
            <strong>Methods</strong><ul><li>pay_bill()</li><li>view_collection_history()</li><li>display_details() — polymorphic</li></ul></div></div>
          <div class="class-box"><div class="class-box-header derived">Worker → Person</div><div class="class-box-body">
            <strong>Attributes</strong><ul><li>worker_id, assigned_area, attendance</li></ul>
            <strong>Methods</strong><ul><li>mark_attendance()</li><li>view_assigned_area()</li><li>display_details() — polymorphic</li></ul></div></div>
        </div>
        <div class="grid grid-3 page-section">
          ${otherClass('Vehicle', ['vehicle_id', 'vehicle_number', 'driver_name', 'fuel_level', 'status'], ['assign_route()', 'update_status()', 'display_vehicle()'])}
          ${otherClass('WasteCategory', ['category_id', 'category_name', 'disposal_method'], ['add_category()', 'display_category()'])}
          ${otherClass('CollectionSchedule', ['schedule_id', 'collection_date', 'area', 'assigned_vehicle'], ['create_schedule()', 'update_schedule()'])}
          ${otherClass('WasteCollection', ['collection_id', 'resident_id', 'waste_type', 'quantity'], ['record_collection()', 'calculate_total_waste()'])}
          ${otherClass('Bill', ['bill_id', 'resident_id', 'amount', 'due_date'], ['generate_bill()', 'calculate_fine()', 'make_payment()'])}
          ${otherClass('Report', ['report_id', 'report_type', 'generated_date'], ['generate_report()', 'export_report()'])}
        </div>
        <div class="class-box"><div class="class-box-header">WasteManagementSystem (Composition)</div><div class="class-box-body">
          Contains: residents[], workers[], vehicles[], schedules[], collections[], bills[]<br><br>
          <strong>Methods:</strong> register_resident(), assign_worker(), schedule_collection(), generate_bill(), generate_report(), save_data(), load_data()</div></div>
      </div>
    </div>
    <div class="page-section"><h3 class="section-title">Python Concepts Implemented</h3>
      <div class="concept-grid">
        ${concept('Basic Python', 'Variables, Data Types, Operators, Conditionals, Loops')}
        ${concept('Functions', 'generate_bill(), schedule_collection(), record_collection()')}
        ${concept('Recursive Function', 'Search resident records recursively')}
        ${concept('Lambda Functions', 'Sort residents by area, bills by amount, vehicles by fuel')}
        ${concept('List', 'Store residents, workers, vehicles')}
        ${concept('Dictionary', 'Billing and collection records')}
        ${concept('Set', 'Unique waste categories')}
        ${concept('Tuple', 'Fixed route coordinates')}
        ${concept('List Comprehension', 'Pending collections list')}
        ${concept('Decorators', 'Logging for bill generation, collection, payment')}
        ${concept('Generators', 'Generate reports one record at a time')}
        ${concept('Modules', 'Split into multiple Python files')}
        ${concept('Encapsulation', 'Protected billing & resident info')}
        ${concept('Magic Methods', '__str__(), __repr__(), __init__()')}
        ${concept('Static Methods', 'Waste charge calculation utilities')}
        ${concept('Class Methods', 'City-wide waste statistics')}
        ${concept('File Handling', 'JSON storage + CSV report export')}
        ${concept('Exception Handling', 'Invalid ID, schedule conflict, file not found')}
      </div>
    </div>
    <div class="card"><h3 class="section-title">Menu-Driven Interface</h3>
      <div class="table-wrap"><table><thead><tr><th>#</th><th>Menu Option</th><th>Module</th></tr></thead><tbody>
        ${menuRow(1,'Resident Management','residents')}${menuRow(2,'Worker Management','workers')}${menuRow(3,'Vehicle Management','vehicles')}
        ${menuRow(4,'Waste Collection Scheduling','schedule')}${menuRow(5,'Waste Collection Tracking','track')}${menuRow(6,'Billing & Payment Management','billing')}
        ${menuRow(7,'Report Generation','reports')}${menuRow(8,'Save Data','data')}${menuRow(9,'Load Data','data')}${menuRow(10,'Exit','home')}
      </tbody></table></div></div>`;
}

function otherClass(name, attrs, methods) {
  return `<div class="class-box"><div class="class-box-header">${name}</div><div class="class-box-body">
    <strong>Attributes</strong><ul>${attrs.map(a => `<li>${a}</li>`).join('')}</ul>
    <strong>Methods</strong><ul>${methods.map(m => `<li>${m}</li>`).join('')}</ul></div></div>`;
}
function concept(title, desc) { return `<div class="concept-chip"><strong>${title}</strong>${desc}</div>`; }
function menuRow(n, label, page) { return `<tr><td>${n}</td><td><a href="#${page}" data-nav="${page}" style="color:var(--accent-light)">${label}</a></td><td><span class="badge badge-success">Active</span></td></tr>`; }
