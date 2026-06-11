const STORAGE_KEY = 'wcm_data_v2';

export const WASTE_CATEGORIES_DEFAULT = [
  { category_id: 'WC-001', category_name: 'Dry Waste', disposal_method: 'Recycling & Landfill', description: 'Paper, cardboard, metal, glass — segregate and send to recycling units.' },
  { category_id: 'WC-002', category_name: 'Wet Waste', disposal_method: 'Composting', description: 'Food scraps, garden waste — processed at composting facilities.' },
  { category_id: 'WC-003', category_name: 'Plastic Waste', disposal_method: 'Recycling', description: 'PET bottles, containers — rinse and send to plastic recycling plants.' },
  { category_id: 'WC-004', category_name: 'E-Waste', disposal_method: 'Specialized Processing', description: 'Electronics, batteries — handled by authorized e-waste recyclers.' },
  { category_id: 'WC-005', category_name: 'Biomedical Waste', disposal_method: 'Incineration', description: 'Medical supplies, syringes — strict biomedical waste protocols apply.' },
];

const defaultData = {
  residents: [
    { person_id: 'P-001', resident_id: 'RES-001', name: 'John Smith', contact_number: '9876543210', address: '42 Green Valley Rd', house_number: 'H-42', type: 'household', area: 'Zone A', waste_history: [
      { collection_id: 'COL-001', date: '2026-06-10', waste_type: 'Dry Waste', quantity: 12 },
      { collection_id: 'COL-002', date: '2026-06-03', waste_type: 'Wet Waste', quantity: 8 },
    ]},
    { person_id: 'P-002', resident_id: 'RES-002', name: 'Sarah Johnson', contact_number: '9876543211', address: '15 Oak Street', house_number: 'H-15', type: 'household', area: 'Zone B', waste_history: [
      { collection_id: 'COL-003', date: '2026-06-11', waste_type: 'Plastic Waste', quantity: 5 },
    ]},
    { person_id: 'P-003', resident_id: 'RES-003', name: 'GreenMart Store', contact_number: '9876543212', address: '100 Market Square', house_number: 'C-100', type: 'commercial', area: 'Zone B', waste_history: [] },
    { person_id: 'P-004', resident_id: 'RES-004', name: 'Mike Chen', contact_number: '9876543213', address: '88 River Lane', house_number: 'H-88', type: 'household', area: 'Zone A', waste_history: [
      { collection_id: 'COL-004', date: '2026-06-11', waste_type: 'Wet Waste', quantity: 15 },
    ]},
  ],
  workers: [
    { person_id: 'P-W01', worker_id: 'WRK-001', name: 'James Wilson', contact_number: '9123456780', address: 'Staff Quarters Block A', assigned_area: 'Zone A', attendance: [
      { date: '2026-06-11', status: 'present' }, { date: '2026-06-10', status: 'present' }, { date: '2026-06-09', status: 'absent' },
    ], performance_score: 92 },
    { person_id: 'P-W02', worker_id: 'WRK-002', name: 'Lisa Park', contact_number: '9123456781', address: 'Staff Quarters Block B', assigned_area: 'Zone B', attendance: [
      { date: '2026-06-11', status: 'present' }, { date: '2026-06-10', status: 'present' }, { date: '2026-06-09', status: 'present' },
    ], performance_score: 98 },
    { person_id: 'P-W03', worker_id: 'WRK-003', name: 'Robert Kim', contact_number: '9123456782', address: 'Staff Quarters Block A', assigned_area: 'Zone C', attendance: [
      { date: '2026-06-11', status: 'present' }, { date: '2026-06-10', status: 'absent' }, { date: '2026-06-09', status: 'present' },
    ], performance_score: 85 },
    { person_id: 'P-W04', worker_id: 'WRK-004', name: 'Priya Sharma', contact_number: '9123456783', address: 'Staff Quarters Block C', assigned_area: 'Zone A', attendance: [
      { date: '2026-06-11', status: 'present' }, { date: '2026-06-10', status: 'present' },
    ], performance_score: 94 },
  ],
  vehicles: [
    { vehicle_id: 'VEH-001', vehicle_number: 'MH-12-AB-1234', driver_name: 'James Wilson', fuel_level: 72, status: 'on-route', type: 'Compactor Truck', assigned_route: 'RT-A', capacity: '12 tons' },
    { vehicle_id: 'VEH-002', vehicle_number: 'MH-12-CD-5678', driver_name: 'Lisa Park', fuel_level: 89, status: 'available', type: 'Recycling Truck', assigned_route: 'RT-B', capacity: '8 tons' },
    { vehicle_id: 'VEH-003', vehicle_number: 'MH-12-EF-9012', driver_name: 'Robert Kim', fuel_level: 45, status: 'on-route', type: 'Compactor Truck', assigned_route: 'RT-C', capacity: '12 tons' },
    { vehicle_id: 'VEH-004', vehicle_number: 'MH-12-GH-3456', driver_name: 'Unassigned', fuel_level: 0, status: 'maintenance', type: 'Mini Collection Van', assigned_route: '', capacity: '3 tons' },
  ],
  schedules: [
    { schedule_id: 'SCH-001', collection_date: '2026-06-12', area: 'Zone A', assigned_vehicle: 'VEH-001', assigned_worker: 'WRK-001', status: 'scheduled', time: '08:00' },
    { schedule_id: 'SCH-002', collection_date: '2026-06-12', area: 'Zone B', assigned_vehicle: 'VEH-002', assigned_worker: 'WRK-002', status: 'in-progress', time: '09:30' },
    { schedule_id: 'SCH-003', collection_date: '2026-06-11', area: 'Zone A', assigned_vehicle: 'VEH-001', assigned_worker: 'WRK-004', status: 'completed', time: '08:00' },
    { schedule_id: 'SCH-004', collection_date: '2026-06-13', area: 'Zone C', assigned_vehicle: 'VEH-003', assigned_worker: 'WRK-003', status: 'scheduled', time: '10:00' },
  ],
  collections: [
    { collection_id: 'COL-001', resident_id: 'RES-001', waste_type: 'Dry Waste', quantity: 12, collection_date: '2026-06-10', status: 'completed', schedule_id: 'SCH-003' },
    { collection_id: 'COL-002', resident_id: 'RES-001', waste_type: 'Wet Waste', quantity: 8, collection_date: '2026-06-03', status: 'completed', schedule_id: 'SCH-001' },
    { collection_id: 'COL-003', resident_id: 'RES-002', waste_type: 'Plastic Waste', quantity: 5, collection_date: '2026-06-11', status: 'completed', schedule_id: 'SCH-002' },
    { collection_id: 'COL-004', resident_id: 'RES-004', waste_type: 'Wet Waste', quantity: 15, collection_date: '2026-06-11', status: 'completed', schedule_id: 'SCH-003' },
    { collection_id: 'COL-005', resident_id: 'RES-002', waste_type: 'Dry Waste', quantity: 0, collection_date: '2026-06-12', status: 'scheduled', schedule_id: 'SCH-002' },
  ],
  bills: [
    { bill_id: 'BILL-001', resident_id: 'RES-001', amount: 450, due_date: '2026-06-30', payment_status: 'paid', fine: 0, generated_date: '2026-06-01', paid_date: '2026-06-15' },
    { bill_id: 'BILL-002', resident_id: 'RES-002', amount: 380, due_date: '2026-06-30', payment_status: 'pending', fine: 0, generated_date: '2026-06-01' },
    { bill_id: 'BILL-003', resident_id: 'RES-003', amount: 1200, due_date: '2026-06-15', payment_status: 'overdue', fine: 120, generated_date: '2026-06-01' },
    { bill_id: 'BILL-004', resident_id: 'RES-004', amount: 420, due_date: '2026-06-30', payment_status: 'pending', fine: 0, generated_date: '2026-06-01' },
  ],
  wasteCategories: structuredClone(WASTE_CATEGORIES_DEFAULT),
  routes: [
    { id: 'RT-A', name: 'Zone A - North District', coordinates: [18.5204, 73.8567, 18.5300, 73.8600], driver: 'James Wilson', vehicle: 'VEH-001', stops: 12, completed: 8, status: 'active', distance: '24 km' },
    { id: 'RT-B', name: 'Zone B - Central District', coordinates: [18.5100, 73.8500, 18.5150, 73.8550], driver: 'Lisa Park', vehicle: 'VEH-002', stops: 15, completed: 15, status: 'completed', distance: '31 km' },
    { id: 'RT-C', name: 'Zone C - South District', coordinates: [18.5000, 73.8400, 18.5050, 73.8450], driver: 'Robert Kim', vehicle: 'VEH-003', stops: 10, completed: 3, status: 'active', distance: '19 km' },
  ],
  generatedReports: [],
  issues: [
    { id: 'ISS-001', type: 'Missed Collection', description: 'Bin not collected on scheduled day', location: '23 Pine Court', date: '2026-06-10', status: 'open', priority: 'high' },
    { id: 'ISS-002', type: 'Overflowing Bin', description: 'Bin overflowing for 2 days', location: '88 River Lane', date: '2026-06-11', status: 'in-progress', priority: 'medium' },
  ],
  notifications: [
    { id: 1, message: 'Route B completed all stops', time: '2 min ago', read: false },
    { id: 2, message: 'Bill BILL-003 is overdue with ₹120 fine', time: '15 min ago', read: false },
    { id: 3, message: 'New collection scheduled for Zone A', time: '1 hr ago', read: false },
  ],
  counters: {
    person: 10, resident: 5, worker: 5, vehicle: 5,
    schedule: 5, collection: 6, bill: 5, report: 1, issue: 3,
  },
  monthlyRate: { household: 450, commercial: 1200 },
};

export function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return ensureDefaults(parsed);
    }
  } catch { /* fall through */ }
  saveData(defaultData);
  return structuredClone(defaultData);
}

function ensureDefaults(data) {
  if (!data.residents) data = structuredClone(defaultData);
  if (!data.counters) data.counters = structuredClone(defaultData.counters);
  if (!data.wasteCategories?.length) data.wasteCategories = structuredClone(WASTE_CATEGORIES_DEFAULT);
  if (!data.monthlyRate) data.monthlyRate = { household: 450, commercial: 1200 };
  return data;
}

export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('wcm_data');
  return loadData();
}

export function generateId(prefix, num) {
  return `${prefix}-${String(num).padStart(3, '0')}`;
}

export function nextCounter(data, key) {
  const n = data.counters[key] || 1;
  data.counters[key] = n + 1;
  return n;
}

export function findResident(data, id) {
  return data.residents.find(r => r.resident_id === id || r.person_id === id);
}

export function findWorker(data, id) {
  return data.workers.find(w => w.worker_id === id || w.person_id === id);
}

export function findVehicle(data, id) {
  return data.vehicles.find(v => v.vehicle_id === id || v.vehicle_number === id);
}

export function calculateFine(bill) {
  if (bill.payment_status === 'paid') return 0;
  const due = new Date(bill.due_date + 'T00:00:00');
  const today = new Date();
  if (today <= due) return 0;
  const daysLate = Math.floor((today - due) / (1000 * 60 * 60 * 24));
  return Math.round(bill.amount * 0.02 * Math.min(daysLate, 30));
}

export function calculateBillAmount(data, resident) {
  return resident.type === 'commercial' ? data.monthlyRate.commercial : data.monthlyRate.household;
}

export function searchResidentsRecursive(residents, query, index = 0) {
  if (index >= residents.length) return [];
  const r = residents[index];
  const q = query.toLowerCase();
  const match = r.name.toLowerCase().includes(q) ||
    r.resident_id.toLowerCase().includes(q) ||
    r.address.toLowerCase().includes(q) ||
    r.house_number.toLowerCase().includes(q);
  const rest = searchResidentsRecursive(residents, query, index + 1);
  return match ? [r, ...rest] : rest;
}

export function getCityStats(data) {
  const totalWaste = data.collections.filter(c => c.status === 'completed').reduce((s, c) => s + c.quantity, 0);
  const paidBills = data.bills.filter(b => b.payment_status === 'paid');
  const revenue = paidBills.reduce((s, b) => s + b.amount + (b.fine || 0), 0);
  const presentToday = data.workers.filter(w =>
    w.attendance.some(a => a.date === new Date().toISOString().split('T')[0] && a.status === 'present')
  ).length;
  return {
    totalResidents: data.residents.length,
    totalWorkers: data.workers.length,
    totalVehicles: data.vehicles.length,
    activeSchedules: data.schedules.filter(s => s.status !== 'completed').length,
    totalWasteCollected: totalWaste,
    totalRevenue: revenue,
    workersPresent: presentToday,
    pendingBills: data.bills.filter(b => b.payment_status !== 'paid').length,
  };
}

export function exportCSV(rows, headers) {
  const lines = [headers.join(',')];
  rows.forEach(row => lines.push(headers.map(h => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')));
  return lines.join('\n');
}
