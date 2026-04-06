// ===== Client-Side API Layer =====
// طبقة API محلية تحاكي عمل السيرفر الخلفي
// تعمل بالكامل في المتصفح بدون أي اتصال بالشبكة

(function() {
  // In-memory database (cloned from embedded DB)
  let db = JSON.parse(JSON.stringify(DB));
  
  // Load any saved state from localStorage
  try {
    const saved = localStorage.getItem('mawaaem_db');
    if (saved) {
      const parsedSaved = JSON.parse(saved);
      // Merge saved evaluations and files
      if (parsedSaved.evaluations) db.evaluations = parsedSaved.evaluations;
      if (parsedSaved.uploadedFiles) db.uploadedFiles = parsedSaved.uploadedFiles;
      if (parsedSaved.auditLog) db.auditLog = parsedSaved.auditLog;
      if (parsedSaved.users) db.users = parsedSaved.users;
      if (parsedSaved.departments) db.departments = parsedSaved.departments;
    }
  } catch(e) { console.warn('Could not load saved state:', e); }

  function saveDB() {
    try {
      localStorage.setItem('mawaaem_db', JSON.stringify({
        evaluations: db.evaluations,
        uploadedFiles: db.uploadedFiles,
        auditLog: db.auditLog,
        users: db.users,
        departments: db.departments
      }));
    } catch(e) { console.warn('Could not save state:', e); }
  }

  function generateId() {
    return 'xxxx-xxxx-xxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  }

  function addAuditLog(action, entity, entityId, userId, details) {
    db.auditLog.push({
      id: generateId(),
      timestamp: new Date().toISOString(),
      action, entity, entityId,
      userId: userId || 'admin-001',
      details: details || ''
    });
    if (db.auditLog.length > 5000) db.auditLog = db.auditLog.slice(-5000);
  }

  // ========= API Route Handlers =========
  const routes = {
    'GET /api/meta': () => ({
      ...db.meta,
      measurementCycle: db.measurementCycles?.[0]?.name || 'دورة قياس 2026',
      source: 'دليل المعايير الأساسية للتحول الرقمي V4.0 - هيئة الحكومة الرقمية'
    }),

    'GET /api/perspectives': () => db.perspectives,

    'GET /api/standards': (params) => {
      let results = db.standards.filter(s => s.isActive !== false);
      if (params.perspectiveId) results = results.filter(s => String(s.perspectiveId) === params.perspectiveId);
      if (params.axisId) results = results.filter(s => s.axisId === params.axisId);
      if (params.search) {
        const q = params.search.toLowerCase();
        results = results.filter(s => s.name.toLowerCase().includes(q) || s.id.includes(q) || s.objective.toLowerCase().includes(q));
      }
      return results.map(s => {
        const eval_ = db.evaluations.find(e => e.standardId === s.id && e.cycleId === 'cycle-2026');
        const files = db.uploadedFiles.filter(f => f.standardId === s.id);
        return { ...s, evaluation: eval_ || null, filesCount: files.length, complianceStatus: eval_ ? eval_.finalResult : 'لم يُقيّم' };
      });
    },

    'GET /api/standards/:id': (params) => {
      const std = db.standards.find(s => s.id === params.id);
      if (!std) return { error: 'المعيار غير موجود' };
      const eval_ = db.evaluations.find(e => e.standardId === std.id && e.cycleId === 'cycle-2026');
      const files = db.uploadedFiles.filter(f => f.standardId === std.id);
      return { ...std, evaluation: eval_ || null, files };
    },

    'GET /api/files': (params) => {
      let files = db.uploadedFiles;
      if (params.standardId) files = files.filter(f => f.standardId === params.standardId);
      if (params.requirementId) files = files.filter(f => f.requirementId === params.requirementId);
      if (params.status) files = files.filter(f => f.workflowStatus === params.status);
      return files;
    },

    'GET /api/files/:id': (params) => {
      const file = db.uploadedFiles.find(f => f.id === params.id);
      return file || { error: 'الملف غير موجود' };
    },

    'DELETE /api/files/:id': (params, body) => {
      const idx = db.uploadedFiles.findIndex(f => f.id === params.id);
      if (idx < 0) return { error: 'الملف غير موجود' };
      const file = db.uploadedFiles[idx];
      db.uploadedFiles.splice(idx, 1);
      addAuditLog('حذف', 'ملف', file.id, body?.userId, 'حذف ملف: ' + file.originalName);
      saveDB();
      return { success: true };
    },

    'POST /api/files/upload': (params, body) => {
      const fileRecord = {
        id: generateId(),
        originalName: body.fileName || 'ملف مرفوع',
        storedName: generateId(),
        mimeType: body.mimeType || 'application/octet-stream',
        size: body.fileSize || 0,
        standardId: body.standardId || '',
        linkedRequirements: body.linkedType === 'requirement' && body.linkedId ? [body.linkedId] : [],
        linkedEvidences: body.linkedType === 'evidence' && body.linkedId ? [body.linkedId] : [],
        evidenceId: body.linkedType === 'evidence' ? body.linkedId : (body.evidenceId || ''),
        requirementId: body.linkedType === 'requirement' ? body.linkedId : (body.requirementId || ''),
        departmentId: body.departmentId || '',
        description: body.description || '',
        documentDate: body.documentDate || '',
        isApproved: body.isApproved === 'true' || body.isApproved === true,
        hasReference: body.hasReference === 'true' || body.hasReference === true,
        referenceNumber: body.referenceNumber || '',
        evidenceType: body.evidenceType || 'مستند',
        status: 'مرفوع',
        workflowStatus: 'رفع أولي',
        version: 1,
        versions: [{ version: 1, uploadedAt: new Date().toISOString(), filename: 'local', uploadedBy: body.userId || 'admin-001' }],
        uploadedBy: body.userId || 'admin-001',
        uploadedAt: new Date().toISOString(),
        analysisResult: null,
        reviewNotes: [],
        cycleId: 'cycle-2026'
      };
      db.uploadedFiles.push(fileRecord);
      addAuditLog('رفع', 'ملف', fileRecord.id, body.userId, 'رفع ملف: ' + fileRecord.originalName);
      saveDB();
      return fileRecord;
    },

    'POST /api/files/:id/link': (params, body) => {
      const file = db.uploadedFiles.find(f => f.id === params.id);
      if (!file) return { error: 'الملف غير موجود' };
      const { linkedType, linkedId } = body;
      if (!linkedType || !linkedId) return { error: 'بيانات الربط غير مكتملة' };
      let linked = false;
      if (linkedType === 'requirement') {
        if (!file.linkedRequirements) file.linkedRequirements = [];
        if (!file.linkedRequirements.includes(linkedId)) { file.linkedRequirements.push(linkedId); linked = true; }
      } else if (linkedType === 'evidence') {
        if (!file.linkedEvidences) file.linkedEvidences = [];
        if (!file.linkedEvidences.includes(linkedId)) { file.linkedEvidences.push(linkedId); linked = true; }
      }
      if (linked) { addAuditLog('ربط', 'ملف', file.id, body.userId, 'إعادة ربط'); saveDB(); }
      return { success: true, file };
    },

    'PUT /api/files/:id/workflow': (params, body) => {
      const file = db.uploadedFiles.find(f => f.id === params.id);
      if (!file) return { error: 'الملف غير موجود' };
      const validTransitions = {
        'رفع أولي': ['قيد الفحص'], 'قيد الفحص': ['ملاحظات', 'معتمد'],
        'ملاحظات': ['إعادة رفع'], 'إعادة رفع': ['قيد الفحص'],
        'معتمد': ['جاهز للرفع'], 'جاهز للرفع': []
      };
      const newStatus = body.workflowStatus;
      const allowed = validTransitions[file.workflowStatus] || [];
      if (!allowed.includes(newStatus)) return { error: 'انتقال غير مسموح' };
      file.workflowStatus = newStatus;
      if (body.notes) {
        file.reviewNotes.push({ id: generateId(), text: body.notes, by: body.userId || 'admin-001', at: new Date().toISOString(), status: newStatus });
      }
      addAuditLog('سير عمل', 'ملف', file.id, body.userId, 'تغيير حالة الملف إلى: ' + newStatus);
      saveDB();
      return file;
    },

    'POST /api/evaluate/:standardId': (params, body) => {
      const std = db.standards.find(s => s.id === params.standardId);
      if (!std) return { error: 'المعيار غير موجود' };

      if (!std.applicability.isApplicable || std.applicability.hasExemption) {
        const evaluation = {
          id: generateId(), standardId: std.id, cycleId: 'cycle-2026', finalResult: 'لا ينطبق',
          reason: std.applicability.hasExemption ? 'استثناء نافذ' : 'المعيار غير منطبق على الجهة',
          evidenceResults: [], recommendations: [], evaluatedAt: new Date().toISOString(),
          evaluatedBy: body?.userId || 'admin-001', confidenceLevel: 'عالية', needsHumanReview: false
        };
        const existingIdx = db.evaluations.findIndex(e => e.standardId === std.id && e.cycleId === 'cycle-2026');
        if (existingIdx >= 0) db.evaluations[existingIdx] = evaluation;
        else db.evaluations.push(evaluation);
        addAuditLog('تقييم', 'معيار', std.id, body?.userId, 'تقييم المعيار: لا ينطبق');
        saveDB();
        return evaluation;
      }

      const files = db.uploadedFiles.filter(f => f.standardId === std.id);
      const isFileLinked = (f, elemId, type) => {
        if (type === 'requirement') return (f.linkedRequirements && f.linkedRequirements.includes(elemId)) || f.requirementId === elemId;
        if (type === 'evidence') return (f.linkedEvidences && f.linkedEvidences.includes(elemId)) || f.evidenceId === elemId;
        return false;
      };

      const evaluateElement = (elem, type) => {
        const elFiles = files.filter(f => isFileLinked(f, elem.id, type));
        let status = 'غير مكتمل'; let notes = []; let recommendations = []; let confidence = 'متوسطة';
        const label = type === 'requirement' ? 'للمتطلب' : 'لمستند الإثبات';
        if (elFiles.length === 0) {
          notes.push('لا يوجد شاهد مرفوع ' + label + '.'); recommendations.push('يجب رفع أو ربط شاهد يغطي ' + label + '.'); confidence = 'عالية';
        } else {
          let issues = 0;
          if (elFiles.filter(f => !f.isApproved).length > 0) { notes.push('يوجد شواهد غير معتمدة رسميًا.'); recommendations.push('تأكد من الاعتماد الرسمي للشواهد.'); issues++; }
          if (elFiles.filter(f => !f.documentDate).length > 0) { notes.push('يوجد شواهد بدون تاريخ موثق.'); recommendations.push('يرجى إرفاق تواريخ المستندات.'); issues++; }
          if (elFiles.filter(f => f.workflowStatus === 'ملاحظات').length > 0) { notes.push('يوجد مرفقات رُفضت من قبل المراجع.'); recommendations.push('يرجى مراجعة الملاحظات وتحديث الشواهد.'); issues++; }
          if (issues === 0) { status = 'مكتمل'; confidence = 'عالية'; }
          else if (issues <= 1) { status = 'مكتمل جزئيًا'; confidence = 'متوسطة'; }
          else { status = 'غير مكتمل'; confidence = 'عالية'; }
        }
        return { elementId: elem.id, type, elementText: elem.text, status, notes, recommendations, confidence, filesCount: elFiles.length, needsHumanReview: confidence !== 'عالية' };
      };

      const evResults = (std.evidences || []).map(e => evaluateElement(e, 'evidence'));
      const allElements = [...evResults];
      const unmet = allElements.filter(r => r.status === 'غير مكتمل' || r.status === 'غير واضح').length;
      const partial = allElements.filter(r => r.status === 'مكتمل جزئيًا').length;
      const met = allElements.filter(r => r.status === 'مكتمل').length;
      const total = allElements.length;
      const issues = total - met;

      let finalResult, reason;
      if (total === 0) { finalResult = 'لم يُقيّم'; reason = 'لا توجد عناصر تقييم محددة لهذا المعيار'; }
      else if (issues === 0) { finalResult = 'التزام كلي'; reason = 'جميع مستندات الإثبات المطلوبة مكتملة ومطابقة'; }
      else if (issues === 1) { finalResult = 'التزام جزئي'; reason = 'يوجد مستند إثبات واحد غير مكتمل أو ناقص'; }
      else { finalResult = 'عدم التزام'; reason = 'يوجد عدد (' + issues + ') مستندات إثبات غير مكتملة أو ناقصة'; }

      const allRecs = []; allElements.forEach(r => r.recommendations.forEach(rec => { if (!allRecs.includes(rec)) allRecs.push(rec); }));

      const evaluation = {
        id: generateId(), standardId: std.id, standardName: std.name, cycleId: 'cycle-2026',
        finalResult, reason,
        requirementResults: (std.requirements || []).map(r => ({ elementId: r.id, type: 'requirement', status: 'مرجع', elementText: r.text })),
        evidenceResults: evResults, recommendations: allRecs,
        statistics: { total, met, partial, unmet },
        evaluatedAt: new Date().toISOString(), evaluatedBy: body?.userId || 'admin-001',
        confidenceLevel: allElements.some(r => r.confidence === 'منخفضة') ? 'منخفضة' : allElements.some(r => r.confidence === 'متوسطة') ? 'متوسطة' : 'عالية',
        needsHumanReview: allElements.some(r => r.needsHumanReview)
      };

      const existingIdx = db.evaluations.findIndex(e => e.standardId === std.id && e.cycleId === 'cycle-2026');
      if (existingIdx >= 0) db.evaluations[existingIdx] = evaluation;
      else db.evaluations.push(evaluation);
      addAuditLog('تقييم', 'معيار', std.id, body?.userId, 'تقييم المعيار: ' + finalResult);
      saveDB();
      return evaluation;
    },

    'POST /api/evaluate-all': (params, body) => {
      const results = [];
      db.standards.filter(s => s.isActive).forEach(std => {
        const files = db.uploadedFiles.filter(f => f.standardId === std.id);
        if (!std.applicability.isApplicable || std.applicability.hasExemption) {
          const ev = { id: generateId(), standardId: std.id, standardName: std.name, cycleId: 'cycle-2026', finalResult: 'لا ينطبق', reason: std.applicability.hasExemption ? 'استثناء نافذ' : 'غير منطبق', evidenceResults: [], recommendations: [], statistics: { total: 0, met: 0, partial: 0, unmet: 0 }, evaluatedAt: new Date().toISOString(), evaluatedBy: 'admin-001', confidenceLevel: 'عالية', needsHumanReview: false };
          const existingIdx = db.evaluations.findIndex(e => e.standardId === std.id && e.cycleId === 'cycle-2026');
          if (existingIdx >= 0) db.evaluations[existingIdx] = ev; else db.evaluations.push(ev);
          results.push(ev); return;
        }
        const evResults = (std.evidences || []).map(e => {
          const elFiles = files.filter(f => (f.linkedEvidences && f.linkedEvidences.includes(e.id)) || f.evidenceId === e.id);
          let status = elFiles.length > 0 ? (elFiles.some(f => !f.isApproved) ? 'مكتمل جزئيًا' : 'مكتمل') : 'غير مكتمل';
          return { elementId: e.id, type: 'evidence', status, filesCount: elFiles.length };
        });
        const total = evResults.length;
        const met = evResults.filter(r => r.status === 'مكتمل').length;
        const partial = evResults.filter(r => r.status === 'مكتمل جزئيًا').length;
        const unmet = evResults.filter(r => r.status === 'غير مكتمل').length;
        const issues = total - met;
        let finalResult = 'لم يُقيّم';
        if (total > 0) { if (issues === 0) finalResult = 'التزام كلي'; else if (issues === 1) finalResult = 'التزام جزئي'; else finalResult = 'عدم التزام'; }
        const ev = { id: generateId(), standardId: std.id, standardName: std.name, cycleId: 'cycle-2026', finalResult, reason: '', requirementResults: (std.requirements || []).map(r => ({ elementId: r.id, type: 'requirement', status: 'مرجع' })), evidenceResults: evResults, recommendations: [], statistics: { total, met, partial, unmet }, evaluatedAt: new Date().toISOString(), evaluatedBy: 'admin-001', confidenceLevel: 'متوسطة', needsHumanReview: true };
        const existingIdx = db.evaluations.findIndex(e => e.standardId === std.id && e.cycleId === 'cycle-2026');
        if (existingIdx >= 0) db.evaluations[existingIdx] = ev; else db.evaluations.push(ev);
        results.push(ev);
      });
      saveDB();
      return { evaluated: results.length, results };
    },

    'GET /api/evaluations': (params) => {
      let evals = db.evaluations;
      if (params.cycleId) evals = evals.filter(e => e.cycleId === params.cycleId);
      if (params.result) evals = evals.filter(e => e.finalResult === params.result);
      return evals;
    },

    'GET /api/evaluations/:standardId': (params) => {
      const eval_ = db.evaluations.find(e => e.standardId === params.standardId && e.cycleId === (params.cycleId || 'cycle-2026'));
      return eval_ || { error: 'لا يوجد تقييم لهذا المعيار' };
    },

    'GET /api/dashboard': () => {
      const activeStandards = db.standards.filter(s => s.isActive);
      const evals = db.evaluations.filter(e => e.cycleId === 'cycle-2026');
      const files = db.uploadedFiles;
      const compliance = {
        'التزام كلي': evals.filter(e => e.finalResult === 'التزام كلي').length,
        'التزام جزئي': evals.filter(e => e.finalResult === 'التزام جزئي').length,
        'عدم التزام': evals.filter(e => e.finalResult === 'عدم التزام').length,
        'لا ينطبق': evals.filter(e => e.finalResult === 'لا ينطبق').length,
        'لم يُقيّم': activeStandards.length - evals.length
      };
      const applicableCount = activeStandards.length - compliance['لا ينطبق'];
      const readinessPercent = applicableCount > 0 ? Math.round((compliance['التزام كلي'] / applicableCount) * 100) : 0;
      const perspectiveStats = db.perspectives.map(p => {
        const pStandards = activeStandards.filter(s => String(s.perspectiveId) === String(p.id));
        const pEvals = evals.filter(e => pStandards.some(s => s.id === e.standardId));
        return { id: p.id, name: p.name, totalStandards: pStandards.length, compliant: pEvals.filter(e => e.finalResult === 'التزام كلي').length, partial: pEvals.filter(e => e.finalResult === 'التزام جزئي').length, nonCompliant: pEvals.filter(e => e.finalResult === 'عدم التزام').length, notApplicable: pEvals.filter(e => e.finalResult === 'لا ينطبق').length, notEvaluated: pStandards.length - pEvals.length };
      });
      const highRisk = evals.filter(e => e.finalResult === 'عدم التزام').map(e => {
        const std = db.standards.find(s => s.id === e.standardId);
        return { id: e.standardId, name: std ? std.name : '', reason: e.reason };
      });
      const workflowStats = {
        'رفع أولي': files.filter(f => f.workflowStatus === 'رفع أولي').length,
        'قيد الفحص': files.filter(f => f.workflowStatus === 'قيد الفحص').length,
        'ملاحظات': files.filter(f => f.workflowStatus === 'ملاحظات').length,
        'إعادة رفع': files.filter(f => f.workflowStatus === 'إعادة رفع').length,
        'معتمد': files.filter(f => f.workflowStatus === 'معتمد').length,
        'جاهز للرفع': files.filter(f => f.workflowStatus === 'جاهز للرفع').length,
      };
      const recentActivity = db.auditLog.slice(-10).reverse();
      return { totalStandards: activeStandards.length, totalFiles: files.length, readinessPercent, compliance, perspectiveStats, highRisk, workflowStats, recentActivity, totalEvaluated: evals.length, applicableCount };
    },

    'GET /api/reports/summary': () => {
      const activeStandards = db.standards.filter(s => s.isActive);
      const evals = db.evaluations.filter(e => e.cycleId === 'cycle-2026');
      return {
        title: 'التقرير التنفيذي المختصر', cycle: 'دورة قياس 2026', generatedAt: new Date().toISOString(),
        totalStandards: activeStandards.length, evaluated: evals.length,
        results: { 'التزام كلي': evals.filter(e => e.finalResult === 'التزام كلي').length, 'التزام جزئي': evals.filter(e => e.finalResult === 'التزام جزئي').length, 'عدم التزام': evals.filter(e => e.finalResult === 'عدم التزام').length, 'لا ينطبق': evals.filter(e => e.finalResult === 'لا ينطبق').length },
        gaps: evals.filter(e => e.finalResult === 'عدم التزام' || e.finalResult === 'التزام جزئي').map(e => ({ standardId: e.standardId, standardName: e.standardName || '', result: e.finalResult, reason: e.reason, recommendations: e.recommendations })),
        recommendations: [...new Set(evals.flatMap(e => e.recommendations || []))]
      };
    },

    'GET /api/reports/detailed': () => {
      return db.standards.filter(s => s.isActive).map(std => {
        const eval_ = db.evaluations.find(e => e.standardId === std.id && e.cycleId === 'cycle-2026');
        const files = db.uploadedFiles.filter(f => f.standardId === std.id);
        return { perspectiveName: std.perspectiveName, axisName: std.axisName, standardId: std.id, standardName: std.name, objective: std.objective, requirementsCount: std.requirements.length, evidencesCount: std.evidences.length, filesUploaded: files.length, evaluation: eval_ || null, complianceStatus: eval_ ? eval_.finalResult : 'لم يُقيّم', owner: std.ownership.administrationName || 'غير محدد' };
      });
    },

    'GET /api/reports/by-department': () => {
      const deptMap = {};
      db.standards.filter(s => s.isActive).forEach(std => {
        const dept = std.ownership.administrationName || 'غير محدد';
        if (!deptMap[dept]) deptMap[dept] = { department: dept, standards: [], total: 0, compliant: 0, partial: 0, nonCompliant: 0, notApplicable: 0, notEvaluated: 0 };
        const eval_ = db.evaluations.find(e => e.standardId === std.id && e.cycleId === 'cycle-2026');
        const status = eval_ ? eval_.finalResult : 'لم يُقيّم';
        deptMap[dept].total++;
        if (status === 'التزام كلي') deptMap[dept].compliant++;
        else if (status === 'التزام جزئي') deptMap[dept].partial++;
        else if (status === 'عدم التزام') deptMap[dept].nonCompliant++;
        else if (status === 'لا ينطبق') deptMap[dept].notApplicable++;
        else deptMap[dept].notEvaluated++;
        deptMap[dept].standards.push({ id: std.id, name: std.name, status });
      });
      return Object.values(deptMap);
    },

    'GET /api/departments': () => db.departments,
    'POST /api/departments': (params, body) => {
      const dept = { id: 'dept-' + generateId().substring(0, 6), name: body.name, code: body.code || '' };
      db.departments.push(dept);
      saveDB();
      return dept;
    },

    'GET /api/users': () => db.users,
    'POST /api/users': (params, body) => {
      const user = { id: 'user-' + generateId().substring(0, 6), name: body.name, email: body.email, role: body.role, department: body.department || '', isActive: true, createdAt: new Date().toISOString() };
      db.users.push(user);
      saveDB();
      return user;
    },

    'GET /api/audit-log': (params) => {
      let logs = db.auditLog.slice().reverse();
      if (params.entity) logs = logs.filter(l => l.entity === params.entity);
      if (params.limit) logs = logs.slice(0, parseInt(params.limit));
      else logs = logs.slice(0, 100);
      return logs;
    },

    'GET /api/glossary': () => db.glossary,
    'GET /api/cycles': () => db.measurementCycles,
    'GET /api/evidence-rules': (params) => {
      if (params.standardId) {
        const std = db.standards.find(s => s.id === params.standardId);
        return std ? (std.evidenceRules || std.evidences || []) : [];
      }
      return db.standards.flatMap(s => (s.evidenceRules || s.evidences || []).map(r => ({ ...r, standardId: s.id, standardName: s.name })));
    }
  };

  // ========= Router =========
  function matchRoute(method, url) {
    const urlObj = new URL(url, 'http://localhost');
    const pathname = urlObj.pathname;
    const queryParams = Object.fromEntries(urlObj.searchParams);
    
    // Try exact match first
    const exactKey = method + ' ' + pathname;
    if (routes[exactKey]) return { handler: routes[exactKey], params: { ...queryParams } };

    // Try parameterized routes
    for (const routeKey of Object.keys(routes)) {
      const [rMethod, rPath] = routeKey.split(' ');
      if (rMethod !== method) continue;
      
      const routeParts = rPath.split('/');
      const urlParts = pathname.split('/');
      if (routeParts.length !== urlParts.length) continue;
      
      const params = { ...queryParams };
      let match = true;
      for (let i = 0; i < routeParts.length; i++) {
        if (routeParts[i].startsWith(':')) {
          params[routeParts[i].substring(1)] = urlParts[i];
        } else if (routeParts[i] !== urlParts[i]) {
          match = false; break;
        }
      }
      if (match) return { handler: routes[routeKey], params };
    }
    return null;
  }

  // ========= Override fetch =========
  const originalFetch = window.fetch;
  window.fetch = function(url, opts = {}) {
    const urlStr = typeof url === 'string' ? url : url.toString();
    
    // Only intercept API calls
    if (!urlStr.includes('/api/')) {
      return originalFetch.apply(this, arguments);
    }

    const method = (opts.method || 'GET').toUpperCase();
    let body = null;
    
    if (opts.body) {
      if (opts.body instanceof FormData) {
        body = {};
        for (const [key, value] of opts.body.entries()) {
          if (value instanceof File) {
            body.fileName = value.name;
            body.fileSize = value.size;
            body.mimeType = value.type;
          } else {
            body[key] = value;
          }
        }
      } else if (typeof opts.body === 'string') {
        try { body = JSON.parse(opts.body); } catch(e) { body = {}; }
      }
    }

    const route = matchRoute(method, urlStr);
    if (route) {
      const result = route.handler(route.params, body);
      return Promise.resolve(new Response(JSON.stringify(result), {
        status: result?.error ? 404 : 200,
        headers: { 'Content-Type': 'application/json' }
      }));
    }

    console.warn('Unmatched API route:', method, urlStr);
    return Promise.resolve(new Response(JSON.stringify({ error: 'Route not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } }));
  };

  console.log('✅ طبقة API المحلية جاهزة - النسخة الثابتة تعمل بدون سيرفر');
})();
