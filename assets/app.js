/* ==========================================================================
   VERA DENTAL STUDIO — Treatment Explorer, Visit/Fee Estimator & Booking
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'vera_dental_theme';

  var TREATMENTS = [
    {
      id: 'hygiene',
      cat: 'preventive',
      catLabel: 'Preventive Care',
      title: 'Comprehensive Hygiene & 3D Scan',
      desc: 'Ultrasonic biofilm therapy, digital low-dose imaging, periodontal charting, and enamel remineralization polish.',
      meta: '60 min · 1 visit · Illustrative range $185–$260'
    },
    {
      id: 'ceramic-crown',
      cat: 'restorative',
      catLabel: 'Restorative',
      title: 'Metal-Free Ceramic Crowns & Onlays',
      desc: 'Optical digital impressions and custom shade-matched lithium disilicate restorations designed for natural translucency.',
      meta: '75–90 min · 1–2 visits · Illustrative range $1,250–$1,650'
    },
    {
      id: 'aligners',
      cat: 'cosmetic',
      catLabel: 'Cosmetic & Bite',
      title: 'Clear Aligner Orthodontics',
      desc: 'Digital bite simulation and discreet removable aligner trays monitored with bi-monthly clinical progress checks.',
      meta: '6–14 months · 4–8 check-ins · Illustrative range $3,800–$5,600'
    },
    {
      id: 'whitening',
      cat: 'cosmetic',
      catLabel: 'Cosmetic & Bite',
      title: 'Enamel-Safe Clinical Whitening',
      desc: 'Desensitizing potassium-nitrate pre-treatment paired with gentle pH-balanced brightening gel and custom home trays.',
      meta: '60 min · 1 visit · Illustrative range $380–$520'
    },
    {
      id: 'implant',
      cat: 'restorative',
      catLabel: 'Restorative',
      title: 'Single-Tooth Implant Restoration',
      desc: '3D CBCT-guided surgical planning and custom-milled zirconia crown restoration for stable, long-term tooth replacement.',
      meta: 'Staged care · 3–4 visits · Illustrative range $3,600–$4,900'
    },
    {
      id: 'perio',
      cat: 'preventive',
      catLabel: 'Preventive Care',
      title: 'Gentle Periodontal & Gum Therapy',
      desc: 'Targeted localized gum stabilization, warm-water lavage, and tailored home maintenance coaching for sensitive gums.',
      meta: '60–75 min · 1–2 visits · Illustrative range $290–$640'
    }
  ];

  var CONCERNS = {
    checkup:     { label: 'Routine Checkup & Cleaning', low: 185, high: 260, visitsMin: 1, visitsMax: 1, track: 'Preventive New-Patient Exam', diag: 'Digital Bitewings + 3D Wellness Scan' },
    sensitivity: { label: 'Tooth Sensitivity / Ache', low: 140, high: 380, visitsMin: 1, visitsMax: 2, track: 'Focused Diagnostic Relief Visit', diag: 'Targeted Periapical X-Ray + Vitality Test' },
    chipped:     { label: 'Chipped or Worn Enamel', low: 320, high: 1250, visitsMin: 1, visitsMax: 2, track: 'Conservative Ceramic / Bonding Review', diag: 'Optical Intraoral Scan + Shade Matching' },
    alignment:   { label: 'Alignment & Bite', low: 3600, high: 5400, visitsMin: 4, visitsMax: 8, track: 'Clear Aligner Orthodontic Consult', diag: '3D Arch Scan + Digital Bite Simulation' },
    brightening: { label: 'Brightening / Stains', low: 360, high: 520, visitsMin: 1, visitsMax: 1, track: 'Enamel-Safe Whitening Session', diag: 'Enamel Shade Assessment + Polish' },
    missing:     { label: 'Missing Tooth Replacement', low: 3400, high: 4800, visitsMin: 3, visitsMax: 4, track: 'Implant & Restorative Planning', diag: '3D CBCT Bone Volume Scan + Consult' }
  };

  var state = {
    cat: 'all',
    selectedConcerns: ['checkup'],
    coverage: 'ppo',
    comfort: 'standard',
    preferredWindow: 'Weekday Morning',
    selectedTreatment: 'Comprehensive Hygiene & 3D Scan',
    lastEstimateText: ''
  };

  /* ---------------- Theme Switcher ---------------- */
  function applyTheme(theme) {
    if (theme !== 'porcelain' && theme !== 'obsidian' && theme !== 'sand') theme = 'porcelain';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-set') === theme ? 'true' : 'false');
    });
  }

  function initTheme() {
    var saved = 'porcelain';
    try { saved = localStorage.getItem(THEME_KEY) || 'porcelain'; } catch (e) {}
    applyTheme(saved);
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-theme-set'));
      });
    });
  }

  /* ---------------- Mobile Drawer ---------------- */
  function initDrawer() {
    var openBtn = document.getElementById('mobileMenuBtn');
    var closeBtn = document.getElementById('drawerCloseBtn');
    var drawer = document.getElementById('mobileDrawer');
    if (!openBtn || !closeBtn || !drawer) return;

    function openD() { drawer.classList.add('is-open'); openBtn.setAttribute('aria-expanded', 'true'); closeBtn.focus(); }
    function closeD() { drawer.classList.remove('is-open'); openBtn.setAttribute('aria-expanded', 'false'); openBtn.focus(); }

    openBtn.addEventListener('click', openD);
    closeBtn.addEventListener('click', closeD);
    drawer.addEventListener('click', function (e) { if (e.target === drawer) closeD(); });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        drawer.classList.remove('is-open');
        openBtn.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeD();
    });
  }

  /* ---------------- Treatment Directory ---------------- */
  function renderTreatments() {
    var grid = document.getElementById('treatmentsGrid');
    if (!grid) return;
    var list = TREATMENTS.filter(function (t) { return state.cat === 'all' || t.cat === state.cat; });
    grid.innerHTML = '';

    list.forEach(function (t) {
      var card = document.createElement('article');
      card.className = 'treatment-card';
      card.innerHTML =
        '<div class="treatment-cat">' + t.catLabel + '</div>' +
        '<h3 class="treatment-title">' + t.title + '</h3>' +
        '<p class="treatment-desc">' + t.desc + '</p>' +
        '<div class="treatment-meta">' + t.meta + '</div>';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline';
      btn.textContent = 'Select for Visit Request';
      btn.addEventListener('click', function () {
        state.selectedTreatment = t.title;
        syncBookingSummary();
        var bookEl = document.getElementById('book');
        if (bookEl) bookEl.scrollIntoView({ behavior: 'smooth' });
      });
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function initDirectory() {
    document.querySelectorAll('[data-cat-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cat = btn.getAttribute('data-cat-filter');
        document.querySelectorAll('[data-cat-filter]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderTreatments();
      });
    });
    renderTreatments();
  }

  /* ---------------- Visit & Illustrative Fee Estimator ---------------- */
  function computeCareEstimate() {
    var keys = state.selectedConcerns.length ? state.selectedConcerns : ['checkup'];
    var low = 0, high = 0, vMin = 0, vMax = 0;
    keys.forEach(function (k) {
      var item = CONCERNS[k];
      if (!item) return;
      low += item.low;
      high += item.high;
      vMin = Math.max(vMin, item.visitsMin);
      vMax = Math.max(vMax, item.visitsMax);
    });
    if (keys.length > 1) vMax += 1;

    var covMult = state.coverage === 'ppo' ? 0.55 : (state.coverage === 'membership' ? 0.80 : 1.0);
    var comfortAdd = state.comfort === 'nitrous' ? 95 : (state.comfort === 'extended' ? 45 : 0);

    var finalLow = Math.round((low * covMult + comfortAdd) / 5) * 5;
    var finalHigh = Math.round((high * covMult + comfortAdd) / 5) * 5;

    var primary = CONCERNS[keys[0]] || CONCERNS.checkup;
    var rangeStr = '$' + finalLow.toLocaleString('en-US') + ' – $' + finalHigh.toLocaleString('en-US');
    var visitsStr = vMin === vMax ? (vMin + (vMin === 1 ? ' visit' : ' visits')) : (vMin + '–' + vMax + ' visits');

    document.getElementById('estFeeRange').textContent = rangeStr;
    document.getElementById('estVisits').textContent = visitsStr;
    document.getElementById('estTrack').textContent = keys.length > 1 ? 'Combined Exam & Care Plan' : primary.track;
    document.getElementById('estDiag').textContent = primary.diag;

    var concernLabels = keys.map(function (k) { return CONCERNS[k].label; }).join(', ');
    state.lastEstimateText = concernLabels + ' | Est. ' + visitsStr + ' | Illustrative ' + rangeStr + ' (non-binding)';
    syncBookingSummary();
  }

  function initEstimator() {
    document.querySelectorAll('[data-concern-key]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-concern-key');
        var idx = state.selectedConcerns.indexOf(key);
        if (idx === -1) state.selectedConcerns.push(key);
        else if (state.selectedConcerns.length > 1) state.selectedConcerns.splice(idx, 1);

        document.querySelectorAll('[data-concern-key]').forEach(function (b) {
          var active = state.selectedConcerns.indexOf(b.getAttribute('data-concern-key')) !== -1;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        computeCareEstimate();
      });
    });

    var covSel = document.getElementById('estCoverage');
    var comfSel = document.getElementById('estComfort');
    if (covSel) covSel.addEventListener('change', function () { state.coverage = covSel.value; computeCareEstimate(); });
    if (comfSel) comfSel.addEventListener('change', function () { state.comfort = comfSel.value; computeCareEstimate(); });

    var carryBtn = document.getElementById('carryEstimateBtn');
    if (carryBtn) {
      carryBtn.addEventListener('click', function () {
        var notes = document.getElementById('patientNotes');
        if (notes) notes.value = 'Visit Estimate Summary: ' + state.lastEstimateText;
        syncBookingSummary();
        var bookEl = document.getElementById('book');
        if (bookEl) bookEl.scrollIntoView({ behavior: 'smooth' });
      });
    }
    computeCareEstimate();
  }

  /* ---------------- Appointment Request Desk ---------------- */
  function syncBookingSummary() {
    var tEl = document.getElementById('summaryTreatment');
    var eEl = document.getElementById('summaryEstimate');
    var wEl = document.getElementById('summaryWindow');
    if (tEl) tEl.textContent = state.selectedTreatment;
    if (eEl) eEl.textContent = state.lastEstimateText;
    if (wEl) wEl.textContent = state.preferredWindow;
  }

  function initBookingForm() {
    document.querySelectorAll('[data-window-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.preferredWindow = btn.getAttribute('data-window-btn');
        document.querySelectorAll('[data-window-btn]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        syncBookingSummary();
      });
    });

    var form = document.getElementById('bookingForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('patientName');
      var emailEl = document.getElementById('patientEmail');
      var phoneEl = document.getElementById('patientPhone');
      var errName = document.getElementById('errPatientName');
      var errEmail = document.getElementById('errPatientEmail');
      var errPhone = document.getElementById('errPatientPhone');
      var fb = document.getElementById('bookingFeedback');

      var ok = true;
      var nVal = nameEl.value.trim();
      var eVal = emailEl.value.trim();
      var pVal = phoneEl.value.trim();

      if (nVal.length < 2) { errName.textContent = 'Please enter your full name.'; ok = false; }
      else errName.textContent = '';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eVal)) { errEmail.textContent = 'Please enter a valid email address.'; ok = false; }
      else errEmail.textContent = '';

      if (pVal.replace(/\D/g, '').length < 7) { errPhone.textContent = 'Please enter a valid phone number.'; ok = false; }
      else errPhone.textContent = '';

      if (!ok) { fb.classList.remove('is-visible'); return; }

      var code = 'VD-' + String(Math.floor(1000 + Math.random() * 9000));
      var statusVal = document.getElementById('patientStatus').value;
      document.getElementById('bookingFeedbackText').innerHTML =
        'Appointment request received for <strong>' + nVal.replace(/[<>&]/g, '') + '</strong> (' + statusVal + ', ' +
        state.preferredWindow + '). Our care coordinator will confirm your time slot shortly. Reference: ' +
        '<span class="ref-badge">' + code + '</span>';
      fb.classList.add('is-visible');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initDrawer();
    initDirectory();
    initEstimator();
    initBookingForm();
  });
})();
