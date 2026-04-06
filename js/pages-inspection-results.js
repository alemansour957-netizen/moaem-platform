// ===== Inspection & Results Pages =====

// --- Inspection Page ---
async function renderInspection() {
  const el = document.getElementById('page-content');
  el.innerHTML = '<div class="spinner"></div>';
  const [standards, files] = await Promise.all([api('/api/standards'), api('/api/files')]);
  
  const pendingFiles = files.filter(f => ['رفع أولي', 'قيد الفحص', 'إعادة رفع'].includes(f.workflowStatus));

  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 style="color:var(--primary-500)">فحص شواهد الامتثال</h3>
        <span class="badge" style="background:var(--accent-50); color:var(--accent-600)">${pendingFiles.length} شواهد معلقة</span>
      </div>
      <div class="card-body">
        <p class="text-gray mb-20" style="font-size:13px">تحقق من جودة وموثوقية الشواهد المرفوعة قبل اعتماد نتيجة المعيار النهائية.</p>
        
        ${pendingFiles.length === 0 ? '<div class="empty-state"><h4>لا توجد ملفات بانتظار الفحص</h4><p>تم الانتهاء من مراجعة كافة الشواهد المرفوعة حالياً.</p></div>' : 
        `<div class="table-container">
          <table>
            <thead>
              <tr style="text-align:right">
                <th>المعيار</th>
                <th>اسم ملف الشاهد</th>
                <th>تاريخ الرفع</th>
                <th>الحالة الحالية</th>
                <th style="text-align:center">الإجراء</th>
              </tr>
            </thead>
            <tbody>
              ${pendingFiles.map(f => {
                const std = standards.find(s => s.id === f.standardId);
                return `
                  <tr>
                    <td><span class="std-code-badge">${std ? std.id : f.standardId}</span></td>
                    <td><div style="font-weight:600">${f.originalName}</div></td>
                    <td>${formatDate(f.uploadedAt)}</td>
                    <td>${getWorkflowBadge(f.workflowStatus)}</td>
                    <td style="text-align:center"><button class="btn btn-primary btn-sm" onclick="inspectFile('${f.id}')">بدء الفحص</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>`}
      </div>
    </div>
  `;
}

async function inspectFile(fileId) {
  const file = await api(`/api/files/${fileId}`);
  const std = (await api(`/api/standards/${file.standardId}`)) || {};
  
  // Get linked items names
  const linkedReqs = (std.requirements || []).filter(r => (file.linkedRequirements && file.linkedRequirements.includes(r.id)) || file.requirementId === r.id);
  const linkedEvs = (std.evidences || []).filter(e => (file.linkedEvidences && file.linkedEvidences.includes(e.id)) || file.evidenceId === e.id);

  const html = `
    <div class="grid-2 gap-20">
      <div>
        <h4 class="section-title">تفاصيل الملف والشواهد</h4>
        <div class="mb-16"><strong>الاسم:</strong> ${file.originalName}</div>
        <div class="mb-16"><strong>المعيار:</strong> ${std.id} - ${std.name}</div>
        
        <div class="mb-16">
          <strong style="display:block; margin-bottom:4px">العناصر المرتبطة بهذا الملف:</strong>
          <ul style="font-size:12px; padding-right:20px; color:var(--primary-700)">
            ${linkedReqs.map(r => `<li><span class="badge badge-info" style="font-size:10px; margin-left:5px">متطلب</span> ${r.text}</li>`).join('')}
            ${linkedEvs.map(e => `<li><span class="badge badge-success" style="font-size:10px; margin-left:5px">مستند</span> ${e.text}</li>`).join('')}
            ${linkedReqs.length === 0 && linkedEvs.length === 0 ? '<li class="text-gray">لا يوجد ارتباطات محددة</li>' : ''}
          </ul>
        </div>
        
        <div class="mb-16"><strong>الاعتماد الرسمي:</strong> ${file.isApproved ? '✅ متوفر' : '❌ مفقود'}</div>
        <div class="mb-16"><strong>المرجع أو القرار:</strong> ${file.hasReference ? '✅ متوفر' : '❌ مفقود'}</div>
      </div>
      <div>
        <h4 class="section-title">قائمة الفحص الذكي للشاهد (Checklist)</h4>
        <ul style="font-size:13px; color:var(--gray-700); padding-right:20px; line-height:1.8">
          <li>هل تم رفع الشاهد المطلوب فعليًا؟</li>
          <li>هل الشاهد مناسب لهذا المستند أم لا؟</li>
          <li>هل الشاهد يعكس التطبيق بشكل مباشر (وليس مجرد مقترح)؟</li>
          <li>هل الشاهد واضح وكافٍ ويغطي المطلوب؟</li>
          <li>هل الشاهد حديث وضمن فترة الصلاحية؟</li>
          <li>هل يحمل اعتمادات رسمية (توقيع، ختم) إن لزم؟</li>
          <li>هل يوجد نقص في الجهة المصدرة أو التسمية والمحتوى؟</li>
        </ul>
      </div>
    </div>
    <hr style="margin:20px 0; border:0; border-top:1px solid var(--gray-200)">
    <div class="mb-20">
      <label style="display:block; font-size:13px; font-weight:600; margin-bottom:8px">ملاحظات الفحص:</label>
      <textarea id="inspect-notes" class="form-control" rows="3" placeholder="أدخل أي ملاحظات حول الشاهد (نواقص، احتياج للتحديث، الخ)..."></textarea>
    </div>
    <div class="modal-footer" style="padding:0; border:0; margin-top:20px">
      <button class="btn btn-success" onclick="updateFileStatus('${file.id}', 'معتمد')">اعتماد الشاهد</button>
      <button class="btn btn-danger" onclick="updateFileStatus('${file.id}', 'ملاحظات')" >إعادة بملاحظات</button>
      <button class="btn btn-secondary" onclick="closeModal()">إلغاء</button>
    </div>
  `;
  openModal('فحص الشاهد', html);
}

async function updateFileStatus(fileId, status) {
  const notes = document.getElementById('inspect-notes').value;
  await api(`/api/files/${fileId}/workflow`, {
    method: 'PUT',
    body: JSON.stringify({ workflowStatus: status, notes: notes })
  });
  showToast(`تم تغيير حالة الملف إلى: ${status}`, status === 'معتمد' ? 'success' : 'warning');
  closeModal();
  renderInspection();
}

// --- Results Page ---
async function renderResults() {
  const el = document.getElementById('page-content');
  el.innerHTML = '<div class="spinner"></div>';
  const [evaluations, standards] = await Promise.all([
    api('/api/evaluations?cycleId=cycle-2026'),
    api('/api/standards')
  ]);

  const stats = {
    'التزام كلي': 0, 'التزام جزئي': 0, 'عدم التزام': 0, 'لا ينطبق': 0
  };
  evaluations.forEach(e => { if (stats[e.finalResult] !== undefined) stats[e.finalResult]++; });

  el.innerHTML = `
    <div class="card" class="mb-20">
      <div class="card-header">
        <h3 style="color:var(--primary-500)">ملخص نتائج الامتثال</h3>
      </div>
      <div class="card-body">
        <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr);">
          <div class="stat-card" style="padding:15px; border-right:4px solid var(--success)">
            <div class="stat-info"><h4>التزام كلي</h4><div class="stat-value" style="color:var(--success)">${stats['التزام كلي']}</div></div>
          </div>
          <div class="stat-card" style="padding:15px; border-right:4px solid var(--warning)">
            <div class="stat-info"><h4>التزام جزئي</h4><div class="stat-value" style="color:var(--warning)">${stats['التزام جزئي']}</div></div>
          </div>
          <div class="stat-card" style="padding:15px; border-right:4px solid var(--danger)">
            <div class="stat-info"><h4>عدم التزام</h4><div class="stat-value" style="color:var(--danger)">${stats['عدم التزام']}</div></div>
          </div>
          <div class="stat-card" style="padding:15px; border-right:4px solid var(--gray-400)">
            <div class="stat-info"><h4>لا ينطبق</h4><div class="stat-value" style="color:var(--gray-500)">${stats['لا ينطبق']}</div></div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>تفاصيل النتائج</h3>
      </div>
      <div class="card-body">
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>المعيار</th>
                <th>النتيجة النهائية</th>
                <th>المتطلبات/المستندات (مكتمل)</th>
                <th>مستوى الثقة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              ${evaluations.map(e => {
                const std = standards.find(s => s.id === e.standardId);
                return `
                  <tr>
                    <td><strong>${e.standardId}</strong><br><span style="font-size:12px">${e.standardName || (std?std.name:'')}</span></td>
                    <td>${getStatusBadge(e.finalResult)}</td>
                    <td>${e.statistics ? `${e.statistics.met} / ${e.statistics.total}` : '-'}</td>
                    <td><span class="badge badge-${e.confidenceLevel === 'عالية' ? 'success' : e.confidenceLevel === 'متوسطة' ? 'warning' : 'danger'}">${e.confidenceLevel}</span></td>
                    <td><button class="btn btn-secondary btn-sm" onclick="viewEvaluationDetail('${e.standardId}')">التفاصيل</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

async function viewEvaluationDetail(standardId) {
  const ev = await api(`/api/evaluations/${standardId}`);
  if(ev.error) return showToast(ev.error, 'error');

  const html = `
    <div class="mb-20">
      <h3 style="font-size:18px; font-weight:700; margin-bottom:10px">${ev.standardId} - ${ev.standardName}</h3>
      <div class="flex gap-10">
        ${getStatusBadge(ev.finalResult)}
        <span class="badge badge-info">مستوى الثقة: ${ev.confidenceLevel}</span>
      </div>
    </div>
    
    <div class="mb-20" style="padding:15px; background:var(--gray-50); border-radius:var(--radius-md); border:1px solid var(--gray-200)">
      <strong style="font-size:13px; display:block; margin-bottom:5px">سبب الحكم:</strong>
      <p style="font-size:13px; color:var(--gray-700)">${ev.reason || 'لا يوجد'}</p>
    </div>

    ${ev.requirementResults && ev.requirementResults.length > 0 ? `
      <h4 class="section-title" style="color:var(--primary-700); margin-top:20px">نتائج مراجعة المتطلبات التطبيقية</h4>
      ${ev.requirementResults.map((r, i) => renderResultItem(r, i, 'متطلب')).join('')}
    ` : ''}

    ${ev.evidenceResults && ev.evidenceResults.length > 0 ? `
      <h4 class="section-title" style="color:var(--success-700); margin-top:30px">نتائج مراجعة مستندات الإثبات</h4>
      ${ev.evidenceResults.map((r, i) => renderResultItem(r, i, 'مستند إثبات')).join('')}
    ` : ''}

    ${(!ev.requirementResults || ev.requirementResults.length === 0) && (!ev.evidenceResults || ev.evidenceResults.length === 0) 
      ? '<div class="text-gray text-sm">لا توجد تفاصيل فحص متوفرة.</div>' : ''}
    
    <div class="modal-footer" style="padding-top:20px;">
      <button class="btn btn-secondary" onclick="closeModal()">إغلاق</button>
    </div>
  `;
  openModal('تفاصيل التقييم والملاحظات', html);
}

function renderResultItem(r, i, label) {
  const text = r.elementText || r.requirementText || r.evidenceText;
  const status = r.status;
  return `
    <div class="req-item" style="flex-direction:column; gap:10px; border:1px solid var(--gray-200); border-radius:8px; padding:15px; margin-bottom:12px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,0.03)">
      <div class="flex-between" style="width:100%">
        <div>
          <span style="font-size:10px; color:var(--gray-500); display:block; margin-bottom:2px">${label} ${i+1}</span>
          <strong style="font-size:13px">${text}</strong>
        </div>
        ${getStatusBadge(status === 'مكتمل' ? 'التزام كلي' : status === 'غير مكتمل' ? 'عدم التزام' : status === 'مكتمل جزئيًا' ? 'التزام جزئي' : status)}
      </div>
      
      ${r.notes && r.notes.length > 0 ? `
        <div style="font-size:12px; color:var(--danger); background:var(--danger-bg); padding:8px 12px; border-radius:4px; border-right:3px solid var(--danger)">
          <strong>ملاحظات النظام:</strong>
          <ul style="margin-right:15px; margin-top:4px">
            ${r.notes.map(n => `<li>${n}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
      
      ${r.recommendations && r.recommendations.length > 0 ? `
         <div style="font-size:12px; color:var(--info); background:var(--info-bg); padding:8px 12px; border-radius:4px; border-right:3px solid var(--info)">
          <strong>توصيات التحسين:</strong>
          <ul style="margin-right:15px; margin-top:4px">
            ${r.recommendations.map(n => `<li>${n}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
      
      <div style="font-size:11px; color:var(--gray-500); padding-top:8px; border-top:1px dashed var(--gray-100)">الشواهد المرفوعة لهذا العنصر: <strong>${r.filesCount}</strong></div>
    </div>
  `;
}
