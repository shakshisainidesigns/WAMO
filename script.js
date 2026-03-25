
    const STORAGE_KEY = 'wamo_demo_session_v1';
    const DOCS_KEY = 'wamo_demo_docs_v1';
    const STUDENT_PROFILE_KEY = 'wamo_demo_student_profile_v1';
    const API_BASE = 'http://localhost:3001';
    let selectedRole = '';

    const MIN_AGE = 19;
    const MAX_AGE = 23;

    function getAgeFromDOB(dobStr) {
      const dob = new Date(dobStr);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      return age;
    }

    function getStudentProfile() {
      try { return JSON.parse(sessionStorage.getItem(STUDENT_PROFILE_KEY) || '{}'); } catch { return {}; }
    }

    function setStudentProfile(profile) {
      try { sessionStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(profile)); } catch {}
    }

    function openEnhanceProfile() {
      const modal = document.getElementById('enhanceProfileModal');
      const form = document.getElementById('enhanceProfileForm');
      if (!modal || !form) return;

      const s = getStudentProfile();

      // Prefill from stored profile or login labels
      const nameFromLabel = (document.getElementById('studentNameLabel')?.textContent || '').trim();
      const emailFromLabel = (document.getElementById('studentProfileEmail')?.textContent || '').trim();

      document.getElementById('ep_fullName').value = s.fullName || nameFromLabel || '';
      document.getElementById('ep_dob').value = s.dob || '';
      document.getElementById('ep_gender').value = s.gender || '';
      document.getElementById('ep_email').value = s.email || emailFromLabel || '';
      document.getElementById('ep_phone').value = s.phone || '';
      document.getElementById('ep_city').value = s.city || '';

      document.getElementById('ep_college').value = s.college || '';
      document.getElementById('ep_degree').value = s.degree || '';
      document.getElementById('ep_branch').value = s.branch || '';
      document.getElementById('ep_gradYear').value = s.gradYear || '';
      document.getElementById('ep_cgpa').value = s.cgpa || '';

      document.getElementById('ep_primarySkills').value = s.primarySkills || '';
      document.getElementById('ep_secondarySkills').value = s.secondarySkills || '';
      document.getElementById('ep_tools').value = s.tools || '';

      document.getElementById('ep_projectTitle').value = s.projectTitle || '';
      document.getElementById('ep_projectDesc').value = s.projectDesc || '';
      document.getElementById('ep_projectTech').value = s.projectTech || '';
      document.getElementById('ep_projectLink').value = s.projectLink || '';

      document.getElementById('ep_internship').value = s.internship || '';
      document.getElementById('ep_workExp').value = s.workExp || '';

      document.getElementById('ep_role').value = s.interestedRole || '';
      document.getElementById('ep_workType').value = s.workType || '';

      document.getElementById('ep_linkedin').value = s.linkedin || '';
      document.getElementById('ep_github').value = s.github || '';
      document.getElementById('ep_portfolio').value = s.portfolio || '';

      document.getElementById('ep_bio').value = s.bio || '';

      // Photo preview
      const preview = document.getElementById('ep_photoPreview');
      const meta = document.getElementById('ep_photoMeta');
      if (preview && meta) {
        if (s.photoDataUrl) {
          preview.src = s.photoDataUrl;
          preview.style.display = 'block';
          meta.textContent = 'Saved profile photo';
        } else {
          preview.style.display = 'none';
          preview.removeAttribute('src');
          meta.textContent = '';
        }
      }
      // Resume meta
      const resumeMeta = document.getElementById('ep_resumeMeta');
      if (resumeMeta) {
        resumeMeta.textContent = s.resumeName ? `Saved resume: ${s.resumeName}` : '';
      }

      // Reset file inputs + errors
      document.getElementById('ep_photo').value = '';
      document.getElementById('ep_resume').value = '';
      hideEl('ep_basicError');
      hideEl('ep_resumeError');

      modal.classList.add('active');
    }

    function closeEnhanceProfile() {
      const modal = document.getElementById('enhanceProfileModal');
      if (modal) modal.classList.remove('active');
    }

    function hideEl(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.display = 'none';
      el.textContent = '';
    }

    function showEl(id, msg) {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.display = 'block';
      el.textContent = msg;
    }

    // Live photo preview
    document.getElementById('ep_photo')?.addEventListener('change', (e) => {
      const input = e.target;
      const file = input.files && input.files[0];
      const preview = document.getElementById('ep_photoPreview');
      const meta = document.getElementById('ep_photoMeta');
      if (!preview || !meta) return;
      if (!file) {
        meta.textContent = '';
        preview.style.display = 'none';
        return;
      }
      if (!file.type.startsWith('image/')) {
        input.value = '';
        meta.textContent = '';
        preview.style.display = 'none';
        alert('Please choose an image file for the profile photo.');
        return;
      }
      const url = URL.createObjectURL(file);
      preview.src = url;
      preview.style.display = 'block';
      meta.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
      preview.onload = () => URL.revokeObjectURL(url);
    });

    document.getElementById('ep_resume')?.addEventListener('change', (e) => {
      hideEl('ep_resumeError');
      const input = e.target;
      const file = input.files && input.files[0];
      const meta = document.getElementById('ep_resumeMeta');
      if (!meta) return;
      if (!file) { meta.textContent = ''; return; }
      meta.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
      if (file.type !== 'application/pdf') {
        input.value = '';
        meta.textContent = '';
        showEl('ep_resumeError', 'Resume must be a PDF file.');
      }
    });

    function setActivePage(pageId) {
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      const page = document.getElementById(pageId);
      if (page) page.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function openLogin(role) {
      const modal = document.getElementById('loginModal');
      modal.classList.add('active');
      if (role) {
        selectedRole = role;
        showLoginForm();
      } else {
        showRolePicker();
      }
    }

    function closeLogin() {
      document.getElementById('loginModal').classList.remove('active');
    }

    function showRolePicker() {
      document.getElementById('loginStep0').style.display = 'block';
      document.getElementById('loginStep1').style.display = 'none';
    }

    function showLoginForm() {
      document.getElementById('loginStep0').style.display = 'none';
      document.getElementById('loginStep1').style.display = 'block';
      const pill = document.getElementById('rolePill');
      pill.textContent = (selectedRole || '—').toUpperCase();
    }

    function selectRole(role) {
      selectedRole = role;
      showLoginForm();
    }

    function goLanding() {
      setActivePage('landing');
    }

    function logout() {
      sessionStorage.removeItem(STORAGE_KEY);
      selectedRole = '';
      closeLogin();
      goLanding();
    }

    function initParticles() {
      const container = document.getElementById('particleBg');
      const count = 20;
      for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 3 + 1;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + '%';
        p.style.top = Math.random() * 100 + '%';
        const alpha = Math.random() * 0.45 + 0.15;
        p.style.background = `rgba(99, 102, 241, ${alpha})`;
        p.style.animationDuration = (Math.random() * 9 + 14) + 's';
        p.style.animationDelay = (Math.random() * 6) + 's';
        container.appendChild(p);
      }
    }

    function setStudentView(view) {
      const views = ['home','profile','documents'];
      views.forEach(v => {
        const el = document.getElementById('studentView' + v.charAt(0).toUpperCase() + v.slice(1));
        if (el) el.style.display = (v === view ? 'block' : 'none');
      });
      document.querySelectorAll('[data-student-view]').forEach(a => {
        a.classList.toggle('active', a.dataset.studentView === view);
      });
      if (view === 'home') loadStudentDashboard();
      if (view === 'documents') renderDocs();
    }

    function getSession() {
      try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
    }

    function getStudentId() {
      const s = getSession();
      return s.role === 'student' && s.studentId ? s.studentId : null;
    }

    function setDashboardLoading(loading) {
      const stats = document.getElementById('dashboardStats');
      if (!stats) return;
      stats.querySelectorAll('.stat-card').forEach(card => {
        if (loading) {
          card.classList.add('loading-card');
          card.querySelector('.stat-value').innerHTML = '<span class="loading-skeleton" style="display:inline-block;width:3rem;height:1.5rem;"></span>';
        } else {
          card.classList.remove('loading-card');
        }
      });
    }

    function profileCompletionPercent() {
      const p = getStudentProfile();
      const fields = ['fullName','email','phone','college','degree','branch','cgpa','primarySkills','projectTitle','bio','interestedRole','workType'];
      let filled = 0;
      fields.forEach(k => { if (p[k] && String(p[k]).trim()) filled++; });
      return fields.length ? Math.round((filled / fields.length) * 100) : 0;
    }

    function loadStudentDashboard() {
      const studentId = getStudentId();
      if (!studentId) {
        renderDashboardOffline();
        return;
      }
      setDashboardLoading(true);
      const headers = { 'Content-Type': 'application/json', 'X-Student-Id': String(studentId) };
      Promise.all([
        fetch(API_BASE + '/api/student/dashboard-summary', { headers }).then(r => r.ok ? r.json() : {}),
        fetch(API_BASE + '/api/student/applications?limit=5', { headers }).then(r => r.ok ? r.json() : { applications: [] }),
        fetch(API_BASE + '/api/student/interviews', { headers }).then(r => r.ok ? r.json() : { interviews: [] }),
        fetch(API_BASE + '/api/student/recommendations?limit=5', { headers }).then(r => r.ok ? r.json() : { recommendations: [] })
      ]).then(([summary, appsRes, intRes, recRes]) => {
        setDashboardLoading(false);
        const applications = appsRes.applications || [];
        const interviews = intRes.interviews || [];
        const recommendations = recRes.recommendations || [];
        renderDashboardSummary(summary || {}, applications, interviews, recommendations);
        renderApplicationProgress(summary && summary.applicationStatusCounts ? summary.applicationStatusCounts : {});
        renderRecentApplications(applications);
        renderUpcomingInterviews(interviews);
        renderRecommendations(recommendations);
      }).catch(() => {
        setDashboardLoading(false);
        renderDashboardOffline();
      });
    }

    function renderDashboardOffline() {
      const pct = profileCompletionPercent();
      document.getElementById('statProfileCompletion').textContent = (pct !== undefined ? pct + '%' : '—');
      document.getElementById('statTotalOpportunities').textContent = '0';
      document.getElementById('statActiveApplications').textContent = '0';
      document.getElementById('statUpcomingInterviews').textContent = '0';
      document.getElementById('statSelectionStatus').textContent = '0';
      const counts = { applied: 0, shortlisted: 0, assessment: 0, interview: 0, offer: 0, selected: 0 };
      renderApplicationProgress(counts);
      renderRecentApplications([]);
      renderUpcomingInterviews([]);
      renderRecommendations([]);
    }

    function renderDashboardSummary(summary, applications, interviews, recommendations) {
      const pct = summary.profileCompletion != null ? summary.profileCompletion : profileCompletionPercent();
      document.getElementById('statProfileCompletion').textContent = (pct != null ? pct + '%' : '—');
      document.getElementById('statTotalOpportunities').textContent = Number(summary.totalOpportunities) || 0;
      document.getElementById('statActiveApplications').textContent = Number(summary.activeApplications) || 0;
      document.getElementById('statUpcomingInterviews').textContent = Number(summary.upcomingInterviews) != null ? summary.upcomingInterviews : (interviews && interviews.length) || 0;
      document.getElementById('statSelectionStatus').textContent = Number(summary.selectionStatus) || 0;
    }

    function renderApplicationProgress(counts) {
      const steps = ['applied','shortlisted','assessment','interview','offer','selected'];
      steps.forEach(s => {
        const el = document.getElementById('step' + s.charAt(0).toUpperCase() + s.slice(1));
        if (el) el.textContent = Number(counts[s]) || 0;
      });
      document.querySelectorAll('#applicationProgressStepper .progress-step').forEach((el, i) => {
        const step = steps[i];
        const n = Number(counts[step]) || 0;
        el.classList.remove('done', 'active');
        if (n > 0) el.classList.add('active');
        for (let j = 0; j < i; j++) if ((Number(counts[steps[j]]) || 0) > 0) el.classList.add('done');
      });
    }

    function renderRecentApplications(list) {
      const container = document.getElementById('recentApplicationsList');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📋</div>No applications yet</div>';
        return;
      }
      container.innerHTML = list.map(a => `
        <div class="dash-list-item glass">
          <div class="item-title">${escapeHtml(a.company_name || '')} – ${escapeHtml(a.title || '')}</div>
          <div class="item-meta">Applied ${formatDate(a.created_at)}</div>
          <span class="item-badge" style="background:rgba(6,182,212,0.15);border:1px solid rgba(6,182,212,0.3);color:var(--neon-cyan);">${escapeHtml((a.status || 'applied'))}</span>
        </div>
      `).join('');
    }

    function renderUpcomingInterviews(list) {
      const container = document.getElementById('upcomingInterviewsList');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📅</div>No upcoming interviews</div>';
        return;
      }
      container.innerHTML = list.map(i => `
        <div class="dash-list-item glass">
          <div class="item-title">${escapeHtml(i.company_name || '')} – ${escapeHtml(i.title || '')}</div>
          <div class="item-meta">${formatDate(i.scheduled_at)}${i.location ? ' · ' + escapeHtml(i.location) : ''}</div>
        </div>
      `).join('');
    }

    function renderRecommendations(list) {
      const container = document.getElementById('aiRecommendationsList');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✨</div>No AI recommendations yet</div>';
        return;
      }
      container.innerHTML = list.map(r => `
        <div class="dash-list-item glass" style="cursor:pointer;" onclick="openJobDetail(this)" data-job='${JSON.stringify({id:r._id,company:r.company_name,title:r.title,skills:r.required_skills,cgpa:r.min_cgpa,workType:r.work_type})}'>
          <div class="item-title">${escapeHtml(r.company_name || '')} – ${escapeHtml(r.title || '')}</div>
          <div class="item-meta">${escapeHtml(r.reason || 'Recommended for you')}</div>
          <div style="margin-top:0.5rem;display:flex;gap:0.5rem;flex-wrap:wrap;">
            ${r.min_cgpa ? `<span class="item-badge" style="background:rgba(99,102,241,0.15);border:1px solid rgba(99,102,241,0.3);color:rgba(99,102,241,0.95);">Min CGPA: ${escapeHtml(String(r.min_cgpa))}</span>` : ''}
            ${r.work_type ? `<span class="item-badge" style="background:rgba(6,182,212,0.15);border:1px solid rgba(6,182,212,0.3);color:var(--neon-cyan);">${escapeHtml(r.work_type)}</span>` : ''}
            <span class="item-badge" style="background:rgba(34,197,94,0.15);border:1px solid rgba(34,197,94,0.3);color:#22C55E;">Tap to view & apply →</span>
          </div>
        </div>
      `).join('');
    }

    // ── Job Detail Modal ─────────────────────────────────────────────────────
    function openJobDetail(el) {
      try {
        const job = JSON.parse(el.dataset.job);
        const existing = document.getElementById('_jobDetailModal');
        if (existing) existing.remove();
        const modal = document.createElement('div');
        modal.id = '_jobDetailModal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.78);z-index:500;display:flex;align-items:center;justify-content:center;padding:1.5rem;';
        modal.innerHTML = `
          <div style="background:#111827;border:1px solid rgba(255,255,255,0.1);border-radius:20px;padding:2rem;max-width:520px;width:100%;position:relative;">
            <button onclick="document.getElementById('_jobDetailModal').remove()" style="position:absolute;top:1rem;right:1rem;background:none;border:none;color:#9CA3AF;font-size:1.5rem;cursor:pointer;">&#x2715;</button>
            <div style="font-size:0.8rem;color:var(--neon-cyan);margin-bottom:0.5rem;">JOB OPPORTUNITY</div>
            <h2 style="font-size:1.4rem;color:#F9FAFB;margin-bottom:0.25rem;">${job.title || 'Job'}</h2>
            <div style="color:#9CA3AF;margin-bottom:1.5rem;">${job.company || ''}</div>
            <div style="display:flex;flex-direction:column;gap:0.75rem;margin-bottom:1.5rem;">
              ${job.skills ? `<div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:0.85rem 1rem;"><div style="font-size:0.78rem;color:#9CA3AF;margin-bottom:0.3rem;">Required Skills</div><div style="color:#F9FAFB;">${job.skills}</div></div>` : ''}
              ${job.cgpa ? `<div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:0.85rem 1rem;"><div style="font-size:0.78rem;color:#9CA3AF;margin-bottom:0.3rem;">Minimum CGPA</div><div style="color:#F9FAFB;">${job.cgpa}</div></div>` : ''}
              ${job.workType ? `<div style="background:rgba(255,255,255,0.04);border-radius:12px;padding:0.85rem 1rem;"><div style="font-size:0.78rem;color:#9CA3AF;margin-bottom:0.3rem;">Work Type</div><div style="color:#F9FAFB;">${job.workType}</div></div>` : ''}
            </div>
            <button id="_applyBtn" onclick="applyToJob('${job.id}')" style="width:100%;padding:0.9rem;background:linear-gradient(135deg,#6366F1,#8B5CF6);border:none;border-radius:12px;color:white;font-size:1rem;font-weight:600;cursor:pointer;">Apply Now</button>
          </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
      } catch(err) { console.error(err); }
    }

    async function applyToJob(jobId) {
      const studentId = getStudentId();
      if (!studentId) { alert('Please login as student first.'); return; }
      const btn = document.getElementById('_applyBtn');
      if (btn) { btn.textContent = 'Applying...'; btn.disabled = true; }
      try {
        const res = await fetch(API_BASE + '/api/student/apply/' + jobId, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Student-Id': String(studentId) }
        });
        const data = await res.json();
        if (res.ok) {
          alert('Application submitted successfully!');
          document.getElementById('_jobDetailModal')?.remove();
          loadStudentDashboard();
        } else {
          alert(data.error || 'Could not apply. Try again.');
          if (btn) { btn.textContent = 'Apply Now'; btn.disabled = false; }
        }
      } catch(err) {
        alert('Server error. Is backend running?');
        if (btn) { btn.textContent = 'Apply Now'; btn.disabled = false; }
      }
    }

        function formatDate(str) {
      if (!str) return '—';
      try {
        const d = new Date(str);
        return isNaN(d.getTime()) ? str : d.toLocaleDateString(undefined, { dateStyle: 'short' }) + ' ' + d.toLocaleTimeString(undefined, { timeStyle: 'short' });
      } catch { return str; }
    }

    function setCompanyView(view) {
      const views = ['home','criteria'];
      views.forEach(v => {
        const el = document.getElementById('companyView' + v.charAt(0).toUpperCase() + v.slice(1));
        if (el) el.style.display = (v === view ? 'block' : 'none');
      });
      document.querySelectorAll('[data-company-view]').forEach(a => {
        a.classList.toggle('active', a.dataset.companyView === view);
      });
      if (view === 'home') loadCompanyDashboard();
      if (view === 'criteria') renderCriteriaList();
    }

    function getCompanyId() {
      const s = getSession();
      return s.role === 'company' && s.companyId ? s.companyId : null;
    }

    function setCompanyDashboardLoading(loading) {
      const ids = ['companyStatOpenings','companyStatApplications','companyStatInterviews','companyStatOffers'];
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (loading) {
          el.innerHTML = '<span class="loading-skeleton" style="display:inline-block;width:2.5rem;height:1.5rem;"></span>';
        }
      });
    }

    function loadCompanyDashboard() {
      const companyId = getCompanyId();
      if (!companyId) {
        renderCompanyDashboardOffline();
        return;
      }
      setCompanyDashboardLoading(true);
      const headers = { 'Content-Type': 'application/json', 'X-Company-Id': String(companyId) };
      Promise.all([
        fetch(API_BASE + '/api/company/dashboard-summary', { headers }).then(r => r.ok ? r.json() : {}),
        fetch(API_BASE + '/api/company/candidates', { headers }).then(r => r.ok ? r.json() : { candidates: [] })
      ]).then(([summary, candRes]) => {
        setCompanyDashboardLoading(false);
        const candidates = candRes.candidates || [];
        renderCompanyDashboardSummary(summary || {});
        renderTalentPool(candidates);
      }).catch(() => {
        setCompanyDashboardLoading(false);
        renderCompanyDashboardOffline();
      });
    }

    function renderCompanyDashboardOffline() {
      document.getElementById('companyStatOpenings').textContent = '0';
      document.getElementById('companyStatApplications').textContent = '0';
      document.getElementById('companyStatInterviews').textContent = '0';
      document.getElementById('companyStatOffers').textContent = '0';
      renderTalentPool([]);
    }

    function renderCompanyDashboardSummary(summary) {
      document.getElementById('companyStatOpenings').textContent = Number(summary.activeOpenings) || 0;
      document.getElementById('companyStatApplications').textContent = Number(summary.totalApplications) || 0;
      document.getElementById('companyStatInterviews').textContent = Number(summary.scheduledInterviews) || 0;
      document.getElementById('companyStatOffers').textContent = Number(summary.offersExtended) || 0;
    }

    function renderTalentPool(candidates) {
      const tbody = document.getElementById('talentPoolBody');
      const emptyEl = document.getElementById('talentPoolEmpty');
      const tableWrap = document.getElementById('talentPoolTableWrap');
      if (!tbody || !emptyEl) return;
      if (!candidates || candidates.length === 0) {
        tbody.innerHTML = '';
        emptyEl.style.display = 'block';
        if (tableWrap) tableWrap.style.display = 'none';
        return;
      }
      emptyEl.style.display = 'none';
      if (tableWrap) tableWrap.style.display = 'block';
      tbody.innerHTML = candidates.map(c => `
        <tr>
          <td>${escapeHtml(c.name || '—')}</td>
          <td>${escapeHtml(c.branch || '—')}</td>
          <td>${escapeHtml(c.cgpa != null && c.cgpa !== '' ? c.cgpa : '—')}</td>
          <td>${escapeHtml(c.skills || '—')}</td>
          <td>${c.resume_url ? '<a href="' + escapeHtml(c.resume_url) + '" target="_blank" rel="noopener">Resume</a>' : '—'}</td>
        </tr>
      `).join('');
    }

    function setAdminView(view) {
      const views = ['home','analytics'];
      views.forEach(v => {
        const el = document.getElementById('adminView' + v.charAt(0).toUpperCase() + v.slice(1));
        if (el) el.style.display = (v === view ? 'block' : 'none');
      });
      document.querySelectorAll('[data-admin-view]').forEach(a => {
        a.classList.toggle('active', a.dataset.adminView === view);
      });
      if (view === 'home') loadAdminDashboard();
      if (view === 'analytics') loadAdminAnalytics();
    }

    function setAdminDashboardLoading(loading) {
      const stats = document.getElementById('adminDashboardStats');
      if (!stats) return;
      stats.querySelectorAll('.stat-card').forEach(card => {
        const valueEl = card.querySelector('.stat-value, .readiness-value');
        if (!valueEl) return;
        if (loading) {
          card.classList.add('loading-card');
          valueEl.innerHTML = '<span class="loading-skeleton" style="display:inline-block;width:3rem;height:1.5rem;"></span>';
        } else {
          card.classList.remove('loading-card');
        }
      });
    }

    function renderEmptyAdminSummary() {
      document.getElementById('adminStatTotalStudents').textContent = '0';
      document.getElementById('adminStatPartnerCompanies').textContent = '0';
      document.getElementById('adminStatPlacementRate').textContent = '0%';
      document.getElementById('adminStatActiveDrives').textContent = '0';
      document.getElementById('adminStatReadinessIndex').textContent = '0%';
      document.getElementById('adminStatOfferAcceptance').textContent = '0%';
      renderAdminCharts({ livePlacementMetrics: [], companyEngagement: [], branchWisePlacement: [] });
      renderAdminRecentActivity([]);
    }

    async function loadAdminDashboard() {
      setAdminDashboardLoading(true);
      try {
        const [summaryRes, analyticsRes, activityRes] = await Promise.all([
          fetch(API_BASE + '/api/admin/dashboard-summary').then(r => r.ok ? r.json() : {}),
          fetch(API_BASE + '/api/admin/analytics').then(r => r.ok ? r.json() : { livePlacementMetrics: [], companyEngagement: [], branchWisePlacement: [] }),
          fetch(API_BASE + '/api/admin/recent-activity').then(r => r.ok ? r.json() : { activities: [] })
        ]);
        setAdminDashboardLoading(false);
        renderAdminSummary(summaryRes || {});
        renderAdminCharts(analyticsRes || { livePlacementMetrics: [], companyEngagement: [], branchWisePlacement: [] });
        renderAdminRecentActivity((activityRes && activityRes.activities) || []);
      } catch (err) {
        console.error(err);
        setAdminDashboardLoading(false);
        renderEmptyAdminSummary();
      }
    }

    function renderAdminSummary(summary) {
      const totalStudents = Number(summary.totalStudents) || 0;
      const partnerCompanies = Number(summary.partnerCompanies) || 0;
      const placementRate = Number(summary.placementRate) || 0;
      const activeDrives = Number(summary.activeDrives) || 0;
      const readinessIndex = Number(summary.studentReadinessIndex) || 0;
      const offerAcceptance = Number(summary.offerAcceptanceRate) || 0;

      document.getElementById('adminStatTotalStudents').textContent = String(totalStudents);
      document.getElementById('adminStatPartnerCompanies').textContent = String(partnerCompanies);
      document.getElementById('adminStatPlacementRate').textContent = placementRate + '%';
      document.getElementById('adminStatActiveDrives').textContent = String(activeDrives);
      document.getElementById('adminStatReadinessIndex').textContent = readinessIndex + '%';
      document.getElementById('adminStatOfferAcceptance').textContent = offerAcceptance + '%';
    }

    function renderAdminCharts(analytics) {
      const liveData = (analytics && analytics.livePlacementMetrics) || [];
      const companyData = (analytics && analytics.companyEngagement) || [];
      const branchData = (analytics && analytics.branchWisePlacement) || [];

      // Line chart – live placements
      const liveSvg = document.getElementById('livePlacementChartSvg');
      const liveEmpty = document.getElementById('livePlacementChartEmpty');
      if (!liveSvg || !liveEmpty) return;
      liveSvg.innerHTML = '';
      if (!liveData.length) {
        liveEmpty.style.display = 'flex';
      } else {
        liveEmpty.style.display = 'none';
        const maxVal = liveData.reduce((m, p) => Math.max(m, Number(p.placed_count) || 0), 0) || 1;
        const stepX = liveData.length > 1 ? 100 / (liveData.length - 1) : 0;
        let pathD = '';
        liveData.forEach((pt, idx) => {
          const x = liveData.length === 1 ? 50 : idx * stepX;
          const y = 40 - (Number(pt.placed_count) || 0) / maxVal * 35;
          pathD += (idx === 0 ? 'M' : 'L') + x + ' ' + y + ' ';
        });
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathD.trim());
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'url(#liveGradient)');
        path.setAttribute('stroke-width', '1.5');
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        grad.setAttribute('id', 'liveGradient');
        grad.setAttribute('x1', '0%');
        grad.setAttribute('y1', '0%');
        grad.setAttribute('x2', '100%');
        grad.setAttribute('y2', '0%');
        const s1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        s1.setAttribute('offset', '0%');
        s1.setAttribute('stop-color', '#6366F1');
        const s2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        s2.setAttribute('offset', '100%');
        s2.setAttribute('stop-color', '#06B6D4');
        grad.appendChild(s1);
        grad.appendChild(s2);
        defs.appendChild(grad);
        liveSvg.appendChild(defs);
        liveSvg.appendChild(path);
      }

      // Pie-like radial chart – company engagement
      const companySvg = document.getElementById('companyEngagementChartSvg');
      const companyEmpty = document.getElementById('companyEngagementChartEmpty');
      companySvg.innerHTML = '';
      if (!companyData.length) {
        companyEmpty.style.display = 'flex';
      } else {
        companyEmpty.style.display = 'none';
        const total = companyData.reduce((sum, c) => sum + (Number(c.applications_count) || 0), 0) || 1;
        let startAngle = 0;
        const centerX = 20;
        const centerY = 20;
        const radius = 18;
        const colors = ['#6366F1','#06B6D4','#8B5CF6','#F59E0B','#22C55E','#EC4899'];
        companyData.forEach((c, idx) => {
          const value = Number(c.applications_count) || 0;
          if (!value) return;
          const angle = (value / total) * Math.PI * 2;
          const endAngle = startAngle + angle;
          const x1 = centerX + radius * Math.cos(startAngle);
          const y1 = centerY + radius * Math.sin(startAngle);
          const x2 = centerX + radius * Math.cos(endAngle);
          const y2 = centerY + radius * Math.sin(endAngle);
          const largeArc = angle > Math.PI ? 1 : 0;
          const pathData = [
            'M', centerX, centerY,
            'L', x1, y1,
            'A', radius, radius, 0, largeArc, 1, x2, y2,
            'Z'
          ].join(' ');
          const slice = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          slice.setAttribute('d', pathData);
          slice.setAttribute('fill', colors[idx % colors.length]);
          slice.setAttribute('opacity', '0.85');
          companySvg.appendChild(slice);
          startAngle = endAngle;
        });
      }

      // Bar chart – branch-wise placements
      const branchSvg = document.getElementById('branchPlacementChartSvg');
      const branchEmpty = document.getElementById('branchPlacementChartEmpty');
      branchSvg.innerHTML = '';
      if (!branchData.length) {
        branchEmpty.style.display = 'flex';
      } else {
        branchEmpty.style.display = 'none';
        const maxVal = branchData.reduce((m, b) => Math.max(m, Number(b.placed_count) || 0), 0) || 1;
        const barWidth = 100 / (branchData.length * 1.5);
        branchData.forEach((b, idx) => {
          const val = Number(b.placed_count) || 0;
          const height = (val / maxVal) * 35;
          const x = idx * (barWidth * 1.5) + 3;
          const y = 40 - height;
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', x);
          rect.setAttribute('y', y);
          rect.setAttribute('width', barWidth);
          rect.setAttribute('height', height);
          rect.setAttribute('rx', '1');
          rect.setAttribute('fill', '#8B5CF6');
          branchSvg.appendChild(rect);
        });
      }
    }

    function renderAdminRecentActivity(list) {
      const container = document.getElementById('adminRecentActivity');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🛰️</div>No activity yet. Data will appear once students and companies start using the portal.</div>';
        return;
      }
      container.innerHTML = list.map(a => {
        let meta;
        try { meta = a.meta ? JSON.parse(a.meta) : null; } catch { meta = null; }
        const typeLabel = (a.type || '').replace(/_/g, ' ');
        const ts = formatDate(a.created_at);
        return `
          <div class="dash-list-item glass">
            <div class="item-title">${escapeHtml(typeLabel.charAt(0).toUpperCase() + typeLabel.slice(1))}</div>
            <div class="item-meta">${escapeHtml(a.message || '')}${ts ? ' · ' + escapeHtml(ts) : ''}</div>
          </div>
        `;
      }).join('');
    }

    async function loadAdminAnalytics() {
      const [studentsRes, companiesRes, placementsRes] = await Promise.all([
        fetch(API_BASE + '/api/admin/students').then(r => r.ok ? r.json() : { students: [] }),
        fetch(API_BASE + '/api/admin/companies').then(r => r.ok ? r.json() : { companies: [] }),
        fetch(API_BASE + '/api/admin/placements').then(r => r.ok ? r.json() : { placements: [] })
      ]).catch(() => [{ students: [] }, { companies: [] }, { placements: [] }]);

      renderAdminStudentsList((studentsRes && studentsRes.students) || []);
      renderAdminCompaniesList((companiesRes && companiesRes.companies) || []);
      renderAdminPlacementsList((placementsRes && placementsRes.placements) || []);
    }

    function renderAdminStudentsList(list) {
      const container = document.getElementById('adminStudentsList');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🎓</div>No students registered yet</div>';
        return;
      }
      container.innerHTML = list.slice(0, 20).map(s => `
        <div class="dash-list-item glass">
          <div class="item-title">${escapeHtml(s.name || 'Student')}</div>
          <div class="item-meta">${escapeHtml(s.email || '—')}${s.branch ? ' · ' + escapeHtml(s.branch) : ''}${s.cgpa ? ' · CGPA ' + escapeHtml(String(s.cgpa)) : ''}</div>
        </div>
      `).join('');
    }

    function renderAdminCompaniesList(list) {
      const container = document.getElementById('adminCompaniesList');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🏢</div>No partner companies yet</div>';
        return;
      }
      container.innerHTML = list.slice(0, 20).map(c => `
        <div class="dash-list-item glass">
          <div class="item-title">${escapeHtml(c.name || 'Company')}</div>
          <div class="item-meta">${escapeHtml(c.email || '—')}</div>
        </div>
      `).join('');
    }

    function renderAdminPlacementsList(list) {
      const container = document.getElementById('adminPlacementsList');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✅</div>No placement outcomes yet</div>';
        return;
      }
      container.innerHTML = list.slice(0, 30).map(p => `
        <div class="dash-list-item glass">
          <div class="item-title">${escapeHtml(p.student_name || 'Student')} → ${escapeHtml(p.company_name || 'Company')}</div>
          <div class="item-meta">${escapeHtml(p.job_title || 'Role')}${p.branch ? ' · ' + escapeHtml(p.branch) : ''} · ${escapeHtml((p.status || '').toUpperCase())}</div>
        </div>
      `).join('');
    }

    const COMPANIES = {
      amazon: {
        id: 'amazon',
        name: 'Amazon',
        jobs: 10,
        color: '#FF9900',
        tagline: 'SDE, Data, AI, Cloud — 6.5+ CGPA',
        logoUrl: 'https://cdn.simpleicons.org/amazon/FF9900',
        logoFallback: 'A',
        criteriaHtml: `
          <div class="criteria-section">
            <h3>1. For Software / Tech Roles (SDE, Data, AI, Cloud)</h3>
            <div class="criteria-block">
              <h4>Educational Qualification</h4>
              <p>B.Tech / B.E / BCA / MCA / B.Sc / M.Tech (CS, IT, AI, DS, or related field)</p>
              <p>Strong academic background (usually 6.5+ CGPA preferred)</p>
            </div>
            <div class="criteria-block">
              <h4>Technical Skills Required</h4>
              <ul>
                <li>Programming: Java, C++, Python</li>
                <li>Data Structures & Algorithms (very important for interviews)</li>
                <li>OOPS Concepts</li>
                <li>DBMS & SQL</li>
                <li>Operating Systems</li>
                <li>System Design (for experienced roles)</li>
                <li>Basics of Cloud (AWS knowledge is a plus)</li>
              </ul>
            </div>
            <div class="criteria-block highlight">
              <h4>For AI/Data roles</h4>
              <ul>
                <li>Machine Learning</li>
                <li>Statistics</li>
                <li>Python libraries (NumPy, Pandas, etc.)</li>
                <li>Data analysis & visualization</li>
              </ul>
            </div>
          </div>
        `
      },
      microsoft: {
        id: 'microsoft',
        name: 'Microsoft',
        jobs: 9,
        color: '#00A4EF',
        tagline: 'SDE & AI/Data — 7+ CGPA preferred',
        logoUrl: 'https://cdn.simpleicons.org/microsoft/00A4EF',
        logoFallback: 'M',
        criteriaHtml: `
          <div class="criteria-section">
            <h3>1. For Software Engineer (SDE) / Developer Roles</h3>
            <div class="criteria-block">
              <h4>Educational Qualification</h4>
              <p>B.Tech / B.E / BCA / MCA / M.Tech (CS, IT, AI, DS, or related field)</p>
              <p>Good academic record (usually 7+ CGPA preferred for campus placements)</p>
            </div>
            <div class="criteria-block">
              <h4>Technical Skills Required</h4>
              <ul>
                <li><strong>Strong Data Structures & Algorithms (DSA)</strong> (very important)</li>
                <li>Programming in C++, Java, or Python</li>
                <li>OOPS concepts</li>
                <li>DBMS & SQL</li>
                <li>Operating Systems</li>
                <li>Computer Networks (basic knowledge)</li>
              </ul>
            </div>
            <div class="criteria-block highlight">
              <h4>For Experienced Roles</h4>
              <ul>
                <li>System Design</li>
                <li>Scalable architecture knowledge</li>
                <li>Cloud platforms (Azure is a plus)</li>
              </ul>
            </div>
            <h3>2. For AI / Data Science Roles</h3>
            <div class="criteria-block">
              <ul>
                <li>Python (NumPy, Pandas, Scikit-learn)</li>
                <li>Machine Learning & Statistics</li>
                <li>Deep Learning (optional but helpful)</li>
                <li>Data visualization</li>
                <li>SQL</li>
                <li>Research mindset (for advanced roles)</li>
              </ul>
            </div>
          </div>
        `
      },
      adobe: {
        id: 'adobe',
        name: 'Adobe',
        jobs: 12,
        color: '#FF0000',
        tagline: 'SDE, AI & Creative — 7+ CGPA',
        logoUrl: 'https://cdn.simpleicons.org/adobe/FF0000',
        logoFallback: 'A',
        criteriaHtml: `
          <div class="criteria-section">
            <h3>1. For Software Engineer (SDE) / Developer Roles</h3>
            <div class="criteria-block">
              <h4>Educational Qualification</h4>
              <p>B.Tech / B.E / BCA / MCA / M.Tech (CS, IT, AI, DS, or related field)</p>
              <p>Good academic record (usually 7+ CGPA preferred for campus placements)</p>
            </div>
            <div class="criteria-block">
              <h4>Technical Skills Required</h4>
              <ul>
                <li><strong>Strong Data Structures & Algorithms (DSA)</strong> (very important)</li>
                <li>Programming in C++, Java, or Python</li>
                <li>OOPS concepts</li>
                <li>DBMS & SQL</li>
                <li>Operating Systems</li>
                <li>Computer Networks (basic knowledge)</li>
              </ul>
            </div>
            <div class="criteria-block highlight">
              <h4>For Experienced Roles</h4>
              <ul>
                <li>System Design</li>
                <li>Scalable architecture knowledge</li>
                <li>Cloud platforms (Azure is a plus)</li>
              </ul>
            </div>
            <h3>2. For AI / Data Science Roles</h3>
            <div class="criteria-block">
              <ul>
                <li>Python (NumPy, Pandas, Scikit-learn)</li>
                <li>Machine Learning & Statistics</li>
                <li>Deep Learning (optional but helpful)</li>
                <li>Data visualization</li>
                <li>SQL</li>
                <li>Research mindset (for advanced roles)</li>
              </ul>
            </div>
          </div>
        `
      },
      oracle: {
        id: 'oracle',
        name: 'Oracle',
        jobs: 0,
        color: '#F80000',
        tagline: 'No open positions',
        logoUrl: 'https://cdn.simpleicons.org/oracle/F80000',
        logoFallback: 'O',
        criteriaHtml: `
          <div class="criteria-section">
            <h3>Currently no openings</h3>
            <div class="criteria-block">
              <p>No open positions right now. Please check back later.</p>
            </div>
          </div>
        `
      },
      meta: {
        id: 'meta',
        name: 'Meta',
        jobs: 8,
        color: '#0668E1',
        tagline: 'SWE & AI/ML — Strong academics',
        logoUrl: 'https://cdn.simpleicons.org/meta/0668E1',
        logoFallback: 'M',
        criteriaHtml: `
          <div class="criteria-section">
            <h3>1. For Software Engineer (SWE) Roles</h3>
            <div class="criteria-block">
              <h4>Educational Qualification</h4>
              <p>B.Tech / B.E / MCA / M.Tech (CS/IT/AI/DS preferred)</p>
              <p>Strong academic record (important for campus hiring)</p>
            </div>
            <div class="criteria-block">
              <h4>Technical Skills (Very Important)</h4>
              <ul>
                <li><strong>Strong Data Structures & Algorithms</strong></li>
                <li>Programming in C++ / Java / Python</li>
                <li>OOPS</li>
                <li>DBMS</li>
                <li>Operating Systems</li>
                <li>Computer Networks</li>
                <li>System Design (for experienced roles)</li>
              </ul>
            </div>
            <div class="criteria-block highlight">
              <h4>Meta interviews are known for</h4>
              <ul>
                <li>High-level DSA problems</li>
                <li>Fast problem-solving</li>
                <li>Writing clean, optimal code</li>
              </ul>
            </div>
            <h3>2. For AI / Machine Learning Roles</h3>
            <div class="criteria-block">
              <p class="muted" style="margin-bottom:0.4rem;">
                Meta invests heavily in AI (Instagram algorithms, recommendation systems, AR/VR).
              </p>
              <h4>Required skills</h4>
              <ul>
                <li>Python</li>
                <li>Machine Learning</li>
                <li>Deep Learning (PyTorch preferred)</li>
                <li>Statistics & Probability</li>
                <li>SQL</li>
                <li>Research mindset</li>
              </ul>
              <p>Having AI-based projects increases your chances.</p>
            </div>
          </div>
        `
      }
    };

    function cardKeyOpen(e, companyId) {
      const k = e.key;
      if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        openCompanyCriteria(companyId);
      }
    }

    function openCompanyCriteria(companyId) {
      const c = COMPANIES[companyId];
      if (!c) return;

      const modal = document.getElementById('criteriaModal');
      const title = document.getElementById('criteriaModalTitle');
      const jobs = document.getElementById('criteriaModalJobs');
      const tagline = document.getElementById('criteriaModalTagline');
      const body = document.getElementById('criteriaModalBody');
      const logo = document.getElementById('criteriaModalLogo');
      const fallback = document.getElementById('criteriaModalLogoFallback');

      if (title) title.textContent = c.name;
      if (jobs) jobs.textContent = `${c.jobs} Opportunities`;
      if (tagline) tagline.textContent = c.tagline;
      if (body) body.innerHTML = c.criteriaHtml;

      if (logo) {
        logo.style.display = '';
        logo.src = c.logoUrl;
        logo.alt = `${c.name} logo`;
      }
      if (fallback) {
        fallback.style.display = 'none';
        fallback.textContent = c.logoFallback || '?';
      }

      if (modal) modal.classList.add('active');
    }

    function closeCompanyCriteria() {
      const modal = document.getElementById('criteriaModal');
      if (modal) modal.classList.remove('active');
    }

    function renderCriteriaList() {
      const list = document.getElementById('criteriaList');
      if (!list) return;

      const order = ['amazon', 'microsoft', 'adobe', 'oracle', 'meta'];
      list.innerHTML = order.map((id) => {
        const c = COMPANIES[id];
        const disabled = c.jobs === 0;
        const btn = disabled
          ? `<button class="btn-ghost" type="button" style="padding:0.45rem 0.9rem;" disabled>No openings</button>`
          : `<button class="btn-primary" type="button" style="padding:0.55rem 1rem;" onclick="openCompanyCriteria('${c.id}')">View Criteria</button>`;
        return `
          <div class="criteria-card glass ${disabled ? 'disabled' : ''}" style="${disabled ? 'opacity:0.8;' : ''}">
            <div class="company-badge" style="color:${c.color};margin-bottom:0.4rem;">
              <img class="company-logo" alt="${c.name} logo" src="${c.logoUrl}" referrerpolicy="no-referrer"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-flex';">
              <span class="company-logo-fallback" aria-hidden="true">${c.logoFallback || '?'}</span>
              <span>${c.name}</span>
            </div>
            <div class="company-meta" style="margin-bottom:0.55rem;">
              <span class="jobs-count">${c.jobs}</span><span>Opportunities</span>
            </div>
            <div class="company-tagline">${c.tagline}</div>
            <div style="margin-top:0.9rem;display:flex;justify-content:flex-end;">
              ${btn}
            </div>
          </div>
        `;
      }).join('');
    }

    function getDocs() {
      try { return JSON.parse(sessionStorage.getItem(DOCS_KEY) || '[]'); } catch { return []; }
    }

    function setDocs(docs) {
      try { sessionStorage.setItem(DOCS_KEY, JSON.stringify(docs)); } catch {}
    }

    function addDoc() {
      const input = document.getElementById('docInput');
      const file = input.files && input.files[0];
      if (!file) return alert('Choose a PDF first.');
      if (file.type !== 'application/pdf') return alert('Only PDF files are allowed.');
      const docs = getDocs();
      docs.push({ name: file.name, size: file.size });
      setDocs(docs);
      input.value = '';
      renderDocs();
    }

    function removeDoc(index) {
      const docs = getDocs();
      docs.splice(index, 1);
      setDocs(docs);
      renderDocs();
    }

    function renderDocs() {
      const docs = getDocs();
      const countEl = document.getElementById('docCountLabel');
      if (countEl) countEl.textContent = docs.length ? `${docs.length} document(s) in vault` : 'No documents in vault';
      const list = document.getElementById('docList');
      if (!list) return;
      if (!docs.length) {
        list.innerHTML = '<div class="muted">Upload your first PDF to see it here.</div>';
        return;
      }
      list.innerHTML = docs.map((d, i) => `
        <div class="glass" style="padding:0.85rem 1rem;border-radius:14px;display:flex;justify-content:space-between;align-items:center;gap:1rem;">
          <div style="min-width:0;">
            <div style="font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(d.name)}</div>
            <div class="muted" style="font-size:0.85rem;">${Math.round(d.size / 1024)} KB</div>
          </div>
          <button class="btn-ghost" type="button" style="padding:0.45rem 0.8rem;" onclick="removeDoc(${i})">Remove</button>
        </div>
      `).join('');
    }

    function escapeHtml(str) {
      return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
    }

    document.getElementById('loginModal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('loginModal')) closeLogin();
    });

    document.getElementById('criteriaModal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('criteriaModal')) closeCompanyCriteria();
    });

    document.getElementById('enhanceProfileModal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('enhanceProfileModal')) closeEnhanceProfile();
    });

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('loginName').value.trim();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      if (!selectedRole || !name || !email || !password) {
        alert('Please fill in all fields.');
        return;
      }
      let sessionData = { role: selectedRole, name, email };
      if (selectedRole === 'student') {
        try {
          const res = await fetch(API_BASE + '/api/auth/student', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
          });
          if (res.ok) {
            const data = await res.json();
            sessionData.studentId = data.studentId;
          }
        } catch (err) {}
      } else if (selectedRole === 'company') {
        try {
          const res = await fetch(API_BASE + '/api/auth/company', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
          });
          if (res.ok) {
            const data = await res.json();
            sessionData.companyId = data.companyId;
          }
        } catch (err) {}
      }
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessionData));
      } catch {}

      closeLogin();
      if (selectedRole === 'student') {
        document.getElementById('studentNameLabel').textContent = name;
        document.getElementById('studentProfileName').textContent = name;
        document.getElementById('studentProfileEmail').textContent = email;
        const existing = getStudentProfile();
        if (!existing.fullName || !existing.email) {
          setStudentProfile({ ...existing, fullName: existing.fullName || name, email: existing.email || email });
        }
        setActivePage('studentDashboard');
        setStudentView('home');
      } else if (selectedRole === 'company') {
        document.getElementById('companyNameLabel').textContent = name;
        setActivePage('companyDashboard');
        setCompanyView('home');
      } else {
        document.getElementById('adminNameLabel').textContent = name;
        setActivePage('adminDashboard');
        setAdminView('home');
      }
    });

    document.getElementById('enhanceProfileForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideEl('ep_basicError');
      hideEl('ep_resumeError');

      const fullName = document.getElementById('ep_fullName').value.trim();
      const dob = document.getElementById('ep_dob').value;
      const gender = document.getElementById('ep_gender').value;
      const email = document.getElementById('ep_email').value.trim();
      const phone = document.getElementById('ep_phone').value.trim();
      const city = document.getElementById('ep_city').value.trim();

      if (!fullName || !dob || !gender || !email || !phone || !city) {
        showEl('ep_basicError', 'Please complete all required Basic Information fields.');
        return;
      }

      const age = getAgeFromDOB(dob);
      if (!Number.isFinite(age) || age < MIN_AGE || age > MAX_AGE) {
        showEl('ep_basicError', `Age must be between ${MIN_AGE} and ${MAX_AGE}. Your age is ${age}.`);
        return;
      }

      const resumeFile = document.getElementById('ep_resume').files?.[0];
      if (resumeFile && resumeFile.type !== 'application/pdf') {
        showEl('ep_resumeError', 'Resume must be a PDF file.');
        return;
      }

      // Photo (optional) -> store as data URL for demo persistence
      const photoFile = document.getElementById('ep_photo').files?.[0];
      let photoDataUrl = getStudentProfile().photoDataUrl || null;
      if (photoFile) {
        if (!photoFile.type.startsWith('image/')) {
          showEl('ep_basicError', 'Profile photo must be an image file.');
          return;
        }
        photoDataUrl = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ''));
          r.onerror = () => reject(new Error('Failed to read image'));
          r.readAsDataURL(photoFile);
        });
      }

      const profile = {
        fullName,
        dob,
        age,
        gender,
        email,
        phone,
        city,
        photoDataUrl,

        college: document.getElementById('ep_college').value.trim(),
        degree: document.getElementById('ep_degree').value.trim(),
        branch: document.getElementById('ep_branch').value.trim(),
        gradYear: document.getElementById('ep_gradYear').value.trim(),
        cgpa: document.getElementById('ep_cgpa').value.trim(),

        primarySkills: document.getElementById('ep_primarySkills').value.trim(),
        secondarySkills: document.getElementById('ep_secondarySkills').value.trim(),
        tools: document.getElementById('ep_tools').value.trim(),

        projectTitle: document.getElementById('ep_projectTitle').value.trim(),
        projectDesc: document.getElementById('ep_projectDesc').value.trim(),
        projectTech: document.getElementById('ep_projectTech').value.trim(),
        projectLink: document.getElementById('ep_projectLink').value.trim(),

        internship: document.getElementById('ep_internship').value.trim(),
        workExp: document.getElementById('ep_workExp').value.trim(),

        interestedRole: document.getElementById('ep_role').value,
        workType: document.getElementById('ep_workType').value,

        linkedin: document.getElementById('ep_linkedin').value.trim(),
        github: document.getElementById('ep_github').value.trim(),
        portfolio: document.getElementById('ep_portfolio').value.trim(),

        resumeName: resumeFile ? resumeFile.name : (getStudentProfile().resumeName || ''),
        resumeSize: resumeFile ? resumeFile.size : (getStudentProfile().resumeSize || 0),

        bio: document.getElementById('ep_bio').value.trim()
      };

      // Lightweight required checks beyond Basic Info
      const mustHave = [
        ['college', 'Education'],
        ['degree', 'Education'],
        ['branch', 'Education'],
        ['gradYear', 'Education'],
        ['cgpa', 'Education'],
        ['primarySkills', 'Skills'],
        ['secondarySkills', 'Skills'],
        ['tools', 'Skills'],
        ['projectTitle', 'Projects'],
        ['projectDesc', 'Projects'],
        ['projectTech', 'Projects'],
        ['interestedRole', 'Career Preferences'],
        ['workType', 'Career Preferences'],
        ['bio', 'Short Bio']
      ];
      const missing = mustHave.filter(([k]) => !profile[k]);
      if (missing.length) {
        showEl('ep_basicError', `Please complete all required sections (missing: ${missing[0][1]}).`);
        return;
      }

      setStudentProfile(profile);

      // ── Save to MongoDB ───────────────────────────────────────────────────
      const studentId = getStudentId();
      if (studentId) {
        try {
          const formData = new FormData();
          Object.entries(profile).forEach(([k, v]) => {
            if (v != null && k !== 'photoDataUrl') formData.append(k, v);
          });
          const photoFile = document.getElementById('ep_photo').files?.[0];
          const resumeFile = document.getElementById('ep_resume').files?.[0];
          if (photoFile) formData.append('photo', photoFile);
          if (resumeFile) formData.append('resume', resumeFile);

          const res = await fetch(API_BASE + '/api/student/profile', {
            method: 'PUT',
            headers: { 'X-Student-Id': String(studentId) },
            body: formData
          });
          const data = await res.json();
          if (res.ok && data.profileCompletion != null) {
            document.getElementById('statProfileCompletion').textContent = data.profileCompletion + '%';
          }
        } catch(err) { console.warn('Profile sync error:', err); }
      }

      // Update visible profile summary
      document.getElementById('studentNameLabel').textContent = fullName;
      document.getElementById('studentProfileName').textContent = fullName;
      document.getElementById('studentProfileEmail').textContent = email;

      closeEnhanceProfile();
      alert('Profile saved & synced!');
    });

    document.getElementById('postJobForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const companyId = getCompanyId();
      if (!companyId) {
        alert('Please log in as a company to post a job.');
        return;
      }
      const title = document.getElementById('jobTitle')?.value?.trim();
      if (!title) {
        alert('Job title is required.');
        return;
      }
      const payload = {
        title,
        department: document.getElementById('jobDepartment')?.value?.trim() || null,
        min_cgpa: document.getElementById('jobMinCgpa')?.value?.trim() || null,
        required_skills: document.getElementById('jobSkills')?.value?.trim() || null,
        description: document.getElementById('jobDescription')?.value?.trim() || null
      };
      try {
        const res = await fetch(API_BASE + '/api/company/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Company-Id': String(companyId) },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          alert(err.error || 'Failed to post job.');
          return;
        }
        document.getElementById('postJobForm').reset();
        loadCompanyDashboard();
      } catch (err) {
        alert('Failed to post job. Is the API running?');
      }
    });

    document.querySelectorAll('[data-student-view]').forEach(a => {
      a.addEventListener('click', () => setStudentView(a.dataset.studentView));
    });
    document.querySelectorAll('[data-company-view]').forEach(a => {
      a.addEventListener('click', () => setCompanyView(a.dataset.companyView));
    });
    document.querySelectorAll('[data-admin-view]').forEach(a => {
      a.addEventListener('click', () => setAdminView(a.dataset.adminView));
    });

    document.addEventListener('DOMContentLoaded', async () => {
      initParticles();
      renderCriteriaList();
      // Restore session (demo convenience)
      try {
        const s = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
        if (s && s.role) {
          selectedRole = s.role;
          if (s.role === 'student') {
            document.getElementById('studentNameLabel').textContent = s.name || 'Student';
            document.getElementById('studentProfileName').textContent = s.name || '—';
            document.getElementById('studentProfileEmail').textContent = s.email || '—';
            if (!s.studentId && s.email) {
              try {
                const res = await fetch(API_BASE + '/api/auth/student', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ name: s.name || 'Student', email: s.email })
                });
                if (res.ok) {
                  const data = await res.json();
                  s.studentId = data.studentId;
                  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
                }
              } catch (err) {}
            }
            setActivePage('studentDashboard');
            setStudentView('home');
            return;
          }
          if (s.role === 'company') {
            document.getElementById('companyNameLabel').textContent = s.name || 'Recruiter';
            if (!s.companyId && s.email) {
              try {
                const res = await fetch(API_BASE + '/api/auth/company', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ name: s.name || 'Recruiter', email: s.email })
                });
                if (res.ok) {
                  const data = await res.json();
                  s.companyId = data.companyId;
                  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
                }
              } catch (err) {}
            }
            setActivePage('companyDashboard');
            setCompanyView('home');
            return;
          }
          document.getElementById('adminNameLabel').textContent = s.name || 'Admin';
          setActivePage('adminDashboard');
          setAdminView('home');
        }
      } catch {}
    });
