/* ============================================
   PROTOCOLES DE SOINS — Script commun
   Document interne · Mai 2026
   ============================================ */

// ── CONFIGURATION ──────────────────────────────────────────────────────────
// Chaque protocole HTML doit définir cette variable avant d'inclure ce script
// Exemple : <script>const TOTAL_STEPS = 5;</script>
// ──────────────────────────────────────────────────────────────────────────

let stepStates = {};
let openStep = null;

function initProtocol() {
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    stepStates[i] = false;
  }
  updateProgress();
  // Ouvre la première étape automatiquement
  setTimeout(() => toggleStep(1), 400);
}

function toggleStep(n) {
  const body = document.getElementById('body-' + n);
  const el = document.getElementById('step-' + n);
  if (!body || !el) return;

  if (openStep === n) {
    body.style.maxHeight = '0';
    el.classList.remove('open');
    openStep = null;
  } else {
    if (openStep) {
      const prev = document.getElementById('body-' + openStep);
      const prevEl = document.getElementById('step-' + openStep);
      if (prev) prev.style.maxHeight = '0';
      if (prevEl) prevEl.classList.remove('open');
    }
    body.style.maxHeight = body.scrollHeight + 'px';
    el.classList.add('open');
    openStep = n;
    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  }
}

function toggleAction(e, step, action) {
  e.stopPropagation();
  const item = e.currentTarget;
  item.classList.toggle('checked');
  // Recalcule la hauteur de l'accordéon
  const body = document.getElementById('body-' + step);
  if (body && body.style.maxHeight && body.style.maxHeight !== '0px') {
    body.style.maxHeight = body.scrollHeight + 'px';
  }
}

function validateStep(e, n) {
  e.stopPropagation();
  const el = document.getElementById('step-' + n);
  const body = document.getElementById('body-' + n);
  const btn = e.currentTarget;
  stepStates[n] = !stepStates[n];

  if (stepStates[n]) {
    el.classList.add('done');
    btn.innerHTML = '<span>✓</span> Étape validée';
    setTimeout(() => {
      body.style.maxHeight = '0';
      el.classList.remove('open');
      openStep = null;
      const next = n + 1;
      if (next <= TOTAL_STEPS && !stepStates[next]) {
        setTimeout(() => toggleStep(next), 300);
      }
    }, 350);
  } else {
    el.classList.remove('done');
    btn.innerHTML = '<span>✓</span> Valider cette étape';
  }
  updateProgress();
}

function updateProgress() {
  const done = Object.values(stepStates).filter(Boolean).length;
  const pct = (done / TOTAL_STEPS) * 100;
  const fill = document.getElementById('progressFill');
  const count = document.getElementById('progressCount');
  if (fill) fill.style.width = pct + '%';
  if (count) count.textContent = done + ' / ' + TOTAL_STEPS;

  const banner = document.getElementById('successBanner');
  const resetBtn = document.getElementById('resetBtn');
  if (done === TOTAL_STEPS) {
    if (banner) { banner.classList.add('visible'); banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    if (resetBtn) resetBtn.classList.add('visible');
  } else {
    if (banner) banner.classList.remove('visible');
    if (resetBtn) resetBtn.classList.remove('visible');
  }
}

function resetAll() {
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    stepStates[i] = false;
    const el = document.getElementById('step-' + i);
    const body = document.getElementById('body-' + i);
    if (el) {
      el.classList.remove('done', 'open');
      const btn = el.querySelector('.validate-btn');
      if (btn) btn.innerHTML = '<span>✓</span> Valider cette étape';
      el.querySelectorAll('.action-item').forEach(a => a.classList.remove('checked'));
    }
    if (body) body.style.maxHeight = '0';
  }
  openStep = null;
  updateProgress();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Lancement automatique au chargement
document.addEventListener('DOMContentLoaded', initProtocol);
