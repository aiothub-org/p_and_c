// Global App State
let state = {
  manpower: [],
  licenses: [],
  procurement: [],
  audits: [],
  installations: [],
  circulars: [],
  techdocs: [],
  dpr: [],
  misc: [],
  organogram: []
};

// Predefined User Database (Demo Accounts)
const usersDB = {
  "admin": { password: "admin123", name: "Administrator", role: "admin", initials: "AD" },
  "rajesh": { password: "rajesh123", name: "Rajesh Kumar", role: "indenter-rajesh", initials: "RK" },
  "amit": { password: "amit123", name: "Amit Patel", role: "indenter-amit", initials: "AP" },
  "user": { password: "user123", name: "Regular User", role: "user", initials: "RU" }
};

// Current Session Info
let currentUser = null;
let currentRole = 'admin';
let isAdmin = true;
let currentIndenter = null;
let currentTheme = 'light';
let activePane = 'dashboard';
let activeInstallationTab = 'Surface';

// Modal instances
let modals = {};

// Load session from localStorage
function loadSession() {
  const session = localStorage.getItem('hm_session');
  if (session) {
    currentUser = JSON.parse(session);
    currentRole = currentUser.role;
    isAdmin = currentUser.role === 'admin';
    currentIndenter = currentUser.role.startsWith('indenter-') ? currentUser.name : null;
    return true;
  }
  return false;
}

// Update authentication UI elements
function updateAuthUI() {
  const loginContainer = document.getElementById('login-container');
  const appContainer = document.getElementById('app-container');
  
  if (!loginContainer || !appContainer) return;
  
  if (currentUser) {
    loginContainer.classList.add('d-none');
    appContainer.classList.remove('d-none');
    
    // Set user avatar and displays
    const initialsEl = document.getElementById('user-avatar-initials');
    const nameEl = document.getElementById('user-display-name');
    const roleEl = document.getElementById('user-display-role');
    
    if (initialsEl) initialsEl.innerText = currentUser.initials;
    if (nameEl) nameEl.innerText = currentUser.name;
    if (roleEl) {
      let roleText = 'Regular User';
      if (currentUser.role === 'admin') roleText = 'Administrator';
      else if (currentUser.role.startsWith('indenter-')) roleText = 'Indenter';
      roleEl.innerText = roleText;
    }
    
    applyRoleAccessControl();
  } else {
    loginContainer.classList.remove('d-none');
    appContainer.classList.add('d-none');
    
    const loginForm = document.getElementById('login-form');
    const demoSelect = document.getElementById('demo-account-select');
    const errorMsg = document.getElementById('login-error-msg');
    
    if (loginForm) loginForm.reset();
    if (demoSelect) demoSelect.value = '';
    if (errorMsg) errorMsg.classList.add('d-none');
  }
}

// Apply Role-Based Access Control and Menu Permissions
function applyRoleAccessControl() {
  const role = currentUser ? currentUser.role : 'user';
  
  if (role === 'admin') {
    isAdmin = true;
    currentIndenter = null;
  } else if (role === 'user') {
    isAdmin = false;
    currentIndenter = null;
  } else if (role.startsWith('indenter-')) {
    isAdmin = false;
    currentIndenter = role === 'indenter-rajesh' ? 'Rajesh Kumar' : 'Amit Patel';
  }

  // Toggle sidebar items dynamically
  document.querySelectorAll('.sidebar-item').forEach(item => {
    const pane = item.getAttribute('data-pane');
    if (pane === 'procurement' && role === 'user') {
      item.classList.add('d-none');
    } else {
      item.classList.remove('d-none');
    }
  });

  // Handle CSS Class-based toggling
  const adminOnlyElements = document.querySelectorAll('.admin-only');
  adminOnlyElements.forEach(el => {
    if (isAdmin) {
      el.classList.remove('d-none');
    } else {
      el.classList.add('d-none');
    }
  });

  const indenterOrAdminElements = document.querySelectorAll('.user-edit-procurement-only');
  indenterOrAdminElements.forEach(el => {
    if (isAdmin || currentIndenter) {
      el.classList.remove('d-none');
    } else {
      el.classList.add('d-none');
    }
  });

  // Export Procurement excel button hide for regular read-only users
  const exportProcBtn = document.getElementById('btn-export-procurement');
  if (exportProcBtn) {
    if (isAdmin || currentIndenter) {
      exportProcBtn.classList.remove('d-none');
    } else {
      exportProcBtn.classList.add('d-none');
    }
  }

  // Safety check: redirect user if they are on restricted tabs
  if (role === 'user' && activePane === 'procurement') {
    activePane = 'dashboard';
  }
}

// Initial Mock Data Seeding
const seedData = {
  manpower: [
    { id: "1", name: "Rajesh Kumar", designation: "Chief Engineer", discipline: "Electrical", installationCat: "ST", placement: "Surface Station Alpha (ST-01)", contact: "9876543210", email: "rajesh.kumar@hm.com", qualification: "B.Tech (Electrical)", remarks: "Electrical safety inspector and team lead." },
    { id: "2", name: "Sunita Sharma", designation: "Senior Executive Engineer", discipline: "Instrumentation", installationCat: "DS", placement: "Drilling Rig E-2000", contact: "9876543211", email: "sunita.sharma@hm.com", qualification: "M.Tech (Control Systems)", remarks: "Instrument calibration expert." },
    { id: "3", name: "Amit Patel", designation: "Assistant General Manager", discipline: "Mechanical", installationCat: "WS", placement: "Workover Rig W-14", contact: "9876543212", email: "amit.patel@hm.com", qualification: "B.E. (Mechanical)", remarks: "Coordinates rig maintenance." },
    { id: "4", name: "Anil Mehta", designation: "Supervisory Engineer", discipline: "Electrical", installationCat: "DS", placement: "Drilling Rig E-2000", contact: "9876543213", email: "anil.mehta@hm.com", qualification: "Diploma (Electrical)", remarks: "Supervises rig electrical distribution." },
    { id: "5", name: "Sanjay Singh", designation: "Foreman", discipline: "Mechanical", installationCat: "ST", placement: "Surface Station Beta (ST-02)", contact: "9876543214", email: "sanjay.singh@hm.com", qualification: "ITI (Fitter)", remarks: "Responsible for static equipment maintenance." },
    { id: "6", name: "Ketan Shah", designation: "Engineer", discipline: "Instrumentation", installationCat: "ST", placement: "Surface Station Alpha (ST-01)", contact: "9876543215", email: "ketan.shah@hm.com", qualification: "B.E. (IC)", remarks: "PLC/SCADA troubleshooting specialist." }
  ],
  licenses: [
    { id: "1", name: "Rajesh Kumar", designation: "Chief Engineer", licenseNumber: "ES-2022-8742", expiryDate: "2028-12-31", licenseClass: "Class A (All Voltages)", voltageLevel: "Up to 33kV", stateIssue: "Gujarat", placement: "Surface Station Alpha (ST-01)", remarks: "Chief Electrical Inspector authorized." },
    { id: "2", name: "Anil Mehta", designation: "Supervisory Engineer", licenseNumber: "ES-2021-3921", expiryDate: "2026-08-15", licenseClass: "Class B (Medium Voltage)", voltageLevel: "Up to 11kV", stateIssue: "Maharashtra", placement: "Drilling Rig E-2000", remarks: "License renewal application in process." },
    { id: "3", name: "Vikram Rathore", designation: "Electrical Foreman", licenseNumber: "ES-2018-0951", expiryDate: "2026-06-30", licenseClass: "Class B (Medium Voltage)", voltageLevel: "Up to 650V", stateIssue: "Rajasthan", placement: "Workover Rig W-14", remarks: "Urgent renewal required." }
  ],
  procurement: [
    { id: "1", section: "ST-E", caseType: "Spare", description: "Supply of 11kV HT Cable Jointing Kits for Station Transformer-1", reqDate: "2026-07-10", initDate: "2026-05-20", prNo: "100004821", purchaseGp: "GP-12", sanctionedAmount: 450000, dishaFileNo: "DF-2026-102", processBy: "Indenter", tenderNo: "T-2026-092", ola: "OLA-889", po: "PO-99231", deliveryDate: "2026-09-15", paymentStatus: "Pending", status: "PO Placed", remarks: "Critical for substation safety.", dealingOfficer: "H. S. Varma", indenter: "Rajesh Kumar" },
    { id: "2", section: "DS-M", caseType: "Service", description: "AMC for mud pump engines of Rig E-2000", reqDate: "2026-08-01", initDate: "2026-06-02", prNo: "100004905", purchaseGp: "GP-15", sanctionedAmount: 1200000, dishaFileNo: "DF-2026-143", processBy: "SCM", tenderNo: "T-2026-104", ola: "OLA-902", po: "Pending", deliveryDate: "", paymentStatus: "Pending", status: "Tendering", remarks: "Bids under technical evaluation.", dealingOfficer: "K. D. Patel", indenter: "Amit Patel" },
    { id: "3", section: "ST-I", caseType: "Store", description: "Procurement of smart temperature transmitters", reqDate: "2026-06-30", initDate: "2026-04-12", prNo: "100004755", purchaseGp: "GP-08", sanctionedAmount: 280000, dishaFileNo: "DF-2026-074", processBy: "CPD", tenderNo: "T-2026-045", ola: "OLA-762", po: "PO-98104", deliveryDate: "2026-06-25", paymentStatus: "Released", status: "Delivered", remarks: "Transmitters received, under inspection.", dealingOfficer: "V. R. Shah", indenter: "Rajesh Kumar" }
  ],
  audits: [
    { id: "1", auditDate: "2026-05-10", category: "DGMS", observation: "Double earthing not verified on the frame of HT Motor #3", severity: "Critical", recommendation: "Provide double earthing and submit certificate.", responsibility: "Electrical In-charge", targetDate: "2026-05-15", status: "Closed", actualDate: "2026-05-12", remarks: "Complied, photos uploaded to server." },
    { id: "2", auditDate: "2026-06-01", category: "OISD", observation: "Flameproof cable gland packing missing on JB-E4 in gas area", severity: "High", recommendation: "Install double compression flameproof gland.", responsibility: "Instrumentation Head", targetDate: "2026-06-10", status: "In-Progress", actualDate: "", remarks: "Material requested from warehouse." },
    { id: "3", auditDate: "2026-06-05", category: "Energy Audit", observation: "Power factor at Substation 2 found to be 0.88, below target 0.95", severity: "Medium", recommendation: "Repair/Replace faulty capacitor banks in APFC panel.", responsibility: "Electrical Maintenance Team", targetDate: "2026-06-30", status: "Open", actualDate: "", remarks: "APFC relays need recalibration." }
  ],
  installations: [
    { id: "1", category: "Surface", name: "Surface Station Alpha (ST-01)", location: "Ahmedabad Asset - Field Block A", status: "Operational", officer: "V. K. Shah", contact: "9988776655", equipment: "Gas Compressor #1 & #2, Oil-Water Separators, 11kV Substation, APFC Panel", remarks: "Primary handling station." },
    { id: "2", category: "Surface", name: "Surface Station Beta (ST-02)", location: "Ahmedabad Asset - Field Block B", status: "Operational", officer: "J. N. Vyas", contact: "9988776612", equipment: "Separators, Low-Pressure Compressors, Flare Stack, Generator Room", remarks: "Continuous operations." },
    { id: "3", category: "Drilling", name: "Drilling Rig E-2000 (DS-Rig 01)", location: "Mehsana Asset - Pad 10", status: "Under Maintenance", officer: "R. S. Negi", contact: "9988776656", equipment: "BHEL Drawworks, Top Drive, mud pumps, CAT 3512 Diesel Generators (3 nos)", remarks: "Routine 20,000 hrs engine maintenance." },
    { id: "4", category: "Workover Rig", name: "Workover Rig W-14 (WS-Rig 14)", location: "Cambay Asset - Pad 4", status: "Operational", officer: "S. P. Das", contact: "9988776657", equipment: "Well Control BOP Stack, Triplex Pump, Hydraulic Power Pack", remarks: "Deployed for well activation." }
  ],
  circulars: [
    { id: "1", refNo: "HM/CIR/2026/01", date: "2026-01-10", title: "Safety Guidelines for High Voltage Operations & Testing", authority: "Chief Safety Engineer", category: "Safety", file: "Safety_HV_Rules.pdf" },
    { id: "2", refNo: "HM/CIR/2026/04", date: "2026-04-15", title: "Revised Standard Operating Procedure for Rig Moving Operations", authority: "GM (Operations)", category: "Operations", file: "SOP_RigMove_V2.pdf" },
    { id: "3", refNo: "HM/ORDER/2026/12", date: "2026-05-30", title: "Mandatory Daily Log of FMP DPR in Digital Portal", authority: "Asset Manager", category: "Administrative", file: "Order_DPR_Portal.pdf" }
  ],
  techdocs: [
    { id: "1", docNo: "TD-E-402", title: "Maintenance & Troubleshooting Manual for BHEL HT Motors", discipline: "Electrical", category: "Equipment Manual", file: "BHEL_HT_Motor_Manual.pdf" },
    { id: "2", docNo: "TD-M-112", title: "SOP for Mud Pump Suction Valve Overhauling", discipline: "Mechanical", category: "Standard Operating Procedure (SOP)", file: "SOP_MudPump_Mech.pdf" },
    { id: "3", docNo: "TD-I-204", title: "Calibration Procedure for Smart Pressure Transmitters (Yokogawa)", discipline: "Instrumentation", category: "Standard Operating Procedure (SOP)", file: "Yokogawa_PT_Cal.pdf" }
  ],
  dpr: [
    { id: "1", date: "2026-06-15", services: "Surface", discipline: "Electrical", installation: "Surface Station Alpha (ST-01)", equipment: "HT Switchgear Relay", problem: "VCB tripping on overcurrent fault frequently", jobDesc: "Checked relay settings, cleaned control contacts, checked terminal insulation, tested breaker operations. Recommissioned successfully.", spares: "Control Fuse (2A), WD-40 Spray", persons: 3, completionDate: "2026-06-15", notificationNo: "3004812", pmOrderNo: "4001923", permitNo: "HW-7842", orderStatus: "Confirmed", jobStatus: "Completed", remarks: "Running fine now." },
    { id: "2", date: "2026-06-16", services: "Drilling", discipline: "Mechanical", installation: "Drilling Rig E-2000", equipment: "Drawworks Brake", problem: "Brake band lining worn out, poor braking response", jobDesc: "Dismantled drawworks brake guard, removed old brake bands, installed new brake lining, adjusted tension. Checked performance under load.", spares: "Drawworks Brake Band Lining (Set of 2)", persons: 4, completionDate: "2026-06-16", notificationNo: "3004834", pmOrderNo: "4001955", permitNo: "HW-7861", orderStatus: "Confirmed", jobStatus: "Completed", remarks: "Braking system tested and certified by Rig Mechanic." },
    { id: "3", date: "2026-06-16", services: "Work Over", discipline: "Instrumentation", installation: "Workover Rig W-14", equipment: "Weight Indicator", problem: "Sensator fluid leaking, pressure gauge fluctuating", jobDesc: "Identified leak at coupling, replaced sealing washer, topped up hydraulic fluid, bled air, recalibrated gauge with reference pump.", spares: "Sealing copper washer (1/2\"), Sensator fluid (200ml)", persons: 2, completionDate: "", notificationNo: "3004850", pmOrderNo: "Pending", permitNo: "CW-8921", orderStatus: "Created", jobStatus: "In Progress", remarks: "Calibration verification pending rig operations." }
  ],
  misc: [
    { id: "1", title: "Medical Expense Reimbursement Form (Excel format)", desc: "Standard template for submitting medical claim refunds.", category: "Forms", file: "Medical_Claim_Form.xlsx" },
    { id: "2", title: "Monthly Performance Review Presentation Template", desc: "PPT template for asset reviews.", category: "Templates", file: "Asset_Review_Template.pptx" },
    { id: "3", title: "OISD Checklist 189 - Safety standards for Rigs", desc: "Safety checklist reference copy.", category: "References", file: "OISD_Std_189.pdf" }
  ],
  organogram: [
    { id: "1", parentId: null, name: "V. K. Shah", designation: "General Manager (Operations)", discipline: "Operations" },
    { id: "2", parentId: "1", name: "Rajesh Kumar", designation: "Chief Engineer (Electrical)", discipline: "Electrical" },
    { id: "3", parentId: "1", name: "Amit Patel", designation: "Chief Engineer (Mechanical)", discipline: "Mechanical" },
    { id: "4", parentId: "1", name: "Sunita Sharma", designation: "Chief Engineer (Instrumentation)", discipline: "Instrumentation" },
    { id: "5", parentId: "2", name: "Anil Mehta", designation: "Supervisory Engineer (Electrical)", discipline: "Electrical" },
    { id: "6", parentId: "3", name: "Dinesh K.", designation: "Supervisory Engineer (Mechanical)", discipline: "Mechanical" },
    { id: "7", parentId: "4", name: "Ketan Shah", designation: "Engineer (Instrumentation)", discipline: "Instrumentation" }
  ]
};

// Seeding logic
function initLocalStorage() {
  if (!localStorage.getItem('hm_portal_seeded')) {
    for (const key in seedData) {
      localStorage.setItem(`hm_${key}`, JSON.stringify(seedData[key]));
    }
    localStorage.setItem('hm_portal_seeded', 'true');
  }
  
  // Load into memory
  for (const key in state) {
    const data = localStorage.getItem(`hm_${key}`);
    if (data) {
      state[key] = JSON.parse(data);
    }
  }
}

function saveToLocalStorage(key) {
  localStorage.setItem(`hm_${key}`, JSON.stringify(state[key]));
}

// Helper: Generate Unique ID
function generateId() {
  return '_' + Math.random().toString(36).substr(2, 9);
}

// Init ApexCharts variables
let procurementChart = null;
let dprChart = null;

// Renders the dashboard charts
function renderDashboardCharts() {
  // Count procurement status
  const statuses = {};
  state.procurement.forEach(p => {
    statuses[p.status] = (statuses[p.status] || 0) + 1;
  });
  
  const procLabels = Object.keys(statuses);
  const procData = Object.values(statuses);

  // Destroy previous instances if they exist
  if (procurementChart) procurementChart.destroy();
  if (dprChart) dprChart.destroy();

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColors = isDark ? '#94a3b8' : '#64748b';

  // 1. Procurement status donut chart
  const procOptions = {
    series: procData.length ? procData : [1],
    labels: procLabels.length ? procLabels : ["No Cases"],
    chart: {
      type: 'donut',
      height: 280,
      foreColor: textColors
    },
    colors: ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'],
    dataLabels: { enabled: false },
    legend: { position: 'bottom' },
    responsive: [{
      breakpoint: 480,
      options: {
        chart: { width: 250 },
        legend: { position: 'bottom' }
      }
    }]
  };
  
  procurementChart = new ApexCharts(document.querySelector("#chart-procurement"), procOptions);
  procurementChart.render();

  // 2. FMP DPR daily activity trends
  // Count operations by service type
  const serviceCounts = { Surface: 0, Drilling: 0, "Work Over": 0 };
  state.dpr.forEach(d => {
    if (serviceCounts[d.services] !== undefined) {
      serviceCounts[d.services]++;
    }
  });

  const dprOptions = {
    series: [{
      name: 'Activity Logs',
      data: [serviceCounts.Surface, serviceCounts.Drilling, serviceCounts["Work Over"]]
    }],
    chart: {
      type: 'bar',
      height: 280,
      toolbar: { show: false },
      foreColor: textColors
    },
    colors: ['#38bdf8'],
    plotOptions: {
      bar: {
        borderRadius: 4,
        horizontal: false,
        columnWidth: '45%'
      }
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ['Surface Services', 'Drilling Services', 'Work Over Services'],
    },
    yaxis: {
      title: { text: 'Number of Reports' }
    }
  };

  dprChart = new ApexCharts(document.querySelector("#chart-dpr"), dprOptions);
  dprChart.render();
}

// Refresh Dashboard Stats & KPI
function refreshDashboard() {
  // KPI Count Calculations
  document.getElementById('kpi-hr-count').innerText = state.manpower.length;
  
  const activeProcCases = state.procurement.filter(p => p.status !== 'Closed' && p.status !== 'Delivered').length;
  document.getElementById('kpi-pc-count').innerText = activeProcCases;

  const openAudits = state.audits.filter(a => a.status !== 'Closed').length;
  document.getElementById('kpi-audit-count').innerText = openAudits;

  // DPR Jobs logged today (or most recent date we have logs)
  document.getElementById('kpi-dpr-count').innerText = state.dpr.length;

  // Render recent audits
  const recentAuditsTbody = document.getElementById('dashboard-recent-audits');
  recentAuditsTbody.innerHTML = '';
  const sortedAudits = [...state.audits].sort((a, b) => new Date(b.auditDate) - new Date(a.auditDate)).slice(0, 5);
  
  if (sortedAudits.length === 0) {
    recentAuditsTbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary small">No audits logged.</td></tr>';
  } else {
    sortedAudits.forEach(audit => {
      let severityBadge = '';
      if (audit.severity === 'Critical') severityBadge = '<span class="badge bg-danger">Critical</span>';
      else if (audit.severity === 'High') severityBadge = '<span class="badge bg-warning text-dark">High</span>';
      else if (audit.severity === 'Medium') severityBadge = '<span class="badge bg-info">Medium</span>';
      else severityBadge = '<span class="badge bg-secondary">Low</span>';

      let statusBadge = audit.status === 'Closed' ? '<span class="badge bg-success">Closed</span>' : 
                          (audit.status === 'In-Progress' ? '<span class="badge bg-warning text-dark">In-Progress</span>' : '<span class="badge bg-danger">Open</span>');

      recentAuditsTbody.innerHTML += `
        <tr>
          <td class="small">${audit.auditDate}</td>
          <td class="fw-semibold small">${audit.category}</td>
          <td class="text-truncate small" style="max-width: 250px;" title="${audit.observation}">${audit.observation}</td>
          <td>${severityBadge}</td>
          <td>${statusBadge}</td>
        </tr>
      `;
    });
  }

  // Render electrical supervisory license alerts (e.g. expiring soon or expired)
  const licenseAlertsContainer = document.getElementById('license-alerts-list');
  licenseAlertsContainer.innerHTML = '';
  
  const today = new Date();
  let alertsCount = 0;
  
  state.licenses.forEach(lic => {
    const expDate = new Date(lic.expiryDate);
    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let alertClass = '';
    let statusText = '';
    
    if (diffDays < 0) {
      alertClass = 'list-group-item-danger';
      statusText = 'EXPIRED';
    } else if (diffDays <= 60) {
      alertClass = 'list-group-item-warning';
      statusText = `Expiring in ${diffDays} days`;
    }
    
    if (alertClass) {
      alertsCount++;
      licenseAlertsContainer.innerHTML += `
        <li class="list-group-item ${alertClass} d-flex justify-content-between align-items-center small py-2 px-3 border-0 rounded mb-1">
          <div>
            <div class="fw-bold">${lic.name}</div>
            <div class="text-secondary" style="font-size: 0.75rem;">${lic.licenseNumber} • Expiry: ${lic.expiryDate}</div>
          </div>
          <span class="badge bg-dark rounded-pill" style="font-size: 0.65rem;">${statusText}</span>
        </li>
      `;
    }
  });

  if (alertsCount === 0) {
    licenseAlertsContainer.innerHTML = `
      <div class="p-3 text-center text-success small">
        <i class="bi bi-check-circle-fill me-1 fs-5"></i> All licenses are valid & secure!
      </div>
    `;
  }

  // Draw/Refresh Charts
  renderDashboardCharts();
}

// Renders Organogram Tree View
function renderOrganogram() {
  const treeContainer = document.getElementById('organogram-tree');
  treeContainer.innerHTML = '';

  // Get root nodes (nodes with parentId null or empty)
  const roots = state.organogram.filter(n => !n.parentId);
  
  if (roots.length === 0) {
    treeContainer.innerHTML = '<div class="text-center text-secondary py-4">No organogram defined. Add a root node.</div>';
    return;
  }

  // Build tree HTML
  function buildTreeNodeHTML(node) {
    const children = state.organogram.filter(n => n.parentId === node.id);
    let html = `<li>`;
    
    // Actions only shown to Admin
    let actionButtons = '';
    if (isAdmin) {
      actionButtons = `
        <div class="node-actions">
          <button class="btn btn-outline-primary btn-xs py-0 px-1" onclick="addOrganogramChild('${node.id}')" title="Add subordinate" style="font-size: 0.7rem;"><i class="bi bi-plus"></i></button>
          <button class="btn btn-outline-warning btn-xs py-0 px-1" onclick="editOrganogramNode('${node.id}')" title="Edit" style="font-size: 0.7rem;"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-outline-danger btn-xs py-0 px-1" onclick="deleteOrganogramNode('${node.id}')" title="Delete" style="font-size: 0.7rem;"><i class="bi bi-trash"></i></button>
        </div>
      `;
    }

    // Assign avatar class depending on discipline
    let iconClass = 'bi-person-fill';
    if (node.discipline === 'Electrical') iconClass = 'bi-lightning-fill';
    else if (node.discipline === 'Mechanical') iconClass = 'bi-gear-fill';
    else if (node.discipline === 'Instrumentation') iconClass = 'bi-cpu-fill';

    html += `
      <div class="organogram-node">
        <div class="node-avatar">
          <i class="bi ${iconClass}"></i>
        </div>
        <div class="node-name">${node.name}</div>
        <div class="node-title">${node.designation}</div>
        ${actionButtons}
      </div>
    `;

    if (children.length > 0) {
      html += `<ul>`;
      children.forEach(child => {
        html += buildTreeNodeHTML(child);
      });
      html += `</ul>`;
    }
    
    html += `</li>`;
    return html;
  }

  // Render full tree starting from root nodes
  let rootHtml = '<ul>';
  roots.forEach(root => {
    rootHtml += buildTreeNodeHTML(root);
  });
  rootHtml += '</ul>';
  treeContainer.innerHTML = rootHtml;
}

// Organogram Actions Hooked to Global context
window.addOrganogramChild = function(parentId) {
  document.getElementById('form-organogram').reset();
  document.getElementById('organogram-node-id').value = '';
  document.getElementById('organogram-parent-id').value = parentId;
  document.getElementById('modal-organogram-title').innerText = 'Add subordinate position';
  modals.organogram.show();
};

window.editOrganogramNode = function(id) {
  const node = state.organogram.find(n => n.id === id);
  if (!node) return;
  document.getElementById('organogram-node-id').value = node.id;
  document.getElementById('organogram-parent-id').value = node.parentId || '';
  document.getElementById('organogram-name').value = node.name;
  document.getElementById('organogram-designation').value = node.designation;
  document.getElementById('organogram-discipline').value = node.discipline || '';
  document.getElementById('modal-organogram-title').innerText = 'Edit Position Details';
  modals.organogram.show();
};

window.deleteOrganogramNode = function(id) {
  if (confirm("Are you sure you want to delete this position and all its subordinate nodes?")) {
    // Find all descendants recursively
    let idsToDelete = [id];
    function getDescendants(parentId) {
      state.organogram.forEach(n => {
        if (n.parentId === parentId) {
          idsToDelete.push(n.id);
          getDescendants(n.id);
        }
      });
    }
    getDescendants(id);

    // Delete descendants and target
    state.organogram = state.organogram.filter(n => !idsToDelete.includes(n.id));
    saveToLocalStorage('organogram');
    renderOrganogram();
    refreshDashboard();
  }
};

// HR Manpower Table Renderer
function renderHRManpower() {
  const tbody = document.getElementById('hr-table-body');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('hr-search').value.toLowerCase();
  const discFilter = document.getElementById('hr-filter-discipline').value;
  const instFilter = document.getElementById('hr-filter-installation').value;

  const filtered = state.manpower.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchVal) || emp.designation.toLowerCase().includes(searchVal);
    const matchesDisc = !discFilter || emp.discipline === discFilter;
    const matchesInst = !instFilter || emp.installationCat === instFilter;
    return matchesSearch && matchesDisc && matchesInst;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" class="text-center text-secondary py-3">No matching records found.</td></tr>';
    return;
  }

  filtered.forEach((emp, index) => {
    let actions = '';
    if (isAdmin) {
      actions = `
        <div class="d-flex justify-content-end gap-1">
          <button class="btn btn-outline-warning btn-xs py-1 px-2" onclick="editHRManpower('${emp.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
          <button class="btn btn-outline-danger btn-xs py-1 px-2" onclick="deleteHRManpower('${emp.id}')" title="Delete"><i class="bi bi-trash"></i></button>
        </div>
      `;
    }

    tbody.innerHTML += `
      <tr class="small">
        <td>${index + 1}</td>
        <td class="fw-bold">${emp.name}</td>
        <td>${emp.designation}</td>
        <td><span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1">${emp.discipline}</span></td>
        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">${emp.installationCat}</span></td>
        <td>${emp.placement}</td>
        <td>${emp.contact}</td>
        <td><a href="mailto:${emp.email}" class="text-decoration-none text-info">${emp.email}</a></td>
        <td>${emp.qualification}</td>
        <td class="text-truncate" style="max-width: 150px;" title="${emp.remarks || ''}">${emp.remarks || ''}</td>
        <td class="text-end admin-only">${actions}</td>
      </tr>
    `;
  });
}

window.editHRManpower = function(id) {
  const emp = state.manpower.find(e => e.id === id);
  if (!emp) return;
  document.getElementById('hr-id').value = emp.id;
  document.getElementById('hr-name').value = emp.name;
  document.getElementById('hr-designation').value = emp.designation;
  document.getElementById('hr-discipline').value = emp.discipline;
  document.getElementById('hr-installation-cat').value = emp.installationCat;
  document.getElementById('hr-placement').value = emp.placement;
  document.getElementById('hr-contact').value = emp.contact;
  document.getElementById('hr-email').value = emp.email;
  document.getElementById('hr-qualification').value = emp.qualification;
  document.getElementById('hr-remarks').value = emp.remarks || '';
  document.getElementById('modal-hr-title').innerText = 'Edit HR Manpower Details';
  modals.hr.show();
};

window.deleteHRManpower = function(id) {
  if (confirm("Are you sure you want to delete this manpower record?")) {
    state.manpower = state.manpower.filter(e => e.id !== id);
    saveToLocalStorage('manpower');
    renderHRManpower();
    refreshDashboard();
  }
};

// Electrical License Holders Table Renderer
function renderElectricalLicense() {
  const tbody = document.getElementById('license-table-body');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('license-search').value.toLowerCase();
  const statusFilter = document.getElementById('license-filter-status').value;

  const today = new Date();

  const filtered = state.licenses.filter(lic => {
    const matchesSearch = lic.name.toLowerCase().includes(searchVal) || lic.licenseNumber.toLowerCase().includes(searchVal);
    
    // Status calc
    const expDate = new Date(lic.expiryDate);
    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let status = 'active';
    if (diffDays < 0) status = 'expired';
    else if (diffDays <= 60) status = 'expiring';
    
    const matchesStatus = !statusFilter || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="12" class="text-center text-secondary py-3">No license records found.</td></tr>';
    return;
  }

  filtered.forEach((lic, index) => {
    // Expiration badge helper
    const expDate = new Date(lic.expiryDate);
    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let statusBadge = '<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">Active</span>';
    if (diffDays < 0) {
      statusBadge = '<span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1">Expired</span>';
    } else if (diffDays <= 60) {
      statusBadge = `<span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1">Expiring soon (${diffDays}d)</span>`;
    }

    let actions = '';
    if (isAdmin) {
      actions = `
        <div class="d-flex justify-content-end gap-1">
          <button class="btn btn-outline-warning btn-xs py-1 px-2" onclick="editLicense('${lic.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
          <button class="btn btn-outline-danger btn-xs py-1 px-2" onclick="deleteLicense('${lic.id}')" title="Delete"><i class="bi bi-trash"></i></button>
        </div>
      `;
    }

    tbody.innerHTML += `
      <tr class="small">
        <td>${index + 1}</td>
        <td class="fw-bold">${lic.name}</td>
        <td>${lic.designation}</td>
        <td class="fw-semibold">${lic.licenseNumber}</td>
        <td>${lic.expiryDate}</td>
        <td>${lic.licenseClass}</td>
        <td>${lic.voltageLevel}</td>
        <td>${lic.stateIssue}</td>
        <td>${lic.placement}</td>
        <td>${statusBadge}</td>
        <td class="text-truncate" style="max-width: 150px;" title="${lic.remarks || ''}">${lic.remarks || ''}</td>
        <td class="text-end admin-only">${actions}</td>
      </tr>
    `;
  });
}

window.editLicense = function(id) {
  const lic = state.licenses.find(l => l.id === id);
  if (!lic) return;
  document.getElementById('license-id').value = lic.id;
  document.getElementById('license-name').value = lic.name;
  document.getElementById('license-designation').value = lic.designation;
  document.getElementById('license-number').value = lic.licenseNumber;
  document.getElementById('license-expiry').value = lic.expiryDate;
  document.getElementById('license-class').value = lic.licenseClass;
  document.getElementById('license-voltage').value = lic.voltageLevel;
  document.getElementById('license-state').value = lic.stateIssue;
  document.getElementById('license-placement').value = lic.placement;
  document.getElementById('license-remarks').value = lic.remarks || '';
  document.getElementById('modal-license-title').innerText = 'Edit License Holder Details';
  modals.license.show();
};

window.deleteLicense = function(id) {
  if (confirm("Are you sure you want to delete this electrical license holder?")) {
    state.licenses = state.licenses.filter(l => l.id !== id);
    saveToLocalStorage('licenses');
    renderElectricalLicense();
    refreshDashboard();
  }
};

// Procurement (P&C) Table Renderer
function renderProcurement() {
  const tbody = document.getElementById('procurement-table-body');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('procurement-search').value.toLowerCase();
  const sectionFilter = document.getElementById('procurement-filter-section').value;
  const typeFilter = document.getElementById('procurement-filter-type').value;
  const statusFilter = document.getElementById('procurement-filter-status').value;

  // Render warning message about current user role permissions
  const roleDescEl = document.getElementById('procurement-role-desc');
  if (isAdmin) {
    roleDescEl.innerHTML = `<strong>Admin Mode:</strong> Full editing capability. Can add, edit, and delete all cases. Downloads all cases in Excel format.`;
  } else if (currentIndenter) {
    roleDescEl.innerHTML = `<strong>Indenter Mode (${currentIndenter}):</strong> You can add cases and edit only your own registered cases. Excel download outputs only your cases.`;
  } else {
    roleDescEl.innerHTML = `<strong>Regular User Mode:</strong> Read-only view. Unable to create or modify cases. Excel download is disabled/hidden.`;
  }

  // Filter out cases
  const filtered = state.procurement.filter(p => {
    const matchesSearch = p.description.toLowerCase().includes(searchVal) || p.prNo.toLowerCase().includes(searchVal) || (p.tenderNo && p.tenderNo.toLowerCase().includes(searchVal));
    const matchesSection = !sectionFilter || p.section === sectionFilter;
    const matchesType = !typeFilter || p.caseType === typeFilter;
    const matchesStatus = !statusFilter || p.status === statusFilter;
    
    // Check indenter role restrictions - an indenter can only see their own cases
    const matchesIndenter = isAdmin || (currentIndenter && p.indenter === currentIndenter);
    
    return matchesSearch && matchesSection && matchesType && matchesStatus && matchesIndenter;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="21" class="text-center text-secondary py-3">No procurement cases found.</td></tr>';
    return;
  }

  filtered.forEach((p, index) => {
    // Actions button rule
    let actions = '';
    const isOwner = currentIndenter && p.indenter === currentIndenter;
    
    if (isAdmin || isOwner) {
      actions = `
        <div class="d-flex justify-content-end gap-1">
          <button class="btn btn-outline-warning btn-xs py-1 px-2" onclick="editProcurement('${p.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
          ${isAdmin ? `<button class="btn btn-outline-danger btn-xs py-1 px-2" onclick="deleteProcurement('${p.id}')" title="Delete"><i class="bi bi-trash"></i></button>` : ''}
        </div>
      `;
    }

    let statusBadge = '';
    if (p.status === 'Closed') statusBadge = '<span class="badge bg-success">Closed</span>';
    else if (p.status === 'Delivered') statusBadge = '<span class="badge bg-info">Delivered</span>';
    else if (p.status === 'PO Placed') statusBadge = '<span class="badge bg-primary">PO Placed</span>';
    else if (p.status === 'Tendering') statusBadge = '<span class="badge bg-warning text-dark">Tendering</span>';
    else statusBadge = '<span class="badge bg-secondary">Initiated</span>';

    tbody.innerHTML += `
      <tr class="small">
        <td>${index + 1}</td>
        <td><span class="badge bg-secondary-subtle text-secondary px-2 py-1">${p.section}</span></td>
        <td>${p.caseType}</td>
        <td class="text-wrap" style="max-width: 250px;">${p.description}</td>
        <td class="small">${p.reqDate}</td>
        <td class="small">${p.initDate}</td>
        <td class="fw-semibold">${p.prNo}</td>
        <td>${p.purchaseGp}</td>
        <td class="fw-bold">${p.sanctionedAmount.toLocaleString('en-IN')}</td>
        <td>${p.dishaFileNo}</td>
        <td><span class="badge bg-light text-dark border px-2 py-1">${p.processBy}</span></td>
        <td>${p.tenderNo || '-'}</td>
        <td>${p.ola || '-'}</td>
        <td>${p.po || '-'}</td>
        <td class="small">${p.deliveryDate || '-'}</td>
        <td>${p.paymentStatus || '-'}</td>
        <td>${statusBadge}</td>
        <td>${p.dealingOfficer}</td>
        <td class="fw-semibold text-info">${p.indenter}</td>
        <td class="text-truncate" style="max-width: 120px;" title="${p.remarks || ''}">${p.remarks || ''}</td>
        <td class="text-end user-edit-procurement-only">${actions}</td>
      </tr>
    `;
  });
}

window.editProcurement = function(id) {
  const p = state.procurement.find(item => item.id === id);
  if (!p) return;
  
  // Set modal fields
  document.getElementById('procurement-id').value = p.id;
  document.getElementById('procurement-section').value = p.section;
  document.getElementById('procurement-type').value = p.caseType;
  document.getElementById('procurement-desc').value = p.description;
  document.getElementById('procurement-req-date').value = p.reqDate;
  document.getElementById('procurement-init-date').value = p.initDate;
  document.getElementById('procurement-pr').value = p.prNo;
  document.getElementById('procurement-gp').value = p.purchaseGp;
  document.getElementById('procurement-amount').value = p.sanctionedAmount;
  document.getElementById('procurement-disha').value = p.dishaFileNo;
  document.getElementById('procurement-process').value = p.processBy;
  document.getElementById('procurement-tender').value = p.tenderNo || '';
  document.getElementById('procurement-ola').value = p.ola || '';
  document.getElementById('procurement-po').value = p.po || '';
  document.getElementById('procurement-delivery').value = p.deliveryDate || '';
  document.getElementById('procurement-payment').value = p.paymentStatus || '';
  document.getElementById('procurement-status').value = p.status;
  document.getElementById('procurement-officer').value = p.dealingOfficer;
  document.getElementById('procurement-remarks').value = p.remarks || '';
  document.getElementById('procurement-indenter').value = p.indenter;
  
  // Indenter Override display
  const indenterDisplay = document.getElementById('procurement-indenter-display');
  indenterDisplay.value = p.indenter;
  if (isAdmin) {
    indenterDisplay.removeAttribute('readonly');
  } else {
    indenterDisplay.setAttribute('readonly', 'true');
  }

  document.getElementById('modal-procurement-title').innerText = 'Modify Procurement Case';
  modals.procurement.show();
};

window.deleteProcurement = function(id) {
  if (confirm("Are you sure you want to delete this procurement case?")) {
    state.procurement = state.procurement.filter(p => p.id !== id);
    saveToLocalStorage('procurement');
    renderProcurement();
    refreshDashboard();
  }
};

// Audit Observations Table Renderer
function renderAudits() {
  const tbody = document.getElementById('audit-table-body');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('audit-search').value.toLowerCase();
  const catFilter = document.getElementById('audit-filter-category').value;
  const statusFilter = document.getElementById('audit-filter-status').value;

  const filtered = state.audits.filter(a => {
    const matchesSearch = a.observation.toLowerCase().includes(searchVal) || a.responsibility.toLowerCase().includes(searchVal);
    const matchesCat = !catFilter || a.category === catFilter;
    const matchesStatus = !statusFilter || a.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="12" class="text-center text-secondary py-3">No audit observations found.</td></tr>';
    return;
  }

  filtered.forEach((a, index) => {
    let actions = '';
    if (isAdmin) {
      actions = `
        <div class="d-flex justify-content-end gap-1">
          <button class="btn btn-outline-warning btn-xs py-1 px-2" onclick="editAudit('${a.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
          <button class="btn btn-outline-danger btn-xs py-1 px-2" onclick="deleteAudit('${a.id}')" title="Delete"><i class="bi bi-trash"></i></button>
        </div>
      `;
    }

    let severityBadge = '';
    if (a.severity === 'Critical') severityBadge = '<span class="badge bg-danger">Critical</span>';
    else if (a.severity === 'High') severityBadge = '<span class="badge bg-warning text-dark">High</span>';
    else if (a.severity === 'Medium') severityBadge = '<span class="badge bg-info">Medium</span>';
    else severityBadge = '<span class="badge bg-secondary">Low</span>';

    let statusBadge = a.status === 'Closed' ? '<span class="badge bg-success">Closed</span>' : 
                      (a.status === 'In-Progress' ? '<span class="badge bg-warning text-dark">In-Progress</span>' : '<span class="badge bg-danger">Open</span>');

    tbody.innerHTML += `
      <tr class="small">
        <td>${index + 1}</td>
        <td class="small">${a.auditDate}</td>
        <td class="fw-semibold">${a.category}</td>
        <td class="text-wrap" style="max-width: 250px;">${a.observation}</td>
        <td>${severityBadge}</td>
        <td class="text-wrap" style="max-width: 200px;">${a.recommendation}</td>
        <td>${a.responsibility}</td>
        <td class="small">${a.targetDate}</td>
        <td>${statusBadge}</td>
        <td class="small">${a.actualDate || '-'}</td>
        <td class="text-truncate" style="max-width: 120px;" title="${a.remarks || ''}">${a.remarks || ''}</td>
        <td class="text-end admin-only">${actions}</td>
      </tr>
    `;
  });
}

window.editAudit = function(id) {
  const a = state.audits.find(item => item.id === id);
  if (!a) return;
  document.getElementById('audit-id').value = a.id;
  document.getElementById('audit-date').value = a.auditDate;
  document.getElementById('audit-category').value = a.category;
  document.getElementById('audit-observation').value = a.observation;
  document.getElementById('audit-severity').value = a.severity;
  document.getElementById('audit-recommendation').value = a.recommendation;
  document.getElementById('audit-responsibility').value = a.responsibility;
  document.getElementById('audit-target-date').value = a.targetDate;
  document.getElementById('audit-status').value = a.status;
  document.getElementById('audit-actual-date').value = a.actualDate || '';
  document.getElementById('audit-remarks').value = a.remarks || '';
  document.getElementById('modal-audit-title').innerText = 'Modify Audit Observation';
  modals.audit.show();
};

window.deleteAudit = function(id) {
  if (confirm("Are you sure you want to delete this audit observation?")) {
    state.audits = state.audits.filter(a => a.id !== id);
    saveToLocalStorage('audits');
    renderAudits();
    refreshDashboard();
  }
};

// Installation Details Table Renderer
function renderInstallations() {
  const tbody = document.getElementById('installation-table-body');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('installation-search').value.toLowerCase();
  const statusFilter = document.getElementById('installation-filter-status').value;

  const filtered = state.installations.filter(inst => {
    // Categorization filter based on subtab
    const matchesCat = inst.category === activeInstallationTab;
    const matchesSearch = inst.name.toLowerCase().includes(searchVal) || inst.location.toLowerCase().includes(searchVal) || inst.officer.toLowerCase().includes(searchVal);
    const matchesStatus = !statusFilter || inst.status === statusFilter;
    return matchesCat && matchesSearch && matchesStatus;
  });

  document.getElementById('installation-card-title').innerText = `${activeInstallationTab} Details Directory`;

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="text-center text-secondary py-3">No installations found under this category.</td></tr>';
    return;
  }

  filtered.forEach((inst, index) => {
    let actions = '';
    if (isAdmin) {
      actions = `
        <div class="d-flex justify-content-end gap-1">
          <button class="btn btn-outline-warning btn-xs py-1 px-2" onclick="editInstallation('${inst.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
          <button class="btn btn-outline-danger btn-xs py-1 px-2" onclick="deleteInstallation('${inst.id}')" title="Delete"><i class="bi bi-trash"></i></button>
        </div>
      `;
    }

    let statusBadge = '';
    if (inst.status === 'Operational') statusBadge = '<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">Operational</span>';
    else if (inst.status === 'Idle') statusBadge = '<span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1">Idle</span>';
    else if (inst.status === 'Under Maintenance') statusBadge = '<span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1">Under Maintenance</span>';
    else statusBadge = '<span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1">Decommissioned</span>';

    tbody.innerHTML += `
      <tr class="small">
        <td>${index + 1}</td>
        <td class="fw-bold text-gradient">${inst.name}</td>
        <td>${inst.location}</td>
        <td>${statusBadge}</td>
        <td>${inst.officer}</td>
        <td>${inst.contact}</td>
        <td class="text-wrap" style="max-width: 250px;">${inst.equipment}</td>
        <td class="text-truncate" style="max-width: 150px;" title="${inst.remarks || ''}">${inst.remarks || ''}</td>
        <td class="text-end admin-only">${actions}</td>
      </tr>
    `;
  });
}

window.editInstallation = function(id) {
  const inst = state.installations.find(item => item.id === id);
  if (!inst) return;
  document.getElementById('installation-id').value = inst.id;
  document.getElementById('installation-category').value = inst.category;
  document.getElementById('installation-name').value = inst.name;
  document.getElementById('installation-location').value = inst.location;
  document.getElementById('installation-status').value = inst.status;
  document.getElementById('installation-officer').value = inst.officer;
  document.getElementById('installation-contact').value = inst.contact;
  document.getElementById('installation-equipment').value = inst.equipment;
  document.getElementById('installation-remarks').value = inst.remarks || '';
  document.getElementById('modal-installation-title').innerText = `Modify ${inst.category} Details`;
  modals.installation.show();
};

window.deleteInstallation = function(id) {
  if (confirm("Are you sure you want to delete this installation details record?")) {
    state.installations = state.installations.filter(item => item.id !== id);
    saveToLocalStorage('installations');
    renderInstallations();
    refreshDashboard();
  }
};

// Document Render Helper (handles Internal Circulars, Tech Docs, Miscellanies)
function renderDocuments(type) {
  let container, searchVal, dataList, filterDisc;
  
  if (type === 'circular') {
    container = document.getElementById('circulars-list-container');
    searchVal = document.getElementById('circular-search').value.toLowerCase();
    dataList = state.circulars;
  } else if (type === 'techdoc') {
    container = document.getElementById('tech-docs-list-container');
    searchVal = document.getElementById('tech-docs-search').value.toLowerCase();
    filterDisc = document.getElementById('tech-docs-filter-discipline').value;
    dataList = state.techdocs;
  } else {
    container = document.getElementById('misc-list-container');
    searchVal = document.getElementById('misc-search').value.toLowerCase();
    dataList = state.misc;
  }

  container.innerHTML = '';

  const filtered = dataList.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchVal) || (doc.refNo && doc.refNo.toLowerCase().includes(searchVal)) || (doc.docNo && doc.docNo.toLowerCase().includes(searchVal));
    const matchesDisc = !filterDisc || doc.discipline === filterDisc;
    return matchesSearch && matchesDisc;
  });

  if (filtered.length === 0) {
    container.innerHTML = '<div class="text-center text-secondary py-4 small">No documents found.</div>';
    return;
  }

  filtered.forEach(doc => {
    let metaText = '';
    let iconClass = 'bi-file-earmark-pdf-fill';
    
    if (type === 'circular') {
      metaText = `Ref No: ${doc.refNo} • Date: ${doc.date} • Issued By: ${doc.authority} • Category: ${doc.category}`;
    } else if (type === 'techdoc') {
      metaText = `Doc No: ${doc.docNo} • Discipline: ${doc.discipline} • Category: ${doc.category}`;
      iconClass = 'bi-file-earmark-medical-fill';
    } else {
      metaText = `Category: ${doc.category} • ${doc.desc}`;
      iconClass = doc.file.endsWith('.xlsx') ? 'bi-file-earmark-excel-fill' : 'bi-file-earmark-pdf-fill';
    }

    let adminActions = '';
    if (isAdmin) {
      adminActions = `
        <div class="d-flex gap-1 me-2">
          <button class="btn btn-outline-warning btn-xs py-1 px-2" onclick="editDocument('${type}', '${doc.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
          <button class="btn btn-outline-danger btn-xs py-1 px-2" onclick="deleteDocument('${type}', '${doc.id}')" title="Delete"><i class="bi bi-trash"></i></button>
        </div>
      `;
    }

    container.innerHTML += `
      <div class="doc-card">
        <div class="doc-info">
          <i class="bi ${iconClass} doc-icon"></i>
          <div>
            <div class="doc-title">${doc.title}</div>
            <div class="doc-meta">${metaText}</div>
          </div>
        </div>
        <div class="d-flex align-items-center">
          ${adminActions}
          <button class="btn btn-outline-primary btn-sm" onclick="simulateDownload('${doc.file}')">
            <i class="bi bi-download"></i> Download
          </button>
        </div>
      </div>
    `;
  });
}

// Simulated Download Trigger
window.simulateDownload = function(filename) {
  alert(`Simulating download of file: ${filename}\nIn a live server, this request will fetch the file attachment directly.`);
};

window.editDocument = function(type, id) {
  let doc, titleText;
  document.getElementById('form-document').reset();
  
  // Toggle visibility of fields based on context
  document.getElementById('fields-circular-only').classList.add('d-none');
  document.getElementById('fields-techdoc-only').classList.add('d-none');
  document.getElementById('fields-misc-only').classList.add('d-none');

  if (type === 'circular') {
    doc = state.circulars.find(d => d.id === id);
    titleText = 'Edit Internal Circular';
    document.getElementById('fields-circular-only').classList.remove('d-none');
    
    // Fill fields
    document.getElementById('doc-ref-no').value = doc.refNo;
    document.getElementById('doc-issue-date').value = doc.date;
    document.getElementById('doc-authority').value = doc.authority;
    document.getElementById('doc-circular-category').value = doc.category;
  } else if (type === 'techdoc') {
    doc = state.techdocs.find(d => d.id === id);
    titleText = 'Edit Technical Document';
    document.getElementById('fields-techdoc-only').classList.remove('d-none');

    // Fill fields
    document.getElementById('doc-number-field').value = doc.docNo;
    document.getElementById('doc-tech-discipline').value = doc.discipline;
    document.getElementById('doc-tech-category').value = doc.category;
  } else {
    doc = state.misc.find(d => d.id === id);
    titleText = 'Edit Miscellaneous Item';
    document.getElementById('fields-misc-only').classList.remove('d-none');

    // Fill fields
    document.getElementById('doc-misc-desc').value = doc.desc;
    document.getElementById('doc-misc-category').value = doc.category;
  }

  document.getElementById('doc-id').value = doc.id;
  document.getElementById('doc-type-context').value = type;
  document.getElementById('doc-title-field').value = doc.title;
  document.getElementById('modal-document-title').innerText = titleText;
  
  modals.document.show();
};

window.deleteDocument = function(type, id) {
  if (confirm("Are you sure you want to delete this document from the archive?")) {
    if (type === 'circular') {
      state.circulars = state.circulars.filter(d => d.id !== id);
      saveToLocalStorage('circulars');
    } else if (type === 'techdoc') {
      state.techdocs = state.techdocs.filter(d => d.id !== id);
      saveToLocalStorage('techdocs');
    } else {
      state.misc = state.misc.filter(d => d.id !== id);
      saveToLocalStorage('misc');
    }
    renderDocuments(type);
    refreshDashboard();
  }
};

// FMP DPR Table Renderer (Daily Progress Activity Reports)
function renderFMPDPR() {
  const tbody = document.getElementById('dpr-table-body');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('dpr-search').value.toLowerCase();
  const serviceFilter = document.getElementById('dpr-filter-service').value;
  const discFilter = document.getElementById('dpr-filter-discipline').value;

  const filtered = state.dpr.filter(log => {
    const matchesSearch = log.problem.toLowerCase().includes(searchVal) || log.jobDesc.toLowerCase().includes(searchVal) || log.installation.toLowerCase().includes(searchVal) || log.equipment.toLowerCase().includes(searchVal);
    const matchesService = !serviceFilter || log.services === serviceFilter;
    const matchesDisc = !discFilter || log.discipline === discFilter;
    return matchesSearch && matchesService && matchesDisc;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="18" class="text-center text-secondary py-3">No activity logs found matching the filters.</td></tr>';
    return;
  }

  filtered.forEach((log, index) => {
    let actions = '';
    if (isAdmin) {
      actions = `
        <div class="d-flex justify-content-end gap-1">
          <button class="btn btn-outline-warning btn-xs py-1 px-2" onclick="editFMPDPR('${log.id}')" title="Edit"><i class="bi bi-pencil-square"></i></button>
          <button class="btn btn-outline-danger btn-xs py-1 px-2" onclick="deleteFMPDPR('${log.id}')" title="Delete"><i class="bi bi-trash"></i></button>
        </div>
      `;
    }

    let statusBadge = log.jobStatus === 'Completed' ? '<span class="badge bg-success">Completed</span>' : 
                      (log.jobStatus === 'In Progress' ? '<span class="badge bg-warning text-dark">In Progress</span>' : '<span class="badge bg-danger">Pending</span>');

    tbody.innerHTML += `
      <tr class="small">
        <td>${index + 1}</td>
        <td class="small fw-semibold">${log.date}</td>
        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">${log.services}</span></td>
        <td><span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1">${log.discipline}</span></td>
        <td class="fw-bold">${log.installation}</td>
        <td>${log.equipment}</td>
        <td class="text-wrap" style="max-width: 250px;">${log.problem}</td>
        <td class="text-wrap" style="max-width: 300px;">${log.jobDesc}</td>
        <td class="text-wrap" style="max-width: 150px;">${log.spares || '-'}</td>
        <td class="text-center fw-semibold">${log.persons}</td>
        <td class="small">${log.completionDate || '-'}</td>
        <td class="fw-mono">${log.notificationNo || '-'}</td>
        <td class="fw-mono">${log.pmOrderNo || '-'}</td>
        <td class="fw-mono">${log.permitNo || '-'}</td>
        <td>${log.orderStatus || '-'}</td>
        <td>${statusBadge}</td>
        <td class="text-truncate" style="max-width: 120px;" title="${log.remarks || ''}">${log.remarks || ''}</td>
        <td class="text-end admin-only">${actions}</td>
      </tr>
    `;
  });
}

window.editFMPDPR = function(id) {
  const log = state.dpr.find(item => item.id === id);
  if (!log) return;
  document.getElementById('dpr-id').value = log.id;
  document.getElementById('dpr-date').value = log.date;
  document.getElementById('dpr-service').value = log.services;
  document.getElementById('dpr-discipline').value = log.discipline;
  document.getElementById('dpr-installation').value = log.installation;
  document.getElementById('dpr-equipment').value = log.equipment;
  document.getElementById('dpr-problem').value = log.problem;
  document.getElementById('dpr-job-desc').value = log.jobDesc;
  document.getElementById('dpr-spares').value = log.spares || '';
  document.getElementById('dpr-persons').value = log.persons;
  document.getElementById('dpr-completion').value = log.completionDate || '';
  document.getElementById('dpr-notification').value = log.notificationNo || '';
  document.getElementById('dpr-pm-order').value = log.pmOrderNo || '';
  document.getElementById('dpr-permit').value = log.permitNo || '';
  document.getElementById('dpr-order-status').value = log.orderStatus || '';
  document.getElementById('dpr-job-status').value = log.jobStatus;
  document.getElementById('dpr-remarks').value = log.remarks || '';
  document.getElementById('modal-dpr-title').innerText = 'Modify Daily Activity Log';
  modals.dpr.show();
};

window.deleteFMPDPR = function(id) {
  if (confirm("Are you sure you want to delete this FMP DPR activity log?")) {
    state.dpr = state.dpr.filter(item => item.id !== id);
    saveToLocalStorage('dpr');
    renderFMPDPR();
    refreshDashboard();
  }
};

// Excel Export Functions (uses SheetJS library)
function exportProcurementToExcel() {
  let exportData = [];
  
  // Filter based on role download permissions
  const rawList = isAdmin ? state.procurement : state.procurement.filter(p => p.indenter === currentIndenter);
  
  if (rawList.length === 0) {
    alert("No records to export.");
    return;
  }

  rawList.forEach((p, idx) => {
    exportData.push({
      "S/N": idx + 1,
      "Section": p.section,
      "Case Type": p.caseType,
      "Description of Case": p.description,
      "Requirement Date": p.reqDate,
      "Case Initiated": p.initDate,
      "PR No": p.prNo,
      "Purchase GP (PR)": p.purchaseGp,
      "Sanctioned Amount": p.sanctionedAmount,
      "Disha File No.": p.dishaFileNo,
      "Process By": p.processBy,
      "Tender No": p.tenderNo || '',
      "OLA": p.ola || '',
      "PO": p.po || '',
      "Date of Delivery": p.deliveryDate || '',
      "Payment Status": p.paymentStatus || '',
      "Status": p.status,
      "Dealing Officer": p.dealingOfficer,
      "Indenter": p.indenter,
      "Remarks": p.remarks || ''
    });
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "P&C Cases");
  
  // File download naming
  const filename = isAdmin ? "Procurement_Cases_All.xlsx" : `Procurement_Cases_${currentIndenter.replace(" ", "_")}.xlsx`;
  XLSX.writeFile(workbook, filename);
}

function exportDPRToExcel() {
  let exportData = [];
  
  if (state.dpr.length === 0) {
    alert("No records to export.");
    return;
  }

  state.dpr.forEach((log, idx) => {
    exportData.push({
      "Sl. No.": idx + 1,
      "Date": log.date,
      "Services (Surface/Drilling/Work Over)": log.services,
      "Discipline (Electrical/Mechanical/Instt)": log.discipline,
      "Installation/Rig": log.installation,
      "Equipment": log.equipment,
      "Problem Reported": log.problem,
      "Job Description": log.jobDesc,
      "Spares Consumed": log.spares || '',
      "No of Persons": log.persons,
      "Date of Completion": log.completionDate || '',
      "Notification No": log.notificationNo || '',
      "PM Order No.": log.pmOrderNo || '',
      "HW/CW Permit No.": log.permitNo || '',
      "Order Status": log.orderStatus || '',
      "Job Status": log.jobStatus,
      "Remarks": log.remarks || ''
    });
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Activity Log");
  XLSX.writeFile(workbook, "FMP_Activity_Tracker.xlsx");
}

// Navigates and shows requested Pane/Tab
function showPane(paneName) {
  activePane = paneName;
  
  // Update sidebar menu items UI
  document.querySelectorAll('.sidebar-item').forEach(item => {
    if (item.getAttribute('data-pane') === paneName) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Hide all content areas
  document.querySelectorAll('.pane-content').forEach(pane => {
    pane.classList.add('d-none');
  });

  // Show selected content
  const targetPane = document.getElementById(`pane-${paneName}`);
  if (targetPane) {
    targetPane.classList.remove('d-none');
  }

  // Update navbar title
  const formattedTitle = paneName
    .replace('-', ' ')
    .replace('dpr', 'DPR (Activity Tracker)')
    .replace('pc', 'P&C')
    .replace('hr', 'HR')
    .replace('docs', 'Documents')
    .replace(/\b\w/g, c => c.toUpperCase());
    
  document.getElementById('page-title').innerText = formattedTitle;

  // Contextual rendering/initialization on page load
  if (paneName === 'dashboard') {
    refreshDashboard();
  } else if (paneName === 'organogram') {
    renderOrganogram();
  } else if (paneName === 'hr-manpower') {
    renderHRManpower();
  } else if (paneName === 'electrical-license') {
    renderElectricalLicense();
  } else if (paneName === 'procurement') {
    renderProcurement();
  } else if (paneName === 'audit-observation') {
    renderAudits();
  } else if (paneName === 'installation-details') {
    renderInstallations();
  } else if (paneName === 'internal-circular') {
    renderDocuments('circular');
  } else if (paneName === 'technical-docs') {
    renderDocuments('techdoc');
  } else if (paneName === 'fmp-dpr') {
    renderFMPDPR();
  } else if (paneName === 'miscellanies') {
    renderDocuments('misc');
  }
}

// Simulation helper remapped to update access control rules
function applyRoleSimulation(role) {
  applyRoleAccessControl();
}

// Bulk Import State and Parser Functions
let activeImportSection = null;

window.triggerBulkImport = function(section) {
  if (section === 'procurement' && !isAdmin && !currentIndenter) {
    alert("You do not have permission to import procurement cases.");
    return;
  }
  
  activeImportSection = section;
  const fileInput = document.getElementById('bulk-import-input');
  if (fileInput) {
    fileInput.value = ''; // Reset
    fileInput.click();
  }
};

window.downloadImportSample = function(section) {
  let headers = [];
  let sampleData = {};
  let filename = "";

  if (section === 'manpower') {
    headers = ["Employee Name", "Designation", "Discipline", "Installation Category", "Specific Placement", "Contact Number", "Email", "Qualifications", "Remarks"];
    sampleData = {
      "Employee Name": "John Doe",
      "Designation": "Assistant Engineer",
      "Discipline": "Electrical",
      "Installation Category": "FMP",
      "Specific Placement": "FMP-01",
      "Contact Number": "9876543210",
      "Email": "john.doe@example.com",
      "Qualifications": "B.Tech Electrical",
      "Remarks": "Primary contact for FMP-01"
    };
    filename = "Sample_Manpower_Import.xlsx";
  } else if (section === 'licenses') {
    headers = ["Holder Name", "Designation", "License Number", "Expiry Date", "Class of License", "Authorized Voltage Level", "State of Issue", "Current Placement", "Remarks"];
    sampleData = {
      "Holder Name": "Amit Patel",
      "Designation": "Superintendent",
      "License Number": "EL-4821",
      "Expiry Date": "2027-12-31",
      "Class of License": "Class A",
      "Authorized Voltage Level": "Up to 33kV",
      "State of Issue": "Gujarat",
      "Current Placement": "DS-Rig 3",
      "Remarks": "License verified by HSE"
    };
    filename = "Sample_License_Import.xlsx";
  } else if (section === 'procurement') {
    headers = ["Section", "Case Type", "Description of Case", "Requirement Date", "Initiation Date", "PR No", "Purchase GP", "Sanctioned Amount", "Disha File No", "Process By", "Tender No", "OLA", "PO Details", "Date of Delivery", "Payment Status", "Status", "Dealing Officer", "Indenter", "Remarks"];
    sampleData = {
      "Section": "ST-E",
      "Case Type": "Service",
      "Description of Case": "Overhauling of 500kVA Generator",
      "Requirement Date": "2026-07-01",
      "Initiation Date": "2026-06-15",
      "PR No": "100004821",
      "Purchase GP": "GP-03",
      "Sanctioned Amount": 450000,
      "Disha File No": "DF-892",
      "Process By": "Indenter",
      "Tender No": "T-8472",
      "OLA": "OLA-33",
      "PO Details": "PO-991",
      "Date of Delivery": "2026-08-15",
      "Payment Status": "Pending",
      "Status": "Initiated",
      "Dealing Officer": "S. K. Sharma",
      "Indenter": "Rajesh Kumar",
      "Remarks": "Urgent requirement"
    };
    filename = "Sample_Procurement_Import.xlsx";
  } else if (section === 'audits') {
    headers = ["Audit Date", "Category", "Observation Details", "Severity", "Recommendation", "Responsibility", "Target Date", "Compliance Status", "Actual Compliance Date", "Remarks"];
    sampleData = {
      "Audit Date": "2026-05-10",
      "Category": "DGMS",
      "Observation Details": "Earthing connection loose at Generator #2",
      "Severity": "High",
      "Recommendation": "Tighten earthing and check resistance",
      "Responsibility": "Electrical In-charge",
      "Target Date": "2026-06-10",
      "Compliance Status": "Open",
      "Actual Compliance Date": "",
      "Remarks": "To be completed during planned shutdown"
    };
    filename = "Sample_Audit_Import.xlsx";
  } else if (section === 'installations') {
    headers = ["Name/Rig", "Location / Block", "Operational Status", "In-Charge Officer", "Contact Info", "Major Equipment", "Remarks"];
    sampleData = {
      "Name/Rig": "ST-01",
      "Location / Block": "Assam Block",
      "Operational Status": "Operational",
      "In-Charge Officer": "M. K. Das",
      "Contact Info": "9876543211",
      "Major Equipment": "Separator Tanks, Compressor, Valves",
      "Remarks": "All systems nominal"
    };
    filename = "Sample_Installation_Import.xlsx";
  } else if (section === 'dpr') {
    headers = ["Date", "Services", "Discipline", "Installation/Rig", "Equipment", "Problem Reported", "Job Description", "Spares Consumed", "No of Persons", "Date of Completion", "Notification No", "PM Order No", "Permit No", "Order Status", "Job Status", "Remarks"];
    sampleData = {
      "Date": "2026-06-16",
      "Services": "Surface",
      "Discipline": "Electrical",
      "Installation/Rig": "ST-01",
      "Equipment": "Generator #1",
      "Problem Reported": "Starter motor failure",
      "Job Description": "Replaced starter motor solenoid and tested",
      "Spares Consumed": "Solenoid kit, Cable ties",
      "No of Persons": 2,
      "Date of Completion": "2026-06-16",
      "Notification No": "1004821",
      "PM Order No": "2008472",
      "Permit No": "P-8471",
      "Order Status": "Confirmed",
      "Job Status": "Completed",
      "Remarks": "Generator running okay now"
    };
    filename = "Sample_DPR_Import.xlsx";
  } else {
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet([sampleData], { header: headers });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
  XLSX.writeFile(workbook, filename);
};

function handleBulkImportFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  
  reader.onload = function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array', cellDates: true });
      
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const rawRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
      
      if (rawRows.length === 0) {
        alert("The selected file is empty or could not be read.");
        return;
      }
      
      let importCount = 0;
      
      function parseDateString(val) {
        if (!val) return '';
        if (val instanceof Date) {
          return val.toISOString().split('T')[0];
        }
        const d = new Date(val);
        if (!isNaN(d.getTime())) {
          return d.toISOString().split('T')[0];
        }
        return String(val);
      }
      
      function getRowValueByMappedKey(row, keyMappings) {
        const rowKeys = Object.keys(row);
        for (const mapping of keyMappings) {
          const normMapping = mapping.toLowerCase().replace(/[^a-z0-9]/g, '');
          for (const rKey of rowKeys) {
            const normRKey = rKey.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (normRKey === normMapping) {
              return row[rKey];
            }
          }
        }
        return undefined;
      }

      if (activeImportSection === 'manpower') {
        const listToPush = [];
        rawRows.forEach(row => {
          const name = getRowValueByMappedKey(row, ['name', 'employee name', 'fullname']) || '';
          if (!name) return;
          
          const designation = getRowValueByMappedKey(row, ['designation', 'post', 'title']) || '';
          const discipline = getRowValueByMappedKey(row, ['discipline', 'section', 'branch']) || 'Electrical';
          const installationCat = getRowValueByMappedKey(row, ['installation category', 'service category', 'category', 'installationcat']) || 'FMP';
          const placement = getRowValueByMappedKey(row, ['placement', 'installation', 'specific placement']) || '';
          const contact = getRowValueByMappedKey(row, ['contact', 'phone', 'contact number', 'mobile']) || '';
          const email = getRowValueByMappedKey(row, ['email', 'email address', 'mail']) || '';
          const qualification = getRowValueByMappedKey(row, ['qualification', 'qualifications', 'degree']) || '';
          const remarks = getRowValueByMappedKey(row, ['remarks', 'remark', 'note']) || '';
          
          listToPush.push({
            id: generateId(),
            name: String(name).trim(),
            designation: String(designation).trim(),
            discipline: String(discipline).trim(),
            installationCat: String(installationCat).trim(),
            placement: String(placement).trim(),
            contact: String(contact).trim(),
            email: String(email).trim(),
            qualification: String(qualification).trim(),
            remarks: String(remarks).trim()
          });
        });
        
        if (listToPush.length > 0) {
          state.manpower.push(...listToPush);
          saveToLocalStorage('manpower');
          renderHRManpower();
          importCount = listToPush.length;
        }
        
      } else if (activeImportSection === 'licenses') {
        const listToPush = [];
        rawRows.forEach(row => {
          const name = getRowValueByMappedKey(row, ['name', 'holder name', 'employee name']) || '';
          if (!name) return;
          
          const designation = getRowValueByMappedKey(row, ['designation', 'post']) || '';
          const licenseNumber = getRowValueByMappedKey(row, ['license number', 'licenseno', 'license no']) || '';
          const expiryDate = parseDateString(getRowValueByMappedKey(row, ['expiry date', 'expiry', 'validity date', 'expirydate'])) || '';
          const licenseClass = getRowValueByMappedKey(row, ['class of license', 'class', 'license class']) || '';
          const voltageLevel = getRowValueByMappedKey(row, ['authorized voltage level', 'voltage', 'voltage level', 'voltagelevel']) || '';
          const stateIssue = getRowValueByMappedKey(row, ['state of issue', 'state', 'issuing state']) || '';
          const placement = getRowValueByMappedKey(row, ['placement', 'installation', 'current placement']) || '';
          const remarks = getRowValueByMappedKey(row, ['remarks', 'remark']) || '';
          
          listToPush.push({
            id: generateId(),
            name: String(name).trim(),
            designation: String(designation).trim(),
            licenseNumber: String(licenseNumber).trim(),
            expiryDate: expiryDate,
            licenseClass: String(licenseClass).trim(),
            voltageLevel: String(voltageLevel).trim(),
            stateIssue: String(stateIssue).trim(),
            placement: String(placement).trim(),
            remarks: String(remarks).trim()
          });
        });
        
        if (listToPush.length > 0) {
          state.licenses.push(...listToPush);
          saveToLocalStorage('licenses');
          renderElectricalLicense();
          importCount = listToPush.length;
        }
        
      } else if (activeImportSection === 'procurement') {
        const listToPush = [];
        rawRows.forEach(row => {
          const description = getRowValueByMappedKey(row, ['description of case', 'description', 'case description', 'details']) || '';
          if (!description) return;
          
          const section = getRowValueByMappedKey(row, ['section', 'dept']) || 'ST-E';
          const caseType = getRowValueByMappedKey(row, ['case type', 'type']) || 'Service';
          const reqDate = parseDateString(getRowValueByMappedKey(row, ['requirement date', 'req date', 'reqdate'])) || new Date().toISOString().split('T')[0];
          const initDate = parseDateString(getRowValueByMappedKey(row, ['case initiated', 'initiation date', 'initiated date', 'initdate'])) || new Date().toISOString().split('T')[0];
          const prNo = getRowValueByMappedKey(row, ['pr no', 'pr number', 'prno']) || '';
          const purchaseGp = getRowValueByMappedKey(row, ['purchase gp', 'gp', 'purchasegp']) || '';
          const sanctionedAmount = Number(getRowValueByMappedKey(row, ['sanctioned amount', 'amount', 'sanctionedamount']) || 0);
          const dishaFileNo = getRowValueByMappedKey(row, ['disha file no', 'disha file', 'disha', 'dishafileno']) || '';
          const processBy = getRowValueByMappedKey(row, ['process by', 'processby']) || 'Indenter';
          const tenderNo = getRowValueByMappedKey(row, ['tender no', 'tender number', 'tenderno']) || '';
          const ola = getRowValueByMappedKey(row, ['ola', 'ola details']) || '';
          const po = getRowValueByMappedKey(row, ['po', 'po details', 'pono']) || '';
          const deliveryDate = parseDateString(getRowValueByMappedKey(row, ['date of delivery', 'delivery date', 'deliverydate'])) || '';
          const paymentStatus = getRowValueByMappedKey(row, ['payment status', 'payment', 'paymentstatus']) || 'Pending';
          const status = getRowValueByMappedKey(row, ['status', 'case status']) || 'Initiated';
          const dealingOfficer = getRowValueByMappedKey(row, ['dealing officer', 'officer', 'dealingofficer']) || '';
          
          let indenterVal = getRowValueByMappedKey(row, ['indenter', 'indentor']) || '';
          if (!isAdmin) {
            indenterVal = currentIndenter;
          } else if (!indenterVal) {
            indenterVal = 'Rajesh Kumar';
          }
          
          const remarks = getRowValueByMappedKey(row, ['remarks', 'remark']) || '';
          
          listToPush.push({
            id: generateId(),
            section: String(section).trim(),
            caseType: String(caseType).trim(),
            description: String(description).trim(),
            reqDate: reqDate,
            initDate: initDate,
            prNo: String(prNo).trim(),
            purchaseGp: String(purchaseGp).trim(),
            sanctionedAmount: sanctionedAmount,
            dishaFileNo: String(dishaFileNo).trim(),
            processBy: String(processBy).trim(),
            tenderNo: String(tenderNo).trim(),
            ola: String(ola).trim(),
            po: String(po).trim(),
            deliveryDate: deliveryDate,
            paymentStatus: String(paymentStatus).trim(),
            status: String(status).trim(),
            dealingOfficer: String(dealingOfficer).trim(),
            indenter: String(indenterVal).trim(),
            remarks: String(remarks).trim()
          });
        });
        
        if (listToPush.length > 0) {
          state.procurement.push(...listToPush);
          saveToLocalStorage('procurement');
          renderProcurement();
          importCount = listToPush.length;
        }
        
      } else if (activeImportSection === 'audits') {
        const listToPush = [];
        rawRows.forEach(row => {
          const observation = getRowValueByMappedKey(row, ['observation details', 'observation', 'details']) || '';
          if (!observation) return;
          
          const auditDate = parseDateString(getRowValueByMappedKey(row, ['audit date', 'date', 'auditdate'])) || new Date().toISOString().split('T')[0];
          const category = getRowValueByMappedKey(row, ['category', 'type']) || 'DGMS';
          const severity = getRowValueByMappedKey(row, ['severity', 'level']) || 'Medium';
          const recommendation = getRowValueByMappedKey(row, ['recommendation', 'suggestion']) || '';
          const responsibility = getRowValueByMappedKey(row, ['responsibility', 'responsible officer']) || '';
          const targetDate = parseDateString(getRowValueByMappedKey(row, ['target date', 'target compliance date', 'targetdate'])) || new Date().toISOString().split('T')[0];
          const status = getRowValueByMappedKey(row, ['status', 'compliance status']) || 'Open';
          const actualDate = parseDateString(getRowValueByMappedKey(row, ['actual compliance date', 'actual compliance', 'actualdate'])) || '';
          const remarks = getRowValueByMappedKey(row, ['remarks', 'remark']) || '';
          
          listToPush.push({
            id: generateId(),
            auditDate: auditDate,
            category: String(category).trim(),
            observation: String(observation).trim(),
            severity: String(severity).trim(),
            recommendation: String(recommendation).trim(),
            responsibility: String(responsibility).trim(),
            targetDate: targetDate,
            status: String(status).trim(),
            actualDate: actualDate,
            remarks: String(remarks).trim()
          });
        });
        
        if (listToPush.length > 0) {
          state.audits.push(...listToPush);
          saveToLocalStorage('audits');
          renderAudits();
          importCount = listToPush.length;
        }
        
      } else if (activeImportSection === 'installations') {
        const listToPush = [];
        rawRows.forEach(row => {
          const name = getRowValueByMappedKey(row, ['name', 'name/rig', 'rig name', 'rig designation']) || '';
          if (!name) return;
          
          const location = getRowValueByMappedKey(row, ['location', 'block', 'field block']) || '';
          const status = getRowValueByMappedKey(row, ['status', 'operational status']) || 'Operational';
          const officer = getRowValueByMappedKey(row, ['in-charge officer', 'officer', 'incharge']) || '';
          const contact = getRowValueByMappedKey(row, ['contact info', 'contact', 'phone']) || '';
          const equipment = getRowValueByMappedKey(row, ['major equipment', 'equipment']) || '';
          const remarks = getRowValueByMappedKey(row, ['remarks', 'remark']) || '';
          
          listToPush.push({
            id: generateId(),
            category: activeInstallationTab,
            name: String(name).trim(),
            location: String(location).trim(),
            status: String(status).trim(),
            officer: String(officer).trim(),
            contact: String(contact).trim(),
            equipment: String(equipment).trim(),
            remarks: String(remarks).trim()
          });
        });
        
        if (listToPush.length > 0) {
          state.installations.push(...listToPush);
          saveToLocalStorage('installations');
          renderInstallations();
          importCount = listToPush.length;
        }
        
      } else if (activeImportSection === 'dpr') {
        const listToPush = [];
        rawRows.forEach(row => {
          const problem = getRowValueByMappedKey(row, ['problem reported', 'problem', 'problem details']) || '';
          if (!problem) return;
          
          const date = parseDateString(getRowValueByMappedKey(row, ['date', 'log date'])) || new Date().toISOString().split('T')[0];
          const services = getRowValueByMappedKey(row, ['services', 'service', 'services (surface/drilling/work over)']) || 'Surface';
          const discipline = getRowValueByMappedKey(row, ['discipline', 'discipline (electrical/mechanical/instt)']) || 'Electrical';
          const installation = getRowValueByMappedKey(row, ['installation', 'installation/rig']) || '';
          const equipment = getRowValueByMappedKey(row, ['equipment']) || '';
          const jobDesc = getRowValueByMappedKey(row, ['job description', 'action taken', 'jobdesc']) || '';
          const spares = getRowValueByMappedKey(row, ['spares consumed', 'spares', 'sparesconsumed']) || '';
          const persons = Number(getRowValueByMappedKey(row, ['no of persons', 'persons', 'persons engaged', 'noofpersons']) || 1);
          const completionDate = parseDateString(getRowValueByMappedKey(row, ['date of completion', 'completion date', 'completiondate'])) || '';
          const notificationNo = getRowValueByMappedKey(row, ['notification no', 'notification', 'notificationno']) || '';
          const pmOrderNo = getRowValueByMappedKey(row, ['pm order no', 'pm order', 'pmorder', 'pmorderno']) || '';
          const permitNo = getRowValueByMappedKey(row, ['hw/cw permit no', 'permit no', 'permit', 'permitno']) || '';
          const orderStatus = getRowValueByMappedKey(row, ['order status', 'orderstatus']) || '';
          const jobStatus = getRowValueByMappedKey(row, ['job status', 'jobstatus']) || 'Completed';
          const remarks = getRowValueByMappedKey(row, ['remarks', 'remark']) || '';
          
          listToPush.push({
            id: generateId(),
            date: date,
            services: String(services).trim(),
            discipline: String(discipline).trim(),
            installation: String(installation).trim(),
            equipment: String(equipment).trim(),
            problem: String(problem).trim(),
            jobDesc: String(jobDesc).trim(),
            spares: String(spares).trim(),
            persons: persons,
            completionDate: completionDate,
            notificationNo: String(notificationNo).trim(),
            pmOrderNo: String(pmOrderNo).trim(),
            permitNo: String(permitNo).trim(),
            orderStatus: String(orderStatus).trim(),
            jobStatus: String(jobStatus).trim(),
            remarks: String(remarks).trim()
          });
        });
        
        if (listToPush.length > 0) {
          state.dpr.push(...listToPush);
          saveToLocalStorage('dpr');
          renderFMPDPR();
          importCount = listToPush.length;
        }
      }
      
      if (importCount > 0) {
        alert(`Successfully imported ${importCount} records into the ${activeImportSection} section!`);
        refreshDashboard();
      } else {
        alert("No valid rows could be imported. Please verify that columns match the expected headers.");
      }
      
    } catch (err) {
      console.error(err);
      alert("Failed to parse file. Make sure it is a valid Excel or CSV file.");
    }
  };
  
  reader.readAsArrayBuffer(file);
}

// Initialise App Event Listeners & Setups
document.addEventListener('DOMContentLoaded', () => {
  // Local storage setup
  initLocalStorage();
  
  // Modal objects initialization
  modals.hr = new bootstrap.Modal(document.getElementById('modal-hr'));
  modals.license = new bootstrap.Modal(document.getElementById('modal-license'));
  modals.procurement = new bootstrap.Modal(document.getElementById('modal-procurement'));
  modals.audit = new bootstrap.Modal(document.getElementById('modal-audit'));
  modals.installation = new bootstrap.Modal(document.getElementById('modal-installation'));
  modals.document = new bootstrap.Modal(document.getElementById('modal-document'));
  modals.dpr = new bootstrap.Modal(document.getElementById('modal-dpr'));
  modals.organogram = new bootstrap.Modal(document.getElementById('modal-organogram'));

  // Bulk Import File Change Event Listener
  const importInput = document.getElementById('bulk-import-input');
  if (importInput) {
    importInput.addEventListener('change', handleBulkImportFile);
  }

  // Sidebar Pane Switching
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const pane = item.getAttribute('data-pane');
      showPane(pane);
      
      // Close sidebar in mobile views
      document.getElementById('sidebar').classList.remove('active');
    });
  });

  // Mobile sidebar toggle
  document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('active');
  });

  // Toggle password visibility
  const togglePassBtn = document.getElementById('toggle-password-btn');
  if (togglePassBtn) {
    togglePassBtn.addEventListener('click', () => {
      const passInput = document.getElementById('login-password');
      const eyeIcon = document.getElementById('password-eye-icon');
      if (passInput && eyeIcon) {
        if (passInput.type === 'password') {
          passInput.type = 'text';
          eyeIcon.className = 'bi bi-eye-slash text-secondary';
        } else {
          passInput.type = 'password';
          eyeIcon.className = 'bi bi-eye text-secondary';
        }
      }
    });
  }

  // Demo account select change
  const demoSelect = document.getElementById('demo-account-select');
  if (demoSelect) {
    demoSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val && usersDB[val]) {
        document.getElementById('login-username').value = val;
        document.getElementById('login-password').value = usersDB[val].password;
        
        // Auto trigger submit for streamlined testing
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
          loginForm.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      }
    });
  }

  // Login form submission handler
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const usernameInput = document.getElementById('login-username');
      const passwordInput = document.getElementById('login-password');
      const errorMsg = document.getElementById('login-error-msg');
      
      if (usernameInput && passwordInput && errorMsg) {
        const username = usernameInput.value.trim().toLowerCase();
        const password = passwordInput.value;
        
        if (usersDB[username] && usersDB[username].password === password) {
          currentUser = usersDB[username];
          localStorage.setItem('hm_session', JSON.stringify(currentUser));
          errorMsg.classList.add('d-none');
          updateAuthUI();
          showPane('dashboard');
        } else {
          errorMsg.classList.remove('d-none');
        }
      }
    });
  }

  // Logout button handler
  const logoutBtn = document.getElementById('btn-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm("Are you sure you want to sign out?")) {
        currentUser = null;
        localStorage.removeItem('hm_session');
        updateAuthUI();
      }
    });
  }

  // Dark/Light Theme Switching
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const htmlEl = document.documentElement;
    const themeIcon = document.getElementById('theme-icon');
    
    if (htmlEl.getAttribute('data-theme') === 'light') {
      htmlEl.setAttribute('data-theme', 'dark');
      themeIcon.className = 'bi bi-sun-fill text-warning fs-5';
      currentTheme = 'dark';
    } else {
      htmlEl.setAttribute('data-theme', 'light');
      themeIcon.className = 'bi bi-moon-stars-fill text-secondary fs-5';
      currentTheme = 'light';
    }
    
    // Refresh dashboard charts to match background colors
    if (activePane === 'dashboard') {
      renderDashboardCharts();
    }
  });

  // ================= EXPORT LISTENERS =================
  document.getElementById('btn-export-procurement').addEventListener('click', exportProcurementToExcel);
  document.getElementById('btn-export-dpr').addEventListener('click', exportDPRToExcel);

  // ================= FILTERS EVENTS =================
  // HR Filters
  document.getElementById('hr-search').addEventListener('input', renderHRManpower);
  document.getElementById('hr-filter-discipline').addEventListener('change', renderHRManpower);
  document.getElementById('hr-filter-installation').addEventListener('change', renderHRManpower);
  document.getElementById('btn-reset-hr-filters').addEventListener('click', () => {
    document.getElementById('hr-search').value = '';
    document.getElementById('hr-filter-discipline').value = '';
    document.getElementById('hr-filter-installation').value = '';
    renderHRManpower();
  });

  // License Filters
  document.getElementById('license-search').addEventListener('input', renderElectricalLicense);
  document.getElementById('license-filter-status').addEventListener('change', renderElectricalLicense);
  document.getElementById('btn-reset-license-filters').addEventListener('click', () => {
    document.getElementById('license-search').value = '';
    document.getElementById('license-filter-status').value = '';
    renderElectricalLicense();
  });

  // Procurement Filters
  document.getElementById('procurement-search').addEventListener('input', renderProcurement);
  document.getElementById('procurement-filter-section').addEventListener('change', renderProcurement);
  document.getElementById('procurement-filter-type').addEventListener('change', renderProcurement);
  document.getElementById('procurement-filter-status').addEventListener('change', renderProcurement);
  document.getElementById('btn-reset-procurement-filters').addEventListener('click', () => {
    document.getElementById('procurement-search').value = '';
    document.getElementById('procurement-filter-section').value = '';
    document.getElementById('procurement-filter-type').value = '';
    document.getElementById('procurement-filter-status').value = '';
    renderProcurement();
  });

  // Audit Filters
  document.getElementById('audit-search').addEventListener('input', renderAudits);
  document.getElementById('audit-filter-category').addEventListener('change', renderAudits);
  document.getElementById('audit-filter-status').addEventListener('change', renderAudits);
  document.getElementById('btn-reset-audit-filters').addEventListener('click', () => {
    document.getElementById('audit-search').value = '';
    document.getElementById('audit-filter-category').value = '';
    document.getElementById('audit-filter-status').value = '';
    renderAudits();
  });

  // Installation Subtabs & Filters
  document.querySelectorAll('#installation-subtabs button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      activeInstallationTab = e.target.innerText.replace(' Details', '');
      renderInstallations();
    });
  });
  document.getElementById('installation-search').addEventListener('input', renderInstallations);
  document.getElementById('installation-filter-status').addEventListener('change', renderInstallations);
  document.getElementById('btn-reset-installation-filters').addEventListener('click', () => {
    document.getElementById('installation-search').value = '';
    document.getElementById('installation-filter-status').value = '';
    renderInstallations();
  });

  // Documents filters
  document.getElementById('circular-search').addEventListener('input', () => renderDocuments('circular'));
  document.getElementById('tech-docs-search').addEventListener('input', () => renderDocuments('techdoc'));
  document.getElementById('tech-docs-filter-discipline').addEventListener('change', () => renderDocuments('techdoc'));
  document.getElementById('misc-search').addEventListener('input', () => renderDocuments('misc'));

  // DPR filters
  document.getElementById('dpr-search').addEventListener('input', renderFMPDPR);
  document.getElementById('dpr-filter-service').addEventListener('change', renderFMPDPR);
  document.getElementById('dpr-filter-discipline').addEventListener('change', renderFMPDPR);
  document.getElementById('btn-reset-dpr-filters').addEventListener('click', () => {
    document.getElementById('dpr-search').value = '';
    document.getElementById('dpr-filter-service').value = '';
    document.getElementById('dpr-filter-discipline').value = '';
    renderFMPDPR();
  });

  // ================= MODAL LAUNCHERS =================
  document.getElementById('btn-add-hr').addEventListener('click', () => {
    document.getElementById('form-hr').reset();
    document.getElementById('hr-id').value = '';
    document.getElementById('modal-hr-title').innerText = 'Add HR Manpower';
    modals.hr.show();
  });

  document.getElementById('btn-add-license').addEventListener('click', () => {
    document.getElementById('form-license').reset();
    document.getElementById('license-id').value = '';
    document.getElementById('modal-license-title').innerText = 'Add License Holder';
    modals.license.show();
  });

  document.getElementById('btn-add-procurement').addEventListener('click', () => {
    document.getElementById('form-procurement').reset();
    document.getElementById('procurement-id').value = '';
    document.getElementById('procurement-status').value = 'Initiated';
    document.getElementById('procurement-process').value = 'Indenter';
    
    // Set auto indenter
    let userInd = currentIndenter || 'Guest User';
    document.getElementById('procurement-indenter').value = userInd;
    
    const displayInd = document.getElementById('procurement-indenter-display');
    displayInd.value = userInd;
    displayInd.setAttribute('readonly', 'true'); // Default lock

    document.getElementById('modal-procurement-title').innerText = 'Register Procurement Case';
    modals.procurement.show();
  });

  document.getElementById('btn-add-audit').addEventListener('click', () => {
    document.getElementById('form-audit').reset();
    document.getElementById('audit-id').value = '';
    document.getElementById('audit-status').value = 'Open';
    document.getElementById('modal-audit-title').innerText = 'Add Audit Observation';
    modals.audit.show();
  });

  document.getElementById('btn-add-installation').addEventListener('click', () => {
    document.getElementById('form-installation').reset();
    document.getElementById('installation-id').value = '';
    document.getElementById('installation-category').value = activeInstallationTab;
    document.getElementById('modal-installation-title').innerText = `Add ${activeInstallationTab} Details`;
    modals.installation.show();
  });

  document.getElementById('btn-add-dpr').addEventListener('click', () => {
    document.getElementById('form-dpr').reset();
    document.getElementById('dpr-id').value = '';
    document.getElementById('dpr-job-status').value = 'Pending';
    document.getElementById('dpr-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('modal-dpr-title').innerText = 'Add Daily Activity Log';
    modals.dpr.show();
  });

  document.getElementById('btn-add-organogram-node').addEventListener('click', () => {
    document.getElementById('form-organogram').reset();
    document.getElementById('organogram-node-id').value = '';
    document.getElementById('organogram-parent-id').value = ''; // No parent means root
    document.getElementById('modal-organogram-title').innerText = 'Add Root Position';
    modals.organogram.show();
  });

  // Multi-type Document launchers
  document.getElementById('btn-add-circular').addEventListener('click', () => {
    openUploadModal('circular');
  });
  document.getElementById('btn-add-tech-doc').addEventListener('click', () => {
    openUploadModal('techdoc');
  });
  document.getElementById('btn-add-misc').addEventListener('click', () => {
    openUploadModal('misc');
  });

  function openUploadModal(type) {
    document.getElementById('form-document').reset();
    document.getElementById('doc-id').value = '';
    document.getElementById('doc-type-context').value = type;
    
    document.getElementById('fields-circular-only').classList.add('d-none');
    document.getElementById('fields-techdoc-only').classList.add('d-none');
    document.getElementById('fields-misc-only').classList.add('d-none');

    let titleText = 'Upload Document';
    if (type === 'circular') {
      titleText = 'Upload Internal Circular / Order';
      document.getElementById('fields-circular-only').classList.remove('d-none');
    } else if (type === 'techdoc') {
      titleText = 'Upload Technical Document';
      document.getElementById('fields-techdoc-only').classList.remove('d-none');
    } else {
      titleText = 'Upload Miscellaneous Form / Template';
      document.getElementById('fields-misc-only').classList.remove('d-none');
    }

    document.getElementById('modal-document-title').innerText = titleText;
    modals.document.show();
  }

  // ================= FORM SUBMISSIONS =================
  
  // HR Form Submit
  document.getElementById('form-hr').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('hr-id').value;
    const record = {
      id: id || generateId(),
      name: document.getElementById('hr-name').value,
      designation: document.getElementById('hr-designation').value,
      discipline: document.getElementById('hr-discipline').value,
      installationCat: document.getElementById('hr-installation-cat').value,
      placement: document.getElementById('hr-placement').value,
      contact: document.getElementById('hr-contact').value,
      email: document.getElementById('hr-email').value,
      qualification: document.getElementById('hr-qualification').value,
      remarks: document.getElementById('hr-remarks').value
    };

    if (id) {
      const idx = state.manpower.findIndex(emp => emp.id === id);
      if (idx !== -1) state.manpower[idx] = record;
    } else {
      state.manpower.push(record);
    }
    
    saveToLocalStorage('manpower');
    modals.hr.hide();
    renderHRManpower();
    refreshDashboard();
  });

  // License Form Submit
  document.getElementById('form-license').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('license-id').value;
    const record = {
      id: id || generateId(),
      name: document.getElementById('license-name').value,
      designation: document.getElementById('license-designation').value,
      licenseNumber: document.getElementById('license-number').value,
      expiryDate: document.getElementById('license-expiry').value,
      licenseClass: document.getElementById('license-class').value,
      voltageLevel: document.getElementById('license-voltage').value,
      stateIssue: document.getElementById('license-state').value,
      placement: document.getElementById('license-placement').value,
      remarks: document.getElementById('license-remarks').value
    };

    if (id) {
      const idx = state.licenses.findIndex(l => l.id === id);
      if (idx !== -1) state.licenses[idx] = record;
    } else {
      state.licenses.push(record);
    }

    saveToLocalStorage('licenses');
    modals.license.hide();
    renderElectricalLicense();
    refreshDashboard();
  });

  // Procurement Form Submit
  document.getElementById('form-procurement').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('procurement-id').value;
    
    // Auto indenter assignment
    let indenterVal = document.getElementById('procurement-indenter').value;
    if (isAdmin) {
      // Admin overrides
      const overrideVal = document.getElementById('procurement-indenter-display').value;
      if (overrideVal) indenterVal = overrideVal;
    }

    const record = {
      id: id || generateId(),
      section: document.getElementById('procurement-section').value,
      caseType: document.getElementById('procurement-type').value,
      description: document.getElementById('procurement-desc').value,
      reqDate: document.getElementById('procurement-req-date').value,
      initDate: document.getElementById('procurement-init-date').value,
      prNo: document.getElementById('procurement-pr').value,
      purchaseGp: document.getElementById('procurement-gp').value,
      sanctionedAmount: parseFloat(document.getElementById('procurement-amount').value) || 0,
      dishaFileNo: document.getElementById('procurement-disha').value,
      processBy: document.getElementById('procurement-process').value,
      tenderNo: document.getElementById('procurement-tender').value,
      ola: document.getElementById('procurement-ola').value,
      po: document.getElementById('procurement-po').value,
      deliveryDate: document.getElementById('procurement-delivery').value,
      paymentStatus: document.getElementById('procurement-payment').value,
      status: document.getElementById('procurement-status').value,
      dealingOfficer: document.getElementById('procurement-officer').value,
      indenter: indenterVal,
      remarks: document.getElementById('procurement-remarks').value
    };

    if (id) {
      const idx = state.procurement.findIndex(p => p.id === id);
      if (idx !== -1) state.procurement[idx] = record;
    } else {
      state.procurement.push(record);
    }

    saveToLocalStorage('procurement');
    modals.procurement.hide();
    renderProcurement();
    refreshDashboard();
  });

  // Audit Form Submit
  document.getElementById('form-audit').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('audit-id').value;
    const record = {
      id: id || generateId(),
      auditDate: document.getElementById('audit-date').value,
      category: document.getElementById('audit-category').value,
      observation: document.getElementById('audit-observation').value,
      severity: document.getElementById('audit-severity').value,
      recommendation: document.getElementById('audit-recommendation').value,
      responsibility: document.getElementById('audit-responsibility').value,
      targetDate: document.getElementById('audit-target-date').value,
      status: document.getElementById('audit-status').value,
      actualDate: document.getElementById('audit-actual-date').value || '',
      remarks: document.getElementById('audit-remarks').value
    };

    if (id) {
      const idx = state.audits.findIndex(a => a.id === id);
      if (idx !== -1) state.audits[idx] = record;
    } else {
      state.audits.push(record);
    }

    saveToLocalStorage('audits');
    modals.audit.hide();
    renderAudits();
    refreshDashboard();
  });

  // Installation Form Submit
  document.getElementById('form-installation').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('installation-id').value;
    const record = {
      id: id || generateId(),
      category: document.getElementById('installation-category').value,
      name: document.getElementById('installation-name').value,
      location: document.getElementById('installation-location').value,
      status: document.getElementById('installation-status').value,
      officer: document.getElementById('installation-officer').value,
      contact: document.getElementById('installation-contact').value,
      equipment: document.getElementById('installation-equipment').value,
      remarks: document.getElementById('installation-remarks').value
    };

    if (id) {
      const idx = state.installations.findIndex(inst => inst.id === id);
      if (idx !== -1) state.installations[idx] = record;
    } else {
      state.installations.push(record);
    }

    saveToLocalStorage('installations');
    modals.installation.hide();
    renderInstallations();
    refreshDashboard();
  });

  // Documents Uploader Form Submit
  document.getElementById('form-document').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('doc-id').value;
    const type = document.getElementById('doc-type-context').value;
    const fileUpload = document.getElementById('doc-file-upload');
    
    // Simulate filename from uploading
    let fakeFilename = fileUpload.files.length > 0 ? fileUpload.files[0].name : "attached_document.pdf";
    
    let record = {
      id: id || generateId(),
      title: document.getElementById('doc-title-field').value,
      file: fakeFilename
    };

    if (type === 'circular') {
      record.refNo = document.getElementById('doc-ref-no').value;
      record.date = document.getElementById('doc-issue-date').value || new Date().toISOString().split('T')[0];
      record.authority = document.getElementById('doc-authority').value;
      record.category = document.getElementById('doc-circular-category').value;
      
      if (id) {
        const idx = state.circulars.findIndex(d => d.id === id);
        // keep old file if new one is not uploaded
        if (fileUpload.files.length === 0) record.file = state.circulars[idx].file;
        if (idx !== -1) state.circulars[idx] = record;
      } else {
        state.circulars.push(record);
      }
      saveToLocalStorage('circulars');
    } else if (type === 'techdoc') {
      record.docNo = document.getElementById('doc-number-field').value;
      record.discipline = document.getElementById('doc-tech-discipline').value;
      record.category = document.getElementById('doc-tech-category').value;
      
      if (id) {
        const idx = state.techdocs.findIndex(d => d.id === id);
        if (fileUpload.files.length === 0) record.file = state.techdocs[idx].file;
        if (idx !== -1) state.techdocs[idx] = record;
      } else {
        state.techdocs.push(record);
      }
      saveToLocalStorage('techdocs');
    } else {
      record.desc = document.getElementById('doc-misc-desc').value;
      record.category = document.getElementById('doc-misc-category').value;
      
      if (id) {
        const idx = state.misc.findIndex(d => d.id === id);
        if (fileUpload.files.length === 0) record.file = state.misc[idx].file;
        if (idx !== -1) state.misc[idx] = record;
      } else {
        state.misc.push(record);
      }
      saveToLocalStorage('misc');
    }

    modals.document.hide();
    renderDocuments(type);
    refreshDashboard();
  });

  // FMP DPR Form Submit
  document.getElementById('form-dpr').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('dpr-id').value;
    const record = {
      id: id || generateId(),
      date: document.getElementById('dpr-date').value,
      services: document.getElementById('dpr-service').value,
      discipline: document.getElementById('dpr-discipline').value,
      installation: document.getElementById('dpr-installation').value,
      equipment: document.getElementById('dpr-equipment').value,
      problem: document.getElementById('dpr-problem').value,
      jobDesc: document.getElementById('dpr-job-desc').value,
      spares: document.getElementById('dpr-spares').value,
      persons: parseInt(document.getElementById('dpr-persons').value) || 1,
      completionDate: document.getElementById('dpr-completion').value || '',
      notificationNo: document.getElementById('dpr-notification').value,
      pmOrderNo: document.getElementById('dpr-pm-order').value,
      permitNo: document.getElementById('dpr-permit').value,
      orderStatus: document.getElementById('dpr-order-status').value,
      jobStatus: document.getElementById('dpr-job-status').value,
      remarks: document.getElementById('dpr-remarks').value
    };

    if (id) {
      const idx = state.dpr.findIndex(log => log.id === id);
      if (idx !== -1) state.dpr[idx] = record;
    } else {
      state.dpr.push(record);
    }

    saveToLocalStorage('dpr');
    modals.dpr.hide();
    renderFMPDPR();
    refreshDashboard();
  });

  // Organogram Form Submit
  document.getElementById('form-organogram').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('organogram-node-id').value;
    const parentId = document.getElementById('organogram-parent-id').value || null;

    const record = {
      id: id || generateId(),
      parentId: parentId,
      name: document.getElementById('organogram-name').value,
      designation: document.getElementById('organogram-designation').value,
      discipline: document.getElementById('organogram-discipline').value || 'Operations'
    };

    if (id) {
      const idx = state.organogram.findIndex(n => n.id === id);
      if (idx !== -1) state.organogram[idx] = record;
    } else {
      state.organogram.push(record);
    }

    saveToLocalStorage('organogram');
    modals.organogram.hide();
    renderOrganogram();
    refreshDashboard();
  });

  // Initialize Auth session
  loadSession();
  updateAuthUI();
  
  // Load Initial View (Dashboard Tab)
  showPane('dashboard');
});
