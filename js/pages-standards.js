// ===== Standards Page (V4.0 Premium) =====
async function renderStandards() {
  const el = document.getElementById('page-content');
  el.innerHTML = '<div class="spinner"></div>';
  const [standards, perspectives] = await Promise.all([api('/api/standards'), api('/api/perspectives')]);
  APP.standards = standards;
  APP.perspectives = perspectives;

  // Summary stats
  const totalStds = standards.length;
  const evaluated = standards.filter(s => s.complianceStatus && s.complianceStatus !== 'لم يُقيّم').length;
  const compliant = standards.filter(s => s.complianceStatus === 'التزام كلي').length;

  el.innerHTML = `
    <div class="stats-grid animate-in" style="grid-template-columns: repeat(3, 1fr); margin-bottom: 20px">
      <div class="stat-card" style="padding:16px">
        <div class="stat-info"><h4>إجمالي المعايير</h4><div class="stat-value" style="font-size:22px">${totalStds}</div></div>
      </div>
      <div class="stat-card" style="padding:16px">
        <div class="stat-info"><h4>تم تقييمها</h4><div class="stat-value" style="font-size:22px;color:var(--info)">${evaluated}</div></div>
      </div>
      <div class="stat-card" style="padding:16px">
        <div class="stat-info"><h4>مكتمل الامتثال</h4><div class="stat-value" style="font-size:22px;color:var(--success)">${compliant}</div></div>
      </div>
    </div>

    <div class="search-bar animate-in animate-in-delay-1">
      <div class="search-input-wrapper">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="search-input" id="std-search" placeholder="بحث بالاسم أو الرقم..." oninput="filterStandards()">
      </div>
      <select class="filter-select" id="std-perspective-filter" onchange="filterStandards()">
        <option value="">جميع المناظير</option>
        ${perspectives.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
      </select>
      <select class="filter-select" id="std-status-filter" onchange="filterStandards()">
        <option value="">جميع الحالات</option>
        <option value="التزام كلي">التزام كلي</option>
        <option value="التزام جزئي">التزام جزئي</option>
        <option value="عدم التزام">عدم التزام</option>
        <option value="لا ينطبق">لا ينطبق</option>
        <option value="لم يُقيّم">لم يُقيّم</option>
      </select>
    </div>
    <div id="standards-list"></div>`;

  renderStandardsList(standards);
}

function filterStandards() {
  const q = document.getElementById('std-search').value.toLowerCase();
  const pf = document.getElementById('std-perspective-filter').value;
  const sf = document.getElementById('std-status-filter').value;
  let filtered = APP.standards;
  if (q) filtered = filtered.filter(s => s.name.toLowerCase().includes(q) || s.id.includes(q));
  if (pf) filtered = filtered.filter(s => String(s.perspectiveId) === pf);
  if (sf) filtered = filtered.filter(s => (s.complianceStatus || 'لم يُقيّم') === sf);
  renderStandardsList(filtered);
}

function renderStandardsList(standards) {
  const grouped = {};
  standards.forEach(s => {
    const key = s.axisName || 'محور عام';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(s);
  });

  let html = '';
  const axes = Object.keys(grouped).sort();
  
  axes.forEach((axName, axIdx) => {
    const stds = grouped[axName];
    const axCompliant = stds.filter(s => s.complianceStatus === 'التزام كلي').length;
    html += `
      <div class="axis-container animate-in" style="margin-bottom:50px; animation-delay:${axIdx * 0.05}s">
        <div class="flex-between" style="border-bottom:3px solid var(--primary-500); padding-bottom:14px; margin-bottom:24px">
          <h2 style="font-size:20px; color:var(--gray-800); display:flex; align-items:center; gap:10px">
            <span style="color:var(--accent-500); font-size:18px">◆</span> ${axName}
          </h2>
          <span class="badge badge-info" style="font-size:12px">${axCompliant}/${stds.length} مكتمل</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:24px">
          ${stds.map((s, si) => renderStandardBlock(s, si)).join('')}
        </div>
      </div>`;
  });

  document.getElementById('standards-list').innerHTML = html || '<div class="empty-state"><h4>لا توجد معايير مطابقة</h4></div>';
}

function renderStandardBlock(s, idx) {
  const requirements = s.requirements || [];
  const evidences = s.evidences || [];
  const statusColor = {
    'التزام كلي': 'var(--success)', 'التزام جزئي': 'var(--warning)',
    'عدم التزام': 'var(--danger)', 'لا ينطبق': 'var(--gray-400)'
  };
  const sc = statusColor[s.complianceStatus] || 'var(--gray-400)';

  return `
    <div class="standard-block" style="animation-delay:${idx * 0.03}s">
      <div class="standard-block-header">
        <div class="standard-block-title">
          <span class="id-badge">${s.id}</span>
          <span class="name-text" style="font-size:17px">${s.name}</span>
        </div>
        <div>${getStatusBadge(s.complianceStatus || 'لم يُقيّم')}</div>
      </div>
      
      <div class="standard-block-body">
        ${s.objective ? `
        <div class="mb-20" style="padding:12px 16px; background:var(--gray-50); border-radius:10px; border-right:4px solid var(--gray-300)">
          <h5 style="color:var(--gray-500); font-size:11px; font-weight:600; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.5px">الهدف من المعيار</h5>
          <p style="font-size:13px; color:var(--gray-700); line-height:1.7">${s.objective}</p>
        </div>` : ''}

        <!-- متطلبات التطبيق -->
        <div class="mb-24" style="background:var(--primary-50); padding:18px; border-radius:12px; border-right:5px solid var(--primary-500)">
          <h5 style="font-size:14px; margin-bottom:14px; color:var(--primary-700); display:flex; align-items:center; gap:8px">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            متطلبات التطبيق (المرجع الأساسي) <span class="badge badge-gray" style="font-size:10px">${requirements.length}</span>
          </h5>
          <div style="display:flex; flex-direction:column; gap:10px">
            ${requirements.map((r, i) => `
              <div style="font-size:13px; line-height:1.7; color:var(--gray-700); display:flex; gap:8px">
                <span style="font-weight:800; color:var(--primary-600); flex-shrink:0">${i + 1}.</span>
                <div>${r.text}</div>
              </div>`).join('')}
            ${requirements.length === 0 ? '<div style="font-size:12px; color:var(--gray-400)">لا توجد متطلبات مسجلة لهذا المعيار</div>' : ''}
          </div>
        </div>

        <!-- مستندات الإثبات -->
        <div class="mb-24">
          <h5 style="font-size:14px; margin-bottom:16px; color:var(--accent-700); display:flex; align-items:center; gap:8px">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
            مستندات الإثبات المطلوبة (وحدات الفحص) <span class="badge badge-gray" style="font-size:10px">${evidences.length}</span>
          </h5>
          <div style="display:flex; flex-direction:column; gap:14px">
            ${evidences.map((e, i) => renderElementCard(s, e, 'evidence', i)).join('')}
            ${evidences.length === 0 ? '<div style="font-size:12px;color:var(--gray-400); padding:16px; background:var(--gray-50); border-radius:8px; text-align:center">لا توجد مستندات إثبات مسجلة</div>' : ''}
          </div>
        </div>
        
        <!-- النتيجة النهائية -->
        <div style="padding:20px; background:linear-gradient(135deg, var(--primary-50), var(--accent-50)); border-radius:14px; border:1px solid var(--primary-100); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px">
          <div>
            <h5 style="color:var(--primary-700); font-size:12px; margin-bottom:4px; font-weight:600">النتيجة النهائية للمعيار:</h5>
            <div style="font-size:22px; font-weight:900; color:${sc}">
              ${s.complianceStatus || 'بانتظار إكمال الشواهد'}
          </div>
          <button class="btn btn-primary" onclick="evaluateStandard('${s.id}')">⚡ تحديث النتيجة</button>
        </div>
      </div>
    </div>`;
}

function renderElementCard(std, elem, type, index) {
  if (type === 'requirement') return '';

  const linkedFiles = (std.files || []).filter(f => (f.linkedEvidences && f.linkedEvidences.includes(elem.id)) || f.evidenceId === elem.id);
  const resultsArr = std.evaluation?.evidenceResults || [];
  const res = resultsArr.find(r => (r.elementId || r.evidenceId) === elem.id);

  let statusBadge = '<span class="badge badge-gray" style="padding:4px 10px">بانتظار الرفع</span>';
  if (res) {
    const map = {'مكتمل':'badge-success', 'مكتمل جزئيًا':'badge-warning', 'غير مكتمل':'badge-danger'};
    statusBadge = `<span class="${map[res.status] || 'badge-info'} badge" style="padding:4px 10px">${res.status}</span>`;
  } else if (linkedFiles.length > 0) {
    statusBadge = `<span class="badge badge-info" style="padding:4px 10px">تم الرفع (${linkedFiles.length})</span>`;
  }

  return `
    <div class="element-card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap">
        <div style="flex:1; min-width:200px">
          <div style="margin-bottom:8px; display:flex; align-items:center; gap:10px; flex-wrap:wrap">
            <span style="background:var(--accent-50); color:var(--accent-700); font-size:10px; font-weight:800; padding:2px 8px; border-radius:4px">مستند إثبات ${index + 1}</span>
            ${statusBadge}
          </div>
          <div style="font-weight:600; font-size:14px; color:var(--gray-800); line-height:1.7">${elem.text}</div>
        </div>
        <div style="display:flex; gap:8px; flex-shrink:0">
          <button class="btn btn-primary" size="small" onclick="event.stopPropagation(); navigateToUpload('${std.id}', '${elem.id}', 'evidence')">📎 رفع شاهد</button>
          <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); quickEvaluate('${std.id}', '${elem.id}', 'evidence')">🔍 فحص</button>
        </div>
      </div>
      
      ${linkedFiles.length > 0 ? `
      <div style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--gray-200)">
        <h6 style="font-size:10px; color:var(--gray-400); margin-bottom:8px; font-weight:700">الشواهد المرفوعة:</h6>
        <div style="display:flex; flex-wrap:wrap; gap:8px">
          ${linkedFiles.map(f => `
            <div style="background:var(--gray-50); border:1px solid var(--gray-200); padding:4px 10px; border-radius:6px; display:flex; align-items:center; gap:6px; font-size:11px">
              <span>📄</span>
              <span style="font-weight:600; max-width:150px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap" title="${f.originalName}">${f.originalName}</span>
              <button style="color:var(--danger); border:none; background:none; cursor:pointer; font-weight:900; font-size:14px" onclick="event.stopPropagation();deleteFile('${f.id}')">×</button>
            </div>
          `).join('')}
        </div>
      </div>` : ''}
      
      ${res ? `
      <div style="margin-top:12px; background:var(--accent-50); border-radius:8px; padding:12px">
        <div style="font-size:12px; color:var(--accent-800); margin-bottom:6px; font-weight:700">تحليل الفحص الذكي:</div>
        ${res.notes?.length > 0 ? `<div style="color:var(--danger); font-size:12px; margin-bottom:6px">⚠ ${res.notes.join(' | ')}</div>` : ''}
        ${res.recommendations?.length > 0 ? `<div style="color:var(--primary-700); font-size:12px">💡 ${res.recommendations.join(' | ')}</div>` : ''}
      </div>` : ''}
    </div>`;
}

function navigateToUpload(stdId, elemId, type) {
  closeModal();
  navigateTo('upload');
  setTimeout(() => {
    const s = document.getElementById('upload-std-select');
    if (s) {
      s.value = stdId;
      s.dispatchEvent(new Event('change'));
      setTimeout(() => {
        const elemSel = document.getElementById('upload-linked-id');
        if (elemSel) elemSel.value = elemId;
      }, 200);
    }
  }, 300);
}

async function quickEvaluate(stdId) {
  showToast('جاري فحص المعيار...', 'info');
  await api(`/api/evaluate/${stdId}`, { method: 'POST' });
  showToast('تم فحص المعيار وتحديث النتيجة ✅');
  renderStandards();
}

async function viewStandard(id) {
  const std = await api(`/api/standards/${id}`);
  const html = `
    <div style="margin-bottom:16px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
      <span class="id-badge" style="font-size:18px">${std.id}</span>
      <div style="flex:1">
        <h2 style="font-size:18px;font-weight:700">${std.name}</h2>
        <p style="font-size:12px;color:var(--gray-500)">${std.perspectiveName || ''} / ${std.axisName || ''}</p>
      </div>
    </div>
    <div class="flex gap-10 flex-wrap mb-20">
      ${getStatusBadge(std.evaluation ? std.evaluation.finalResult : 'لم يُقيّم')}
      <span class="badge badge-info">${std.requirements.length} متطلب</span>
      <span class="badge badge-info">${std.evidences.length} مستند إثبات</span>
      <span class="badge badge-gray">${std.files ? std.files.length : 0} ملف مرفوع</span>
    </div>
    ${std.objective ? `<div class="mb-16" style="padding:12px;background:var(--gray-50);border-radius:8px"><strong style="font-size:11px;color:var(--gray-500)">الهدف:</strong><p style="font-size:13px;margin-top:4px">${std.objective}</p></div>` : ''}
    
    <h4 style="font-size:14px;font-weight:700;margin:20px 0 10px;color:var(--primary-700);border-bottom:2px solid var(--primary-100);padding-bottom:5px">متطلبات التطبيق (المرجع)</h4>
    <div style="background:var(--gray-50); padding:15px; border-radius:8px; border-right:4px solid var(--primary-500); margin-bottom:20px">
      ${std.requirements.map((r, i) => `<div style="font-size:13px; margin-bottom:6px; color:var(--gray-700)"><strong>${i + 1}.</strong> ${r.text}</div>`).join('')}
      ${std.requirements.length === 0 ? '<div class="text-gray text-sm">لا توجد متطلبات</div>' : ''}
    </div>
      
    <h4 style="font-size:14px;font-weight:700;margin:20px 0 12px;color:var(--accent-700);border-bottom:2px solid var(--accent-100);padding-bottom:5px">مستندات الإثبات (الفحص)</h4>
    <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:20px;">
      ${std.evidences.map((e, i) => renderElementCard(std, e, 'evidence', i)).join('')}
      ${std.evidences.length === 0 ? '<div class="text-gray text-sm">لا توجد مستندات إثبات</div>' : ''}
    </div>
    
    <div class="modal-footer" style="padding-top:15px; border-top:1px solid var(--gray-200); justify-content:space-between; flex-wrap:wrap; gap:10px">
      <button class="btn btn-primary" onclick="evaluateStandard('${std.id}')">⚡ ابدأ الفحص الذكي</button>
      <button class="btn btn-secondary" onclick="closeModal()">إغلاق</button>
    </div>`;
  openModal(`بطاقة المعيار: ${std.id}`, html);
}

async function openLinkModal(stdId, elemId, type) {
  const std = await api(`/api/standards/${stdId}`);
  const allFiles = std.files || [];
  if (allFiles.length === 0) return showToast('لا توجد ملفات مرفوعة لربطها.', 'warning');

  const label = type === 'requirement' ? 'للمتطلب' : 'لمستند الإثبات';
  let html = `
    <p class="mb-16 text-sm">اختر شاهداً من الشواهد المرفوعة لربطه ${label}:</p>
    <div style="max-height:300px; overflow-y:auto; border:1px solid var(--gray-200); border-radius:8px">
      ${allFiles.map(f => `
        <div class="clickable" style="padding:12px; border-bottom:1px solid var(--gray-100); display:flex; justify-content:space-between; align-items:center" onclick="linkFileToElement('${f.id}', '${elemId}', '${type}', '${stdId}')">
          <div style="display:flex; align-items:center; gap:10px">
            <span style="font-size:20px">📄</span>
            <div><div style="font-weight:600; font-size:13px">${f.originalName}</div><div style="font-size:11px; color:var(--gray-500)">تاريخ الرفع: ${formatDate(f.uploadedAt)}</div></div>
          </div>
          <button class="btn btn-secondary btn-sm">ربط</button>
        </div>
      `).join('')}
    </div>
    <div class="modal-footer" style="padding:15px 0 0"><button class="btn btn-secondary" onclick="closeModal(); viewStandard('${stdId}')">إلغاء</button></div>`;
  openModal('ربط شاهد موجود', html);
}

async function linkFileToElement(fileId, linkedId, linkedType, stdId) {
  showToast('جاري الربط...', 'info');
  const res = await api(`/api/files/${fileId}/link`, { method: 'POST', body: JSON.stringify({ linkedId, linkedType }) });
  if (res.success) { showToast('تم ربط الشاهد بنجاح ✅'); viewStandard(stdId); }
  else showToast('حدث خطأ أثناء الربط', 'error');
}

async function evaluateStandard(id) {
  showToast('جاري تقييم المعيار...', 'info');
  const result = await api(`/api/evaluate/${id}`, { method: 'POST' });
  closeModal();
  showToast(`نتيجة التقييم: ${result.finalResult}`);
  if (APP.currentPage === 'dashboard') renderDashboard();
  else if (APP.currentPage === 'standards') renderStandards();
  else if (APP.currentPage === 'results') renderResults();
}
