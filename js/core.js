// ===== Core Application State & Utilities =====
let APP = { standards: [], perspectives: [], evaluations: [], files: [], dashboard: null, currentPage: 'dashboard' };

async function api(url, opts = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts });
  return res.json();
}

function navigateTo(page) {
  APP.currentPage = page;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  const titles = { home: 'الرئيسية', dashboard: 'لوحة التحكم', standards: 'المحاور والمعايير', upload: 'رفع الشواهد', inspection: 'الفحص الذكي', results: 'النتائج والتقارير', reports: 'التقارير', settings: 'الإعدادات' };
  document.getElementById('breadcrumb').innerHTML = `<span>${titles[page]}</span>`;
  const renderers = { home: renderHome, dashboard: renderDashboard, standards: renderStandards, upload: renderUpload, inspection: renderInspection, results: renderResults, reports: renderReports, settings: renderSettings };
  if (renderers[page]) renderers[page]();
}

function showToast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-overlay').classList.add('active');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function getStatusBadge(status) {
  const map = { 'التزام كلي': 'compliant', 'التزام جزئي': 'partial', 'عدم التزام': 'non-compliant', 'لا ينطبق': 'not-applicable', 'لم يُقيّم': 'not-evaluated' };
  return `<span class="badge badge-${map[status] || 'not-evaluated'}">${status}</span>`;
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' بايت';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' ك.ب';
  return (bytes / 1048576).toFixed(1) + ' م.ب';
}

function getFileIcon(name) {
  const ext = (name || '').split('.').pop().toLowerCase();
  if (['pdf'].includes(ext)) return { cls: 'pdf', icon: '📄' };
  if (['doc', 'docx'].includes(ext)) return { cls: 'doc', icon: '📝' };
  if (['xls', 'xlsx'].includes(ext)) return { cls: 'xls', icon: '📊' };
  if (['png', 'jpg', 'jpeg', 'gif'].includes(ext)) return { cls: 'img', icon: '🖼️' };
  return { cls: 'other', icon: '📎' };
}

function progressRing(percent, size = 120) {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, offset = c - (percent / 100) * c;
  return `<div class="progress-ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--gray-200)" stroke-width="10"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--primary-500)" stroke-width="10" stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"/>
    </svg>
    <div class="progress-ring-value"><span class="percent" style="color:var(--primary-600)">${percent}%</span><span class="label">الجاهزية</span></div>
  </div>`;
}
