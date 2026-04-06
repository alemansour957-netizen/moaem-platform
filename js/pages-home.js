// ===== Landing Page - منصة موائم =====

function renderHome() {
  const el = document.getElementById('page-content');
  el.innerHTML = buildHomePage();
  // Add scroll animations
  requestAnimationFrame(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('hp-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    el.querySelectorAll('.hp-animate').forEach(el => observer.observe(el));
  });
}

function buildHomePage() {
  return `
    <div class="hp-wrapper">

      <!-- ===== Hero Section ===== -->
      <section class="hp-hero">
        <div class="hp-hero-content">
          <span class="hp-hero-badge animate-in">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            منصة موائم
          </span>
          <h1 class="hp-hero-title animate-in animate-in-delay-1">مراجعة ذكية للامتثال<br>في قياس التحول الرقمي</h1>
          <p class="hp-hero-desc animate-in animate-in-delay-2">تساعدك موائم على استعراض المحاور والمعايير، فهم متطلبات التطبيق، رفع الشواهد على مستندات الإثبات، وإجراء الفحص الذكي لاكتشاف النواقص وإصدار التوصيات قبل الرفع النهائي.</p>
          <div class="hp-hero-actions animate-in animate-in-delay-3">
            <button class="btn btn-primary btn-lg" onclick="navigateTo('upload')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" slot="leading-icon"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
              ابدأ المراجعة
            </button>
            <button class="btn btn-secondary btn-lg" onclick="navigateTo('standards')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" slot="leading-icon"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>
              استعرض المعايير
            </button>
          </div>
          <p class="hp-hero-hint animate-in animate-in-delay-4">من فهم المعيار إلى فحص الشاهد وإصدار النتيجة… في مسار واحد واضح ومنظم.</p>
        </div>
        <div class="hp-hero-visual animate-in animate-in-delay-3">
          <div class="hp-hero-graphic">
            <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
              <circle cx="100" cy="100" r="90" stroke="var(--primary-100)" stroke-width="2" stroke-dasharray="8 6"/>
              <circle cx="100" cy="100" r="65" stroke="var(--accent-200)" stroke-width="1.5" stroke-dasharray="4 4"/>
              <circle cx="100" cy="100" r="40" fill="url(#heroGrad)" opacity="0.15"/>
              <path d="M75 100L92 117L127 82" stroke="var(--primary-500)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="100" cy="30" r="6" fill="var(--primary-400)" opacity="0.6"/>
              <circle cx="170" cy="100" r="5" fill="var(--accent-500)" opacity="0.5"/>
              <circle cx="100" cy="170" r="4" fill="var(--primary-300)" opacity="0.4"/>
              <circle cx="30" cy="100" r="5" fill="var(--accent-400)" opacity="0.5"/>
              <defs><radialGradient id="heroGrad"><stop stop-color="var(--primary-400)"/><stop offset="1" stop-color="var(--accent-400)"/></radialGradient></defs>
            </svg>
          </div>
        </div>
      </section>

      <!-- ===== Quick Feature Cards ===== -->
      <section class="hp-features hp-animate">
        <div class="hp-features-grid">
          ${buildFeatureCard('📋', 'وضوح المتطلبات', 'عرض منظم للمعايير ومتطلبات التطبيق لتسهيل الفهم والالتزام.')}
          ${buildFeatureCard('📎', 'إدارة الشواهد', 'ربط كل شاهد بمستند الإثبات المناسب مع سهولة الرفع والمتابعة.')}
          ${buildFeatureCard('🔍', 'الفحص الذكي', 'تحليل الشواهد ومقارنتها بمتطلبات التطبيق واكتشاف أوجه النقص.')}
          ${buildFeatureCard('✅', 'نتائج وتوصيات', 'إظهار حالة الامتثال وملاحظات واضحة تساعد على التحسين السريع.')}
        </div>
      </section>

      <!-- ===== Services Section ===== -->
      <section class="hp-section hp-animate">
        <div class="hp-section-header">
          <h2 class="hp-section-title">خدمات المنصة</h2>
          <p class="hp-section-desc">أدوات رئيسية تدعم المراجعة الداخلية وترفع جاهزية الجهة قبل الرفع النهائي.</p>
        </div>
        <div class="hp-services-grid">
          ${buildServiceCard('M4 19.5A2.5 2.5 0 016.5 17H20|M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z', 'استعراض المحاور والمعايير', 'الوصول إلى المحاور والمعايير المنظمة ضمن هيكل واضح وسهل التصفح.', 0)}
          ${buildServiceCard('M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2|M9 5a2 2 0 002 2h2a2 2 0 002-2|M9 5a2 2 0 012-2h2a2 2 0 012 2', 'عرض متطلبات التطبيق', 'إظهار متطلبات التطبيق كنصوص مرجعية واضحة يعتمد عليها التقييم.', 1)}
          ${buildServiceCard('M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z|M14 2v6h6|M16 13H8|M16 17H8', 'إدارة مستندات الإثبات', 'عرض مستندات الإثبات المطلوبة لكل معيار كعناصر مستقلة قابلة للرفع والفحص.', 2)}
          ${buildServiceCard('M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4|M17 8l-5-5-5 5|M12 3v12', 'رفع الشواهد', 'رفع ملفات الشواهد وربطها مباشرة بمستند الإثبات المناسب.', 3)}
          ${buildServiceCard('M11 11r-8|M21 21l-4.35-4.35', 'الفحص الذكي', 'تحليل الشواهد وقياس توافقها مع مستندات الإثبات ومتطلبات التطبيق.', 4)}
          ${buildServiceCard('M22 11.08V12a10 10 0 11-5.93-9.14|M22 4l-10 10.01L9 11.01', 'النتائج والتقارير', 'إصدار نتائج الامتثال والتوصيات والتقارير التنفيذية بشكل واضح ومنظم.', 5)}
        </div>
      </section>

      <!-- ===== How It Works Section ===== -->
      <section class="hp-section hp-animate">
        <div class="hp-section-header">
          <h2 class="hp-section-title">كيف تعمل المنصة؟</h2>
          <p class="hp-section-desc">رحلة مراجعة واضحة تبدأ من المعيار وتنتهي بنتيجة الامتثال والتوصيات.</p>
        </div>
        <div class="hp-steps-grid">
          ${buildStepCard(1, 'اختيار المحور', 'يبدأ المستخدم بتحديد المحور المناسب للوصول إلى المعايير التابعة له.')}
          ${buildStepCard(2, 'اختيار المعيار', 'يتم فتح بطاقة المعيار واستعراض الهدف ومتطلبات التطبيق ومستندات الإثبات.')}
          ${buildStepCard(3, 'رفع الشواهد', 'يرفع المستخدم الشواهد على مستندات الإثبات المطلوبة بشكل منظم.')}
          ${buildStepCard(4, 'الفحص الذكي', 'يفحص النظام الشواهد مقابل مستندات الإثبات ويستعين بمتطلبات التطبيق كمرجع للحكم.')}
          ${buildStepCard(5, 'عرض النتائج', 'تظهر نتيجة كل مستند إثبات مع الملاحظات والتوصيات.')}
          ${buildStepCard(6, 'النتيجة النهائية', 'يجمع النظام النتائج لإصدار حالة الامتثال النهائية للمعيار.')}
        </div>
        <!-- Flow Bar -->
        <div class="hp-flow-bar hp-animate">
          <div class="hp-flow-track">
            <span class="hp-flow-node">المحور</span>
            <span class="hp-flow-arrow">←</span>
            <span class="hp-flow-node">المعيار</span>
            <span class="hp-flow-arrow">←</span>
            <span class="hp-flow-node">مستندات الإثبات</span>
            <span class="hp-flow-arrow">←</span>
            <span class="hp-flow-node">رفع الشواهد</span>
            <span class="hp-flow-arrow">←</span>
            <span class="hp-flow-node">الفحص الذكي</span>
            <span class="hp-flow-arrow">←</span>
            <span class="hp-flow-node hp-flow-node-final">النتيجة النهائية</span>
          </div>
        </div>
      </section>

      <!-- ===== What Makes Mawaaim Special ===== -->
      <section class="hp-section hp-animate">
        <div class="hp-section-header">
          <h2 class="hp-section-title">ما يميز موائم؟</h2>
        </div>
        <div class="hp-advantages-grid">
          ${buildAdvantageCard('🔗', 'وضوح العلاقة بين المتطلبات والشواهد', 'يفصل بين متطلبات التطبيق كمراجع للحكم ومستندات الإثبات كعناصر للرفع والفحص.')}
          ${buildAdvantageCard('🎯', 'مراجعة أدق', 'فحص مستقل لكل مستند إثبات قبل إصدار نتيجة المعيار كاملًا.')}
          ${buildAdvantageCard('💡', 'سهولة الاستخدام', 'واجهة عربية واضحة تسهّل على المستخدم التنقل والرفع والمتابعة.')}
          ${buildAdvantageCard('🚀', 'جاهزية أعلى قبل الرفع', 'تقليل الملاحظات المتأخرة من خلال مراجعة ذكية داخلية قبل الرفع النهائي.')}
        </div>
      </section>

      <!-- ===== CTA Section ===== -->
      <section class="hp-cta hp-animate">
        <div class="hp-cta-inner">
          <h2>ابدأ المراجعة بشكل أوضح وأسرع</h2>
          <p>تمكّنك موائم من تنظيم رحلة الامتثال من البداية حتى التقرير النهائي، مع وضوح في المتطلبات، ترتيب في الشواهد، ونتائج تساعد على اتخاذ القرار.</p>
          <div class="hp-cta-actions">
            <button class="btn" style="--dga-btn-bg: white; --dga-btn-color: var(--primary-700); font-weight:800; box-shadow:0 4px 16px rgba(0,0,0,0.15)" onclick="navigateTo('upload'); padding:12px 28px; border-radius:12px">ابدأ الآن</button>
            <button class="btn" style="--dga-btn-bg: rgba(255,255,255,0.15); --dga-btn-color: white; border:1.5px solid rgba(255,255,255,0.4)" onclick="navigateTo('standards'); padding:12px 28px; border-radius:12px">عرض المعايير</button>
          </div>
        </div>
      </section>

      <!-- ===== Footer ===== -->
      <footer class="hp-footer">
        <div class="hp-footer-grid">
          <div class="hp-footer-about">
            <div class="hp-footer-logo">
              <svg width="32" height="32" viewBox="0 0 42 42" fill="none">
                <rect width="42" height="42" rx="11" fill="url(#ftLogoGrad)"/>
                <path d="M15 21L19 25L27 17" stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M13 13.5Q21 7 29 13.5" stroke="#5eead4" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.7"/>
                <defs><linearGradient id="ftLogoGrad" x1="0" y1="0" x2="42" y2="42"><stop stop-color="#006B3F"/><stop offset="0.5" stop-color="#0d9488"/><stop offset="1" stop-color="#00897B"/></linearGradient></defs>
              </svg>
              <span style="font-size:18px;font-weight:900;color:white">موائم</span>
            </div>
            <p>موائم هي منصة ذكية تدعم مراجعة الامتثال في قياس التحول الرقمي من خلال عرض المعايير، تنظيم مستندات الإثبات، رفع الشواهد، الفحص الذكي، وإصدار النتائج والتوصيات.</p>
          </div>
          <div class="hp-footer-links">
            <h4>روابط سريعة</h4>
            <a href="#" onclick="navigateTo('home')">الرئيسية</a>
            <a href="#" onclick="navigateTo('standards')">المحاور والمعايير</a>
            <a href="#" onclick="navigateTo('upload')">رفع الشواهد</a>
            <a href="#" onclick="navigateTo('results')">النتائج والتقارير</a>
            <a href="#" onclick="navigateTo('settings')">الإعدادات</a>
          </div>
          <div class="hp-footer-info">
            <h4>معلومات المنصة</h4>
            <p>تم تصميم موائم لتوفير تجربة مؤسسية واضحة ومنظمة تدعم الجهات في أعمال المراجعة الداخلية ورفع الجاهزية قبل الرفع النهائي.</p>
          </div>
        </div>
        <div class="hp-footer-bottom">
          <span>© 2026 موائم — المراجعة الذكية للامتثال في قياس التحول الرقمي</span>
        </div>
      </footer>

    </div>
  `;
}

function buildFeatureCard(icon, title, desc) {
  return `
    <div class="hp-feature-card">
      <div class="hp-feature-icon">${icon}</div>
      <h3>${title}</h3>
      <p>${desc}</p>
    </div>`;
}

function buildServiceCard(paths, title, desc, idx) {
  const pathsArr = paths.split('|');
  const svgPaths = pathsArr.map(p => {
    if (p.includes('r-8')) return `<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>`;
    return `<path d="${p}"/>`;
  }).join('');
  return `
    <div class="hp-service-card" style="animation-delay:${idx * 0.06}s">
      <div class="hp-service-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svgPaths}</svg>
      </div>
      <h3>${title}</h3>
      <p>${desc}</p>
    </div>`;
}

function buildStepCard(num, title, desc) {
  return `
    <div class="hp-step-card">
      <div class="hp-step-num">${num}</div>
      <h3>${title}</h3>
      <p>${desc}</p>
    </div>`;
}

function buildAdvantageCard(icon, title, desc) {
  return `
    <div class="hp-advantage-card">
      <div class="hp-advantage-icon">${icon}</div>
      <h3>${title}</h3>
      <p>${desc}</p>
    </div>`;
}
