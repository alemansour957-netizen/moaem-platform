// ===== Dashboard Page (V4.0 Premium) =====
async function renderDashboard() {
  const el = document.getElementById('page-content');
  el.innerHTML = '<div class="spinner"></div>';
  const data = await api('/api/dashboard');
  APP.dashboard = data;

  const total = data.totalStandards;
  const c = data.compliance;
  const applicable = data.applicableCount || (total - (c['لا ينطبق'] || 0));

  el.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card animate-in">
        <div class="stat-info">
          <h4>جاهزية التحول الرقمي</h4>
          <div class="stat-value" style="color:var(--primary-500)">${data.readinessPercent}%</div>
          <div class="stat-sub">مستوى الامتثال العام</div>
        </div>
        <div class="stat-icon" style="background:var(--primary-50); color:var(--primary-500)">
          <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
      </div>

      <div class="stat-card animate-in animate-in-delay-1">
        <div class="stat-info">
          <h4>المعايير المكتملة</h4>
          <div class="stat-value" style="color:var(--accent-500)">${c['التزام كلي']}</div>
          <div class="stat-sub">من أصل ${applicable} معيار منطبق</div>
        </div>
        <div class="stat-icon" style="background:var(--accent-50); color:var(--accent-500)">
          <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/></svg>
        </div>
      </div>

      <div class="stat-card animate-in animate-in-delay-2">
        <div class="stat-info">
          <h4>إجمالي الشواهد</h4>
          <div class="stat-value">${data.totalFiles}</div>
          <div class="stat-sub">ملفات مرفوعة للنظام</div>
        </div>
        <div class="stat-icon" style="background:var(--gray-50); color:var(--gray-500)">
          <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
        </div>
      </div>

      <div class="stat-card animate-in animate-in-delay-3">
        <div class="stat-info">
          <h4>فجوات الامتثال</h4>
          <div class="stat-value" style="color:var(--danger)">${c['عدم التزام'] + c['التزام جزئي']}</div>
          <div class="stat-sub">معايير بحاجة لمعالجة</div>
        </div>
        <div class="stat-icon" style="background:rgba(239, 68, 68, 0.1); color:var(--danger)">
          <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
      </div>
    </div>

    <div class="grid-2-1 mb-24">
      <div class="card" class="animate-in animate-in-delay-2">
        <div class="card-header"><h3>توزيع الامتثال</h3>
          <button class="btn btn-primary btn-sm" onclick="evaluateAll()">⚡ تقييم جميع المعايير</button></div>
        <div class="card-body">
          <div class="compliance-bar" style="height:18px; margin-bottom:8px">
            ${barSegment(c['التزام كلي'], total, 'compliant')}
            ${barSegment(c['التزام جزئي'], total, 'partial')}
            ${barSegment(c['عدم التزام'], total, 'non-compliant')}
            ${barSegment(c['لا ينطبق'], total, 'not-applicable')}
            ${barSegment(c['لم يُقيّم'], total, 'not-evaluated')}
          </div>
          <div class="chart-legend">
            <div class="legend-item"><div class="legend-dot" style="background:var(--compliant)"></div>التزام كلي (${c['التزام كلي']})</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--partial)"></div>التزام جزئي (${c['التزام جزئي']})</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--non-compliant)"></div>عدم التزام (${c['عدم التزام']})</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--not-applicable)"></div>لا ينطبق (${c['لا ينطبق']})</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--gray-300)"></div>لم يُقيّم (${c['لم يُقيّم']})</div>
          </div>
          <div class="mt-20">
            <h4 style="font-size:13px;font-weight:700;margin-bottom:14px;color:var(--gray-700)">حسب المنظور</h4>
            ${data.perspectiveStats.filter(p => p.totalStandards > 0).map(p => `
              <div class="perspective-card mb-16" onclick="navigateTo('standards'); setTimeout(() => { const f = document.getElementById('std-perspective-filter'); if(f){ f.value='${p.id}'; f.dispatchEvent(new Event('change')); }}, 300)" style="cursor:pointer">
                <div class="flex-between" style="margin-bottom:8px">
                  <span style="font-size:12px;color:var(--gray-700);font-weight:600">${p.name}</span>
                  <span style="font-size:12px;font-weight:700;color:var(--primary-600)">${p.compliant}/${p.totalStandards}</span>
                </div>
                <div class="compliance-bar" style="height:8px">
                  ${barSegment(p.compliant, p.totalStandards, 'compliant')}
                  ${barSegment(p.partial, p.totalStandards, 'partial')}
                  ${barSegment(p.nonCompliant, p.totalStandards, 'non-compliant')}
                  ${barSegment(p.notApplicable, p.totalStandards, 'not-applicable')}
                  ${barSegment(p.notEvaluated, p.totalStandards, 'not-evaluated')}
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
      <div>
        <div class="card" class="mb-20 animate-in animate-in-delay-3">
          <div class="card-header"><h3>نسبة الجاهزية</h3></div>
          <div class="card-body text-center">${renderDonutChart(data.readinessPercent, c, total)}</div>
        </div>
        <div class="card" class="animate-in animate-in-delay-4">
          <div class="card-header"><h3>آخر الأنشطة</h3></div>
          <div class="card-body">
            ${data.recentActivity.length === 0 ? '<p class="text-gray text-sm">لا توجد أنشطة بعد</p>' :
              data.recentActivity.slice(0, 6).map(a => `
                <div class="activity-item">
                  <div class="activity-dot"></div>
                  <div><div class="activity-text">${a.details || a.action}</div>
                  <div class="activity-time">${formatDate(a.timestamp)}</div></div>
                </div>`).join('')}
          </div>
        </div>
      </div>
    </div>

    ${data.highRisk.length > 0 ? `
    <div class="card" class="mb-24 animate-in">
      <div class="card-header"><h3>⚠️ معايير عالية الخطورة (عدم التزام)</h3></div>
      <div class="card-body"><div class="table-container"><table>
        <thead><tr><th>رقم المعيار</th><th>اسم المعيار</th><th>السبب</th><th>إجراء</th></tr></thead>
        <tbody>${data.highRisk.map(h => `
          <tr class="clickable" onclick="viewStandard('${h.id}')">
            <td><strong>${h.id}</strong></td><td>${h.name}</td><td style="font-size:12px;color:var(--gray-500)">${h.reason}</td>
            <td><button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();viewStandard('${h.id}')">عرض</button></td>
          </tr>`).join('')}
        </tbody></table></div></div>
    </div>` : ''}`;
}

function renderDonutChart(percent, c, total) {
  const size = 140, r = 54, circumference = 2 * Math.PI * r;
  const segments = [
    { v: c['التزام كلي'] || 0, color: 'var(--compliant)', label: 'التزام كلي' },
    { v: c['التزام جزئي'] || 0, color: 'var(--partial)', label: 'التزام جزئي' },
    { v: c['عدم التزام'] || 0, color: 'var(--non-compliant)', label: 'عدم التزام' },
    { v: c['لا ينطبق'] || 0, color: 'var(--not-applicable)', label: 'لا ينطبق' },
    { v: c['لم يُقيّم'] || 0, color: 'var(--gray-300)', label: 'لم يُقيّم' },
  ];
  let offset = 0;
  const arcs = segments.map(seg => {
    const pct = total > 0 ? seg.v / total : 0;
    const dash = pct * circumference;
    const html = `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="16" stroke-dasharray="${dash} ${circumference - dash}" stroke-dashoffset="${-offset}" stroke-linecap="butt" style="transition: stroke-dashoffset 1s var(--ease-out)"/>`;
    offset += dash;
    return html;
  }).join('');

  return `<div class="donut-chart-container" style="width:${size}px;height:${size}px;margin:0 auto 16px">
    <svg width="${size}" height="${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--gray-100)" stroke-width="16"/>
      ${arcs}
    </svg>
    <div class="donut-center-label" style="font-size:${percent > 9 ? '22px' : '26px'}">${percent}%<span>جاهزية</span></div>
  </div>`;
}

function barSegment(count, total, cls) {
  if (!count || !total) return '';
  const pct = (count / total * 100).toFixed(1);
  return `<div class="compliance-bar-segment ${cls}" style="width:${pct}%">${count > 0 && parseFloat(pct) > 5 ? count : ''}</div>`;
}

async function evaluateAll() {
  showToast('جاري تقييم جميع المعايير...', 'info');
  await api('/api/evaluate-all', { method: 'POST' });
  showToast('تم تقييم جميع المعايير بنجاح ✅');
  renderDashboard();
}
