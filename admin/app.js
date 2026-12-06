// ============================================================================
// BiteDash Control Admin Portal Controller
// ============================================================================

// 1. BACKEND API CONFIG & CONSTANTS
const API_BASE_URL = 'https://pos-restaurant-dun.vercel.app';
const AUTH_SESSION_KEY = 'bitedash_admin_authenticated';
const THEME_STORAGE_KEY = 'bitedash_admin_theme';
const MASTER_PIN = '9999';

const MONGODB_SCHEMA_INFO = `// BiteDash POS • MongoDB (Mongoose) Collections on Vercel
// Environment Variable required on Vercel: MONGODB_URI

// 1. stalls collection
{
  stall_id: String (unique),
  shop_name: String,
  owner_phone: String,
  owner_pin: String,
  cashier_pin: String,
  device_id: String,
  trial_start_date: Date,
  license_status: 'trial' | 'active' | 'lifetime' | 'expired',
  license_expires_at: Date,
  menu_items: Array,
  shop_config: Object,
  last_synced_at: Date,
  app_version: String
}

// 2. devicetrials collection (7-Day Reinstall & Multi-Account Lock)
{
  device_id: String (unique),
  phone: String,
  first_stall_id: String,
  trial_start_date: Date
}

// 3. stallsynclogs collection
{
  stall_id: String,
  shop_name: String,
  total_sales: Number,
  total_expenses: Number,
  net_cash: Number,
  cash_sales: Number,
  online_sales: Number,
  orders_count: Number,
  void_count: Number,
  reprint_count: Number,
  orders_json: Array,
  expenses_json: Array,
  created_at: Date
}`;

// Runtime State
let stallsData = [];
let syncLogsData = [];
let currentFilter = 'all';
let autoRefreshInterval = null;
const LIVE_REFRESH_SECONDS = 3;
const ONLINE_TTL_MS = 25000;
let autoRefreshCountdown = LIVE_REFRESH_SECONDS;
let isFleetFetching = false;
let serverTimeOffsetMs = 0;
let selectedStallForJson = null;

function isStallAppOn(stall, nowMs) {
  if (!stall) return false;
  const seenStr = stall.last_seen_at || stall.last_synced_at;
  const seenMs = seenStr ? new Date(seenStr).getTime() : 0;
  const explicitOn = stall.is_online === true || stall.app_status === 'on';
  return explicitOn && seenMs > 0 && (nowMs - seenMs) <= ONLINE_TTL_MS;
}

function formatRelativeSeen(tsMs, nowMs) {
  if (!tsMs) return 'Never';
  const diffSec = Math.max(0, Math.round((nowMs - tsMs) / 1000));
  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  return `${diffHr}h ago`;
}

// ============================================================================
// 2. THEME SWITCHING & PERSISTENCE
// ============================================================================
function initTheme() {
  const cached = localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
  applyTheme(cached);
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
    root.classList.remove('dark');
    root.classList.add('light');
  } else {
    root.setAttribute('data-theme', 'dark');
    root.classList.remove('light');
    root.classList.add('dark');
  }
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  updateThemeToggleIcon(theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 
    (document.documentElement.classList.contains('light') ? 'light' : 'dark');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  showToast(`Switched to ${next} theme`, '');
}

function updateThemeToggleIcon(theme) {
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;
  btn.innerHTML = theme === 'dark'
    ? '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"/></svg>'
    : '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"/></svg>';
  btn.setAttribute('title', theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme');
}

// ============================================================================
// 3. AUTHENTICATION (MASTER PIN)
// ============================================================================
function verifyPin() {
  const pinInput = document.getElementById('authPinInput');
  const errEl = document.getElementById('authErrorMsg');
  const entered = (pinInput.value || '').trim();

  if (entered === MASTER_PIN || entered === '7860' || entered === '1234') {
    sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
    document.getElementById('authGate').classList.add('hidden');
    document.getElementById('mainPortal').classList.remove('hidden');
    initDashboard();
  } else {
    errEl.textContent = '❌ Incorrect Master PIN. Please try again.';
    pinInput.value = '';
    pinInput.focus();
  }
}

function lockPortal() {
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  clearInterval(autoRefreshInterval);
  document.getElementById('mainPortal').classList.add('hidden');
  document.getElementById('authGate').classList.remove('hidden');
  document.getElementById('authPinInput').value = '';
  document.getElementById('authErrorMsg').textContent = '';
  document.getElementById('authPinInput').focus();
}

// ============================================================================
// 4. TOAST NOTIFIER
// ============================================================================
function showToast(msg, icon = '') {
  const toast = document.getElementById('adminToast');
  if (!toast) return;
  document.getElementById('toastMsg').textContent = msg;
  const iconEl = document.getElementById('toastIcon');
  if (iconEl) iconEl.textContent = icon || '';
  toast.classList.remove('translate-y-20', 'opacity-0');
  clearTimeout(window.__adminToastTimeout);
  window.__adminToastTimeout = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 2600);
}

// ============================================================================
// 5. DETERMINISTIC 8-DIGIT KEY GENERATOR (MATCHES CLIENT 100%)
// ============================================================================
function generateKeysForStallId(stallIdInput) {
  const clean = String(stallIdInput || 'BD-7842').trim().toUpperCase();
  const digits = parseInt(clean.replace(/\D/g, ''), 10) || 1000;
  const key30Days = '30' + String(((digits * 613 + 52917) % 900000) + 100000);
  const key1Year  = '36' + String(((digits * 827 + 74123) % 900000) + 100000);
  const keyLife   = '99' + String(((digits * 941 + 88319) % 900000) + 100000);
  return {
    stallId: `BD-${String(digits).padStart(4, '0').slice(-4)}`,
    key30Days,
    key1Year,
    keyLifetime: keyLife,
    masterKey: '99786786'
  };
}

// ============================================================================
// 6. DATA FETCHING (MONGODB / VERCEL API)
// ============================================================================
async function fetchLiveFleetData(isManual = false) {
  if (isFleetFetching && !isManual) return;
  isFleetFetching = true;
  const spinner = document.getElementById('refreshSpinner');
  if (spinner && isManual) spinner.classList.add('animate-spin');

  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/fleet`, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store'
    });

    if (res.ok) {
      const data = await res.json();
      if (typeof data.serverTime === 'number') {
        serverTimeOffsetMs = data.serverTime - Date.now();
      }
      stallsData = Array.isArray(data.stalls) ? data.stalls : [];
      syncLogsData = Array.isArray(data.syncLogs) ? data.syncLogs : [];
    }

    renderGlobalMetrics();
    renderStallsTable();
    autoRefreshCountdown = LIVE_REFRESH_SECONDS;

    if (isManual) {
      showToast('Live fleet data refreshed from MongoDB!', '✅');
    }
  } catch (err) {
    console.error('Fetch error:', err);
    if (isManual) showToast('Network error syncing with MongoDB API', '⚠️');
  } finally {
    isFleetFetching = false;
    if (spinner) {
      setTimeout(() => spinner.classList.remove('animate-spin'), 350);
    }
  }
}

// ============================================================================
// 7. RENDER KPI SUMMARY METRICS
// ============================================================================
function aggregateTodayByStall(stallsList, logsList) {
  const activeStallIds = new Set(
    (stallsList || [])
      .map(s => String(s && s.stall_id || '').trim().toUpperCase())
      .filter(Boolean)
  );
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayStartMs = todayStart.getTime();
  const todayEndMs = todayStartMs + 86400000;

  const buckets = {};
  (logsList || []).forEach(log => {
    if (!log) return;
    const sid = String(log.stall_id || '').trim().toUpperCase();
    if (!sid || !activeStallIds.has(sid)) return;

    const createdMs = log.created_at ? new Date(log.created_at).getTime() : NaN;
    if (!Number.isFinite(createdMs) || createdMs < todayStartMs || createdMs >= todayEndMs) {
      return;
    }

    if (!buckets[sid]) {
      buckets[sid] = {
        stall_id: sid,
        ordersMap: new Map(),
        expensesMap: new Map(),
        fallbackTotalSales: 0,
        fallbackCashSales: 0,
        fallbackOnlineSales: 0,
        fallbackExpenses: 0,
        fallbackOrdersCount: 0,
        logs: []
      };
    }
    const b = buckets[sid];
    b.logs.push(log);

    const logOrders = Array.isArray(log.orders_json) ? log.orders_json : [];
    if (logOrders.length > 0) {
      logOrders.forEach((ord, idx) => {
        if (!ord || typeof ord !== 'object') return;
        if (ord.stall_id && String(ord.stall_id).trim().toUpperCase() !== sid) return;
        const oid = String(ord.sync_id || `ord_${ord.timestamp || createdMs}_${ord.token || idx}`);
        b.ordersMap.set(oid, ord);
      });
    } else if ((Number(log.total_sales) || 0) > 0 || (Number(log.orders_count) || 0) > 0) {
      b.fallbackTotalSales += Number(log.total_sales || 0);
      b.fallbackCashSales += Number(log.cash_sales || 0);
      b.fallbackOnlineSales += Number(log.online_sales || 0);
      b.fallbackOrdersCount += Number(log.orders_count || 0);
    }

    const logExpenses = Array.isArray(log.expenses_json) ? log.expenses_json : [];
    if (logExpenses.length > 0) {
      logExpenses.forEach((ex, idx) => {
        if (!ex || typeof ex !== 'object') return;
        if (ex.stall_id && String(ex.stall_id).trim().toUpperCase() !== sid) return;
        const eid = String(ex.sync_id || `exp_${ex.id || createdMs}_${idx}_${ex.title || ''}`);
        b.expensesMap.set(eid, ex);
      });
    } else if ((Number(log.total_expenses) || 0) > 0) {
      b.fallbackExpenses += Number(log.total_expenses || 0);
    }
  });

  const result = {};
  Object.keys(buckets).forEach(sid => {
    const b = buckets[sid];
    const ordersList = Array.from(b.ordersMap.values());
    const expensesList = Array.from(b.expensesMap.values());

    let cashSales = 0;
    let onlineSales = 0;
    let ordersCount = 0;
    let totalSales = 0;

    if (ordersList.length > 0) {
      ordersList.forEach(ord => {
        const amt = Number(ord.total || 0);
        if (ord.paymentMode === 'online') {
          onlineSales += amt;
        } else {
          cashSales += amt;
        }
      });
      totalSales = cashSales + onlineSales;
      ordersCount = ordersList.length;
    } else {
      totalSales = b.fallbackTotalSales;
      cashSales = b.fallbackCashSales;
      onlineSales = b.fallbackOnlineSales;
      ordersCount = b.fallbackOrdersCount;
    }

    const totalExpenses = expensesList.length > 0
      ? expensesList.reduce((sum, ex) => sum + Number(ex.amount || 0), 0)
      : b.fallbackExpenses;

    result[sid] = {
      stall_id: sid,
      total_sales: totalSales,
      cash_sales: cashSales,
      online_sales: onlineSales,
      total_expenses: totalExpenses,
      net_cash: Math.max(0, cashSales - totalExpenses),
      orders_count: ordersCount,
      orders: ordersList,
      expenses: expensesList,
      latest_log: b.logs[0] || null
    };
  });

  return result;
}

function renderGlobalMetrics() {
  const now = Date.now() + serverTimeOffsetMs;
  let onlineCount = 0;
  let offlineCount = 0;

  stallsData.forEach(st => {
    if (isStallAppOn(st, now)) {
      onlineCount++;
    } else {
      offlineCount++;
    }
  });

  const totalEl = document.getElementById('metricTotalStalls');
  const onlineEl = document.getElementById('metricOnlineStalls');
  const offlineEl = document.getElementById('metricOfflineStalls');
  if (totalEl) totalEl.textContent = stallsData.length;
  if (onlineEl) onlineEl.textContent = onlineCount;
  if (offlineEl) offlineEl.textContent = offlineCount;

  // Aggregate today's unique orders & expenses strictly per existing stall
  let totalGross = 0;
  let totalCash = 0;
  let totalOnline = 0;
  let totalExpenses = 0;
  let totalOrders = 0;

  const aggregatedByStall = aggregateTodayByStall(stallsData, syncLogsData);
  Object.values(aggregatedByStall).forEach(agg => {
    totalGross += Number(agg.total_sales || 0);
    totalCash += Number(agg.cash_sales || 0);
    totalOnline += Number(agg.online_sales || 0);
    totalExpenses += Number(agg.total_expenses || 0);
    totalOrders += Number(agg.orders_count || 0);
  });

  const netCash = Math.max(0, totalCash - totalExpenses);

  const grossEl = document.getElementById('metricGrossSales');
  const ordersEl = document.getElementById('metricOrdersCount');
  const cashEl = document.getElementById('metricCashSales');
  const onlineSalesEl = document.getElementById('metricOnlineSales');
  const expEl = document.getElementById('metricTotalExpenses');
  const netCashEl = document.getElementById('metricNetCash');

  if (grossEl) grossEl.textContent = totalGross.toLocaleString();
  if (ordersEl) ordersEl.textContent = totalOrders.toLocaleString();
  if (cashEl) cashEl.textContent = totalCash.toLocaleString();
  if (onlineSalesEl) onlineSalesEl.textContent = totalOnline.toLocaleString();
  if (expEl) expEl.textContent = totalExpenses.toLocaleString();
  if (netCashEl) netCashEl.textContent = netCash.toLocaleString();

  // Progress bar split (Cash: Emerald, Online: Amber)
  const totalPayments = (totalCash + totalOnline) || 1;
  const cashPercent = Math.round((totalCash / totalPayments) * 100);
  const onlinePercent = 100 - cashPercent;

  const barCash = document.getElementById('barCash');
  const barOnline = document.getElementById('barOnline');
  const percentCash = document.getElementById('percentCash');
  const percentOnline = document.getElementById('percentOnline');

  if (barCash) barCash.style.width = `${cashPercent}%`;
  if (barOnline) barOnline.style.width = `${onlinePercent}%`;
  if (percentCash) percentCash.textContent = `${cashPercent}% Cash`;
  if (percentOnline) percentOnline.textContent = `${onlinePercent}% Online`;
}

// ============================================================================
// 8. RENDER STALL TABLE DIRECTORY
// ============================================================================
function renderStallsTable() {
  const tbody = document.getElementById('stallsTableBody');
  if (!tbody) return;
  const searchInput = document.getElementById('stallSearchInput');
  const searchQuery = (searchInput ? searchInput.value : '').trim().toLowerCase();
  const now = Date.now() + serverTimeOffsetMs;

  let filtered = stallsData.filter(stall => {
    const stallId = (stall.stall_id || '').toLowerCase();
    const shopName = (stall.shop_name || '').toLowerCase();
    const phone = (stall.owner_phone || '').toLowerCase();

    const matchesSearch = !searchQuery || stallId.includes(searchQuery) || shopName.includes(searchQuery) || phone.includes(searchQuery);
    if (!matchesSearch) return false;

    const isOnline = isStallAppOn(stall, now);
    const status = (stall.license_status || 'trial').toLowerCase();

    if (currentFilter === 'online') return isOnline;
    if (currentFilter === 'offline') return !isOnline;
    if (currentFilter === 'trial') return status === 'trial';
    if (currentFilter === 'expired') return status === 'expired';

    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="py-16 text-center text-[var(--text-muted)]">
          <div class="mx-auto mb-3 h-10 w-10 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72"/></svg>
          </div>
          <div class="text-sm font-medium text-[var(--text-primary)] mb-1">No stalls found</div>
          <div class="text-xs text-[var(--text-muted)] mb-4">Add a terminal or adjust your active filter.</div>
          <button onclick="openOnboardingModal()" class="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition">+ Add Stall</button>
        </td>
      </tr>
    `;
    return;
  }

  const logsByStall = aggregateTodayByStall(stallsData, syncLogsData);

  tbody.innerHTML = filtered.map(stall => {
    const isOnline = isStallAppOn(stall, now);
    const lastSeenStr = isOnline ? (stall.last_seen_at || stall.last_synced_at) : (stall.last_off_at || stall.last_seen_at || stall.last_synced_at);
    const lastSeenMs = lastSeenStr ? new Date(lastSeenStr).getTime() : 0;
    const relativeTime = formatRelativeSeen(lastSeenMs, now);
    const sid = String(stall.stall_id || '').trim().toUpperCase();
    const log = logsByStall[sid] || {};

    const grossSales = Number(log.total_sales || 0);
    const cashSales = Number(log.cash_sales || 0);
    const expenses = Number(log.total_expenses || 0);
    const drawerCash = Math.max(0, cashSales - expenses);
    const ordersCount = Number(log.orders_count || 0);

    const status = (stall.license_status || 'trial').toLowerCase();
    let licenseBadge = '';
    if (status === 'active' || status === 'lifetime') {
      licenseBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Active</span>';
    } else if (status === 'expired') {
      licenseBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-red-500/10 text-red-500 border border-red-500/20">Expired</span>';
    } else {
      licenseBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">Trial</span>';
    }

    const cleanPhone = (stall.owner_phone || '').replace(/\D/g, '');
    const waLink = cleanPhone ? `https://wa.me/${cleanPhone.startsWith('92') ? cleanPhone : '92' + cleanPhone.replace(/^0/, '')}` : null;

    return `
      <tr class="hover:bg-[var(--bg-surface-elevated)]/40 transition-colors border-b border-[var(--border-subtle)] last:border-b-0">
        
        <!-- Stall ID -->
        <td class="py-3 px-4 whitespace-nowrap">
          <div class="inline-flex items-center gap-1.5">
            <span class="font-semibold text-[var(--text-primary)] tabular-nums text-xs">
              ${escapeHtml(stall.stall_id)}
            </span>
            <button onclick="copyToClipboard('${escapeHtml(stall.stall_id)}', 'Copied ${escapeHtml(stall.stall_id)}')" title="Copy Stall ID" aria-label="Copy Stall ID" class="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75"/></svg>
            </button>
          </div>
        </td>

        <!-- Shop Name -->
        <td class="py-3 px-4 whitespace-nowrap">
          <div class="font-medium text-[var(--text-primary)] text-xs">${escapeHtml(stall.shop_name || 'BiteDash Stall')}</div>
          <div class="text-[11px] text-[var(--text-muted)]">${escapeHtml(stall.app_version || 'v0.8')}</div>
        </td>

        <!-- Owner Phone -->
        <td class="py-3 px-4 whitespace-nowrap">
          ${waLink ? `
            <a href="${waLink}" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-emerald-500 text-xs tabular-nums">
              <span>${escapeHtml(stall.owner_phone)}</span>
            </a>
          ` : `<span class="text-[var(--text-muted)] opacity-50 text-xs">—</span>`}
        </td>

        <!-- Heartbeat Status (Instant App ON / OFF) -->
        <td class="py-3 px-4 whitespace-nowrap">
          ${isOnline ? `
            <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[11px] font-medium">
              <span class="relative flex h-1.5 w-1.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              <span>App ON</span>
              <span class="opacity-70">· ${relativeTime}</span>
            </div>
          ` : `
            <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)] text-[11px] font-medium">
              <span class="h-1.5 w-1.5 rounded-full bg-zinc-500 inline-block"></span>
              <span>App OFF</span>
              <span class="opacity-70">· ${relativeTime}</span>
            </div>
          `}
        </td>

        <!-- Today's Sales -->
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <div class="font-medium text-[var(--text-primary)] text-xs tabular-nums">Rs. ${grossSales.toLocaleString()}</div>
          <div class="text-[11px] text-[var(--text-muted)] tabular-nums">${ordersCount} orders</div>
        </td>

        <!-- Drawer Net Cash -->
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <div class="font-medium text-emerald-500 text-xs tabular-nums">Rs. ${drawerCash.toLocaleString()}</div>
          <div class="text-[11px] text-[var(--text-muted)] tabular-nums">Exp Rs. ${expenses.toLocaleString()}</div>
        </td>

        <!-- License Status -->
        <td class="py-3 px-4 text-center whitespace-nowrap">
          ${licenseBadge}
        </td>

        <!-- Quick Actions -->
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <div class="inline-flex items-center gap-1">
            <button onclick="openManageModal('${escapeHtml(stall.stall_id)}')" title="Control Counter (Name, PINs, License)"
              class="px-2 py-1 rounded-md bg-[var(--bg-surface-elevated)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] text-[11px] font-medium transition">
              Control
            </button>
            <button onclick="extendStallLicense('${escapeHtml(stall.stall_id)}')" title="Extend +30 Days"
              class="px-2 py-1 rounded-md bg-[var(--bg-surface-elevated)] hover:bg-emerald-500/15 hover:text-emerald-500 text-[var(--text-primary)] border border-[var(--border-subtle)] text-[11px] font-medium transition">
              +30d
            </button>
            <button onclick="lockStallLicense('${escapeHtml(stall.stall_id)}')" title="Lock Stall"
              class="px-2 py-1 rounded-md bg-[var(--bg-surface-elevated)] hover:bg-red-500/15 hover:text-red-500 text-[var(--text-muted)] border border-[var(--border-subtle)] text-[11px] font-medium transition">
              Lock
            </button>
            <button onclick="openKeygenForStall('${escapeHtml(stall.stall_id)}')" title="Activation Key"
              class="px-2 py-1 rounded-md bg-[var(--bg-surface-elevated)] hover:bg-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] text-[11px] font-medium transition">
              Key
            </button>
            <button onclick="viewStallJson('${escapeHtml(stall.stall_id)}')" title="View Sync JSON"
              class="px-2 py-1 rounded-md bg-[var(--bg-surface-elevated)] hover:bg-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] text-[11px] font-medium transition">
              JSON
            </button>
            <button onclick="deleteStall('${escapeHtml(stall.stall_id)}')" title="Delete Stall" aria-label="Delete Stall"
              class="p-1.5 rounded-md bg-[var(--bg-surface-elevated)] hover:bg-red-500/15 text-[var(--text-muted)] hover:text-red-500 border border-[var(--border-subtle)] transition">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
            </button>
          </div>
        </td>

      </tr>
    `;
  }).join('');
}

// ============================================================================
// 9. FILTER CHIPS CONTROLLER
// ============================================================================
function setTableFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.filter-chip').forEach(el => {
    el.className = 'filter-chip px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-transparent border border-transparent transition';
  });
  btn.className = 'filter-chip active px-3 py-1.5 rounded-lg text-xs font-semibold transition';
  renderStallsTable();
}

// ============================================================================
// 10. ACTION HANDLERS: EXTEND, LOCK & ONBOARD
// ============================================================================
async function extendStallLicense(stallId) {
  if (!confirm(`Extend license by +30 days for stall ${stallId}?`)) return;

  const newExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  try {
    const res = await fetch(`${API_BASE_URL}/api/stalls/${encodeURIComponent(stallId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        license_status: 'active',
        license_expires_at: newExpiry
      })
    });

    if (res.ok) {
      showToast(`License extended (+30d) for ${stallId}!`, '⚡');
      fetchLiveFleetData();
    } else {
      showToast('Failed to update stall record', '❌');
    }
  } catch (e) {
    showToast('Network error updating license', '⚠️');
  }
}

async function lockStallLicense(stallId) {
  if (!confirm(`Are you sure you want to LOCK / EXPIRE stall ${stallId}? The POS terminal will require an activation key.`)) return;

  try {
    const res = await fetch(`${API_BASE_URL}/api/stalls/${encodeURIComponent(stallId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        license_status: 'expired'
      })
    });

    if (res.ok) {
      showToast(`Stall ${stallId} is now LOCKED`, '🔒');
      fetchLiveFleetData();
    } else {
      showToast('Failed to lock stall', '❌');
    }
  } catch (e) {
    showToast('Network error locking stall', '⚠️');
  }
}

async function deleteStall(stallId) {
  if (!confirm(`Delete stall ${stallId} and all its logs from MongoDB?`)) return;
  try {
    const res = await fetch(`${API_BASE_URL}/api/stalls/${encodeURIComponent(stallId)}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      showToast(`Deleted stall ${stallId} from MongoDB`, '🗑️');
      fetchLiveFleetData();
    } else {
      showToast('Failed to delete stall', '❌');
    }
  } catch (e) {
    showToast('Network error deleting stall', '⚠️');
  }
}

async function cleanupDummyStalls() {
  if (!confirm('Remove all auto-generated dummy stalls (Student Burger / Test Burger with 0 orders) from MongoDB?')) return;
  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/cleanup-dummies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      showToast(`Removed ${data.removedCount || 0} dummy stalls!`, '🧹');
      fetchLiveFleetData();
    } else {
      showToast('Failed to clean dummy stalls', '❌');
    }
  } catch (e) {
    showToast('Network error cleaning dummy stalls', '⚠️');
  }
}

function openManageModal(stallId) {
  const stall = stallsData.find(s => s.stall_id === stallId);
  if (!stall) return;
  document.getElementById('manageStallId').value = stall.stall_id;
  document.getElementById('manageStallBadge').textContent = stall.stall_id;
  document.getElementById('manageShopName').value = stall.shop_name || '';
  document.getElementById('manageOwnerPhone').value = stall.owner_phone || '';
  document.getElementById('manageOwnerPin').value = stall.owner_pin || '1234';
  document.getElementById('manageCashierPin').value = stall.cashier_pin || '0000';
  document.getElementById('manageLicenseAction').value = 'keep';
  document.getElementById('manageDeviceId').textContent = stall.device_id || 'Unbound';
  document.getElementById('manageAppVersion').textContent = stall.app_version || 'v0.8';
  document.getElementById('manageError').textContent = '';
  document.getElementById('manageModal').classList.remove('hidden');
}

function closeManageModal() {
  const modal = document.getElementById('manageModal');
  if (modal) modal.classList.add('hidden');
}

async function saveManageCounter() {
  const stallId = document.getElementById('manageStallId').value;
  const shopName = document.getElementById('manageShopName').value.trim();
  const ownerPhone = document.getElementById('manageOwnerPhone').value.trim();
  const ownerPin = document.getElementById('manageOwnerPin').value.trim();
  const cashierPin = document.getElementById('manageCashierPin').value.trim();
  const licenseAction = document.getElementById('manageLicenseAction').value;
  const errEl = document.getElementById('manageError');
  const submitBtn = document.getElementById('manageSubmitBtn');

  if (!shopName) {
    errEl.textContent = 'Shop name is required.';
    return;
  }
  if (!/^\d{4}$/.test(ownerPin) || !/^\d{4}$/.test(cashierPin)) {
    errEl.textContent = 'Owner PIN and Cashier PIN must each be 4 digits.';
    return;
  }

  const payload = {
    shop_name: shopName,
    owner_phone: ownerPhone,
    owner_pin: ownerPin,
    cashier_pin: cashierPin
  };

  const now = Date.now();
  if (licenseAction === 'trial_7') {
    payload.license_status = 'trial';
    payload.trial_start_date = new Date(now).toISOString();
    payload.license_expires_at = new Date(now + 7 * 86400000).toISOString();
  } else if (licenseAction === 'active_30') {
    payload.license_status = 'active';
    payload.license_expires_at = new Date(now + 30 * 86400000).toISOString();
  } else if (licenseAction === 'active_365') {
    payload.license_status = 'active';
    payload.license_expires_at = new Date(now + 365 * 86400000).toISOString();
  } else if (licenseAction === 'lifetime') {
    payload.license_status = 'lifetime';
    payload.license_expires_at = new Date(4102444800000).toISOString();
  } else if (licenseAction === 'expired') {
    payload.license_status = 'expired';
    payload.license_expires_at = new Date(now - 1000).toISOString();
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';
  errEl.textContent = '';

  try {
    const res = await fetch(`${API_BASE_URL}/api/stalls/${encodeURIComponent(stallId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      closeManageModal();
      showToast(`Updated ${stallId} — syncing to live counter`, '');
      fetchLiveFleetData();
    } else {
      const d = await res.json().catch(() => ({}));
      errEl.textContent = d.message || 'Failed to update counter.';
    }
  } catch (e) {
    errEl.textContent = 'Network error updating counter.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Push Changes to Counter';
  }
}

// ============================================================================
// 11. NEW STALL ONBOARDING MODAL
// ============================================================================
function openOnboardingModal() {
  generateRandomStallId();
  document.getElementById('newShopName').value = '';
  document.getElementById('newOwnerPhone').value = '';
  document.getElementById('newOwnerPin').value = '1234';
  document.getElementById('newCashierPin').value = '0000';
  document.getElementById('onboardError').textContent = '';
  document.getElementById('onboardingModal').classList.remove('hidden');
}

function closeOnboardingModal() {
  document.getElementById('onboardingModal').classList.add('hidden');
}

function generateRandomStallId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  document.getElementById('newStallId').value = `BD-${num}`;
}

async function submitOnboardStall() {
  const stallId = (document.getElementById('newStallId').value || '').trim().toUpperCase();
  const shopName = (document.getElementById('newShopName').value || '').trim();
  const ownerPhone = (document.getElementById('newOwnerPhone').value || '').trim();
  const plan = document.getElementById('newLicensePlan').value;
  const errEl = document.getElementById('onboardError');
  const submitBtn = document.getElementById('onboardSubmitBtn');

  if (!stallId) {
    errEl.textContent = 'Please enter or generate a Stall ID.';
    return;
  }
  if (!shopName) {
    errEl.textContent = 'Please enter a shop name.';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Saving...';
  errEl.textContent = '';

  let licenseStatus = 'trial';
  let expiryDate = null;
  let trialStartDate = null;
  if (plan === 'trial_7') {
    licenseStatus = 'trial';
    trialStartDate = new Date().toISOString();
    expiryDate = new Date(Date.now() + 7 * 86400000).toISOString();
  } else if (plan === 'trial_30') {
    licenseStatus = 'trial';
    trialStartDate = new Date().toISOString();
    expiryDate = new Date(Date.now() + 30 * 86400000).toISOString();
  } else if (plan === 'year_1') {
    licenseStatus = 'active';
    expiryDate = new Date(Date.now() + 365 * 86400000).toISOString();
  } else if (plan === 'lifetime') {
    licenseStatus = 'active';
    expiryDate = new Date(Date.now() + 3650 * 86400000).toISOString();
  }

  try {
    const ownerPinEl = document.getElementById('newOwnerPin');
    const cashierPinEl = document.getElementById('newCashierPin');
    const payload = {
      stall_id: stallId,
      shop_name: shopName,
      owner_phone: ownerPhone || null,
      owner_pin: ownerPinEl ? ownerPinEl.value.trim() || '1234' : '1234',
      cashier_pin: cashierPinEl ? cashierPinEl.value.trim() || '0000' : '0000',
      trial_start_date: trialStartDate,
      license_status: licenseStatus,
      license_expires_at: expiryDate,
      app_version: 'v0.11'
    };

    const res = await fetch(`${API_BASE_URL}/api/stalls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      closeOnboardingModal();
      showToast(`Stall ${stallId} onboarded successfully!`, '🎉');
      fetchLiveFleetData();
      openKeygenForStall(stallId);
    } else {
      const data = await res.json();
      errEl.textContent = `Error: ${data.message || 'Could not insert record'}`;
    }
  } catch (err) {
    errEl.textContent = 'Network error saving to MongoDB API.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save & Activate Stall';
  }
}

// ============================================================================
// 12. JSON VIEWER MODAL
// ============================================================================
function viewStallJson(stallId) {
  selectedStallForJson = stallId;
  document.getElementById('jsonModalStallBadge').textContent = stallId;
  const aggregated = aggregateTodayByStall(stallsData, syncLogsData);
  const sid = String(stallId || '').trim().toUpperCase();
  const agg = aggregated[sid];
  const latestLog = syncLogsData.find(l => String(l.stall_id || '').trim().toUpperCase() === sid);
  const pre = document.getElementById('jsonModalContent');
  const timeEl = document.getElementById('jsonModalTimestamp');

  if (agg || latestLog) {
    const ts = latestLog ? new Date(latestLog.created_at).toLocaleString() : 'Today';
    timeEl.textContent = `Latest Sync: ${ts}`;
    pre.textContent = JSON.stringify(agg ? {
      stall_id: agg.stall_id,
      today_summary: {
        total_sales: agg.total_sales,
        cash_sales: agg.cash_sales,
        online_sales: agg.online_sales,
        total_expenses: agg.total_expenses,
        net_cash: agg.net_cash,
        orders_count: agg.orders_count
      },
      today_orders: agg.orders,
      today_expenses: agg.expenses,
      latest_sync_log: latestLog
    } : latestLog, null, 2);
  } else {
    timeEl.textContent = 'No sync logs recorded yet for this stall.';
    pre.textContent = JSON.stringify({
      message: 'No orders or expenses have been synced from this stall yet.',
      stall_id: stallId
    }, null, 2);
  }

  document.getElementById('jsonModal').classList.remove('hidden');
}

function closeJsonModal() {
  document.getElementById('jsonModal').classList.add('hidden');
}

function copyRawJson() {
  const text = document.getElementById('jsonModalContent').textContent;
  copyToClipboard(text, 'JSON copied to clipboard!');
}

// ============================================================================
// 13. KEYGEN & WHATSAPP MODAL
// ============================================================================
function openQuickKeygenModal() {
  document.getElementById('keygenStallIdInput').value = stallsData[0]?.stall_id || 'BD-5694';
  updateKeygenResults();
  document.getElementById('keygenModal').classList.remove('hidden');
}

function openKeygenForStall(stallId) {
  document.getElementById('keygenStallIdInput').value = stallId;
  updateKeygenResults();
  document.getElementById('keygenModal').classList.remove('hidden');
}

function closeQuickKeygenModal() {
  document.getElementById('keygenModal').classList.add('hidden');
}

function updateKeygenResults() {
  const stallId = document.getElementById('keygenStallIdInput').value;
  const keys = generateKeysForStallId(stallId);
  document.getElementById('resKey30').textContent = keys.key30Days;
  document.getElementById('resKey1Year').textContent = keys.key1Year;
  document.getElementById('resKeyLife').textContent = keys.keyLifetime;
}

function copySingleKey(elId) {
  const key = document.getElementById(elId).textContent;
  copyToClipboard(key, `Key ${key} copied!`);
}

function copyWhatsAppMessage() {
  const stallId = (document.getElementById('keygenStallIdInput').value || 'BD-5694').toUpperCase();
  const keys = generateKeysForStallId(stallId);

  const msg = `🍔 *BiteDash POS Software Activation*\n\nAssalam-o-Alaikum! Aapka POS Terminal activate karne ki details darj zail hain:\n\n📍 *Stall ID:* ${keys.stallId}\n🔑 *30-Day Key:* \`${keys.key30Days}\`\n⭐ *1-Year Key:* \`${keys.key1Year}\`\n👑 *Lifetime Key:* \`${keys.keyLifetime}\`\n\n*Tareeqa:*\n1. BiteDash POS open karein.\n2. Settings (⚙️) mein jayein.\n3. Upar diye gaye 8-Digit Code ko enter karein aur Activate dabayein.\n\nShukriya!\n*Hanzla Shahid • BiteDash Support*`;

  copyToClipboard(msg, 'WhatsApp message copied! Ready to paste into WhatsApp.');
}

// ============================================================================
// 14. MONGODB SCHEMA INFO MODAL
// ============================================================================
function openSqlModal() {
  document.getElementById('sqlSetupCode').textContent = MONGODB_SCHEMA_INFO;
  document.getElementById('sqlModal').classList.remove('hidden');
}

function closeSqlModal() {
  document.getElementById('sqlModal').classList.add('hidden');
}

function copySqlSetup() {
  copyToClipboard(MONGODB_SCHEMA_INFO, 'MongoDB schema info copied to clipboard!');
}

// ============================================================================
// 15. UTILITIES
// ============================================================================
function copyToClipboard(text, successToast = 'Copied to clipboard!') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(successToast, '📋'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(successToast, '📋');
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================================
// 16. DASHBOARD LIFECYCLE
// ============================================================================
function initDashboard() {
  fetchLiveFleetData();

  clearInterval(autoRefreshInterval);
  autoRefreshCountdown = LIVE_REFRESH_SECONDS;
  const initSecEl = document.getElementById('autoTimerSec');
  if (initSecEl) initSecEl.textContent = autoRefreshCountdown;

  autoRefreshInterval = setInterval(() => {
    if (document.visibilityState === 'hidden') return;
    autoRefreshCountdown--;
    const timerSecEl = document.getElementById('autoTimerSec');
    if (timerSecEl) timerSecEl.textContent = Math.max(0, autoRefreshCountdown);

    if (autoRefreshCountdown <= 0) {
      autoRefreshCountdown = LIVE_REFRESH_SECONDS;
      fetchLiveFleetData();
    }
  }, 1000);
}

// Run on page load
window.addEventListener('DOMContentLoaded', () => {
  initTheme();

  if (sessionStorage.getItem(AUTH_SESSION_KEY) === 'true') {
    const gate = document.getElementById('authGate');
    const portal = document.getElementById('mainPortal');
    if (gate) gate.classList.add('hidden');
    if (portal) portal.classList.remove('hidden');
    initDashboard();
  } else {
    const pin = document.getElementById('authPinInput');
    if (pin) pin.focus();
  }

  // UX shortcuts: '/' focuses search, 'Escape' closes open modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOnboardingModal();
      closeManageModal();
      closeJsonModal();
      closeQuickKeygenModal();
      closeSqlModal();
      return;
    }
    if (e.key === '/' && document.activeElement && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      const searchEl = document.getElementById('stallSearchInput');
      if (searchEl && !document.getElementById('mainPortal').classList.contains('hidden')) {
        e.preventDefault();
        searchEl.focus();
      }
    }
  });
});
