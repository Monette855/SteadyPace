import './styles.css';
import {
  STORAGE_KEY,
  getLocalDateStr,
  shiftDateStr,
  formatDisplayDate,
  formatShortDate,
  escHtml,
  uid,
  ZONE_META,
  CATEGORY_META,
  DOSE_META,
  COMMON_TRIGGERS,
  WARNING_SIGNS,
  CYCLE_STAGES,
  createDefaultState
} from './data.js';
import {
  supabase,
  isCloudConfigured,
  loadCloudState,
  saveCloudSettings,
  upsertCloudEntry,
  upsertCloudActivity,
  deleteCloudActivity,
  clearCloudEntries
} from './supabaseClient.js';

/* --------------------------------------------------------------------------
   ICONS (minimal 1.9px rounded strokes, crisp at Retina scale)
   -------------------------------------------------------------------------- */
const ICONS = {
  today: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/></svg>`,
  baseline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12" stroke-dasharray="3 3"/><path d="M3 16c3-7 6-7 9 0s6 4 9-5"/></svg>`,
  activities: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.7-7.5-10.2a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 5.5-7.5 10.2-7.5 10.2Z"/></svg>`,
  cycle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 14 7.5 14 10.5 6 14 18 17 12 21 12"/></svg>`,
  theory: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5.5A3 3 0 0 1 5.5 3H11v17H5.5a3 3 0 0 0-3 2V5.5Z"/><path d="M21.5 5.5A3 3 0 0 0 18.5 3H13v17h5.5a3 3 0 0 1 3 2V5.5Z"/></svg>`,
  settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`,
  chevronL: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevronR: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  close: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  wind: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`,
  plus: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  share: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>`
};

/* --------------------------------------------------------------------------
   STATE & PERSISTENCE
   -------------------------------------------------------------------------- */
let currentUser = null;
let guestMode = !isCloudConfigured;
let syncStatus = isCloudConfigured ? 'idle' : 'local'; // 'local' | 'syncing' | 'synced' | 'error'
let authTab = 'password'; // 'password' | 'otp'
let authSubMode = 'signin'; // 'signin' | 'signup' | 'forgot'
let otpAwaitingCode = false;
let otpEmailCache = '';
let authError = '';
let authNotice = '';
let authLoading = false;

let state = loadLocalState();
let activeTab = 'today';
let selectedDate = getLocalDateStr();
let activitySubTab = 'all';
let activityZoneFilter = 'all';
let activityDoseFilter = 'all';
let activitySearch = '';
let cycleDaysRange = 14;
let cycleZoneFilter = 'all';
let cycleSearch = '';
let activeTheoryStage = 0;

let timerState = { mode: 'focus', totalSec: 20 * 60, remainingSec: 20 * 60, running: false, intervalId: null, soundOn: true };
let breathInterval = null;
let noteDebounce = null;
let toastTimer = null;

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState(true);
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.baselines || !parsed.activities) return createDefaultState(true);
    return parsed;
  } catch {
    return createDefaultState(true);
  }
}

function saveLocalState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function applySavedTheme() {
  const pref = localStorage.getItem('steadyPace_theme') || 'auto';
  if (pref === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', pref);
}

function isIosSafariNotStandalone() {
  const ua = window.navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS/i.test(ua);
  const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  return isIOS && isSafari && !standalone;
}

function setSyncStatus(next) {
  syncStatus = next;
  const dot = document.getElementById('syncDot');
  const lbl = document.getElementById('syncLabel');
  if (dot) dot.className = `sync-dot ${next === 'local' ? 'local' : next === 'syncing' ? 'syncing' : ''}`;
  if (lbl) lbl.textContent = next === 'syncing' ? 'Syncing…' : next === 'synced' ? 'Synced' : next === 'error' ? 'Offline cache' : 'On this device';
}

function syncSettings() {
  saveLocalState();
  if (currentUser && !guestMode) {
    setSyncStatus('syncing');
    saveCloudSettings(currentUser.id, state)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('error'));
  }
}

function syncEntry(entry, debounce = false) {
  saveLocalState();
  if (!currentUser || guestMode) return;
  const push = () => {
    setSyncStatus('syncing');
    upsertCloudEntry(currentUser.id, entry)
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('error'));
  };
  if (debounce) {
    clearTimeout(noteDebounce);
    noteDebounce = setTimeout(push, 500);
  } else {
    push();
  }
}

function ensureEntry(dateStr) {
  if (!state.entries[dateStr]) {
    state.entries[dateStr] = {
      date: dateStr,
      conditionId: state.activeConditionId,
      zone: 'amber',
      pain: 4,
      energy: 6,
      sleep: 7,
      tension: 4,
      triggers: [],
      warningSigns: [],
      loggedActivities: [],
      reflectionNote: '',
      sample: false
    };
  }
  return state.entries[dateStr];
}

const getEntryMinutes = (e) => (e.loggedActivities || []).reduce((s, a) => s + (Number(a.durationMin) || 0), 0);
const getEntryPoints = (e) => (e.loggedActivities || []).reduce((s, a) => s + (Number(a.energyCost) || 0), 0);
const suggestZone = (p, en) => (p >= 7 || en <= 3 ? 'red' : p <= 3 && en >= 7 ? 'green' : 'amber');
const getConditionName = (id) => (state.conditions.find((c) => c.id === id)?.name || 'Neck Pain');

/* --------------------------------------------------------------------------
   TOAST, SHEET & CHIME
   -------------------------------------------------------------------------- */
function showToast(msg, color = 'var(--green)') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.innerHTML = `<span style="width:8px;height:8px;border-radius:99px;background:${color};flex-shrink:0"></span><span>${escHtml(msg)}</span>`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function openSheet(title, html, onMount) {
  document.getElementById('sheetTitle').textContent = title;
  const body = document.getElementById('sheetBody');
  body.innerHTML = html;
  document.getElementById('sheetBackdrop').classList.remove('hidden');
  if (typeof onMount === 'function') onMount(body);
}

function closeSheet() {
  if (breathInterval) { clearInterval(breathInterval); breathInterval = null; }
  document.getElementById('sheetBackdrop').classList.add('hidden');
  document.getElementById('sheetBody').innerHTML = '';
}

function playGentleChime() {
  if (!timerState.soundOn) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.075, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.9);
  } catch {}
}

function formatTimer(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function toggleTimer() {
  if (timerState.running) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    timerState.running = false;
    syncTimerUI();
    return;
  }
  if (timerState.remainingSec <= 0) timerState.remainingSec = timerState.totalSec;
  timerState.running = true;
  syncTimerUI();
  timerState.intervalId = setInterval(() => {
    timerState.remainingSec -= 1;
    if (timerState.remainingSec <= 0) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
      timerState.running = false;
      playGentleChime();
      const bl = state.baselines[ensureEntry(selectedDate).zone];
      if (timerState.mode === 'focus') {
        showToast(`Block done! Take a ${bl.restMin}m neck & eye rest.`, 'var(--green)');
        timerState.mode = 'rest';
        timerState.totalSec = bl.restMin * 60;
      } else {
        showToast('Rest complete — notice how your body feels now.', 'var(--brand)');
        timerState.mode = 'focus';
        timerState.totalSec = bl.blockMin * 60;
      }
      timerState.remainingSec = timerState.totalSec;
      renderMain();
    } else {
      syncTimerUI();
    }
  }, 1000);
}

function setTimerPreset(mode, minutes) {
  if (timerState.intervalId) { clearInterval(timerState.intervalId); timerState.intervalId = null; }
  timerState.running = false;
  timerState.mode = mode;
  timerState.totalSec = Math.max(1, minutes) * 60;
  timerState.remainingSec = timerState.totalSec;
  syncTimerUI();
}

function syncTimerUI() {
  const disp = document.getElementById('timerDisplay');
  const bar = document.getElementById('timerBar');
  const btn = document.getElementById('timerToggleBtn');
  if (disp) disp.textContent = formatTimer(timerState.remainingSec);
  if (bar) {
    const pct = timerState.totalSec ? ((timerState.totalSec - timerState.remainingSec) / timerState.totalSec) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }
  if (btn) btn.textContent = timerState.running ? 'Pause' : 'Start';
}

/* --------------------------------------------------------------------------
   GUIDED 4-6 BREATHING SHEET
   -------------------------------------------------------------------------- */
function openBreathingSheet() {
  openSheet('4–6 Calming Breath', `
    <div class="breath-stage">
      <div id="breathOrb" class="breath-orb">Ready</div>
      <div style="text-align:center;max-width:300px">
        <div id="breathHint" class="font-bold" style="font-size:15px">Soften your jaw &amp; drop your shoulders</div>
        <p class="muted text-xs" style="margin:6px 0 0">Longer exhales activate your vagus nerve, gently turning down neck guarding and pain alarm signals.</p>
      </div>
      <div class="row-center">
        <button id="breathStartBtn" type="button" class="btn btn-zone">Begin 2-min Calm</button>
        <button id="breathDoneBtn" type="button" class="btn">Log DOSE Hack</button>
      </div>
    </div>
  `, (body) => {
    const orb = body.querySelector('#breathOrb');
    const hint = body.querySelector('#breathHint');
    const startBtn = body.querySelector('#breathStartBtn');
    let running = false;
    let tick = 0;

    startBtn.onclick = () => {
      if (running) {
        clearInterval(breathInterval);
        breathInterval = null;
        running = false;
        orb.className = 'breath-orb';
        orb.textContent = 'Paused';
        startBtn.textContent = 'Resume';
        return;
      }
      running = true;
      startBtn.textContent = 'Pause';
      const step = () => {
        const phase = tick % 10;
        if (phase === 0) {
          orb.className = 'breath-orb inhale';
          orb.textContent = 'Inhale';
          hint.textContent = 'Breathe in gently through your nose… (4s)';
        } else if (phase === 4) {
          orb.className = 'breath-orb exhale';
          orb.textContent = 'Exhale';
          hint.textContent = 'Let it melt out slowly… shoulders heavy (6s)';
        }
        tick += 1;
      };
      step();
      breathInterval = setInterval(step, 1000);
    };

    body.querySelector('#breathDoneBtn').onclick = () => {
      logActivityToEntry('act_h6', selectedDate);
      closeSheet();
    };
  });
}

/* --------------------------------------------------------------------------
   AUTH SCREEN (iPhone PWA Optimized: Password + 6-Digit Email OTP Code)
   -------------------------------------------------------------------------- */
function renderAuthScreen() {
  document.body.dataset.zone = 'green';
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="auth-screen">
      <div class="glass-card-strong auth-card view-enter stack-md">
        <div style="text-align:center">
          <div class="auth-icon-hero">
            <img src="/apple-touch-icon.png" alt="SteadyPace app icon" />
          </div>
          <h1 class="page-title" style="font-size:26px">SteadyPace</h1>
          <p class="secondary text-sm" style="margin:4px 0 0">Your calm, private pacing companion — synced seamlessly across iPhone &amp; desktop.</p>
        </div>

        <div class="segmented" style="width:100%;justify-content:center">
          <button type="button" class="seg-btn ${authTab === 'password' ? 'active' : ''}" data-auth-tab="password" style="flex:1">Password</button>
          <button type="button" class="seg-btn ${authTab === 'otp' ? 'active' : ''}" data-auth-tab="otp" style="flex:1">Email Code (iOS)</button>
        </div>

        ${authError ? `<div class="notice-banner" style="background:var(--red-soft);border-color:var(--red-border);color:var(--red);font-size:12.5px">${escHtml(authError)}</div>` : ''}
        ${authNotice ? `<div class="notice-banner" style="background:var(--green-soft);border-color:var(--green-border);color:var(--green);font-size:12.5px">${escHtml(authNotice)}</div>` : ''}

        ${authTab === 'password' ? `
          <form id="authPwdForm" class="stack-sm">
            <div>
              <label class="muted text-xs" style="display:block;margin-bottom:4px">Email address</label>
              <input name="email" type="email" required autocomplete="email" placeholder="you@example.com" />
            </div>
            ${authSubMode !== 'forgot' ? `
              <div>
                <label class="muted text-xs" style="display:block;margin-bottom:4px">Password</label>
                <input name="password" type="password" required minlength="6" autocomplete="${authSubMode === 'signup' ? 'new-password' : 'current-password'}" placeholder="Minimum 6 characters" />
              </div>
            ` : ''}
            <button type="submit" class="btn btn-primary" style="width:100%;margin-top:4px" ${authLoading ? 'disabled' : ''}>
              ${authLoading ? 'One moment…' : authSubMode === 'signup' ? 'Create Private Account' : authSubMode === 'forgot' ? 'Send Reset Email' : 'Sign In'}
            </button>
          </form>
          <div class="row-between text-xs">
            ${authSubMode === 'signin'
              ? `<button type="button" id="toSignupBtn" class="muted" style="border:none;background:none;cursor:pointer;padding:4px 0">New here? <strong style="color:var(--brand)">Create account</strong></button>
                 <button type="button" id="toForgotBtn" class="muted" style="border:none;background:none;cursor:pointer;padding:4px 0">Forgot password?</button>`
              : `<button type="button" id="toSigninBtn" class="muted" style="border:none;background:none;cursor:pointer;padding:4px 0">← Back to Sign In</button>`
            }
          </div>
        ` : `
          ${!otpAwaitingCode ? `
            <form id="authOtpReqForm" class="stack-sm">
              <p class="muted text-xs" style="margin:0">Perfect for iPhone Home Screen apps — enter a 6-digit code instead of leaving the app for a link.</p>
              <div>
                <label class="muted text-xs" style="display:block;margin-bottom:4px">Email address</label>
                <input name="email" type="email" required autocomplete="email" value="${escHtml(otpEmailCache)}" placeholder="you@example.com" />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%" ${authLoading ? 'disabled' : ''}>
                ${authLoading ? 'Sending code…' : 'Send 6-Digit Sign-In Code'}
              </button>
            </form>
          ` : `
            <form id="authOtpVerifyForm" class="stack-sm">
              <p class="secondary text-xs" style="margin:0">Enter the 6-digit code sent to <strong>${escHtml(otpEmailCache)}</strong>.</p>
              <input name="code" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" required placeholder="123456" style="text-align:center;font-family:var(--font-mono);font-size:22px;letter-spacing:0.25em" />
              <button type="submit" class="btn btn-primary" style="width:100%" ${authLoading ? 'disabled' : ''}>
                ${authLoading ? 'Verifying…' : 'Verify &amp; Open SteadyPace'}
              </button>
              <button type="button" id="otpBackBtn" class="btn btn-sm" style="width:100%">Use a different email</button>
            </form>
          `}
        `}

        <div style="border-top:1px solid var(--hairline);padding-top:14px;text-align:center">
          <button type="button" id="continueGuestBtn" class="btn btn-sm" style="width:100%">Continue locally on this device</button>
          <p class="muted text-xs" style="margin:8px 0 0">Protected by Supabase Row-Level Security. Only you can access your logs.</p>
        </div>
      </div>
    </div>
  `;

  app.querySelectorAll('[data-auth-tab]').forEach((b) => {
    b.onclick = () => { authTab = b.dataset.authTab; authError = ''; authNotice = ''; renderAuthScreen(); };
  });
  const toSignup = app.querySelector('#toSignupBtn');
  if (toSignup) toSignup.onclick = () => { authSubMode = 'signup'; authError = ''; authNotice = ''; renderAuthScreen(); };
  const toForgot = app.querySelector('#toForgotBtn');
  if (toForgot) toForgot.onclick = () => { authSubMode = 'forgot'; authError = ''; authNotice = ''; renderAuthScreen(); };
  const toSignin = app.querySelector('#toSigninBtn');
  if (toSignin) toSignin.onclick = () => { authSubMode = 'signin'; authError = ''; authNotice = ''; renderAuthScreen(); };
  const otpBack = app.querySelector('#otpBackBtn');
  if (otpBack) otpBack.onclick = () => { otpAwaitingCode = false; authError = ''; renderAuthScreen(); };

  const pwdForm = app.querySelector('#authPwdForm');
  if (pwdForm) {
    pwdForm.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const email = String(fd.get('email') || '').trim();
      const password = String(fd.get('password') || '');
      authLoading = true; authError = ''; authNotice = ''; renderAuthScreen();
      try {
        if (authSubMode === 'signup') {
          const { data, error } = await supabase.auth.signUp({ email, password });
          if (error) throw error;
          if (!data.session) authNotice = 'Account created! Check your email to confirm, then sign in.';
        } else if (authSubMode === 'forgot') {
          const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
          if (error) throw error;
          authNotice = 'Reset instructions sent — check your inbox.';
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
        }
      } catch (err) {
        authError = err.message || 'Could not complete sign-in.';
      } finally {
        authLoading = false;
        if (!currentUser) renderAuthScreen();
      }
    };
  }

  const otpReq = app.querySelector('#authOtpReqForm');
  if (otpReq) {
    otpReq.onsubmit = async (e) => {
      e.preventDefault();
      otpEmailCache = String(new FormData(e.target).get('email') || '').trim();
      authLoading = true; authError = ''; authNotice = ''; renderAuthScreen();
      try {
        const { error } = await supabase.auth.signInWithOtp({ email: otpEmailCache, options: { shouldCreateUser: true } });
        if (error) throw error;
        otpAwaitingCode = true;
        authNotice = 'Code sent! Check your email (and spam folder).';
      } catch (err) {
        authError = err.message || 'Could not send code.';
      } finally {
        authLoading = false;
        renderAuthScreen();
      }
    };
  }

  const otpVerify = app.querySelector('#authOtpVerifyForm');
  if (otpVerify) {
    otpVerify.onsubmit = async (e) => {
      e.preventDefault();
      const token = String(new FormData(e.target).get('code') || '').replace(/\s+/g, '');
      authLoading = true; authError = ''; renderAuthScreen();
      try {
        const { error } = await supabase.auth.verifyOtp({ email: otpEmailCache, token, type: 'email' });
        if (error) throw error;
      } catch (err) {
        authError = err.message || 'Invalid or expired code.';
      } finally {
        authLoading = false;
        if (!currentUser) renderAuthScreen();
      }
    };
  }

  app.querySelector('#continueGuestBtn').onclick = () => {
    guestMode = true;
    setSyncStatus('local');
    renderAppShell();
  };
}

/* --------------------------------------------------------------------------
   MAIN APP SHELL
   -------------------------------------------------------------------------- */
const NAV_ITEMS = [
  { id: 'today', label: 'Today' },
  { id: 'baseline', label: 'Baseline' },
  { id: 'activities', label: 'Spaces' },
  { id: 'cycle', label: 'Cycle' },
  { id: 'theory', label: 'Theory' }
];

function renderAppShell() {
  const app = document.getElementById('app');
  const entry = ensureEntry(selectedDate);
  document.body.dataset.zone = entry.zone;

  app.innerHTML = `
    <header class="app-header">
      <div class="header-inner">
        <div class="brand-row">
          <div class="brand-icon"><img src="/apple-touch-icon.png" alt="SteadyPace" /></div>
          <div style="min-width:0">
            <h1 class="brand-title">SteadyPace</h1>
            <p class="brand-sub">
              <span id="syncDot" class="sync-dot ${syncStatus === 'local' ? 'local' : syncStatus === 'syncing' ? 'syncing' : ''}"></span>
              <span id="syncLabel">${syncStatus === 'synced' ? 'Synced' : syncStatus === 'syncing' ? 'Syncing…' : 'On this device'}</span>
            </p>
          </div>
        </div>

        <nav class="desktop-nav" aria-label="Primary">
          ${NAV_ITEMS.map((n) => `
            <button type="button" class="desktop-nav-btn" data-tab="${n.id}" aria-selected="${activeTab === n.id}">
              <span style="width:15px;height:15px;display:inline-flex">${ICONS[n.id]}</span>
              ${n.label}
            </button>
          `).join('')}
        </nav>

        <div class="header-actions">
          <label for="conditionSelect" class="hidden">Condition</label>
          <select id="conditionSelect" class="select-pill" aria-label="Tracked condition">
            ${state.conditions.map((c) => `<option value="${escHtml(c.id)}" ${c.id === state.activeConditionId ? 'selected' : ''}>${escHtml(c.name)}</option>`).join('')}
          </select>
          <button id="openSettingsBtn" type="button" class="icon-btn" aria-label="Settings">${ICONS.settings}</button>
        </div>
      </div>
    </header>

    <main id="mainContent" class="main-content"></main>

    <nav class="mobile-dock" aria-label="Bottom navigation">
      ${NAV_ITEMS.map((n) => `
        <button type="button" class="dock-btn" data-tab="${n.id}" aria-selected="${activeTab === n.id}">
          ${ICONS[n.id]}
          <span>${n.label}</span>
        </button>
      `).join('')}
    </nav>
  `;

  app.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });
  app.querySelector('#conditionSelect').onchange = (e) => {
    state.activeConditionId = e.target.value;
    const ent = ensureEntry(selectedDate);
    ent.conditionId = e.target.value;
    ent.sample = false;
    syncSettings();
    syncEntry(ent);
    renderMain();
    showToast(`Tracking ${getConditionName(e.target.value)}`);
  };
  app.querySelector('#openSettingsBtn').onclick = openSettingsSheet;

  renderMain();
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.setAttribute('aria-selected', btn.dataset.tab === tab ? 'true' : 'false');
  });
  renderMain();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMain() {
  const main = document.getElementById('mainContent');
  if (!main) return;
  document.body.dataset.zone = ensureEntry(selectedDate).zone;

  if (activeTab === 'today') renderToday(main);
  else if (activeTab === 'baseline') renderBaseline(main);
  else if (activeTab === 'activities') renderActivities(main);
  else if (activeTab === 'cycle') renderCycle(main);
  else if (activeTab === 'theory') renderTheory(main);
}

/* --------------------------------------------------------------------------
   VIEW 1: TODAY (HERO PACING RING, ZONE AURA, CHECK-IN, DOSE ORBS, QUICK LOG)
   -------------------------------------------------------------------------- */
function renderToday(container) {
  const entry = ensureEntry(selectedDate);
  const zm = ZONE_META[entry.zone];
  const bl = state.baselines[entry.zone];
  const suggested = suggestZone(entry.pain, entry.energy);
  const usedMin = getEntryMinutes(entry);
  const usedPts = getEntryPoints(entry);
  const pct = bl.maxActiveMin > 0 ? Math.round((usedMin / bl.maxActiveMin) * 100) : 0;
  const remaining = Math.max(0, bl.maxActiveMin - usedMin);

  // SVG Ring math
  const R = 68;
  const C = 2 * Math.PI * R;
  const dashOffset = C - (Math.min(100, pct) / 100) * C;
  const ringStroke = pct > 100 ? 'var(--red)' : pct >= 80 ? 'var(--amber)' : zm.colorVar;

  // DOSE counts
  const doseCount = { D: 0, O: 0, S: 0, E: 0 };
  (entry.loggedActivities || []).forEach((a) => {
    (a.hormones || []).forEach((h) => { if (doseCount[h] !== undefined) doseCount[h]++; });
  });

  // Yesterday boom check
  const prev = state.entries[shiftDateStr(selectedDate, -1)];
  let boomAlert = '';
  if (prev && prev.zone === 'green' && getEntryMinutes(prev) > state.baselines.green.maxActiveMin) {
    boomAlert = `
      <div class="notice-banner notice-amber">
        <span style="font-size:13px"><strong>Gentle pattern check:</strong> Yesterday (Green) logged <strong>${getEntryMinutes(prev)}m</strong> above your ${state.baselines.green.maxActiveMin}m cap. Flares often lag 24–48h — keep extra pauses today.</span>
      </div>`;
  }

  // iPhone Install tip (only shows in iOS Safari before adding to Home Screen)
  const iosTip = isIosSafariNotStandalone() && !state.iosTipDismissed ? `
    <div class="notice-banner">
      <span class="text-xs secondary" style="display:flex;align-items:center;gap:6px">${ICONS.share} Install on iPhone: tap <strong>Share → Add to Home Screen</strong></span>
      <button id="dismissIosTip" type="button" class="btn btn-sm">Got it</button>
    </div>` : '';

  const sampleBanner = state.hasSampleData && !state.sampleBannerDismissed ? `
    <div class="notice-banner">
      <span class="text-xs secondary">Viewing a <strong>10-day sample neck-pain cycle</strong> to preview the trend charts.</span>
      <div class="row-center">
        <button id="startFreshBtn" type="button" class="btn btn-sm btn-primary">Start fresh</button>
        <button id="keepSampleBtn" type="button" class="btn btn-sm">Keep</button>
      </div>
    </div>` : '';

  const quickSafe = state.activities.filter((a) => a.category === 'safe' && a.zones.includes(entry.zone)).slice(0, 3);
  const quickPleasure = state.activities.filter((a) => a.category === 'pleasure' && a.zones.includes(entry.zone)).slice(0, 3);
  const quickHormone = state.activities.filter((a) => a.category === 'hormone' && a.zones.includes(entry.zone)).slice(0, 3);

  container.innerHTML = `
    <div class="stack-md view-enter">
      ${iosTip}
      ${sampleBanner}

      <!-- Date Navigator -->
      <div class="row-between">
        <div class="row-center">
          <button id="prevDayBtn" type="button" class="icon-btn" aria-label="Previous day">${ICONS.chevronL}</button>
          <span style="font-size:15px;font-weight:700;letter-spacing:-0.015em;padding:0 4px">${escHtml(formatDisplayDate(selectedDate))}</span>
          <button id="nextDayBtn" type="button" class="icon-btn" ${selectedDate >= getLocalDateStr() ? 'disabled style="opacity:0.35;pointer-events:none"' : ''} aria-label="Next day">${ICONS.chevronR}</button>
        </div>
        <span class="badge ${zm.badgeClass}">${escHtml(getConditionName(entry.conditionId))}</span>
      </div>

      ${boomAlert}

      <!-- HERO: Luminous Oura × Gentler Streak Pacing Ring -->
      <section class="glass-card-strong hero-card">
        <div class="pacing-ring-wrap" aria-label="Pacing budget ${pct}% used">
          <svg class="pacing-ring-svg" viewBox="0 0 172 172">
            <circle class="ring-track" cx="86" cy="86" r="${R}" />
            <circle class="ring-fill" cx="86" cy="86" r="${R}"
              stroke="${ringStroke}"
              stroke-dasharray="${C.toFixed(1)}"
              stroke-dashoffset="${dashOffset.toFixed(1)}" />
          </svg>
          <div class="ring-center">
            <div class="ring-value">${pct > 100 ? '+' + (usedMin - bl.maxActiveMin) : remaining}</div>
            <div class="ring-unit">${pct > 100 ? 'min over cap' : 'min left'}</div>
            <span class="ring-zone-tag">${escHtml(zm.short)}</span>
          </div>
        </div>

        <div>
          <div class="hero-eyebrow">
            <span>${escHtml(zm.name)}</span>
            <span>·</span>
            <span class="mono">${usedMin} / ${bl.maxActiveMin} min (${pct}%)</span>
          </div>
          <h2 class="hero-headline">${escHtml(zm.heroHeadline)}</h2>
          <p class="hero-theory">${escHtml(zm.theoryBody)}</p>

          <div class="hero-metrics">
            <span class="hero-stat">Rhythm: ${bl.blockMin}m / ${bl.restMin}m rest</span>
            <span class="hero-stat">Points: ${usedPts}/${bl.dailyPoints}</span>
            <button id="openBreathBtn" type="button" class="btn btn-sm btn-zone">${ICONS.wind} 4–6 Breath</button>
            <button id="heroCustomLogBtn" type="button" class="btn btn-sm">${ICONS.plus} Log</button>
          </div>
        </div>
      </section>

      <!-- 3-Zone Selector -->
      <div class="zone-grid" role="group" aria-label="Choose today's zone">
        ${['green', 'amber', 'red'].map((zk) => {
          const z = ZONE_META[zk];
          const b = state.baselines[zk];
          const on = entry.zone === zk;
          return `
            <button type="button" data-pick-zone="${zk}" class="zone-tile ${on ? `active-${zk}` : ''}" aria-pressed="${on}">
              <div class="row-between" style="width:100%">
                <span class="zone-tile-dot" style="background:${z.colorVar}"></span>
                <span class="mono muted" style="font-size:11.5px;font-weight:600">${b.maxActiveMin}m</span>
              </div>
              <span class="zone-tile-name">${escHtml(z.short)}</span>
              <span class="zone-tile-sub">Pain ${escHtml(b.painRange.replace(' / 10', ''))}</span>
            </button>`;
        }).join('')}
      </div>

      ${suggested !== entry.zone ? `
        <div class="notice-banner" style="padding:10px 14px">
          <span class="text-xs secondary">Your check-in sliders point toward a <strong>${ZONE_META[suggested].short}</strong> day pacing envelope.</span>
          <button id="applySugZoneBtn" type="button" class="btn btn-sm btn-primary">Switch to ${ZONE_META[suggested].short}</button>
        </div>` : ''}

      <!-- Main Two-Column Bento -->
      <div class="bento-grid bento-today">
        <!-- Left Column -->
        <div class="stack-md">
          <!-- Check-In Sliders -->
          <div class="glass-card stack-md">
            <div class="row-between">
              <div>
                <h3 class="card-title">Body Check-In</h3>
                <p class="card-sub">Gentle 0–10 snapshot of your nervous system</p>
              </div>
            </div>

            <div class="stack-sm">
              <div class="slider-row">
                <div class="slider-head"><label for="sPain">Pain / Flare</label><span id="vPain" class="slider-val" style="color:var(--red)">${entry.pain}/10</span></div>
                <input id="sPain" type="range" min="0" max="10" value="${entry.pain}" class="s-pain" />
              </div>
              <div class="slider-row">
                <div class="slider-head"><label for="sEnergy">Energy Battery</label><span id="vEnergy" class="slider-val" style="color:var(--green)">${entry.energy}/10</span></div>
                <input id="sEnergy" type="range" min="0" max="10" value="${entry.energy}" class="s-energy" />
              </div>
              <div class="bento-grid" style="grid-template-columns:1fr 1fr;gap:12px">
                <div class="slider-row">
                  <div class="slider-head"><label for="sSleep">Sleep</label><span id="vSleep" class="slider-val" style="color:var(--brand)">${entry.sleep}/10</span></div>
                  <input id="sSleep" type="range" min="0" max="10" value="${entry.sleep}" class="s-sleep" />
                </div>
                <div class="slider-row">
                  <div class="slider-head"><label for="sTension">Tension</label><span id="vTension" class="slider-val" style="color:var(--amber)">${entry.tension}/10</span></div>
                  <input id="sTension" type="range" min="0" max="10" value="${entry.tension}" class="s-tension" />
                </div>
              </div>
            </div>

            <div style="border-top:1px solid var(--hairline);padding-top:12px" class="stack-sm">
              <div>
                <div class="muted text-xs font-semibold" style="margin-bottom:7px">Early warning whispers</div>
                <div class="wrap-chips">
                  ${WARNING_SIGNS.map((s) => `<button type="button" data-sign="${escHtml(s)}" class="chip ${(entry.warningSigns || []).includes(s) ? 'on-amber' : ''}">${escHtml(s)}</button>`).join('')}
                </div>
              </div>
              <div>
                <div class="muted text-xs font-semibold" style="margin-bottom:7px">Possible triggers</div>
                <div class="wrap-chips">
                  ${COMMON_TRIGGERS.map((t) => `<button type="button" data-trig="${escHtml(t)}" class="chip ${(entry.triggers || []).includes(t) ? 'on-red' : ''}">${escHtml(t)}</button>`).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- DOSE Happy Hormone Orbs -->
          <div class="glass-card stack-sm">
            <div class="row-between">
              <div>
                <h3 class="card-title">Happy Hormone Orbs</h3>
                <p class="card-sub">Tap any hormone to browse pain-calming hacks</p>
              </div>
            </div>
            <div class="dose-orbs">
              ${['D', 'O', 'S', 'E'].map((k) => {
                const d = DOSE_META[k];
                const cnt = doseCount[k];
                return `
                  <button type="button" data-open-dose="${k}" class="dose-orb-card" style="${cnt > 0 ? `background:${d.soft};border-color:${d.color}` : ''}">
                    <div class="dose-orb-ring" style="background:${d.soft};color:${d.color}">${k}</div>
                    <span class="dose-orb-label">${escHtml(d.short)}</span>
                    <span class="dose-orb-count">${cnt > 0 ? `${cnt} today` : 'tap'}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>

          <!-- Pacing Block Timer -->
          <div class="glass-card stack-sm">
            <div class="row-between">
              <div>
                <h3 class="card-title">${timerState.mode === 'rest' ? 'Rest & Neck Reset' : 'Pacing Block Timer'}</h3>
                <p class="card-sub">Pause when it chimes — before fatigue hits</p>
              </div>
              <button id="timerSoundBtn" type="button" class="btn btn-sm">${timerState.soundOn ? 'Chime On' : 'Muted'}</button>
            </div>
            <div class="row-between">
              <div id="timerDisplay" class="mono" style="font-size:34px;font-weight:750;letter-spacing:-0.03em">${formatTimer(timerState.remainingSec)}</div>
              <div class="row-center">
                <button id="timerToggleBtn" type="button" class="btn btn-primary">${timerState.running ? 'Pause' : 'Start'}</button>
                <button id="timerResetBtn" type="button" class="btn btn-sm">Reset</button>
              </div>
            </div>
            <div class="progress-track">
              <div id="timerBar" class="progress-fill" style="width:${timerState.totalSec ? ((timerState.totalSec - timerState.remainingSec) / timerState.totalSec) * 100 : 0}%;background:${timerState.mode === 'rest' ? 'var(--green)' : 'var(--brand)'}"></div>
            </div>
            <div class="wrap-chips">
              <button type="button" data-tp="focus:${bl.blockMin}" class="chip">Focus ${bl.blockMin}m</button>
              <button type="button" data-tp="rest:${bl.restMin}" class="chip">Rest ${bl.restMin}m</button>
              <button type="button" data-tp="rest:3" class="chip">Shoulder drop 3m</button>
            </div>
          </div>
        </div>

        <!-- Right Column -->
        <div class="stack-md">
          <!-- Recorded Today -->
          <div class="glass-card stack-sm">
            <div class="row-between">
              <h3 class="card-title">Recorded Today <span class="muted" style="font-weight:500">(${(entry.loggedActivities || []).length})</span></h3>
              <button id="addCustomLogBtn" type="button" class="btn btn-sm">${ICONS.plus} Custom</button>
            </div>
            ${(entry.loggedActivities || []).length === 0 ? `
              <p class="muted text-sm" style="margin:6px 0;text-align:center;padding:14px 8px">Nothing logged yet today — tap a Safe, Pleasure, or DOSE Hack below.</p>
            ` : `
              <div>
                ${entry.loggedActivities.map((item) => {
                  const cm = CATEGORY_META[item.category] || CATEGORY_META.safe;
                  return `
                    <div class="log-row">
                      <div style="min-width:0">
                        <div class="row-center" style="flex-wrap:wrap;gap:6px">
                          <span class="badge ${cm.badge}">${escHtml(cm.short)}</span>
                          <span class="text-sm font-semibold truncate">${escHtml(item.title)}</span>
                          ${(item.hormones || []).map((h) => `<span class="badge ${DOSE_META[h].badge}">${h}</span>`).join('')}
                        </div>
                        <div class="muted text-xs mono" style="margin-top:3px">${item.durationMin}m · ${item.energyCost}pt${item.timeLabel ? ' · ' + escHtml(item.timeLabel) : ''}</div>
                      </div>
                      <button type="button" data-rm-log="${escHtml(item.id)}" class="icon-btn" style="width:30px;height:30px;flex-shrink:0" aria-label="Remove">${ICONS.close}</button>
                    </div>`;
                }).join('')}
              </div>
            `}
          </div>

          <!-- Quick Add by Space -->
          <div class="glass-card stack-md">
            <div class="row-between">
              <div>
                <h3 class="card-title">Quick Add · ${escHtml(zm.short)} Day</h3>
                <p class="card-sub">Matched gently to your current energy envelope</p>
              </div>
              <button type="button" data-go-tab="activities" class="btn btn-sm">All spaces</button>
            </div>

            ${[
              { key: 'safe', title: 'Safe Activities', list: quickSafe, cm: CATEGORY_META.safe },
              { key: 'pleasure', title: 'Pleasure Activities', list: quickPleasure, cm: CATEGORY_META.pleasure },
              { key: 'hormone', title: 'Happy Hormone Hacks', list: quickHormone, cm: CATEGORY_META.hormone }
            ].map((grp) => `
              <div class="stack-sm" style="gap:7px">
                <div class="row-between">
                  <span class="badge ${grp.cm.badge}">${escHtml(grp.title)}</span>
                  <button type="button" data-open-space="${grp.key}" class="muted text-xs" style="border:none;background:none;cursor:pointer;font-weight:600">See all →</button>
                </div>
                ${grp.list.map((a) => `
                  <button type="button" data-quick-log="${escHtml(a.id)}" class="quick-item">
                    <div style="min-width:0">
                      <div class="text-sm font-semibold truncate">${escHtml(a.title)}</div>
                      <div class="muted text-xs mono row-center" style="gap:5px;margin-top:2px">
                        <span>${a.durationMin}m · ${a.energyCost}pt</span>
                        ${(a.hormones || []).map((h) => `<span class="badge ${DOSE_META[h].badge}" style="padding:1px 6px">${h}</span>`).join('')}
                      </div>
                    </div>
                    <span class="quick-plus">+</span>
                  </button>`).join('')}
              </div>
            `).join('')}
          </div>

          <!-- Daily Reflection & Personal Theory Note -->
          <div class="glass-card stack-sm">
            <div class="row-between">
              <h3 class="card-title">Today’s Theory &amp; Reflection</h3>
              <span class="muted text-xs">Auto-saved</span>
            </div>
            <p class="secondary text-xs" style="margin:0;font-style:italic">${escHtml(zm.prompt)}</p>
            <textarea id="reflectionInput" rows="3" placeholder="Notice triggers, posture, emotions, or what brought even 10% relief today…">${escHtml(entry.reflectionNote || '')}</textarea>
          </div>
        </div>
      </div>
    </div>
  `;

  // Wire listeners
  const dIos = container.querySelector('#dismissIosTip');
  if (dIos) dIos.onclick = () => { state.iosTipDismissed = true; saveLocalState(); renderMain(); };
  const startFresh = container.querySelector('#startFreshBtn');
  if (startFresh) startFresh.onclick = clearHistoryFresh;
  const keepSample = container.querySelector('#keepSampleBtn');
  if (keepSample) keepSample.onclick = () => { state.sampleBannerDismissed = true; saveLocalState(); renderMain(); };

  container.querySelector('#prevDayBtn').onclick = () => { selectedDate = shiftDateStr(selectedDate, -1); renderMain(); };
  const nextBtn = container.querySelector('#nextDayBtn');
  if (nextBtn && selectedDate < getLocalDateStr()) nextBtn.onclick = () => { selectedDate = shiftDateStr(selectedDate, 1); renderMain(); };

  container.querySelector('#openBreathBtn').onclick = openBreathingSheet;
  container.querySelector('#heroCustomLogBtn').onclick = () => openCustomLogSheet(selectedDate);
  container.querySelector('#addCustomLogBtn').onclick = () => openCustomLogSheet(selectedDate);

  const sugBtn = container.querySelector('#applySugZoneBtn');
  if (sugBtn) sugBtn.onclick = () => {
    entry.zone = suggested;
    entry.sample = false;
    syncEntry(entry);
    renderMain();
    showToast(`Switched to ${ZONE_META[suggested].short} day pacing`);
  };

  container.querySelectorAll('[data-pick-zone]').forEach((btn) => {
    btn.onclick = () => {
      entry.zone = btn.dataset.pickZone;
      entry.sample = false;
      if (!timerState.running) setTimerPreset('focus', state.baselines[entry.zone].blockMin);
      syncEntry(entry);
      renderMain();
    };
  });

  const wireSlider = (id, vid, field) => {
    const el = container.querySelector(`#${id}`);
    el.oninput = () => {
      entry[field] = Number(el.value);
      entry.sample = false;
      container.querySelector(`#${vid}`).textContent = `${el.value}/10`;
    };
    el.onchange = () => { syncEntry(entry); renderMain(); };
  };
  wireSlider('sPain', 'vPain', 'pain');
  wireSlider('sEnergy', 'vEnergy', 'energy');
  wireSlider('sSleep', 'vSleep', 'sleep');
  wireSlider('sTension', 'vTension', 'tension');

  container.querySelectorAll('[data-sign]').forEach((b) => {
    b.onclick = () => {
      entry.warningSigns = entry.warningSigns || [];
      const i = entry.warningSigns.indexOf(b.dataset.sign);
      if (i >= 0) entry.warningSigns.splice(i, 1); else entry.warningSigns.push(b.dataset.sign);
      entry.sample = false;
      syncEntry(entry); renderMain();
    };
  });
  container.querySelectorAll('[data-trig]').forEach((b) => {
    b.onclick = () => {
      entry.triggers = entry.triggers || [];
      const i = entry.triggers.indexOf(b.dataset.trig);
      if (i >= 0) entry.triggers.splice(i, 1); else entry.triggers.push(b.dataset.trig);
      entry.sample = false;
      syncEntry(entry); renderMain();
    };
  });

  container.querySelectorAll('[data-open-dose]').forEach((b) => {
    b.onclick = () => { activitySubTab = 'hormone'; activityDoseFilter = b.dataset.openDose; switchTab('activities'); };
  });
  container.querySelectorAll('[data-open-space]').forEach((b) => {
    b.onclick = () => { activitySubTab = b.dataset.openSpace; activityDoseFilter = 'all'; switchTab('activities'); };
  });
  container.querySelectorAll('[data-go-tab]').forEach((b) => {
    b.onclick = () => switchTab(b.dataset.goTab);
  });
  container.querySelectorAll('[data-quick-log]').forEach((b) => {
    b.onclick = () => logActivityToEntry(b.dataset.quickLog, selectedDate);
  });
  container.querySelectorAll('[data-rm-log]').forEach((b) => {
    b.onclick = () => {
      entry.loggedActivities = (entry.loggedActivities || []).filter((x) => x.id !== b.dataset.rmLog);
      entry.sample = false;
      syncEntry(entry); renderMain();
      showToast('Removed activity', 'var(--ink-muted)');
    };
  });

  container.querySelector('#timerToggleBtn').onclick = toggleTimer;
  container.querySelector('#timerResetBtn').onclick = () => setTimerPreset(timerState.mode, Math.round(timerState.totalSec / 60));
  container.querySelector('#timerSoundBtn').onclick = () => { timerState.soundOn = !timerState.soundOn; renderMain(); };
  container.querySelectorAll('[data-tp]').forEach((b) => {
    b.onclick = () => {
      const [m, mins] = b.dataset.tp.split(':');
      setTimerPreset(m, Number(mins));
      renderMain();
    };
  });

  const refl = container.querySelector('#reflectionInput');
  refl.oninput = () => {
    entry.reflectionNote = refl.value;
    entry.sample = false;
    syncEntry(entry, true);
  };
  syncTimerUI();
}

function logActivityToEntry(actId, dateStr = selectedDate) {
  const act = state.activities.find((a) => a.id === actId);
  if (!act) return;
  const entry = ensureEntry(dateStr);
  const now = new Date();
  entry.loggedActivities = entry.loggedActivities || [];
  entry.loggedActivities.push({
    id: uid('log'),
    activityId: act.id,
    title: act.title,
    category: act.category,
    hormones: act.hormones || [],
    durationMin: act.durationMin,
    energyCost: act.energyCost,
    timeLabel: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  });
  entry.sample = false;
  syncEntry(entry);
  const bl = state.baselines[entry.zone];
  if (getEntryMinutes(entry) > bl.maxActiveMin) {
    showToast(`Logged! Gentle note: over your ${bl.maxActiveMin}m cap`, 'var(--amber)');
  } else {
    showToast(`Logged: ${act.title}`);
  }
  if (activeTab === 'today') renderMain();
}

function openCustomLogSheet(dateStr) {
  openSheet('Log Custom Activity', `
    <form id="customLogForm" class="stack-sm">
      <div>
        <label class="muted text-xs" style="display:block;margin-bottom:4px">Activity name</label>
        <input name="title" type="text" required placeholder="e.g., Short physio walk, warm shower…" />
      </div>
      <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:8px">
        <div>
          <label class="muted text-xs" style="display:block;margin-bottom:4px">Space</label>
          <select name="category">
            <option value="safe">Safe</option>
            <option value="pleasure">Pleasure</option>
            <option value="hormone">Hormone Hack</option>
          </select>
        </div>
        <div>
          <label class="muted text-xs" style="display:block;margin-bottom:4px">Minutes</label>
          <input name="durationMin" type="number" min="1" max="240" value="15" />
        </div>
        <div>
          <label class="muted text-xs" style="display:block;margin-bottom:4px">Energy 1–4</label>
          <input name="energyCost" type="number" min="1" max="4" value="1" />
        </div>
      </div>
      <div>
        <label class="muted text-xs" style="display:block;margin-bottom:6px">DOSE Hormone tag (optional)</label>
        <div class="wrap-chips">
          ${['D', 'O', 'S', 'E'].map((k) => `
            <label class="chip row-center" style="cursor:pointer;gap:5px">
              <input type="checkbox" name="hormones" value="${k}" />
              <span>${k} · ${DOSE_META[k].short}</span>
            </label>`).join('')}
        </div>
      </div>
      <label class="row-center secondary text-xs" style="cursor:pointer;margin-top:4px">
        <input type="checkbox" name="saveToLib" checked />
        Save to my reusable Spaces menu
      </label>
      <div class="row-between" style="margin-top:10px">
        <button type="button" id="cancelCL" class="btn">Cancel</button>
        <button type="submit" class="btn btn-primary">Log Activity</button>
      </div>
    </form>
  `, (body) => {
    body.querySelector('#cancelCL').onclick = closeSheet;
    body.querySelector('#customLogForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = String(fd.get('title') || '').trim();
      if (!title) return;
      const category = String(fd.get('category'));
      const durationMin = Math.max(1, Number(fd.get('durationMin')) || 10);
      const energyCost = Math.min(4, Math.max(1, Number(fd.get('energyCost')) || 1));
      const hormones = fd.getAll('hormones');
      let activityId = null;
      if (fd.get('saveToLib')) {
        activityId = uid('act');
        const newAct = { id: activityId, category, title, durationMin, energyCost, zones: ['green', 'amber'], hormones, neckLoad: 'gentle', notes: '', favorite: false };
        state.activities.unshift(newAct);
        if (currentUser && !guestMode) upsertCloudActivity(currentUser.id, newAct);
      }
      const entry = ensureEntry(dateStr);
      const now = new Date();
      entry.loggedActivities.push({
        id: uid('log'), activityId, title, category, hormones, durationMin, energyCost,
        timeLabel: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      });
      entry.sample = false;
      syncEntry(entry);
      closeSheet();
      renderMain();
      showToast(`Logged: ${title}`);
    };
  });
}

/* --------------------------------------------------------------------------
   VIEW 2: BASELINE PLANNER & ESTIMATOR
   -------------------------------------------------------------------------- */
function renderBaseline(container) {
  const est = state.estimator || { goodMax: 120, badFloor: 20, pct: 70 };
  const safeGreen = Math.round(est.goodMax * (est.pct / 100));
  const midAmber = Math.round(((est.goodMax + est.badFloor) / 2) * (est.pct / 100));
  const gentleRed = Math.max(10, Math.round(est.badFloor * 0.8));

  container.innerHTML = `
    <div class="stack-md view-enter">
      <div>
        <h2 class="page-title">Your Pacing Baselines</h2>
        <p class="secondary text-sm" style="margin:4px 0 0">Set calm, realistic ceilings for Green, Amber &amp; Red days before symptoms force you to stop.</p>
      </div>

      <div class="glass-card-strong stack-md">
        <div class="row-between">
          <div>
            <h3 class="card-title">Baseline Calculator</h3>
            <p class="card-sub">Find a safe starting line between your boom peak and flare floor</p>
          </div>
          <button id="applyEstBtn" type="button" class="btn btn-primary btn-sm">Apply to Baselines</button>
        </div>

        <div class="bento-grid bento-3">
          <div class="slider-row">
            <div class="slider-head"><label for="estGood">Good-day boom max</label><span id="estGoodV" class="slider-val">${est.goodMax}m</span></div>
            <input id="estGood" type="range" min="30" max="240" step="10" value="${est.goodMax}" class="s-energy" />
          </div>
          <div class="slider-row">
            <div class="slider-head"><label for="estBad">Bad-day crash floor</label><span id="estBadV" class="slider-val">${est.badFloor}m</span></div>
            <input id="estBad" type="range" min="10" max="90" step="5" value="${est.badFloor}" class="s-pain" />
          </div>
          <div class="slider-row">
            <div class="slider-head"><label for="estPct">Safety buffer rule</label><span id="estPctV" class="slider-val">${est.pct}%</span></div>
            <input id="estPct" type="range" min="50" max="85" step="5" value="${est.pct}" class="s-sleep" />
          </div>
        </div>

        <div class="bento-grid bento-3">
          <div style="background:var(--green-soft);border:1px solid var(--green-border);border-radius:18px;padding:14px">
            <div class="text-xs font-bold" style="color:var(--green)">Green Ceiling</div>
            <div id="outG" class="mono font-bold" style="font-size:22px;margin-top:2px">${safeGreen} min</div>
            <div class="muted text-xs">${100 - est.pct}% banked in reserve</div>
          </div>
          <div style="background:var(--amber-soft);border:1px solid var(--amber-border);border-radius:18px;padding:14px">
            <div class="text-xs font-bold" style="color:var(--amber)">Amber Baseline</div>
            <div id="outA" class="mono font-bold" style="font-size:22px;margin-top:2px">${midAmber} min</div>
            <div class="muted text-xs">Steady middle anchor</div>
          </div>
          <div style="background:var(--red-soft);border:1px solid var(--red-border);border-radius:18px;padding:14px">
            <div class="text-xs font-bold" style="color:var(--red)">Red Flare Cap</div>
            <div id="outR" class="mono font-bold" style="font-size:22px;margin-top:2px">${gentleRed} min</div>
            <div class="muted text-xs">Gentle care only</div>
          </div>
        </div>

        <div class="scroll-x no-scrollbar" style="background:var(--bg-subtle);border-radius:18px;padding:14px;border:1px solid var(--hairline)">
          <div class="row-between text-xs" style="margin-bottom:6px">
            <span class="font-bold">Boom &amp; Bust vs. Steady Paced Wave</span>
            <span class="muted"><span style="color:var(--red)">-- Boom/Bust</span> &nbsp; <span style="color:var(--green)">— Paced</span></span>
          </div>
          <svg viewBox="0 0 600 116" style="width:100%;min-width:300px;height:auto;display:block">
            <rect x="20" y="46" width="560" height="24" rx="12" fill="var(--amber)" opacity="0.12" />
            <line x1="20" y1="58" x2="580" y2="58" stroke="var(--amber)" stroke-dasharray="4 4" opacity="0.55" />
            <path d="M20 62 C55 12, 85 12, 118 96 C150 112, 180 16, 222 18 C258 20, 282 104, 326 100 C362 96, 390 22, 432 24 C470 26, 496 98, 536 92 C558 88, 570 46, 580 34" fill="none" stroke="var(--red)" stroke-width="2.2" stroke-dasharray="5 4" opacity="0.78" />
            <path d="M20 66 C95 56, 155 70, 232 58 C306 46, 372 60, 444 49 C506 40, 548 42, 580 35" fill="none" stroke="var(--green)" stroke-width="3.2" stroke-linecap="round" />
            <circle cx="580" cy="35" r="5" fill="var(--green)" />
          </svg>
        </div>
      </div>

      <div class="bento-grid bento-3">
        ${['green', 'amber', 'red'].map((zk) => {
          const z = ZONE_META[zk];
          const b = state.baselines[zk];
          return `
            <div class="glass-card stack-sm" style="border-color:var(--${zk}-border)">
              <div class="row-between">
                <span class="badge ${z.badgeClass}">${escHtml(z.name)}</span>
                <button type="button" data-edit-bl="${zk}" class="btn btn-sm">Edit</button>
              </div>
              <p class="secondary text-sm" style="margin:2px 0 0">${escHtml(b.summary)}</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div style="background:var(--bg-subtle);border-radius:14px;padding:10px">
                  <div class="muted text-xs">Ceiling</div>
                  <div class="mono font-bold text-sm">${b.maxActiveMin}m · ${b.dailyPoints}pt</div>
                </div>
                <div style="background:var(--bg-subtle);border-radius:14px;padding:10px">
                  <div class="muted text-xs">Rhythm</div>
                  <div class="mono font-bold text-sm">${b.blockMin}m / ${b.restMin}m</div>
                </div>
              </div>
              <div class="text-xs secondary">
                <strong style="color:var(--ink)">Do’s:</strong>
                <ul style="margin:4px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:3px">${b.dos.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
              </div>
              <div class="text-xs secondary">
                <strong style="color:var(--ink)">Don’ts:</strong>
                <ul style="margin:4px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:3px">${b.donts.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
              </div>
              <div class="text-xs secondary">
                <strong style="color:var(--ink)">Stop signals:</strong>
                <ul style="margin:4px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:3px">${b.stopSignals.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;

  const syncEst = () => {
    const g = Number(container.querySelector('#estGood').value);
    const b = Number(container.querySelector('#estBad').value);
    const p = Number(container.querySelector('#estPct').value);
    state.estimator = { goodMax: g, badFloor: b, pct: p };
    container.querySelector('#estGoodV').textContent = `${g}m`;
    container.querySelector('#estBadV').textContent = `${b}m`;
    container.querySelector('#estPctV').textContent = `${p}%`;
    container.querySelector('#outG').textContent = `${Math.round(g * (p / 100))} min`;
    container.querySelector('#outA').textContent = `${Math.round(((g + b) / 2) * (p / 100))} min`;
    container.querySelector('#outR').textContent = `${Math.max(10, Math.round(b * 0.8))} min`;
    syncSettings();
  };
  ['estGood', 'estBad', 'estPct'].forEach((id) => { container.querySelector(`#${id}`).oninput = syncEst; });
  container.querySelector('#applyEstBtn').onclick = () => {
    const { goodMax, badFloor, pct } = state.estimator;
    state.baselines.green.maxActiveMin = Math.round(goodMax * (pct / 100));
    state.baselines.amber.maxActiveMin = Math.round(((goodMax + badFloor) / 2) * (pct / 100));
    state.baselines.red.maxActiveMin = Math.max(10, Math.round(badFloor * 0.8));
    syncSettings(); renderMain(); showToast('Applied to your Green, Amber & Red baselines!');
  };
  container.querySelectorAll('[data-edit-bl]').forEach((b) => {
    b.onclick = () => openBaselineEditSheet(b.dataset.editBl);
  });
}

function openBaselineEditSheet(zk) {
  const z = ZONE_META[zk];
  const b = state.baselines[zk];
  openSheet(`Edit ${z.name}`, `
    <form id="blForm" class="stack-sm">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div><label class="muted text-xs">Pain range</label><input name="painRange" value="${escHtml(b.painRange)}" /></div>
        <div><label class="muted text-xs">Energy range</label><input name="energyRange" value="${escHtml(b.energyRange)}" /></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
        <div><label class="muted text-xs">Max min</label><input name="maxActiveMin" type="number" min="5" max="480" value="${b.maxActiveMin}" /></div>
        <div><label class="muted text-xs">Points</label><input name="dailyPoints" type="number" min="1" max="30" value="${b.dailyPoints}" /></div>
        <div><label class="muted text-xs">On (m)</label><input name="blockMin" type="number" min="5" max="90" value="${b.blockMin}" /></div>
        <div><label class="muted text-xs">Rest (m)</label><input name="restMin" type="number" min="2" max="60" value="${b.restMin}" /></div>
      </div>
      <div><label class="muted text-xs">Summary</label><textarea name="summary" rows="2">${escHtml(b.summary)}</textarea></div>
      <div><label class="muted text-xs">Do’s (one per line)</label><textarea name="dos" rows="3">${escHtml(b.dos.join('\n'))}</textarea></div>
      <div><label class="muted text-xs">Don’ts (one per line)</label><textarea name="donts" rows="2">${escHtml(b.donts.join('\n'))}</textarea></div>
      <div><label class="muted text-xs">Stop signals (one per line)</label><textarea name="stopSignals" rows="2">${escHtml(b.stopSignals.join('\n'))}</textarea></div>
      <div class="row-between" style="margin-top:8px">
        <button type="button" id="cancelBl" class="btn">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Baseline</button>
      </div>
    </form>
  `, (body) => {
    body.querySelector('#cancelBl').onclick = closeSheet;
    body.querySelector('#blForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const lines = (k) => String(fd.get(k) || '').split('\n').map((s) => s.trim()).filter(Boolean);
      state.baselines[zk] = {
        painRange: String(fd.get('painRange')).trim() || b.painRange,
        energyRange: String(fd.get('energyRange')).trim() || b.energyRange,
        maxActiveMin: Math.max(5, Number(fd.get('maxActiveMin')) || b.maxActiveMin),
        dailyPoints: Math.max(1, Number(fd.get('dailyPoints')) || b.dailyPoints),
        blockMin: Math.max(5, Number(fd.get('blockMin')) || b.blockMin),
        restMin: Math.max(2, Number(fd.get('restMin')) || b.restMin),
        summary: String(fd.get('summary')).trim(),
        dos: lines('dos'),
        donts: lines('donts'),
        stopSignals: lines('stopSignals')
      };
      syncSettings(); closeSheet(); renderMain(); showToast(`Saved ${z.short} baseline`);
    };
  });
}

/* --------------------------------------------------------------------------
   VIEW 3: SPACES (SAFE, PLEASURE, HAPPY HORMONE HACKS)
   -------------------------------------------------------------------------- */
function renderActivities(container) {
  const q = activitySearch.trim().toLowerCase();
  const filtered = state.activities.filter((a) => {
    if (activitySubTab !== 'all' && a.category !== activitySubTab) return false;
    if (activityZoneFilter !== 'all' && !(a.zones || []).includes(activityZoneFilter)) return false;
    if (activitySubTab === 'hormone' && activityDoseFilter !== 'all' && !(a.hormones || []).includes(activityDoseFilter)) return false;
    if (q && !(a.title.toLowerCase().includes(q) || (a.notes || '').toLowerCase().includes(q))) return false;
    return true;
  }).sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));

  container.innerHTML = `
    <div class="stack-md view-enter">
      <div class="row-between">
        <div>
          <h2 class="page-title">Your Activity Spaces</h2>
          <p class="secondary text-sm" style="margin:4px 0 0">Safe tasks, joyful Pleasure, and DOSE Happy Hormone Hacks.</p>
        </div>
        <button id="addActBtn" type="button" class="btn btn-primary btn-sm">${ICONS.plus} Add</button>
      </div>

      <div class="scroll-x no-scrollbar">
        <div class="segmented">
          ${[
            { k: 'all', l: `All (${state.activities.length})` },
            { k: 'safe', l: `Safe (${state.activities.filter((x) => x.category === 'safe').length})` },
            { k: 'pleasure', l: `Pleasure (${state.activities.filter((x) => x.category === 'pleasure').length})` },
            { k: 'hormone', l: `DOSE Hacks (${state.activities.filter((x) => x.category === 'hormone').length})` }
          ].map((t) => `<button type="button" data-sp-tab="${t.k}" class="seg-btn ${activitySubTab === t.k ? 'active' : ''}">${t.l}</button>`).join('')}
        </div>
      </div>

      ${activitySubTab === 'hormone' ? `
        <div class="dose-orbs">
          ${['D', 'O', 'S', 'E'].map((k) => {
            const d = DOSE_META[k];
            const active = activityDoseFilter === k;
            return `
              <button type="button" data-df="${active ? 'all' : k}" class="dose-orb-card" style="${active ? `background:${d.soft};border-color:${d.color}` : ''}">
                <div class="dose-orb-ring" style="background:${d.soft};color:${d.color}">${k}</div>
                <span class="dose-orb-label">${escHtml(d.short)}</span>
              </button>`;
          }).join('')}
        </div>` : ''}

      <div class="row-between">
        <input id="spSearch" type="search" value="${escHtml(activitySearch)}" placeholder="Search activities or notes…" style="flex:1;min-width:180px" />
        <div class="wrap-chips">
          ${['all', 'green', 'amber', 'red'].map((zk) => `
            <button type="button" data-zf="${zk}" class="chip ${activityZoneFilter === zk ? 'on-brand' : ''}">${zk === 'all' ? 'All' : ZONE_META[zk].short}</button>
          `).join('')}
        </div>
      </div>

      <div class="bento-grid bento-3">
        ${filtered.length === 0 ? `<div class="glass-card" style="grid-column:1/-1;text-align:center"><p class="muted text-sm">No matching activities yet.</p></div>` : filtered.map((a) => {
          const cm = CATEGORY_META[a.category] || CATEGORY_META.safe;
          return `
            <div class="glass-card stack-sm" style="justify-content:space-between">
              <div class="stack-sm" style="gap:8px">
                <div class="row-between">
                  <span class="badge ${cm.badge}">${escHtml(cm.short)}</span>
                  <button type="button" data-fav="${escHtml(a.id)}" class="icon-btn" style="width:30px;height:30px" aria-label="Favorite">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="${a.favorite ? 'var(--amber)' : 'none'}" stroke="${a.favorite ? 'var(--amber)' : 'currentColor'}" stroke-width="2"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>
                  </button>
                </div>
                <div>
                  <div class="font-bold text-sm">${escHtml(a.title)}</div>
                  ${a.notes ? `<p class="muted text-xs" style="margin:4px 0 0">${escHtml(a.notes)}</p>` : ''}
                </div>
                <div class="wrap-chips" style="gap:5px">
                  <span class="mono muted text-xs">${a.durationMin}m · ${a.energyCost}pt</span>
                  ${(a.zones || []).map((zk) => `<span class="badge ${ZONE_META[zk].badgeClass}" style="padding:2px 7px">${ZONE_META[zk].short[0]}</span>`).join('')}
                  ${(a.hormones || []).map((h) => `<span class="badge ${DOSE_META[h].badge}" style="padding:2px 7px">${h}</span>`).join('')}
                </div>
              </div>
              <div class="row-between" style="border-top:1px solid var(--hairline);padding-top:10px">
                <div class="row-center" style="gap:6px">
                  <button type="button" data-edit-a="${escHtml(a.id)}" class="btn btn-sm">Edit</button>
                  <button type="button" data-del-a="${escHtml(a.id)}" class="btn btn-sm">Delete</button>
                </div>
                <button type="button" data-log-a="${escHtml(a.id)}" class="btn btn-primary btn-sm">+ Today</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;

  container.querySelector('#addActBtn').onclick = () => openActivitySheet(null, activitySubTab === 'all' ? 'safe' : activitySubTab);
  container.querySelectorAll('[data-sp-tab]').forEach((b) => { b.onclick = () => { activitySubTab = b.dataset.spTab; activityDoseFilter = 'all'; renderMain(); }; });
  container.querySelectorAll('[data-df]').forEach((b) => { b.onclick = () => { activityDoseFilter = b.dataset.df; renderMain(); }; });
  container.querySelectorAll('[data-zf]').forEach((b) => { b.onclick = () => { activityZoneFilter = b.dataset.zf; renderMain(); }; });
  const srch = container.querySelector('#spSearch');
  srch.oninput = () => { activitySearch = srch.value; renderMain(); const s2 = document.getElementById('spSearch'); if (s2) { s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); } };

  container.querySelectorAll('[data-fav]').forEach((b) => {
    b.onclick = () => {
      const a = state.activities.find((x) => x.id === b.dataset.fav);
      if (a) { a.favorite = !a.favorite; saveLocalState(); if (currentUser && !guestMode) upsertCloudActivity(currentUser.id, a); renderMain(); }
    };
  });
  container.querySelectorAll('[data-edit-a]').forEach((b) => {
    b.onclick = () => openActivitySheet(state.activities.find((x) => x.id === b.dataset.editA));
  });
  container.querySelectorAll('[data-del-a]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.delA;
      state.activities = state.activities.filter((x) => x.id !== id);
      saveLocalState();
      if (currentUser && !guestMode) deleteCloudActivity(currentUser.id, id);
      renderMain(); showToast('Activity removed', 'var(--ink-muted)');
    };
  });
  container.querySelectorAll('[data-log-a]').forEach((b) => {
    b.onclick = () => logActivityToEntry(b.dataset.logA, getLocalDateStr());
  });
}

function openActivitySheet(existing = null, defaultCat = 'safe') {
  const a = existing || { category: defaultCat, title: '', durationMin: 10, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: defaultCat === 'hormone' ? ['D'] : [], notes: '', favorite: false };
  openSheet(existing ? 'Edit Activity' : 'New Activity', `
    <form id="actForm" class="stack-sm">
      <div><label class="muted text-xs">Title</label><input name="title" type="text" required value="${escHtml(a.title)}" placeholder="e.g., Warm Epsom bath, gentle walk…" /></div>
      <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:8px">
        <div>
          <label class="muted text-xs">Space</label>
          <select name="category">
            <option value="safe" ${a.category === 'safe' ? 'selected' : ''}>Safe</option>
            <option value="pleasure" ${a.category === 'pleasure' ? 'selected' : ''}>Pleasure</option>
            <option value="hormone" ${a.category === 'hormone' ? 'selected' : ''}>Hormone Hack</option>
          </select>
        </div>
        <div><label class="muted text-xs">Minutes</label><input name="durationMin" type="number" min="1" max="240" value="${a.durationMin}" /></div>
        <div><label class="muted text-xs">Energy 1–4</label><input name="energyCost" type="number" min="1" max="4" value="${a.energyCost}" /></div>
      </div>
      <div>
        <label class="muted text-xs" style="display:block;margin-bottom:5px">Safe on which days?</label>
        <div class="wrap-chips">
          ${['green', 'amber', 'red'].map((zk) => `<label class="chip row-center" style="cursor:pointer;gap:5px"><input type="checkbox" name="zones" value="${zk}" ${(a.zones || []).includes(zk) ? 'checked' : ''} /><span>${ZONE_META[zk].short}</span></label>`).join('')}
        </div>
      </div>
      <div>
        <label class="muted text-xs" style="display:block;margin-bottom:5px">DOSE Hormones boosted</label>
        <div class="wrap-chips">
          ${['D', 'O', 'S', 'E'].map((k) => `<label class="chip row-center" style="cursor:pointer;gap:5px"><input type="checkbox" name="hormones" value="${k}" ${(a.hormones || []).includes(k) ? 'checked' : ''} /><span>${k} · ${DOSE_META[k].short}</span></label>`).join('')}
        </div>
      </div>
      <div><label class="muted text-xs">Comfort / posture tip</label><textarea name="notes" rows="2" placeholder="Optional tip…">${escHtml(a.notes || '')}</textarea></div>
      <div class="row-between" style="margin-top:8px">
        <button type="button" id="cancelAct" class="btn">Cancel</button>
        <button type="submit" class="btn btn-primary">${existing ? 'Save' : 'Add Activity'}</button>
      </div>
    </form>
  `, (body) => {
    body.querySelector('#cancelAct').onclick = closeSheet;
    body.querySelector('#actForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = String(fd.get('title') || '').trim();
      if (!title) return;
      const zones = fd.getAll('zones');
      const payload = {
        id: existing ? existing.id : uid('act'),
        category: String(fd.get('category')),
        title,
        durationMin: Math.max(1, Number(fd.get('durationMin')) || 10),
        energyCost: Math.min(4, Math.max(1, Number(fd.get('energyCost')) || 1)),
        zones: zones.length ? zones : ['green'],
        hormones: fd.getAll('hormones'),
        neckLoad: 'gentle',
        notes: String(fd.get('notes') || '').trim(),
        favorite: existing ? existing.favorite : false
      };
      if (existing) {
        const idx = state.activities.findIndex((x) => x.id === existing.id);
        if (idx >= 0) state.activities[idx] = payload;
      } else {
        state.activities.unshift(payload);
      }
      saveLocalState();
      if (currentUser && !guestMode) upsertCloudActivity(currentUser.id, payload);
      closeSheet(); renderMain(); showToast(existing ? 'Updated activity' : 'Added to Spaces');
    };
  });
}

/* --------------------------------------------------------------------------
   VIEW 4: CYCLE TRENDS & HISTORY
   -------------------------------------------------------------------------- */
function renderCycle(container) {
  const all = Object.values(state.entries).sort((a, b) => a.date.localeCompare(b.date));
  const cutoff = shiftDateStr(getLocalDateStr(), -(cycleDaysRange - 1));
  const win = all.filter((e) => e.date >= cutoff);

  const zc = { green: 0, amber: 0, red: 0 };
  let pSum = 0; let flags = 0;
  win.forEach((e, i) => {
    zc[e.zone] = (zc[e.zone] || 0) + 1;
    pSum += Number(e.pain) || 0;
    if (i > 0) {
      const prev = win[i - 1];
      if (prev.zone === 'green' && getEntryMinutes(prev) > state.baselines.green.maxActiveMin && (e.zone === 'red' || e.pain >= prev.pain + 3)) flags++;
    }
  });
  const avgPain = win.length ? (pSum / win.length).toFixed(1) : '—';

  const W = 680, H = 228, PL = 34, PR = 20, PT = 22, PB = 30;
  const plotW = W - PL - PR, plotH = H - PT - PB;
  const maxMin = Math.max(120, ...win.map(getEntryMinutes), state.baselines.green.maxActiveMin + 20);

  let chart = `<p class="muted text-sm" style="text-align:center;padding:34px 0">No days logged in this window yet.</p>`;
  if (win.length > 0) {
    const xAt = (i) => (win.length === 1 ? PL + plotW / 2 : PL + (i / (win.length - 1)) * plotW);
    const yP = (p) => PT + plotH - (p / 10) * plotH;
    const yM = (m) => PT + plotH - (Math.min(maxMin, m) / maxMin) * plotH;
    const pts = win.map((e, i) => `${xAt(i).toFixed(1)},${yP(e.pain).toFixed(1)}`).join(' ');
    const areaPts = `${xAt(0).toFixed(1)},${(PT + plotH).toFixed(1)} ${pts} ${xAt(win.length - 1).toFixed(1)},${(PT + plotH).toFixed(1)}`;
    const barW = Math.max(8, Math.min(26, (plotW / Math.max(win.length, 4)) * 0.5));
    const ceilY = yM(state.baselines.green.maxActiveMin).toFixed(1);

    chart = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:340px;height:auto;display:block">
        <defs>
          <linearGradient id="painGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--red)" stop-opacity="0.28" />
            <stop offset="100%" stop-color="var(--red)" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${[0, 5, 10].map((v) => `
          <line x1="${PL}" y1="${yP(v).toFixed(1)}" x2="${W - PR}" y2="${yP(v).toFixed(1)}" stroke="var(--hairline)" stroke-width="1" />
          <text x="${PL - 8}" y="${(yP(v) + 4).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-size="12">${v}</text>
        `).join('')}
        <line x1="${PL}" y1="${ceilY}" x2="${W - PR}" y2="${ceilY}" stroke="var(--green)" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.85" />
        <text x="${W - PR}" y="${Math.max(13, Number(ceilY) - 6)}" text-anchor="end" fill="var(--green)" font-size="12" font-weight="600">Green cap ${state.baselines.green.maxActiveMin}m</text>
        ${win.map((e, i) => {
          const m = getEntryMinutes(e);
          const h = Math.max(3, PT + plotH - yM(m));
          const boom = e.zone === 'green' && m > state.baselines.green.maxActiveMin;
          return `<rect x="${(xAt(i) - barW / 2).toFixed(1)}" y="${(PT + plotH - h).toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${boom ? 'var(--amber)' : 'var(--brand)'}" opacity="${boom ? '0.52' : '0.20'}"><title>${formatShortDate(e.date)}: ${m}m</title></rect>`;
        }).join('')}
        ${win.length > 1 ? `<polygon points="${areaPts}" fill="url(#painGrad)" /><polyline fill="none" stroke="var(--red)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" points="${pts}" />` : ''}
        ${win.map((e, i) => {
          const show = win.length <= 12 || i % 2 === 0 || i === win.length - 1;
          return `
            <circle cx="${xAt(i).toFixed(1)}" cy="${yP(e.pain).toFixed(1)}" r="5.5" fill="${ZONE_META[e.zone].colorVar}" stroke="var(--bg)" stroke-width="2.2"><title>${formatShortDate(e.date)} · ${ZONE_META[e.zone].short} · Pain ${e.pain}/10</title></circle>
            ${show ? `<text x="${xAt(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--ink-muted)" font-size="12">${escHtml(formatShortDate(e.date).replace(/^[A-Za-z]+\s/, ''))}</text>` : ''}
          `;
        }).join('')}
      </svg>`;
  }

  const q = cycleSearch.trim().toLowerCase();
  const list = [...all].reverse().filter((e) => {
    if (cycleZoneFilter !== 'all' && e.zone !== cycleZoneFilter) return false;
    if (q) {
      const hay = [e.reflectionNote || '', ...(e.triggers || []), ...(e.warningSigns || []), ...(e.loggedActivities || []).map((a) => a.title)].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  container.innerHTML = `
    <div class="stack-md view-enter">
      <div class="row-between">
        <div>
          <h2 class="page-title">Boom &amp; Bust Trends</h2>
          <p class="secondary text-sm" style="margin:4px 0 0">See how yesterday’s exertion connects to tomorrow’s comfort.</p>
        </div>
        <div class="segmented">
          ${[7, 14, 30].map((d) => `<button type="button" data-rng="${d}" class="seg-btn ${cycleDaysRange === d ? 'active' : ''}">${d}d</button>`).join('')}
        </div>
      </div>

      <div class="kpi-grid">
        <div class="glass-card" style="padding:14px">
          <div class="muted text-xs">Day balance</div>
          <div class="row-center" style="gap:5px;margin-top:8px">
            <span class="badge b-green mono">${zc.green}G</span>
            <span class="badge b-amber mono">${zc.amber}A</span>
            <span class="badge b-red mono">${zc.red}R</span>
          </div>
        </div>
        <div class="glass-card" style="padding:14px">
          <div class="muted text-xs">Avg pain</div>
          <div class="mono font-bold" style="font-size:24px;margin-top:2px">${avgPain}<span class="muted text-xs">/10</span></div>
        </div>
        <div class="glass-card" style="padding:14px">
          <div class="muted text-xs">Boom-bust flags</div>
          <div class="mono font-bold" style="font-size:24px;margin-top:2px;color:${flags > 0 ? 'var(--amber)' : 'var(--green)'}">${flags}</div>
        </div>
        <div class="glass-card" style="padding:14px">
          <div class="muted text-xs">Logged days</div>
          <div class="mono font-bold" style="font-size:24px;margin-top:2px">${win.length}</div>
        </div>
      </div>

      <div class="glass-card-strong stack-sm">
        <div class="row-between text-xs">
          <span class="font-bold">Pain curve vs. Activity minutes</span>
          <span class="muted">Amber bars = boom spike above Green cap</span>
        </div>
        <div class="scroll-x no-scrollbar">${chart}</div>
      </div>

      <div class="glass-card stack-sm">
        <div class="row-between">
          <h3 class="card-title">Daily History</h3>
          <div class="row-center" style="flex-wrap:wrap">
            <input id="cySearch" type="search" value="${escHtml(cycleSearch)}" placeholder="Search notes…" style="width:170px;padding:7px 12px" />
            ${['all', 'green', 'amber', 'red'].map((zk) => `<button type="button" data-cz="${zk}" class="chip ${cycleZoneFilter === zk ? 'on-brand' : ''}">${zk === 'all' ? 'All' : ZONE_META[zk].short}</button>`).join('')}
          </div>
        </div>
        ${list.length === 0 ? `<p class="muted text-sm" style="text-align:center;padding:18px 0">No matching entries.</p>` : list.map((e) => {
          const zm = ZONE_META[e.zone];
          const mins = getEntryMinutes(e);
          const boom = e.zone === 'green' && mins > state.baselines.green.maxActiveMin;
          return `
            <div class="log-row" style="align-items:flex-start">
              <div style="min-width:0">
                <div class="row-center" style="flex-wrap:wrap;gap:6px">
                  <strong class="text-sm">${escHtml(formatDisplayDate(e.date))}</strong>
                  <span class="badge ${zm.badgeClass}">${escHtml(zm.short)}</span>
                  <span class="mono muted text-xs">Pain ${e.pain} · Energy ${e.energy} · ${mins}m</span>
                  ${boom ? `<span class="badge b-amber">Over cap</span>` : ''}
                </div>
                ${e.reflectionNote ? `<p class="secondary text-sm" style="margin:5px 0 0">${escHtml(e.reflectionNote)}</p>` : ''}
              </div>
              <button type="button" data-open-day="${escHtml(e.date)}" class="btn btn-sm" style="flex-shrink:0">Open</button>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-rng]').forEach((b) => { b.onclick = () => { cycleDaysRange = Number(b.dataset.rng); renderMain(); }; });
  container.querySelectorAll('[data-cz]').forEach((b) => { b.onclick = () => { cycleZoneFilter = b.dataset.cz; renderMain(); }; });
  const cs = container.querySelector('#cySearch');
  cs.oninput = () => { cycleSearch = cs.value; renderMain(); const n = document.getElementById('cySearch'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
  container.querySelectorAll('[data-open-day]').forEach((b) => { b.onclick = () => { selectedDate = b.dataset.openDay; switchTab('today'); }; });
}

/* --------------------------------------------------------------------------
   VIEW 5: THEORY GUIDE
   -------------------------------------------------------------------------- */
function renderTheory(container) {
  const st = CYCLE_STAGES[activeTheoryStage];
  container.innerHTML = `
    <div class="stack-md view-enter">
      <div>
        <h2 class="page-title">The Theory Behind Each Day</h2>
        <p class="secondary text-sm" style="margin:4px 0 0">Science removes the guilt from pacing — every Green, Amber &amp; Red day makes sense.</p>
      </div>

      <div class="glass-card-strong stack-md">
        <div class="row-between">
          <h3 class="card-title">Interactive Boom-and-Bust Loop</h3>
          <span class="muted text-xs">Tap each stage</span>
        </div>
        <div class="bento-grid bento-2" style="align-items:center">
          <div class="stack-sm" style="gap:8px">
            ${CYCLE_STAGES.map((s, i) => `
              <button type="button" data-st="${i}" class="quick-item" style="${activeTheoryStage === i ? `border-color:${s.color};background:var(--bg-glass-strong)` : ''}">
                <span class="row-center"><span style="width:10px;height:10px;border-radius:99px;background:${s.color}"></span><strong class="text-sm">${escHtml(s.title)}</strong></span>
                <span class="muted">→</span>
              </button>`).join('')}
          </div>
          <div style="background:var(--bg-subtle);border:1px solid var(--hairline);border-radius:20px;padding:20px" class="stack-sm">
            <div class="row-center font-bold" style="color:${st.color}">
              <span style="width:10px;height:10px;border-radius:99px;background:${st.color}"></span>
              ${escHtml(st.title)}
            </div>
            <p class="text-sm" style="margin:0;line-height:1.58">${escHtml(st.body)}</p>
            <p class="muted text-xs" style="margin:6px 0 0;border-top:1px solid var(--hairline);padding-top:10px">
              <strong>Golden rule:</strong> Pace by <em>time &amp; baseline</em>, not by pain alone. Pain is often a delayed receipt, not a live fuel gauge.
            </p>
          </div>
        </div>
      </div>

      <div class="bento-grid bento-3">
        ${['green', 'amber', 'red'].map((zk) => {
          const z = ZONE_META[zk];
          return `
            <div class="glass-card stack-sm" style="border-color:var(--${zk}-border)">
              <span class="badge ${z.badgeClass}" style="align-self:flex-start">${escHtml(z.name)}</span>
              <h4 class="card-title">${escHtml(z.theoryTitle)}</h4>
              <p class="secondary text-sm" style="margin:0">${escHtml(z.theoryBody)}</p>
            </div>`;
        }).join('')}
      </div>

      <div class="glass-card stack-sm">
        <h3 class="card-title">Why DOSE Happy Hormone Hacks Calm Pain</h3>
        <p class="secondary text-sm" style="margin:0">Persistent neck pain &amp; illness keep the brain’s danger dial turned high. Gentle joy, safety cues, and small wins activate natural descending pain-modulating pathways.</p>
        <div class="kpi-grid" style="margin-top:6px">
          ${['D', 'O', 'S', 'E'].map((k) => {
            const d = DOSE_META[k];
            return `
              <div style="background:${d.soft};border-radius:18px;padding:14px" class="stack-sm">
                <div class="row-center"><span class="badge ${d.badge} mono">${k}</span><strong class="text-sm">${escHtml(d.name)}</strong></div>
                <div class="text-xs font-semibold">${escHtml(d.role)}</div>
                <p class="muted text-xs" style="margin:0">${escHtml(d.tip)}</p>
              </div>`;
          }).join('')}
        </div>
      </div>

      <div class="notice-banner muted text-xs">
        <strong>Gentle note:</strong> SteadyPace is a personal pacing companion, not medical advice. Always consult a healthcare professional for diagnosis or acute red-flag symptoms (severe sudden headache, arm numbness/weakness, fever, or trauma).
      </div>
    </div>
  `;
  container.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => { activeTheoryStage = Number(b.dataset.st); renderMain(); }; });
}

/* --------------------------------------------------------------------------
   SETTINGS SHEET (ACCOUNT, THEME, CONDITIONS, BACKUP)
   -------------------------------------------------------------------------- */
function clearHistoryFresh() {
  state.entries = {};
  state.hasSampleData = false;
  state.sampleBannerDismissed = true;
  saveLocalState();
  if (currentUser && !guestMode) clearCloudEntries(currentUser.id);
  renderMain();
  showToast('Fresh slate ready!');
}

function openSettingsSheet() {
  const themePref = localStorage.getItem('steadyPace_theme') || 'auto';
  openSheet('Settings & Account', `
    <div class="stack-md">
      <!-- Account / Cloud Sync -->
      <div style="background:var(--bg-subtle);border-radius:18px;padding:14px" class="stack-sm">
        <div class="row-between">
          <strong class="text-sm">${currentUser ? 'Cloud Sync Active' : isCloudConfigured ? 'Local Guest Mode' : 'Local Device Mode'}</strong>
          <span class="badge ${currentUser ? 'b-green' : 'b-amber'}">${currentUser ? 'Synced' : 'Local'}</span>
        </div>
        ${currentUser ? `
          <div class="muted text-xs">Signed in as <strong>${escHtml(currentUser.email)}</strong></div>
          <button id="signOutBtn" type="button" class="btn btn-sm" style="align-self:flex-start">Sign Out</button>
        ` : isCloudConfigured ? `
          <div class="muted text-xs">Sign in to sync privately across your iPhone and laptop.</div>
          <button id="goSignInBtn" type="button" class="btn btn-primary btn-sm" style="align-self:flex-start">Sign In / Create Account</button>
        ` : `
          <div class="muted text-xs">Add your 2 Supabase keys in Vercel to turn on login &amp; iPhone-to-laptop sync (see README).</div>
        `}
      </div>

      <!-- Theme Switch -->
      <div>
        <div class="text-xs muted font-semibold" style="margin-bottom:6px">Appearance</div>
        <div class="segmented" style="width:100%">
          ${['auto', 'light', 'dark'].map((t) => `<button type="button" data-theme-set="${t}" class="seg-btn ${themePref === t ? 'active' : ''}" style="flex:1;text-transform:capitalize">${t}</button>`).join('')}
        </div>
      </div>

      <!-- Tracked Conditions -->
      <div class="stack-sm">
        <div class="text-xs muted font-semibold">Tracked Illnesses / Conditions</div>
        ${state.conditions.map((c) => `
          <div class="row-between" style="background:var(--bg-subtle);border-radius:14px;padding:10px 12px">
            <span class="text-sm font-semibold">${escHtml(c.name)}</span>
            ${state.conditions.length > 1 ? `<button type="button" data-del-c="${escHtml(c.id)}" class="btn btn-sm">Remove</button>` : ''}
          </div>`).join('')}
        <form id="addCondForm" class="row-center">
          <input name="name" type="text" required placeholder="Add e.g. Fibromyalgia, Back Pain…" />
          <button type="submit" class="btn btn-primary btn-sm">Add</button>
        </form>
      </div>

      <!-- Backup & Reset -->
      <div style="border-top:1px solid var(--hairline);padding-top:14px" class="stack-sm">
        <div class="text-xs muted font-semibold">Backup &amp; Privacy</div>
        <div class="wrap-chips">
          <button id="expBtn" type="button" class="btn btn-sm">Export JSON</button>
          <label class="btn btn-sm" style="cursor:pointer">Import JSON<input id="impInput" type="file" accept=".json,application/json" class="hidden" /></label>
          <button id="clearAllBtn" type="button" class="btn btn-sm btn-danger">Clear History</button>
          <button id="restoreBtn" type="button" class="btn btn-sm">Restore Sample</button>
        </div>
      </div>
    </div>
  `, (body) => {
    const so = body.querySelector('#signOutBtn');
    if (so) so.onclick = async () => {
      await supabase.auth.signOut();
      currentUser = null; guestMode = false; closeSheet(); renderAuthScreen();
    };
    const gs = body.querySelector('#goSignInBtn');
    if (gs) gs.onclick = () => { guestMode = false; closeSheet(); renderAuthScreen(); };

    body.querySelectorAll('[data-theme-set]').forEach((b) => {
      b.onclick = () => { localStorage.setItem('steadyPace_theme', b.dataset.themeSet); applySavedTheme(); openSettingsSheet(); };
    });

    body.querySelectorAll('[data-del-c]').forEach((b) => {
      b.onclick = () => {
        state.conditions = state.conditions.filter((c) => c.id !== b.dataset.delC);
        if (state.activeConditionId === b.dataset.delC) state.activeConditionId = state.conditions[0].id;
        syncSettings(); renderAppShell(); openSettingsSheet();
      };
    });

    body.querySelector('#addCondForm').onsubmit = (e) => {
      e.preventDefault();
      const name = String(new FormData(e.target).get('name') || '').trim();
      if (!name) return;
      const id = uid('cond');
      state.conditions.push({ id, name, notes: 'Custom profile' });
      state.activeConditionId = id;
      syncSettings(); renderAppShell(); openSettingsSheet(); showToast(`Added ${name}`);
    };

    body.querySelector('#expBtn').onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = u; a.download = `steadypace-${getLocalDateStr()}.json`; a.click();
      URL.revokeObjectURL(u); showToast('Exported JSON backup');
    };
    body.querySelector('#impInput').onchange = (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(String(r.result));
          if (!parsed.baselines || !parsed.activities) throw new Error('Invalid');
          state = parsed; syncSettings(); closeSheet(); renderAppShell(); showToast('Backup restored!');
        } catch { showToast('Could not read JSON file', 'var(--red)'); }
      };
      r.readAsText(f);
    };
    body.querySelector('#clearAllBtn').onclick = () => { clearHistoryFresh(); closeSheet(); };
    body.querySelector('#restoreBtn').onclick = () => { state = createDefaultState(true); syncSettings(); closeSheet(); renderAppShell(); showToast('Sample data restored'); };
  });
}

/* --------------------------------------------------------------------------
   BOOT & SERVICE WORKER
   -------------------------------------------------------------------------- */
document.getElementById('sheetCloseBtn').onclick = closeSheet;
document.getElementById('sheetBackdrop').onclick = (e) => { if (e.target.id === 'sheetBackdrop') closeSheet(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

async function init() {
  applySavedTheme();

  if (!isCloudConfigured) {
    setSyncStatus('local');
    renderAppShell();
    return;
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    currentUser = session.user;
    guestMode = false;
    setSyncStatus('syncing');
    try {
      const cloud = await loadCloudState(currentUser.id);
      if (cloud) { state = cloud; saveLocalState(); }
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
    renderAppShell();
  } else {
    renderAuthScreen();
  }

  supabase.auth.onAuthStateChange(async (_event, newSession) => {
    if (newSession?.user && (!currentUser || currentUser.id !== newSession.user.id)) {
      currentUser = newSession.user;
      guestMode = false;
      setSyncStatus('syncing');
      try {
        const cloud = await loadCloudState(currentUser.id);
        if (cloud) { state = cloud; saveLocalState(); }
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
      renderAppShell();
    } else if (!newSession && currentUser) {
      currentUser = null;
      renderAuthScreen();
    }
  });
}

init();
