import {
  loadData, saveData, resetData, nextCounter, findResident, findVehicle,
  calculateFine, calculateBillAmount, searchResidentsRecursive, exportCSV, getCityStats,
} from './storage.js';
import { showToast, openModal, closeModal } from './utils.js';
import {
  renderHome, renderDashboard, renderResidents, residentRows, renderResidentHistory,
  renderWorkers, renderVehicles, renderSchedule, renderTrack, renderTrackResult,
  collectionRows, renderRoutes, renderCategories, renderBilling, renderReceipt,
  renderReports, generateReportContent, renderData, renderArchitecture, initDashboardCharts,
} from './pages.js';

const PAGE_META = {
  home: { title: 'Waste Collection Management System', subtitle: 'Python-based application for cities, towns & smart cities' },
  dashboard: { title: 'Dashboard', subtitle: 'City-wide analytics and monitoring' },
  residents: { title: 'Resident Management', subtitle: 'Register households & commercial establishments' },
  workers: { title: 'Worker Management', subtitle: 'Sanitation workers, attendance & performance' },
  vehicles: { title: 'Vehicle Management', subtitle: 'Register vehicles, routes & fuel tracking' },
  schedule: { title: 'Collection Scheduling', subtitle: 'Schedule waste collection & record daily pickups' },
  track: { title: 'Collection Tracking', subtitle: 'Monitor collection status in real-time' },
  routes: { title: 'Route Assignment', subtitle: 'Assign and monitor collection routes' },
  categories: { title: 'Waste Categories', subtitle: 'Dry, Wet, Plastic, E-Waste & Biomedical waste' },
  billing: { title: 'Billing & Payments', subtitle: 'Monthly bills, fines, payments & receipts' },
  reports: { title: 'Report Generation', subtitle: 'Daily, monthly, worker, vehicle & revenue reports' },
  data: { title: 'Save / Load Data', subtitle: 'JSON storage and CSV export' },
  architecture: { title: 'System Architecture', subtitle: 'OOP class design & Python concepts' },
};

let appData = loadData();
let currentPage = 'home';
let lastReport = null;

function navigate(page) {
  if (!PAGE_META[page]) page = 'home';
  currentPage = page;
  location.hash = page;

  document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  const meta = PAGE_META[page];
  document.getElementById('pageTitle').textContent = meta.title;
  document.getElementById('pageSubtitle').textContent = meta.subtitle;

  const container = document.getElementById('pageContainer');
  container.style.animation = 'none';
  container.offsetHeight;
  container.style.animation = '';

  const renderers = {
    home: () => renderHome(appData),
    dashboard: () => renderDashboard(appData),
    residents: () => renderResidents(appData),
    workers: () => renderWorkers(appData),
    vehicles: () => renderVehicles(appData),
    schedule: () => renderSchedule(appData),
    track: () => renderTrack(appData),
    routes: () => renderRoutes(appData),
    categories: () => renderCategories(appData),
    billing: () => renderBilling(appData),
    reports: () => renderReports(appData),
    data: () => renderData(appData),
    architecture: () => renderArchitecture(),
  };

  container.innerHTML = renderers[page]?.() || renderHome(appData);
  if (page === 'dashboard') setTimeout(() => initDashboardCharts(appData), 50);
  bindPageEvents(page);
  closeSidebar();
}

function bindPageEvents(page) {
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault(); navigate(el.dataset.nav); });
  });
  bindTabs();
  const binders = {
    residents: bindResidentEvents, workers: bindWorkerEvents, vehicles: bindVehicleEvents,
    schedule: bindScheduleEvents, track: bindTrackEvents, routes: bindRouteEvents,
    categories: bindCategoryEvents, billing: bindBillingEvents, reports: bindReportEvents,
    data: bindDataEvents,
  };
  binders[page]?.();
}

function bindTabs() {
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    tabGroup.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const prefix = btn.closest('.tabs').id.replace('Tabs', '');
        tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll(`[id^="tab-"]`).forEach(p => p.classList.remove('active'));
        const panel = document.getElementById(`tab-${btn.dataset.tab}`);
        if (panel) panel.classList.add('active');
      });
    });
  });
}

/* ===== RESIDENTS ===== */
function bindResidentEvents() {
  document.getElementById('residentForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const n = nextCounter(appData, 'person');
    const rn = nextCounter(appData, 'resident');
    appData.residents.push({
      person_id: `P-${String(n).padStart(3, '0')}`, resident_id: `RES-${String(rn).padStart(3, '0')}`,
      name: document.getElementById('resName').value.trim(),
      contact_number: document.getElementById('resContact').value.trim(),
      address: document.getElementById('resAddress').value.trim(),
      house_number: document.getElementById('resHouse').value.trim(),
      type: document.getElementById('resType').value,
      area: document.getElementById('resArea').value,
      waste_history: [],
    });
    saveData(appData);
    showToast('Resident registered successfully', 'success');
    e.target.reset();
    navigate('residents');
  });

  document.getElementById('residentSearch')?.addEventListener('input', e => {
    const q = e.target.value.trim();
    const results = q ? searchResidentsRecursive(appData.residents, q) : appData.residents;
    document.getElementById('residentTableBody').innerHTML = residentRows(results);
    rebindResidentButtons();
  });

  document.getElementById('historyResident')?.addEventListener('change', e => {
    document.getElementById('historyContent').innerHTML = renderResidentHistory(appData, e.target.value);
  });

  rebindResidentButtons();
}

function rebindResidentButtons() {
  document.querySelectorAll('.edit-resident').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = findResident(appData, btn.dataset.id);
      if (!r) return;
      openModal('Update Resident', `
        <div class="form-group"><label>Name</label><input id="editName" class="form-control" value="${r.name}" /></div>
        <div class="form-group"><label>Contact</label><input id="editContact" class="form-control" value="${r.contact_number}" /></div>
        <div class="form-group"><label>Address</label><input id="editAddress" class="form-control" value="${r.address}" /></div>
        <div class="form-group"><label>Area</label><select id="editArea" class="form-control"><option ${r.area==='Zone A'?'selected':''}>Zone A</option><option ${r.area==='Zone B'?'selected':''}>Zone B</option><option ${r.area==='Zone C'?'selected':''}>Zone C</option></select></div>
      `, `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="saveEditRes">Save</button>`);
      document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
      document.getElementById('saveEditRes')?.addEventListener('click', () => {
        r.name = document.getElementById('editName').value.trim();
        r.contact_number = document.getElementById('editContact').value.trim();
        r.address = document.getElementById('editAddress').value.trim();
        r.area = document.getElementById('editArea').value;
        saveData(appData);
        closeModal();
        showToast('Resident updated', 'success');
        navigate('residents');
      });
    });
  });

  document.querySelectorAll('.delete-resident').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this resident?')) return;
      appData.residents = appData.residents.filter(r => r.resident_id !== btn.dataset.id);
      saveData(appData);
      showToast('Resident deleted', 'info');
      navigate('residents');
    });
  });
}

/* ===== WORKERS ===== */
function bindWorkerEvents() {
  document.getElementById('workerForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const n = nextCounter(appData, 'person');
    const wn = nextCounter(appData, 'worker');
    appData.workers.push({
      person_id: `P-W${String(n).padStart(2, '0')}`, worker_id: `WRK-${String(wn).padStart(3, '0')}`,
      name: document.getElementById('wrkName').value.trim(),
      contact_number: document.getElementById('wrkContact').value.trim(),
      address: document.getElementById('wrkAddress').value.trim(),
      assigned_area: document.getElementById('wrkArea').value,
      attendance: [], performance_score: 85,
    });
    saveData(appData);
    showToast('Worker registered', 'success');
    e.target.reset();
    navigate('workers');
  });

  document.querySelectorAll('.mark-attendance, .assign-area').forEach(btn => {
    btn.addEventListener('click', () => {
      const w = appData.workers.find(x => x.worker_id === btn.dataset.id);
      if (!w) return;
      if (btn.classList.contains('assign-area')) {
        openModal('Assign Area', `<div class="form-group"><label>Area</label><select id="newArea" class="form-control"><option>Zone A</option><option>Zone B</option><option>Zone C</option></select></div>`,
          `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="saveArea">Assign</button>`);
        document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
        document.getElementById('saveArea')?.addEventListener('click', () => {
          w.assigned_area = document.getElementById('newArea').value;
          saveData(appData); closeModal(); showToast('Area assigned', 'success'); navigate('workers');
        });
      } else {
        const today = new Date().toISOString().split('T')[0];
        openModal('Mark Attendance', `<p style="margin-bottom:12px">${w.name}</p>
          <div class="form-group"><label>Status</label><select id="attStatus" class="form-control"><option value="present">Present</option><option value="absent">Absent</option></select></div>`,
          `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="saveAtt">Save</button>`);
        document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
        document.getElementById('saveAtt')?.addEventListener('click', () => {
          const existing = w.attendance.findIndex(a => a.date === today);
          const entry = { date: today, status: document.getElementById('attStatus').value };
          if (existing >= 0) w.attendance[existing] = entry; else w.attendance.push(entry);
          const rate = w.attendance.filter(a => a.status === 'present').length / w.attendance.length;
          w.performance_score = Math.round(70 + rate * 30);
          saveData(appData); closeModal(); showToast('Attendance marked', 'success'); navigate('workers');
        });
      }
    });
  });
}

/* ===== VEHICLES ===== */
function bindVehicleEvents() {
  document.getElementById('vehicleForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const num = document.getElementById('vehNumber').value.trim().toUpperCase();
    if (appData.vehicles.some(v => v.vehicle_number === num)) {
      showToast('Invalid Vehicle Number — already registered', 'error');
      return;
    }
    const vn = nextCounter(appData, 'vehicle');
    appData.vehicles.push({
      vehicle_id: `VEH-${String(vn).padStart(3, '0')}`, vehicle_number: num,
      driver_name: document.getElementById('vehDriver').value.trim(),
      type: document.getElementById('vehType').value,
      capacity: document.getElementById('vehCapacity').value,
      fuel_level: parseInt(document.getElementById('vehFuel').value),
      status: 'available', assigned_route: '',
    });
    saveData(appData);
    showToast('Vehicle registered', 'success');
    e.target.reset();
    navigate('vehicles');
  });

  document.querySelectorAll('.assign-route-veh').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = findVehicle(appData, btn.dataset.id);
      openModal('Assign Route', `<div class="form-group"><label>Route</label><select id="vehRoute" class="form-control">${appData.routes.map(r => `<option value="${r.id}">${r.name}</option>`).join('')}</select></div>`,
        `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="saveRoute">Assign</button>`);
      document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
      document.getElementById('saveRoute')?.addEventListener('click', () => {
        v.assigned_route = document.getElementById('vehRoute').value;
        v.status = 'on-route';
        saveData(appData); closeModal(); showToast('Route assigned', 'success'); navigate('vehicles');
      });
    });
  });

  document.querySelectorAll('.update-fuel').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = findVehicle(appData, btn.dataset.id);
      openModal('Update Fuel', `<div class="form-group"><label>Fuel Level: <span id="fuelVal">${v.fuel_level}</span>%</label><input type="range" id="fuelSlider" min="0" max="100" value="${v.fuel_level}" class="form-control" style="padding:0" /></div>`,
        `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="saveFuel">Save</button>`);
      document.getElementById('fuelSlider')?.addEventListener('input', e => { document.getElementById('fuelVal').textContent = e.target.value; });
      document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
      document.getElementById('saveFuel')?.addEventListener('click', () => {
        v.fuel_level = parseInt(document.getElementById('fuelSlider').value);
        saveData(appData); closeModal(); showToast('Fuel updated', 'success'); navigate('vehicles');
      });
    });
  });

  document.querySelectorAll('.update-veh-status').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = findVehicle(appData, btn.dataset.id);
      openModal('Update Status', `<select id="vehStatus" class="form-control"><option value="available">Available</option><option value="on-route">On Route</option><option value="maintenance">Maintenance</option></select>`,
        `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="saveVStat">Save</button>`);
      document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
      document.getElementById('saveVStat')?.addEventListener('click', () => {
        v.status = document.getElementById('vehStatus').value;
        saveData(appData); closeModal(); showToast('Status updated', 'success'); navigate('vehicles');
      });
    });
  });
}

/* ===== SCHEDULE ===== */
function bindScheduleEvents() {
  document.getElementById('scheduleForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const date = document.getElementById('schedDate').value;
    const area = document.getElementById('schedArea').value;
    const conflict = appData.schedules.find(s => s.collection_date === date && s.area === area && s.status !== 'completed');
    if (conflict) { showToast('Collection Schedule Conflict — already scheduled for this area/date', 'error'); return; }
    const sn = nextCounter(appData, 'schedule');
    appData.schedules.push({
      schedule_id: `SCH-${String(sn).padStart(3, '0')}`, collection_date: date, area,
      assigned_vehicle: document.getElementById('schedVehicle').value,
      assigned_worker: document.getElementById('schedWorker').value,
      time: document.getElementById('schedTime').value, status: 'scheduled',
    });
    saveData(appData);
    showToast('Schedule created', 'success');
    navigate('schedule');
  });

  document.getElementById('recordCollectionForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const residentId = document.getElementById('recResident').value;
    const cn = nextCounter(appData, 'collection');
    const entry = {
      collection_id: `COL-${String(cn).padStart(3, '0')}`, resident_id: residentId,
      waste_type: document.getElementById('recType').value,
      quantity: parseFloat(document.getElementById('recQty').value),
      collection_date: new Date().toISOString().split('T')[0], status: 'completed',
    };
    appData.collections.push(entry);
    const resident = findResident(appData, residentId);
    if (resident) {
      if (!resident.waste_history) resident.waste_history = [];
      resident.waste_history.push({ collection_id: entry.collection_id, date: entry.collection_date, waste_type: entry.waste_type, quantity: entry.quantity });
    }
    saveData(appData);
    showToast(`Collection ${entry.collection_id} recorded`, 'success');
    navigate('schedule');
  });

  document.querySelectorAll('.complete-schedule').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = appData.schedules.find(x => x.schedule_id === btn.dataset.id);
      if (s) { s.status = 'completed'; saveData(appData); showToast('Schedule completed', 'success'); navigate('schedule'); }
    });
  });
}

/* ===== TRACK ===== */
function bindTrackEvents() {
  document.getElementById('trackForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('trackId').value.trim().toUpperCase();
    document.getElementById('trackResult').innerHTML = renderTrackResult(appData, id);
  });

  document.querySelectorAll('#collectionFilters .filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#collectionFilters .filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('collectionTable').innerHTML = collectionRows(appData.collections, tab.dataset.filter);
    });
  });
}

/* ===== ROUTES ===== */
function bindRouteEvents() {
  document.querySelectorAll('.update-route').forEach(btn => {
    btn.addEventListener('click', () => {
      const route = appData.routes.find(r => r.id === btn.dataset.id);
      openModal(`Update Route — ${route.name}`, `<div class="form-group"><label>Completed Stops: <span id="stopVal">${route.completed}</span> / ${route.stops}</label><input type="range" id="stopSlider" min="0" max="${route.stops}" value="${route.completed}" class="form-control" style="padding:0" /></div>`,
        `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="saveRouteProg">Save</button>`);
      document.getElementById('stopSlider')?.addEventListener('input', e => { document.getElementById('stopVal').textContent = e.target.value; });
      document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
      document.getElementById('saveRouteProg')?.addEventListener('click', () => {
        route.completed = parseInt(document.getElementById('stopSlider').value);
        route.status = route.completed >= route.stops ? 'completed' : 'active';
        saveData(appData); closeModal(); showToast('Route updated', 'success'); navigate('routes');
      });
    });
  });
}

/* ===== CATEGORIES ===== */
function bindCategoryEvents() {
  document.getElementById('categoryForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('catName').value.trim();
    const names = new Set(appData.wasteCategories.map(c => c.category_name));
    if (names.has(name)) { showToast('Category already exists in set', 'error'); return; }
    const cn = appData.wasteCategories.length + 1;
    appData.wasteCategories.push({
      category_id: `WC-${String(cn).padStart(3, '0')}`, category_name: name,
      disposal_method: document.getElementById('catDisposal').value.trim(),
      description: document.getElementById('catDesc').value.trim(),
    });
    saveData(appData);
    showToast('Category added', 'success');
    e.target.reset();
    navigate('categories');
  });
}

/* ===== BILLING ===== */
function bindBillingEvents() {
  document.getElementById('billForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const residentId = document.getElementById('billResident').value;
    const resident = findResident(appData, residentId);
    if (!resident) { showToast('Invalid Resident ID', 'error'); return; }
    const bn = nextCounter(appData, 'bill');
    appData.bills.push({
      bill_id: `BILL-${String(bn).padStart(3, '0')}`, resident_id: residentId,
      amount: calculateBillAmount(appData, resident),
      due_date: document.getElementById('billDue').value,
      payment_status: 'pending', fine: 0,
      generated_date: new Date().toISOString().split('T')[0],
    });
    saveData(appData);
    showToast('Bill generated successfully', 'success');
    navigate('billing');
  });

  document.getElementById('paymentForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const bill = appData.bills.find(b => b.bill_id === document.getElementById('payBillId').value);
    const amount = parseFloat(document.getElementById('payAmount').value);
    const fine = calculateFine(bill);
    const total = bill.amount + fine;
    if (amount < total) { showToast('Invalid Payment Amount — insufficient payment', 'error'); return; }
    bill.payment_status = 'paid';
    bill.fine = fine;
    bill.paid_date = new Date().toISOString().split('T')[0];
    saveData(appData);
    showToast('Payment processed', 'success');
    openModal('Payment Receipt', renderReceipt(appData, bill.bill_id), `<button class="btn btn-primary modal-cancel">Close</button>`);
    document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
    navigate('billing');
  });

  document.querySelectorAll('.pay-bill').forEach(btn => {
    btn.addEventListener('click', () => {
      const bill = appData.bills.find(b => b.bill_id === btn.dataset.id);
      const fine = calculateFine(bill);
      openModal('Make Payment', `<p>Total due: <strong>₹${bill.amount + fine}</strong>${fine ? ` (includes ₹${fine} fine)` : ''}</p>
        <div class="form-group"><label>Amount</label><input type="number" id="quickPay" class="form-control" value="${bill.amount + fine}" /></div>`,
        `<button class="btn btn-secondary modal-cancel">Cancel</button><button class="btn btn-primary" id="quickPayBtn">Pay</button>`);
      document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
      document.getElementById('quickPayBtn')?.addEventListener('click', () => {
        const amt = parseFloat(document.getElementById('quickPay').value);
        if (amt < bill.amount + fine) { showToast('Invalid Payment Amount', 'error'); return; }
        bill.payment_status = 'paid'; bill.fine = fine; bill.paid_date = new Date().toISOString().split('T')[0];
        saveData(appData); closeModal();
        showToast('Payment successful', 'success');
        openModal('Receipt', renderReceipt(appData, bill.bill_id), `<button class="btn btn-primary modal-cancel">Close</button>`);
        document.querySelector('.modal-cancel')?.addEventListener('click', () => { closeModal(); navigate('billing'); });
      });
    });
  });

  document.querySelectorAll('.view-receipt').forEach(btn => {
    btn.addEventListener('click', () => {
      openModal('Payment Receipt', renderReceipt(appData, btn.dataset.id), `<button class="btn btn-primary modal-cancel">Close</button>`);
      document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
    });
  });
}

/* ===== REPORTS ===== */
function bindReportEvents() {
  document.querySelectorAll('.gen-report').forEach(btn => {
    btn.addEventListener('click', () => {
      const result = generateReportContent(appData, btn.dataset.type);
      lastReport = result;
      const rn = nextCounter(appData, 'report');
      appData.generatedReports.push({ report_id: `RPT-${String(rn).padStart(3, '0')}`, report_type: result.title, generated_date: new Date().toISOString().split('T')[0] });
      saveData(appData);
      document.getElementById('reportOutput').style.display = 'block';
      document.getElementById('reportTitle').textContent = result.title;
      document.getElementById('reportContent').innerHTML = result.html;
      showToast(`${result.title} generated`, 'success');
    });
  });

  document.getElementById('exportCsvBtn')?.addEventListener('click', () => {
    if (!lastReport) return;
    downloadCSV(exportCSV(lastReport.rows, lastReport.headers), `${lastReport.type}_report.csv`);
    showToast('Report exported as CSV', 'success');
  });
}

/* ===== DATA ===== */
function bindDataEvents() {
  document.getElementById('saveJsonBtn')?.addEventListener('click', () => {
    downloadJSON(appData, 'waste_management_data.json');
    showToast('Data saved to JSON file', 'success');
  });

  document.getElementById('loadJsonBtn')?.addEventListener('click', () => document.getElementById('loadJsonFile').click());

  document.getElementById('loadJsonFile')?.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        appData = JSON.parse(ev.target.result);
        saveData(appData);
        showToast('Data loaded successfully', 'success');
        navigate('data');
      } catch {
        showToast('File Not Found or incorrect user input — invalid JSON', 'error');
      }
    };
    reader.onerror = () => showToast('File Not Found — could not read file', 'error');
    reader.readAsText(file);
  });

  document.querySelectorAll('.export-csv').forEach(btn => {
    btn.addEventListener('click', () => {
      let csv, name;
      if (btn.dataset.type === 'collections') {
        csv = exportCSV(appData.collections, ['collection_id', 'resident_id', 'waste_type', 'quantity', 'collection_date', 'status']);
        name = 'daily_collection.csv';
      } else if (btn.dataset.type === 'bills') {
        csv = exportCSV(appData.bills, ['bill_id', 'resident_id', 'amount', 'fine', 'due_date', 'payment_status']);
        name = 'monthly_revenue.csv';
      } else {
        csv = exportCSV(appData.vehicles, ['vehicle_id', 'vehicle_number', 'driver_name', 'fuel_level', 'status', 'assigned_route']);
        name = 'vehicle_report.csv';
      }
      downloadCSV(csv, name);
      showToast(`${name} exported`, 'success');
    });
  });

  document.getElementById('resetDataBtn')?.addEventListener('click', () => {
    if (confirm('Reset all data to defaults?')) {
      appData = resetData();
      showToast('Data reset', 'info');
      navigate('data');
    }
  });
}

function downloadJSON(data, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = filename;
  a.click();
}

function downloadCSV(content, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: 'text/csv' }));
  a.download = filename;
  a.click();
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
}

function initGlobalEvents() {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault(); navigate(el.dataset.page); });
  });
  document.getElementById('menuToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('open');
  });
  document.getElementById('sidebarOverlay')?.addEventListener('click', closeSidebar);
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('modalOverlay')?.addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    if (currentPage === 'dashboard') {
      setTimeout(() => initDashboardCharts(appData), 50);
    }
  });

  document.getElementById('notifBtn')?.addEventListener('click', () => {
    openModal('Notifications', appData.notifications.map(n => `
      <div style="padding:12px 0;border-bottom:1px solid var(--border)"><p style="font-size:0.875rem">${n.message}</p><p style="font-size:0.75rem;color:var(--text-muted)">${n.time}</p></div>`).join(''));
    appData.notifications.forEach(n => { n.read = true; });
    document.getElementById('notifBadge').style.display = 'none';
    saveData(appData);
  });

  window.addEventListener('hashchange', () => {
    const page = location.hash.replace('#', '') || 'home';
    if (page !== currentPage) navigate(page);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Apply theme immediately before rendering
  const currentTheme = localStorage.getItem('theme') || 'dark';
  if (currentTheme === 'light') {
    document.body.classList.add('light-theme');
  }

  initGlobalEvents();
  navigate(PAGE_META[location.hash.replace('#', '')] ? location.hash.replace('#', '') : 'home');
});
