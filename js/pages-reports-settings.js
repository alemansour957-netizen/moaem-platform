// ===== Reports & Settings Pages (V4.0 Premium) =====

// --- Reports Page ---
async function renderReports() {
  const el = document.getElementById('page-content');
  el.innerHTML = '<div class="spinner"></div>';
  
  const summary = await api('/api/reports/summary');

  const totalApplicable = summary.totalStandards - (summary.results['لا ينطبق'] || 0);
  const readiness = totalApplicable > 0 ? Math.round((summary.results['التزام كلي'] / totalApplicable) * 100) : 0;

  el.innerHTML = `
    <div class="card" class="mb-20 animate-in">
      <div class="card-header">
        <h3>📊 مركز التقارير</h3>
      </div>
      <div class="card-body">
        <div class="grid-3 mb-20">
          <div class="upload-zone" style="padding:24px" onclick="exportSummaryPDF()">
            <div style="font-size:32px; margin-bottom:10px">📋</div>
            <h4 style="margin-bottom:8px; color:var(--primary-700)">التقرير التنفيذي المختصر</h4>
            <p style="margin-bottom:12px; font-size:12px; color:var(--gray-500)">ملخص الجاهزية والنتائج الرئيسية للقيادات.</p>
            <button class="btn btn-primary btn-sm">تصدير PDF</button>
          </div>
          <div class="upload-zone" style="padding:24px" onclick="exportDetailedCSV()">
            <div style="font-size:32px; margin-bottom:10px">📊</div>
            <h4 style="margin-bottom:8px; color:var(--primary-700)">التقرير التفصيلي</h4>
            <p style="margin-bottom:12px; font-size:12px; color:var(--gray-500)">تفاصيل كل معيار، المتطلبات، والفجوات.</p>
            <button class="btn btn-primary btn-sm">تصدير CSV</button>
          </div>
          <div class="upload-zone" style="padding:24px" onclick="exportDepartmentReport()">
            <div style="font-size:32px; margin-bottom:10px">🏢</div>
            <h4 style="margin-bottom:8px; color:var(--primary-700)">تقرير حسب الإدارة</h4>
            <p style="margin-bottom:12px; font-size:12px; color:var(--gray-500)">مقارنة أداء الإدارات وتوزيع المعايير.</p>
            <button class="btn btn-primary btn-sm">تصدير CSV</button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="card" class="animate-in animate-in-delay-1">
      <div class="card-header">
        <h3>نظرة سريعة على التقرير التنفيذي</h3>
        <span class="badge badge-info">${summary.cycle}</span>
      </div>
      <div class="card-body" style="background:#fff; border:1px solid #eee; padding:30px; border-radius:8px">
        <div style="text-align:center; margin-bottom:30px; border-bottom:2px solid var(--primary-500); padding-bottom:15px">
          <h2 style="font-size:20px; color:var(--primary-800)">التقرير التنفيذي للامتثال في قياس التحول الرقمي</h2>
          <p class="text-gray" style="font-size:12px; margin-top:4px">تاريخ الإصدار: ${formatDate(summary.generatedAt)} | ${summary.cycle}</p>
        </div>
        
        <h4 class="section-title">الملخص العام</h4>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:12px; margin-bottom:24px">
          <div style="background:var(--gray-50); padding:16px; border-radius:10px; text-align:center; border:1px solid var(--gray-200)">
            <div style="font-size:28px; font-weight:800">${summary.totalStandards}</div>
            <div style="font-size:11px; color:var(--gray-600)">إجمالي المعايير</div>
          </div>
          <div style="background:var(--success-bg); padding:16px; border-radius:10px; text-align:center; border:1px solid #bbf7d0">
            <div style="font-size:28px; font-weight:800; color:var(--success)">${summary.results['التزام كلي']}</div>
            <div style="font-size:11px; color:var(--gray-600)">التزام كلي</div>
          </div>
          <div style="background:var(--warning-bg); padding:16px; border-radius:10px; text-align:center; border:1px solid #fde68a">
            <div style="font-size:28px; font-weight:800; color:var(--warning)">${summary.results['التزام جزئي']}</div>
            <div style="font-size:11px; color:var(--gray-600)">التزام جزئي</div>
          </div>
          <div style="background:var(--danger-bg); padding:16px; border-radius:10px; text-align:center; border:1px solid #fecaca">
            <div style="font-size:28px; font-weight:800; color:var(--danger)">${summary.results['عدم التزام']}</div>
            <div style="font-size:11px; color:var(--gray-600)">عدم التزام</div>
          </div>
          <div style="background:var(--gray-100); padding:16px; border-radius:10px; text-align:center; border:1px solid var(--gray-300)">
            <div style="font-size:28px; font-weight:800; color:var(--gray-600)">${summary.results['لا ينطبق']}</div>
            <div style="font-size:11px; color:var(--gray-600)">لا ينطبق</div>
          </div>
        </div>

        <div style="display:flex; justify-content:center; margin-bottom:24px">
          <div style="background:linear-gradient(135deg,var(--primary-50),var(--accent-50)); padding:20px 40px; border-radius:16px; text-align:center; border:1px solid var(--primary-100)">
            <div style="font-size:11px; color:var(--gray-500); margin-bottom:4px">نسبة الجاهزية الكلية</div>
            <div style="font-size:48px; font-weight:900; color:var(--primary-600)">${readiness}%</div>
          </div>
        </div>

        <h4 class="section-title" style="color:var(--danger)">⚠ أبرز الفجوات</h4>
        <ul style="padding-right:20px; font-size:13px; color:var(--gray-700); margin-bottom:24px; display:grid; gap:8px">
          ${summary.gaps.slice(0,5).map(g => `<li><strong style="color:var(--primary-600)">${g.standardId}:</strong> ${g.result} - ${g.reason || 'بحاجة لشواهد'}</li>`).join('')}
          ${summary.gaps.length > 5 ? `<li style="color:var(--gray-400)">... و ${summary.gaps.length - 5} معايير أخرى بها نواقص.</li>` : ''}
          ${summary.gaps.length === 0 ? '<li class="text-gray">لا توجد فجوات رئيسية مسجلة. ✅</li>' : ''}
        </ul>
        
        <h4 class="section-title" style="color:var(--success)">💡 أهم التوصيات</h4>
        <ul style="padding-right:20px; font-size:13px; color:var(--gray-700); margin-bottom:24px; display:grid; gap:8px">
          ${summary.recommendations.slice(0,5).map(r => `<li>${r}</li>`).join('')}
          ${summary.recommendations.length > 5 ? `<li style="color:var(--gray-400)">... والمزيد في التقرير التفصيلي.</li>` : ''}
          ${summary.recommendations.length === 0 ? '<li class="text-gray">لا توجد توصيات محددة حالياً.</li>' : ''}
        </ul>
      </div>
    </div>
  `;
}

// --- Client-side export helpers ---
function downloadFile(content, filename, type) {
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + content], { type: type + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

async function exportSummaryPDF() {
  showToast('جاري تحضير التقرير التنفيذي...', 'info');
  const summary = await api('/api/reports/summary');
  
  // Build HTML for print
  const html = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="UTF-8"><title>التقرير التنفيذي</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap');
  body { font-family: 'IBM Plex Sans Arabic', sans-serif; padding: 40px; color: #1e293b; direction: rtl; }
  h1 { text-align: center; color: #1B5E3B; border-bottom: 3px solid #1B5E3B; padding-bottom: 10px; }
  h2 { color: #166534; margin-top: 24px; font-size: 18px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th, td { border: 1px solid #e2e8f0; padding: 10px 14px; text-align: right; font-size: 13px; }
  th { background: #f0fdf4; color: #166534; }
  .stat { display: inline-block; width: 22%; text-align: center; padding: 16px; background: #f8fafc; border-radius: 8px; margin: 4px; }
  .stat .val { font-size: 28px; font-weight: 800; }
</style></head>
<body>
  <h1>التقرير التنفيذي للامتثال في قياس التحول الرقمي</h1>
  <p style="text-align:center;color:#64748b">${summary.cycle} | تاريخ الإصدار: ${new Date().toLocaleDateString('ar-SA')}</p>
  <h2>الملخص العام</h2>
  <div style="display:flex;gap:12px;margin:16px 0;flex-wrap:wrap">
    <div class="stat"><div class="val">${summary.totalStandards}</div><div>إجمالي المعايير</div></div>
    <div class="stat"><div class="val" style="color:#059669">${summary.results['التزام كلي']}</div><div>التزام كلي</div></div>
    <div class="stat"><div class="val" style="color:#d97706">${summary.results['التزام جزئي']}</div><div>التزام جزئي</div></div>
    <div class="stat"><div class="val" style="color:#dc2626">${summary.results['عدم التزام']}</div><div>عدم التزام</div></div>
  </div>
  <h2>أبرز الفجوات</h2>
  <table><thead><tr><th>المعيار</th><th>النتيجة</th><th>ملاحظات</th></tr></thead>
  <tbody>${summary.gaps.map(g => `<tr><td>${g.standardId}</td><td>${g.result}</td><td>${g.reason || '-'}</td></tr>`).join('')}</tbody></table>
  <h2>التوصيات</h2>
  <ul>${summary.recommendations.map(r => `<li>${r}</li>`).join('')}</ul>
</body></html>`;
  
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  setTimeout(() => { w.print(); }, 500);
  showToast('تم فتح التقرير للطباعة ✅');
}

async function exportDetailedCSV() {
  showToast('جاري تحضير التقرير التفصيلي...', 'info');
  const data = await api('/api/reports/detailed');
  
  let csv = 'المنظور,المحور,رقم المعيار,اسم المعيار,الهدف,عدد المتطلبات,عدد مستندات الإثبات,الملفات المرفوعة,نتيجة الامتثال,الجهة المسؤولة\n';
  data.forEach(r => {
    csv += `"${r.perspectiveName || ''}","${r.axisName || ''}","${r.standardId}","${r.standardName}","${(r.objective || '').replace(/"/g, '""')}",${r.requirementsCount},${r.evidencesCount},${r.filesUploaded},"${r.complianceStatus}","${r.owner}"\n`;
  });
  
  downloadFile(csv, `تقرير_تفصيلي_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
  showToast('تم تصدير التقرير التفصيلي بنجاح ✅');
}

async function exportDepartmentReport() {
  showToast('جاري تحضير تقرير الإدارات...', 'info');
  const data = await api('/api/reports/by-department');
  
  let csv = 'الإدارة,إجمالي المعايير,التزام كلي,التزام جزئي,عدم التزام,لا ينطبق,لم يُقيّم\n';
  data.forEach(d => {
    csv += `"${d.department}",${d.total},${d.compliant},${d.partial},${d.nonCompliant},${d.notApplicable},${d.notEvaluated}\n`;
  });
  
  downloadFile(csv, `تقرير_إدارات_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
  showToast('تم تصدير تقرير الإدارات بنجاح ✅');
}

// --- Settings Page ---
async function renderSettings() {
  const el = document.getElementById('page-content');
  el.innerHTML = `
    <div class="card" class="mb-20 animate-in">
      <div class="card-header">
        <h3>⚙️ إعدادات النظام</h3>
      </div>
      <div class="card-body">
        <div class="tabs">
          <button class="tab active" onclick="switchSettingsTab('users', this)">المستخدمين والصلاحيات</button>
          <button class="tab" onclick="switchSettingsTab('rules', this)">قواعد النظام</button>
          <button class="tab" onclick="switchSettingsTab('audit', this)">سجل التدقيق</button>
        </div>
        <div id="settings-content" style="min-height:300px">
          <div class="spinner"></div>
        </div>
      </div>
    </div>
  `;
  await loadUsersSettings();
}

function switchSettingsTab(tab, btnElement) {
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
  btnElement.classList.add('active');
  document.getElementById('settings-content').innerHTML = '<div class="spinner"></div>';
  if (tab === 'users') loadUsersSettings();
  else if (tab === 'rules') loadRulesSettings();
  else if (tab === 'audit') loadAuditSettings();
}

async function loadUsersSettings() {
  const users = await api('/api/users');
  const dpts = await api('/api/departments');
  
  document.getElementById('settings-content').innerHTML = `
    <div class="flex-between mb-16">
      <h4 style="font-size:15px; font-weight:600">إدارة المستخدمين</h4>
      <button class="btn btn-primary btn-sm" onclick="showAddUserDialog()">إضافة مستخدم +</button>
    </div>
    <div class="table-container mb-24">
      <table>
        <thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th>الإدارة</th><th>الحالة</th></tr></thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td><strong>${u.name}</strong></td>
              <td>${u.email || '-'}</td>
              <td><span class="badge badge-info">${u.role}</span></td>
              <td>${u.department || '-'}</td>
              <td>${u.isActive !== false ? '<span class="badge badge-success">نشط</span>' : '<span class="badge badge-danger">موقوف</span>'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    
    <div class="flex-between mb-16 mt-20">
      <h4 style="font-size:15px; font-weight:600">الإدارات المعتمدة</h4>
      <button class="btn btn-accent btn-sm" onclick="showAddDeptDialog()">إضافة إدارة +</button>
    </div>
    <div class="table-container">
      <table>
        <thead><tr><th>الرمز</th><th>اسم الإدارة</th></tr></thead>
        <tbody>
          ${dpts.map(d => `<tr><td><strong>${d.code || '-'}</strong></td><td>${d.name}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function showAddUserDialog() {
  openModal('إضافة مستخدم جديد', `
    <div class="form-group"><label>الاسم الكامل</label><input type="text" class="form-control" id="new-user-name" placeholder="أدخل اسم المستخدم"></div>
    <div class="form-group"><label>البريد الإلكتروني</label><input type="email" class="form-control" id="new-user-email" placeholder="example@gov.sa"></div>
    <div class="form-row">
      <div class="form-group"><label>الدور</label>
        <select class="form-control" id="new-user-role">
          <option value="admin">مشرف عام</option><option value="reviewer">مراجع</option><option value="uploader">رافع شواهد</option><option value="viewer">مطلع</option>
        </select>
      </div>
      <div class="form-group"><label>الإدارة</label><input type="text" class="form-control" id="new-user-dept" placeholder="اسم الإدارة"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-primary" onclick="addUser()">حفظ المستخدم</button><button class="btn btn-secondary" onclick="closeModal()">إلغاء</button></div>
  `);
}

async function addUser() {
  const name = document.getElementById('new-user-name').value;
  const email = document.getElementById('new-user-email').value;
  const role = document.getElementById('new-user-role').value;
  const dept = document.getElementById('new-user-dept').value;
  if (!name) return showToast('الرجاء إدخال اسم المستخدم', 'error');
  await api('/api/users', { method: 'POST', body: JSON.stringify({ name, email, role, department: dept }) });
  showToast('تم إضافة المستخدم بنجاح ✅');
  closeModal();
  loadUsersSettings();
}

function showAddDeptDialog() {
  openModal('إضافة إدارة جديدة', `
    <div class="form-group"><label>اسم الإدارة</label><input type="text" class="form-control" id="new-dept-name" placeholder="مثلاً: إدارة تقنية المعلومات"></div>
    <div class="form-group"><label>الرمز</label><input type="text" class="form-control" id="new-dept-code" placeholder="IT"></div>
    <div class="modal-footer"><button class="btn btn-primary" onclick="addDept()">حفظ الإدارة</button><button class="btn btn-secondary" onclick="closeModal()">إلغاء</button></div>
  `);
}

async function addDept() {
  const name = document.getElementById('new-dept-name').value;
  const code = document.getElementById('new-dept-code').value;
  if (!name) return showToast('الرجاء إدخال اسم الإدارة', 'error');
  await api('/api/departments', { method: 'POST', body: JSON.stringify({ name, code }) });
  showToast('تم إضافة الإدارة بنجاح ✅');
  closeModal();
  loadUsersSettings();
}

async function loadRulesSettings() {
  const rules = await api('/api/meta');
  document.getElementById('settings-content').innerHTML = `
    <div style="background:var(--gray-50); padding:24px; border-radius:12px; border:1px solid var(--gray-200)">
      <p style="font-size:13px; color:var(--gray-600); margin-bottom:20px">يتم إدارة قواعد الحكم ومستندات الإثبات ديناميكياً من ملفات Excel وقاعدة المعرفة المركزية.</p>
      
      <div class="grid-2 gap-16">
        <div class="form-group"><label>نسخة قاعدة المعرفة</label><input type="text" class="form-control" value="${rules.version}" disabled></div>
        <div class="form-group"><label>دورة القياس</label><input type="text" class="form-control" value="${rules.measurementCycle}" disabled></div>
        <div class="form-group" style="grid-column:span 2"><label>المصدر المرجعي</label><input type="text" class="form-control" value="${rules.source}" disabled></div>
      </div>
      
      <div style="margin-top:20px; padding:16px; background:var(--primary-50); border-radius:10px; border:1px solid var(--primary-100)">
        <h5 style="font-size:13px; color:var(--primary-700); margin-bottom:8px; font-weight:700">📐 قواعد الحكم على الامتثال</h5>
        <ul style="font-size:12px; color:var(--gray-700); padding-right:16px; line-height:2">
          <li><strong style="color:var(--success)">التزام كلي:</strong> جميع مستندات الإثبات مكتملة ومطابقة (0 مشكلات)</li>
          <li><strong style="color:var(--warning)">التزام جزئي:</strong> يوجد مستند إثبات واحد غير مكتمل (1 مشكلة)</li>
          <li><strong style="color:var(--danger)">عدم التزام:</strong> يوجد أكثر من مستند إثبات غير مكتمل (2+ مشكلات)</li>
        </ul>
      </div>
    </div>`;
}

async function loadAuditSettings() {
  const logs = await api('/api/audit-log?limit=50');
  document.getElementById('settings-content').innerHTML = `
    <p style="font-size:13px; color:var(--gray-600); margin-bottom:16px">آخر 50 عملية تمت في النظام بغرض التدقيق والمراجعة.</p>
    <div class="table-container">
      <table style="font-size:12px">
        <thead><tr><th>التاريخ</th><th>المستخدم</th><th>الإجراء</th><th>الكيان</th><th>التفاصيل</th></tr></thead>
        <tbody>
          ${logs.map(l => `
            <tr>
              <td style="white-space:nowrap">${formatDate(l.timestamp)} <span style="color:var(--gray-400)">${new Date(l.timestamp).toLocaleTimeString('ar-SA')}</span></td>
              <td>${l.userId}</td>
              <td><span class="badge ${l.action==='تقييم'?'badge-success':l.action==='حذف'?'badge-danger':'badge-info'}">${l.action}</span></td>
              <td>${l.entity} (${l.entityId})</td>
              <td style="max-width:300px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap">${l.details}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
}
