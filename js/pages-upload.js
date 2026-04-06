// ===== Upload Page =====
async function renderUpload() {
  const el = document.getElementById('page-content');
  el.innerHTML = '<div class="spinner"></div>';
  const [standards, files, departments] = await Promise.all([
    api('/api/standards'),
    api('/api/files'),
    api('/api/departments')
  ]);
  APP.standards = standards;
  APP.files = files;
  APP.departments = departments;

  el.innerHTML = `
    <div class="grid-2 mb-24">
      <div class="card">
        <div class="card-header"><h3 style="color:var(--primary-500)">رفع شاهد جديد</h3></div>
        <div class="card-body">
          <div class="form-group">
            <label>المعيار المستهدف *</label>
            <select class="form-control" id="upload-std-select" onchange="updateLinkedOptions()">
              <option value="">اختر المعيار...</option>
              ${standards.map(s => `<option value="${s.id}">${s.id} - ${s.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>نوع الارتباط</label>
              <select class="form-control" id="upload-linked-type" disabled>
                <option value="evidence" selected>مستند إثبات (عنصر فحص)</option>
              </select>
            </div>
            <div class="form-group">
              <label>قسم مستند الإثبات المحدد *</label>
              <select class="form-control" id="upload-linked-id">
                <option value="">اختر القسم...</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>تصنيف الشاهد</label>
              <select class="form-control" id="upload-type">
                <option value="مستند">مستند</option>
                <option value="خطة">خطة</option>
                <option value="تقرير">تقرير</option>
                <option value="قرار رسمي">قرار رسمي</option>
                <option value="محضر اجتماع">محضر اجتماع</option>
                <option value="هيكل تنظيمي">هيكل تنظيمي</option>
                <option value="عقد">عقد</option>
                <option value="لقطة شاشة">لقطة شاشة</option>
                <option value="أخرى">أخرى</option>
              </select>
            </div>
            <div class="form-group">
              <label>تاريخ المستند</label>
              <input type="date" class="form-control" id="upload-date">
            </div>
          </div>
          <div class="form-group">
            <label>وصف مختصر للشاهد</label>
            <textarea class="form-control" id="upload-desc" rows="2" placeholder="اكتب وصفاً موجزاً لمحتوى الشاهد..."></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-check" style="font-size:12px"><input type="checkbox" id="upload-approved"> المستند معتمد رسمياً</label>
            </div>
            <div class="form-group">
              <label class="form-check" style="font-size:12px"><input type="checkbox" id="upload-hasref" onchange="document.getElementById('upload-refnum-wrapper').style.display = this.checked ? 'block' : 'none'"> هل يوجد رقم مرجعي؟</label>
            </div>
          </div>
          <div class="form-group" id="upload-refnum-wrapper" style="display:none">
            <label>الرقم المرجعي (الصادر/الوارد)</label>
            <input type="text" class="form-control" id="upload-refnum" placeholder="مثلاً: 1445/786/أ">
          </div>
          
          <div class="form-group">
            <label>الإدارة المختصة بالتزويد</label>
            <select class="form-control" id="upload-dept">
              <option value="">اختر الإدارة...</option>
              ${APP.departments ? APP.departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('') : ''}
            </select>
          </div>
          
          <div class="upload-zone-wrapper">
            <div class="upload-zone" id="upload-zone" onclick="document.getElementById('file-input').click()"
                 ondragover="event.preventDefault();this.classList.add('dragover')"
                 ondragleave="this.classList.remove('dragover')"
                 ondrop="event.preventDefault();this.classList.remove('dragover');handleFileDrop(event)">
              <div class="upload-icon-circle">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              </div>
              <h4>اسحب ملف الشاهد هنا</h4>
              <p>أو انقر لاختيار الملف من جهازك</p>
              <div class="upload-formats">PDF, Word, Excel, PNG, JPG</div>
            </div>
          </div>
          <input type="file" id="file-input" hidden accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.pptx,.ppt" onchange="handleFileSelect(event)">
          <div id="selected-file-info" class="mt-16" style="display:none"></div>
          <button class="btn btn-primary btn-lg mt-16" style="width:100%; margin-top:16px;" id="upload-btn" onclick="uploadFile()" disabled>بدء رفع الشاهد للمنصة</button>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <h3 style="color:var(--primary-500)">الشواهد المرفوعة سابقاً</h3>
          <span class="badge" style="background:var(--primary-50); color:var(--primary-500)">${files.length} ملف</span>
        </div>
        <div class="card-body" style="max-height:600px;overflow-y:auto">
          ${files.length === 0 ? '<div class="empty-state"><h4>لا توجد ملفات مرفوعة</h4><p>ابدأ برفع الشواهد من النموذج المجاور</p></div>' :
            files.map(f => {
              const fi = getFileIcon(f.originalName);
              const std = standards.find(s => s.id === f.standardId);
              return `<div class="file-item">
                <div class="file-icon ${fi.cls}" style="background:var(--primary-50); color:var(--primary-500)">${fi.icon}</div>
                <div class="file-info">
                  <div class="file-name">${f.originalName}</div>
                  <div class="file-meta">
                    <span style="color:var(--primary-600); font-weight:700">${std ? std.id : ''}</span>
                    <span>${formatSize(f.size)}</span>
                    <span>${getWorkflowBadge(f.workflowStatus)}</span>
                  </div>
                </div>
                <div class="file-actions">
                  <button class="btn-icon" title="عرض التفاصيل" onclick="viewFileDetail('${f.id}')">👁</button>
                  <button class="btn-icon" title="حذف" onclick="deleteFile('${f.id}')" style="color:var(--danger)">🗑</button>
                </div>
              </div>`;
            }).join('')}
        </div>
      </div>
    </div>`;
}

function getWorkflowBadge(status) {
  const m = { 'رفع أولي': 'info', 'قيد الفحص': 'warning', 'ملاحظات': 'danger', 'إعادة رفع': 'info', 'معتمد': 'success', 'جاهز للرفع': 'compliant' };
  return `<span class="badge badge-${m[status] || 'info'}">${status}</span>`;
}

function updateLinkedOptions() {
  const stdId = document.getElementById('upload-std-select').value;
  const sel = document.getElementById('upload-linked-id');
  
  sel.innerHTML = '<option value="">اختر مستند الإثبات</option>';
  if (stdId) {
    const std = APP.standards.find(s => s.id === stdId);
    if (!std || !std.evidences) return;
    
    std.evidences.forEach((e, i) => {
      sel.innerHTML += `<option value="${e.id}">${i + 1}. ${e.text.substring(0, 100)}...</option>`;
    });
  }
}

let selectedFile = null;
function handleFileSelect(e) { selectedFile = e.target.files[0]; showSelectedFile(); }
function handleFileDrop(e) { selectedFile = e.dataTransfer.files[0]; showSelectedFile(); }

function showSelectedFile() {
  if (!selectedFile) return;
  const fi = getFileIcon(selectedFile.name);
  document.getElementById('selected-file-info').style.display = 'block';
  document.getElementById('selected-file-info').innerHTML = `
    <div class="file-item"><div class="file-icon ${fi.cls}">${fi.icon}</div>
    <div class="file-info"><div class="file-name">${selectedFile.name}</div>
    <div class="file-meta"><span>${formatSize(selectedFile.size)}</span></div></div></div>`;
  document.getElementById('upload-btn').disabled = false;
}

async function uploadFile() {
  if (!selectedFile) return showToast('اختر ملفًا للرفع', 'error');
  const stdId = document.getElementById('upload-std-select').value;
  if (!stdId) return showToast('اختر المعيار أولًا', 'error');

  const linkedType = document.getElementById('upload-linked-type').value;
  const linkedId = document.getElementById('upload-linked-id').value;
  if (!linkedId) return showToast('اختر العنصر (متطلب أو مستند) المرتبط بهذا الشاهد', 'error');

  const fd = new FormData();
  fd.append('file', selectedFile);
  fd.append('standardId', stdId);
  fd.append('linkedType', linkedType);
  fd.append('linkedId', linkedId);
  fd.append('evidenceType', document.getElementById('upload-type').value);
  fd.append('documentDate', document.getElementById('upload-date').value);
  fd.append('description', document.getElementById('upload-desc').value);
  fd.append('isApproved', document.getElementById('upload-approved').checked);
  fd.append('hasReference', document.getElementById('upload-hasref').checked);
  fd.append('referenceNumber', document.getElementById('upload-refnum').value);
  fd.append('departmentId', document.getElementById('upload-dept').value);

  const btn = document.getElementById('upload-btn');
  const oldText = btn.innerText;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-sm"></span> جاري الرفع...';

  try {
    const res = await fetch('/api/files/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.id) {
      showToast('تم رفع الملف بنجاح');
      selectedFile = null;
      renderUpload();
    } else {
      showToast(data.error || 'حدث خطأ أثناء الرفع', 'error');
      btn.disabled = false;
      btn.innerText = oldText;
    }
  } catch (err) {
    console.error(err);
    showToast('حدث خطأ في الاتصال بالخادم', 'error');
    btn.disabled = false;
    btn.innerText = oldText;
  }
}

async function deleteFile(id) {
  if (!confirm('هل أنت متأكد من حذف هذا الملف؟')) return;
  await fetch(`/api/files/${id}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  showToast('تم حذف الملف');
  renderUpload();
}

async function viewFileDetail(id) {
  const f = await api(`/api/files/${id}`);
  const std = APP.standards.find(s => s.id === f.standardId);
  const steps = ['رفع أولي', 'قيد الفحص', 'ملاحظات', 'إعادة رفع', 'معتمد', 'جاهز للرفع'];
  const ci = steps.indexOf(f.workflowStatus);

  openModal('تفاصيل الملف', `
    <div class="mb-16"><strong>اسم الملف:</strong> ${f.originalName}</div>
    <div class="mb-16"><strong>المعيار:</strong> ${std ? `${std.id} - ${std.name}` : f.standardId}</div>
    <div class="mb-16"><strong>النوع:</strong> ${f.evidenceType} | <strong>الحجم:</strong> ${formatSize(f.size)} | <strong>النسخة:</strong> ${f.version}</div>
    <div class="mb-16"><strong>الوصف:</strong> ${f.description || 'غير محدد'}</div>
    <div class="mb-16"><strong>معتمد:</strong> ${f.isApproved ? '✅ نعم' : '❌ لا'} | <strong>مرجع:</strong> ${f.hasReference ? '✅ نعم' : '❌ لا'}</div>
    <h4 style="font-size:13px;font-weight:700;margin-bottom:12px">مسار سير العمل</h4>
    <div class="workflow-steps">
      ${steps.map((s, i) => `<div class="workflow-step ${i < ci ? 'completed' : i === ci ? 'active' : ''}">
        <div class="workflow-dot">${i < ci ? '✓' : i + 1}</div>
        <div class="workflow-label">${s}</div>
      </div>`).join('')}
    </div>
    <div class="modal-footer mt-20">
      ${ci < steps.length - 1 ? `<button class="btn btn-primary" onclick="advanceWorkflow('${f.id}','${steps[ci + 1]}')">نقل إلى: ${steps[ci + 1]}</button>` : ''}
      <button class="btn btn-secondary" onclick="closeModal()">إغلاق</button>
    </div>`);
}

async function advanceWorkflow(fileId, newStatus) {
  const notes = prompt('أضف ملاحظة (اختياري):');
  await api(`/api/files/${fileId}/workflow`, {
    method: 'PUT', body: JSON.stringify({ workflowStatus: newStatus, notes: notes || '' })
  });
  showToast(`تم نقل الملف إلى: ${newStatus}`);
  closeModal();
  if (APP.currentPage === 'upload') renderUpload();
}
