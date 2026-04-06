// ===== Static Version Bootstrap =====
// النسخة الثابتة - تعمل بدون سيرفر خلفي

const scripts = [
  'js/database.js',
  'js/api-layer.js',
  'js/core.js',
  'js/pages-home.js',
  'js/pages-dashboard.js',
  'js/pages-standards.js',
  'js/pages-upload.js',
  'js/pages-inspection-results.js',
  'js/pages-reports-settings.js'
];

async function loadScripts() {
  for (const src of scripts) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = (e) => { console.error('Failed to load:', src, e); reject(e); };
      document.body.appendChild(script);
    });
  }
}

window.addEventListener('error', function(e) {
  console.error("Unhandled error:", e.error);
  if(typeof showToast === 'function') {
    showToast('حدث خطأ غير متوقع: ' + e.message, 'error');
  }
});

async function initApp() {
  try {
    await loadScripts();
    console.log("✅ جميع الملفات محملة، بدء التطبيق...");
    
    const meta = await api('/api/meta');
    if (!meta || !meta.version) throw new Error("Failed to initialize local API");
    
    navigateTo('home');
    
  } catch (err) {
    console.error("App Initialization Failed:", err);
    document.getElementById('page-content').innerHTML = `
      <div class="empty-state" style="color:var(--danger)">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin: 0 auto 16px; opacity:1">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <h4 style="color:var(--danger)">فشل في تحميل النظام</h4>
        <p>حدث خطأ أثناء تهيئة المنصة. يرجى تحديث الصفحة.</p>
        <button class="btn btn-primary mt-16" onclick="location.reload()">إعادة المحاولة</button>
      </div>
    `;
  }
}

initApp();
