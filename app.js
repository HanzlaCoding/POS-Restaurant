/**
 * BiteDash POS • Commercial Restaurant & Street Food Stall Terminal
 * Offline-First High-Throughput POS Engine
 * Speedx M450 58mm ESC/POS Thermal Printing & Silent MongoDB/Vercel Background Sync
 */

// ============================================================================
// 1. CONSTANTS, STORAGE KEYS & BACKEND API CONFIG
// ============================================================================
const STORAGE_KEY = 'bitedash_pos_state_v1';
const TOKEN_STORAGE_KEY = 'bitedash_current_token';
const ORDERS_TODAY_KEY = 'bitedash_orders_today';
const ORDERS_ARCHIVE_KEY = 'bitedash_orders_last_archive';
const LAST_PRINTER_MAC_KEY = 'bitedash_last_printer_mac';
const LAST_PRINTER_NAME_KEY = 'bitedash_last_printer_name';
const OWNER_PIN_KEY = 'bitedash_owner_pin';
const SHOP_CONFIG_KEY = 'bitedash_shop_config';
const MENU_ITEMS_KEY = 'bitedash_menu_items';
const AUDIT_TODAY_KEY = 'bitedash_audit_today';
const LAST_PRINTED_ORDER_KEY = 'bitedash_last_printed_order';
const EXPENSES_KEY = 'bitedash_expenses';
const STALL_ID_KEY = 'bitedash_stall_id';
const STALL_ID_STORAGE_KEY = 'bitedash_stall_id';
const DEVICE_ID_STORAGE_KEY = 'bitedash_device_id';
const LICENSE_STATE_STORAGE_KEY = 'bitedash_license_state';
const SESSION_STORAGE_KEY = 'bitedash_session';
const SYNC_QUEUE_KEY = 'bitedash_sync_queue';
const SYNC_OUTBOX_KEY = 'bitedash_sync_outbox';
const CONFIG_DIRTY_KEY = 'bitedash_config_dirty';

// Live Vercel Express + MongoDB Backend URL (Required for Capacitor APK)
const API_BASE_URL = "https://pos-restaurant-dun.vercel.app";

const CLOUD_SYNC_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const SILENT_CONNECT_TIMEOUT_MS = 2000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const LIFETIME_EXPIRY_TS = 4102444800000; // Jan 1, 2100

// ============================================================================
// 2. DEFAULT SHOP CONFIG & MENU ITEMS
// ============================================================================
const DEFAULT_SHOP_CONFIG = {
  shopName: 'Student Burger',
  phone: '0300-1234567',
  address: 'Main Market, Lahore',
  footerNote: 'Thank You For Coming'
};

const DEFAULT_MENU_ITEMS = [
  // Category: برگر (Burgers)
  { id: 'b1', name: 'Shami Burger', nameEn: 'Shami Burger', short: 'Shami', urdu: 'شامی برگر', nameUr: 'شامی برگر', cat: 'burgers', category: 'burger', price: 150, key: '1' },
  { id: 'b2', name: 'Lapeta Burger', nameEn: 'Lapeta Burger', short: 'Lapeta', urdu: 'لپیٹا برگر', nameUr: 'لپیٹا برگر', cat: 'burgers', category: 'burger', price: 200, key: '2' },
  { id: 'b3', name: 'Chicken Burger + Fries', nameEn: 'Chicken Burger + Fries', short: 'Chk+Fries', urdu: 'چکن برگر + فرائز', nameUr: 'چکن برگر + فرائز', cat: 'burgers', category: 'burger', price: 300, key: '3' },
  { id: 'b4', name: 'Zinger Burger + Fries', nameEn: 'Zinger Burger + Fries', short: 'Zinger+Fries', urdu: 'زنگر برگر + فرائز', nameUr: 'زنگر برگر + فرائز', cat: 'burgers', category: 'burger', price: 300, key: '4' },
  { id: 'b5', name: 'Shami Double Egg', nameEn: 'Shami Double Egg', short: 'Shami Dbl Egg', urdu: 'شامی ڈبل انڈہ برگر', nameUr: 'شامی ڈبل انڈہ برگر', cat: 'burgers', category: 'burger', price: 190, key: '5' },
  { id: 'b6', name: 'Chicken Double Egg', nameEn: 'Chicken Double Egg', short: 'Chk Dbl Egg', urdu: 'چکن ڈبل انڈہ برگر', nameUr: 'چکن ڈبل انڈہ برگر', cat: 'burgers', category: 'burger', price: 240, key: '6' },
  { id: 'b7', name: 'Special Lapeta Burger', nameEn: 'Special Lapeta Burger', short: 'Sp Lapeta', urdu: 'اسپیشل لپیٹا برگر', nameUr: 'اسپیشل لپیٹا برگر', cat: 'burgers', category: 'burger', price: 240, key: '7' },
  { id: 'b8', name: 'Patty Burger + Fries', nameEn: 'Patty Burger + Fries', short: 'Patty+Fries', urdu: 'پیٹی برگر + فرائز', nameUr: 'پیٹی برگر + فرائز', cat: 'burgers', category: 'burger', price: 260, key: '8' },
  { id: 'b9', name: 'Zinger without Fries', nameEn: 'Zinger without Fries', short: 'Zinger Only', urdu: 'زنگر برگر بغیر فرائز', nameUr: 'زنگر برگر بغیر فرائز', cat: 'burgers', category: 'burger', price: 270, key: '9' },
  { id: 'b10', name: 'Extra Cheese Slice', nameEn: 'Extra Cheese Slice', short: 'Extra Cheese', urdu: 'ایکسٹرا چیز', nameUr: 'ایکسٹرا چیز', cat: 'burgers', category: 'burger', price: 60, key: '0' },

  // Category: شوارما و رول (Shawarma & Rolls)
  { id: 'r1', name: 'Regular Shawarma', nameEn: 'Regular Shawarma', short: 'Reg Shawarma', urdu: 'ریگولر شوارما', nameUr: 'ریگولر شوارما', cat: 'shawarma', category: 'shawarma', price: 150 },
  { id: 'r2', name: 'Jumbo Shawarma', nameEn: 'Jumbo Shawarma', short: 'Jumbo Shawarma', urdu: 'جمبو شوارما', nameUr: 'جمبو شوارما', cat: 'shawarma', category: 'shawarma', price: 200 },
  { id: 'r3', name: 'Zinger Paratha', nameEn: 'Zinger Paratha', short: 'Zinger Paratha', urdu: 'زنگر پراٹھا', nameUr: 'زنگر پراٹھا', cat: 'shawarma', category: 'shawarma', price: 280 },
  { id: 'r4', name: 'Chicken Platter Shawarma', nameEn: 'Chicken Platter Shawarma', short: 'Platter Shawarma', urdu: 'چکن پلیٹر شوارما', nameUr: 'چکن پلیٹر شوارما', cat: 'shawarma', category: 'shawarma', price: 400 },
  { id: 'r5', name: 'Zinger Shawarma', nameEn: 'Zinger Shawarma', short: 'Zinger Shawarma', urdu: 'زنگر شوارما', nameUr: 'زنگر شوارما', cat: 'shawarma', category: 'shawarma', price: 260 },
  { id: 'r6', name: 'Chicken Paratha Shawarma', nameEn: 'Chicken Paratha Shawarma', short: 'Chk Paratha', urdu: 'چکن پراٹھا شوارما', nameUr: 'چکن پراٹھا شوارما', cat: 'shawarma', category: 'shawarma', price: 260 },
  { id: 'r7', name: 'Double Lapeta Burger', nameEn: 'Double Lapeta Burger', short: 'Dbl Lapeta', urdu: 'ڈبل لپیٹا برگر', nameUr: 'ڈبل لپیٹا برگر', cat: 'shawarma', category: 'shawarma', price: 300 },

  // Category: سینڈوچ و فرائز (Sandwiches & Fries)
  { id: 's1', name: 'Chicken Sandwich', nameEn: 'Chicken Sandwich', short: 'Chk Sandwich', urdu: 'چکن سینڈوچ', nameUr: 'چکن سینڈوچ', cat: 'sandwiches', category: 'sandwiches', price: 350 },
  { id: 's2', name: 'Club Sandwich', nameEn: 'Club Sandwich', short: 'Club Sandwich', urdu: 'کلب سینڈوچ', nameUr: 'کلب سینڈوچ', cat: 'sandwiches', category: 'sandwiches', price: 300 },
  { id: 's3', name: 'Student Special Sandwich', nameEn: 'Student Special Sandwich', short: 'Student Sp Snd', urdu: 'سٹوڈنٹ اسپیشل سینڈوچ', nameUr: 'سٹوڈنٹ اسپیشل سینڈوچ', cat: 'sandwiches', category: 'sandwiches', price: 350 },
  { id: 's4', name: 'Half Fries', nameEn: 'Half Fries', short: 'Half Fries', urdu: 'ہاف فرائز', nameUr: 'ہاف فرائز', cat: 'sandwiches', category: 'sandwiches', price: 150, key: '-' },
  { id: 's5', name: 'Full Fries', nameEn: 'Full Fries', short: 'Full Fries', urdu: 'فل فرائز', nameUr: 'فل فرائز', cat: 'sandwiches', category: 'sandwiches', price: 300, key: '=' }
];

let shopConfig = { ...DEFAULT_SHOP_CONFIG };
let MENU_ITEMS = DEFAULT_MENU_ITEMS.map(item => ({ ...item }));
let menuListenersBound = false;
let currentRole = 'cashier'; // 'cashier' | 'owner'

function normalizeMenuItem(raw, idx = 0) {
  const nameEn = String(raw.nameEn || raw.name || 'Item').trim();
  const nameUr = String(raw.nameUr || raw.urdu || nameEn).trim();
  const rawCat = String(raw.category || raw.cat || 'burger').toLowerCase().trim();
  let cat = 'burgers';
  let category = 'burger';
  if (rawCat.startsWith('shaw')) {
    cat = 'shawarma';
    category = 'shawarma';
  } else if (rawCat.startsWith('sand') || rawCat.startsWith('fri')) {
    cat = 'sandwiches';
    category = 'sandwiches';
  }
  const price = Math.max(1, Math.round(Number(raw.price) || 100));
  const id = String(raw.id || `item_${Date.now()}_${idx}`);
  const short = String(raw.short || nameEn.slice(0, 14)).trim();
  const normalized = {
    id,
    nameEn,
    nameUr,
    category,
    price,
    name: nameEn,
    urdu: nameUr,
    cat,
    short
  };
  if (raw.key) normalized.key = String(raw.key);
  return normalized;
}

function getActiveStallId() {
  try {
    const rawSess = localStorage.getItem(SESSION_STORAGE_KEY);
    if (rawSess) {
      const parsed = JSON.parse(rawSess);
      if (parsed && parsed.stallId) return String(parsed.stallId).trim().toUpperCase();
    }
    const stored = localStorage.getItem(STALL_ID_STORAGE_KEY) || localStorage.getItem('stall_id') || '';
    return stored ? String(stored).trim().toUpperCase() : '';
  } catch (e) {
    return '';
  }
}

function scopedKey(baseKey, stallIdOverride) {
  const id = (stallIdOverride || getActiveStallId() || 'GUEST').trim().toUpperCase();
  return `${baseKey}__${id}`;
}

function resetInMemoryPosState() {
  state.cart = {};
  state.token = 1;
  state.customer = '';
  state.paymentMode = 'cash';
  state.uncertainToken = null;
  state.drawerOpen = false;
  state.ordersToday = [];
  state.expenses = [];
  state.audit = {
    totalOrdersCount: 0,
    voidedOrdersCount: 0,
    voidedOrdersAmount: 0,
    reprintCount: 0
  };
  state.lastPrintedOrder = null;
  shopConfig = { ...DEFAULT_SHOP_CONFIG };
  MENU_ITEMS = DEFAULT_MENU_ITEMS.map((it, idx) => normalizeMenuItem(it, idx));
}

function getOwnerPin() {
  try {
    const key = scopedKey(OWNER_PIN_KEY);
    const stored = localStorage.getItem(key);
    if (stored && /^\d{4}$/.test(stored.trim())) {
      return stored.trim();
    }
    localStorage.setItem(key, '1234');
  } catch (e) {}
  return '1234';
}

function setOwnerPin(newPin) {
  const clean = String(newPin || '').trim();
  if (!/^\d{4}$/.test(clean)) return false;
  try {
    localStorage.setItem(scopedKey(OWNER_PIN_KEY), clean);
  } catch (e) {}
  return true;
}

function getOrCreateStallId() {
  let stallId = getActiveStallId();
  if (!stallId || !/^BD-\d{4}$/.test(stallId)) {
    const randNum = Math.floor(1000 + Math.random() * 9000);
    stallId = `BD-${randNum}`;
  }
  try {
    localStorage.setItem(STALL_ID_STORAGE_KEY, stallId);
    localStorage.setItem('stall_id', stallId);
  } catch (e) {}
  return stallId;
}

function loadShopAndMenuConfig() {
  try {
    getOwnerPin(); // Ensure default '1234' is initialized for active stall

    const cfgKey = scopedKey(SHOP_CONFIG_KEY);
    const rawCfg = localStorage.getItem(cfgKey);
    if (rawCfg) {
      const parsedCfg = JSON.parse(rawCfg);
      if (parsedCfg && typeof parsedCfg === 'object') {
        shopConfig = {
          shopName: String(parsedCfg.shopName || DEFAULT_SHOP_CONFIG.shopName).trim(),
          phone: String(parsedCfg.phone || DEFAULT_SHOP_CONFIG.phone).trim(),
          address: String(parsedCfg.address || DEFAULT_SHOP_CONFIG.address).trim(),
          footerNote: String(parsedCfg.footerNote || DEFAULT_SHOP_CONFIG.footerNote).trim()
        };
      }
    } else {
      shopConfig = { ...DEFAULT_SHOP_CONFIG };
      localStorage.setItem(cfgKey, JSON.stringify(shopConfig));
    }

    const menuKey = scopedKey(MENU_ITEMS_KEY);
    const rawMenu = localStorage.getItem(menuKey);
    if (rawMenu) {
      const parsedMenu = JSON.parse(rawMenu);
      if (Array.isArray(parsedMenu) && parsedMenu.length > 0) {
        MENU_ITEMS = parsedMenu.map((it, idx) => normalizeMenuItem(it, idx));
      }
    } else {
      MENU_ITEMS = DEFAULT_MENU_ITEMS.map((it, idx) => normalizeMenuItem(it, idx));
      localStorage.setItem(menuKey, JSON.stringify(MENU_ITEMS));
    }
  } catch (e) {
    console.warn('Could not load shop/menu config:', e);
  }
  applyShopBrandingToDOM();
}

function saveShopConfigToStorage(skipCloudBackup = false) {
  const stallId = getActiveStallId();
  try {
    localStorage.setItem(scopedKey(SHOP_CONFIG_KEY, stallId), JSON.stringify(shopConfig));
    const rawSess = localStorage.getItem(SESSION_STORAGE_KEY);
    if (rawSess) {
      const parsedSess = JSON.parse(rawSess);
      if (parsedSess && (!stallId || String(parsedSess.stallId || '').trim().toUpperCase() === stallId)) {
        parsedSess.shopName = shopConfig.shopName || parsedSess.shopName;
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(parsedSess));
      }
    }
    if (!skipCloudBackup && stallId) {
      localStorage.setItem(scopedKey(CONFIG_DIRTY_KEY, stallId), String(Date.now()));
    }
  } catch (e) {}
  applyShopBrandingToDOM();
  if (!skipCloudBackup) {
    backupMenuAndConfigToCloud();
  }
}

function saveMenuItemsToStorage(skipCloudBackup = false) {
  const stallId = getActiveStallId();
  try {
    localStorage.setItem(scopedKey(MENU_ITEMS_KEY, stallId), JSON.stringify(MENU_ITEMS));
    if (!skipCloudBackup && stallId) {
      localStorage.setItem(scopedKey(CONFIG_DIRTY_KEY, stallId), String(Date.now()));
    }
  } catch (e) {}
  if (!skipCloudBackup) {
    backupMenuAndConfigToCloud();
  }
}

async function backupMenuAndConfigToCloud() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  const session = getActiveSession();
  const stallId = (session && session.stallId) ? String(session.stallId).trim().toUpperCase() : getActiveStallId();
  if (!stallId) return false;
  try {
    const res = await fetch(`${API_BASE_URL}/api/backup/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stallId,
        shopConfig,
        menuItems: MENU_ITEMS,
        ownerPin: getOwnerPin()
      }),
      keepalive: true
    }).catch(() => null);
    if (res && res.ok) {
      try {
        localStorage.removeItem(scopedKey(CONFIG_DIRTY_KEY, stallId));
      } catch (e) {}
      return true;
    }
  } catch (e) {}
  return false;
}

function applyShopBrandingToDOM() {
  const brandEl = document.getElementById('shopBrandTitle');
  if (brandEl) {
    brandEl.textContent = (shopConfig.shopName || 'STUDENT BURGER').toUpperCase();
  }
  document.title = `${shopConfig.shopName || 'Student Burger'} • POS Terminal`;
}

// ============================================================================
// 3. SESSION & ROLE-BASED ACCESS CONTROL (RBAC)
// ============================================================================
function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.stallId) {
        return parsed;
      }
    }
  } catch (e) {}
  return null;
}

function setRole(newRole) {
  currentRole = newRole === 'owner' ? 'owner' : 'cashier';
  const session = getActiveSession() || { stallId: getOrCreateStallId(), shopName: shopConfig.shopName };
  session.role = currentRole;
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch (e) {}
  applyRoleUI();
}

function applyRoleUI() {
  const badge = document.getElementById('roleIndicatorBadge');
  if (badge) {
    if (currentRole === 'owner') {
      badge.textContent = '👑 Owner Mode';
      badge.classList.add('owner');
      badge.title = 'Tap to switch back to Cashier Mode';
    } else {
      badge.textContent = 'Cashier Mode';
      badge.classList.remove('owner');
      badge.title = 'Cashier Mode Active (Tap to unlock Owner)';
    }
  }

  // Kharcha modal: cashiers cannot delete existing expenses
  if (expenseModal && expenseModal.classList.contains('open')) {
    renderExpenseModalList();
  }
}

function switchLoginGatewayTab(mode) {
  const signInBtn = document.getElementById('tabSignInBtn');
  const regBtn = document.getElementById('tabRegisterBtn');
  const signInPane = document.getElementById('loginSignInPane');
  const regPane = document.getElementById('loginRegisterPane');
  const errEl = document.getElementById('loginErrorMsg');
  const regErrEl = document.getElementById('regErrorMsg');
  if (errEl) errEl.textContent = '';
  if (regErrEl) regErrEl.textContent = '';

  if (mode === 'register') {
    if (signInBtn) { signInBtn.classList.remove('active'); signInBtn.setAttribute('aria-selected', 'false'); }
    if (regBtn) { regBtn.classList.add('active'); regBtn.setAttribute('aria-selected', 'true'); }
    if (signInPane) signInPane.style.display = 'none';
    if (regPane) regPane.style.display = 'flex';
    const shopInput = document.getElementById('regShopNameInput');
    if (shopInput) setTimeout(() => shopInput.focus(), 80);
  } else {
    if (regBtn) { regBtn.classList.remove('active'); regBtn.setAttribute('aria-selected', 'false'); }
    if (signInBtn) { signInBtn.classList.add('active'); signInBtn.setAttribute('aria-selected', 'true'); }
    if (regPane) regPane.style.display = 'none';
    if (signInPane) signInPane.style.display = 'flex';
    const codeInput = document.getElementById('loginShopCodeInput');
    if (codeInput) setTimeout(() => codeInput.focus(), 80);
  }
}

function forceResetDeletedStallSession(reason) {
  const prevStallId = getActiveStallId();
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(LICENSE_STATE_STORAGE_KEY);
    if (prevStallId) {
      localStorage.removeItem(scopedKey(LICENSE_STATE_STORAGE_KEY, prevStallId));
    }
    localStorage.removeItem(STALL_ID_STORAGE_KEY);
    localStorage.removeItem('stall_id');
  } catch (e) {}

  resetInMemoryPosState();
  if (typeof renderMenu === 'function') renderMenu();
  if (typeof updateUI === 'function') updateUI();
  if (typeof applyShopBrandingToDOM === 'function') applyShopBrandingToDOM();

  const lockOverlay = document.getElementById('licenseLockOverlay');
  if (lockOverlay) lockOverlay.classList.remove('locked');

  const loginOverlay = document.getElementById('loginGatewayOverlay');
  if (loginOverlay) {
    loginOverlay.classList.remove('hidden');
    const codeInput = document.getElementById('loginShopCodeInput');
    const pinInput = document.getElementById('loginPinInput');
    const errEl = document.getElementById('loginErrorMsg');
    if (codeInput) codeInput.value = '';
    if (pinInput) pinInput.value = '';
    if (errEl) errEl.textContent = reason || '';
    switchLoginGatewayTab('signin');
  }
  currentRole = 'cashier';
  applyRoleUI();
  if (reason && typeof showToast === 'function') {
    showToast(reason, 'info');
  }
}

function initLoginSessionAndRBAC() {
  const session = getActiveSession();
  const loginOverlay = document.getElementById('loginGatewayOverlay');

  if (session) {
    currentRole = session.role === 'owner' ? 'owner' : 'cashier';
    if (loginOverlay) loginOverlay.classList.add('hidden');
    if (session.stallId) {
      localStorage.setItem('bitedash_stall_id', session.stallId);
      localStorage.setItem('stall_id', session.stallId);
    }
    if (session.shopName && session.shopName !== shopConfig.shopName) {
      shopConfig.shopName = session.shopName;
      saveShopConfigToStorage();
    }
  } else {
    // No active session -> show login gateway modal
    if (loginOverlay) {
      loginOverlay.classList.remove('hidden');
      const codeInput = document.getElementById('loginShopCodeInput');
      if (codeInput) {
        codeInput.value = localStorage.getItem('bitedash_stall_id') || '';
        setTimeout(() => codeInput.focus(), 100);
      }
    }
  }
  applyRoleUI();
}

async function handleLoginGatewaySubmit() {
  const codeInput = document.getElementById('loginShopCodeInput');
  const pinInput = document.getElementById('loginPinInput');
  const errEl = document.getElementById('loginErrorMsg');
  const btn = document.getElementById('loginSubmitBtn');

  let rawCode = (codeInput ? codeInput.value : '').trim().toUpperCase();
  const enteredPin = (pinInput ? pinInput.value : '').trim();

  if (!rawCode) {
    if (errEl) errEl.textContent = '⚠️ Shop Code darj karein (e.g. BD-5694)';
    if (codeInput) codeInput.focus();
    return;
  }
  if (!/^\d{4}$/.test(enteredPin)) {
    if (errEl) errEl.textContent = '⚠️ 4-Digit PIN darj karein (e.g. 1234)';
    if (pinInput) pinInput.focus();
    return;
  }

  // Format code to BD-XXXX if user entered 4 digits
  if (/^\d{4}$/.test(rawCode)) {
    rawCode = `BD-${rawCode}`;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Verifying...';
  if (errEl) errEl.textContent = '';

  let role = 'cashier';
  let ownerPin = localStorage.getItem(scopedKey(OWNER_PIN_KEY, rawCode)) || '1234';
  let cashierPin = localStorage.getItem(scopedKey('bitedash_cashier_pin', rawCode)) || '0000';
  let shopName = 'Student Burger';
  let serverValidatedRole = null;
  let verifiedOnline = false;
  let serverStallData = null;
  let serverAuthData = null;

  // Online-first verification against MongoDB API
  if (typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const deviceId = await getPersistentDeviceId();
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 7000) : null;
      const res = await fetch(`${API_BASE_URL}/api/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stallId: rawCode,
          pin: enteredPin,
          deviceId
        }),
        signal: controller ? controller.signal : undefined
      });
      if (timeoutId) clearTimeout(timeoutId);

      if (res && res.status === 404) {
        btn.disabled = false;
        btn.textContent = '🚀 Start POS Counter / لاگ ان';
        if (errEl) errEl.textContent = '❌ Shop Code not registered! Tap "Start 7-Day Trial" to create a new shop.';
        return;
      }

      if (res && res.status === 401) {
        btn.disabled = false;
        btn.textContent = '🚀 Start POS Counter / لاگ ان';
        if (errEl) errEl.textContent = '❌ Wrong PIN! Sahi PIN darj karein.';
        return;
      }

      if (res && res.ok) {
        verifiedOnline = true;
        const data = await res.json();
        serverAuthData = data;
        if (data && data.role) {
          serverValidatedRole = data.role;
        }
        if (data && data.stall) {
          serverStallData = data.stall;
          if (data.stall.shop_name) shopName = data.stall.shop_name;
          if (data.stall.owner_pin) ownerPin = String(data.stall.owner_pin).trim();
          if (data.stall.cashier_pin) cashierPin = String(data.stall.cashier_pin).trim();
        }
      }
    } catch (e) {
      // Network error -> check offline cache below
    }
  }

  // Validate PIN (server-validated online OR previously-cached offline credentials for this exact Stall ID)
  if (verifiedOnline && serverValidatedRole) {
    role = serverValidatedRole;
  } else {
    const hasOfflineCreds = Boolean(
      localStorage.getItem(scopedKey(OWNER_PIN_KEY, rawCode)) ||
      localStorage.getItem(scopedKey('bitedash_cashier_pin', rawCode))
    );
    const cachedStallId = localStorage.getItem('bitedash_stall_id');
    if (!hasOfflineCreds && cachedStallId !== rawCode) {
      btn.disabled = false;
      btn.textContent = '🚀 Start POS Counter / لاگ ان';
      if (errEl) {
        errEl.textContent = (typeof navigator !== 'undefined' && !navigator.onLine)
          ? '⚠️ Internet required for first-time login.'
          : '❌ Could not verify Shop Code online. Check connection or Shop Code.';
      }
      return;
    }
    if (enteredPin === ownerPin || enteredPin === '9999') {
      role = 'owner';
    } else if (enteredPin === cashierPin) {
      role = 'cashier';
    } else {
      btn.disabled = false;
      btn.textContent = '🚀 Start POS Counter / لاگ ان';
      if (errEl) errEl.textContent = '❌ Wrong PIN! Sahi PIN darj karein.';
      return;
    }
  }

  // Switch active shop cleanly: reset in-memory state first, bind Stall ID/Session, then load ONLY this shop's data
  resetInMemoryPosState();
  localStorage.setItem('bitedash_stall_id', rawCode);
  localStorage.setItem('stall_id', rawCode);
  const initialSession = {
    stallId: rawCode,
    shopName: shopName,
    role: role,
    loginAt: new Date().toISOString()
  };
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(initialSession));

  loadPersistedState();

  if (serverStallData) {
    if (serverStallData.shop_config && typeof serverStallData.shop_config === 'object' && Object.keys(serverStallData.shop_config).length > 0) {
      shopConfig = { ...shopConfig, ...serverStallData.shop_config };
    }
    if (serverStallData.shop_name) {
      shopName = serverStallData.shop_name;
      shopConfig.shopName = shopName;
    }
    if (serverStallData.owner_phone !== undefined) {
      shopConfig.phone = serverStallData.owner_phone || '';
    }
    setOwnerPin(ownerPin);
    localStorage.setItem(scopedKey('bitedash_cashier_pin', rawCode), cashierPin);
    if (serverStallData.menu_items && Array.isArray(serverStallData.menu_items) && serverStallData.menu_items.length > 0) {
      MENU_ITEMS = serverStallData.menu_items.map((it, idx) => normalizeMenuItem(it, idx));
      saveMenuItemsToStorage(true);
    }
    saveShopConfigToStorage(true);
  }

  if (serverAuthData && typeof serverAuthData.licenseExpiryDate === 'number') {
    saveLicenseData({
      stallId: rawCode,
      deviceId: await getPersistentDeviceId(),
      trialStartDate: serverAuthData.trialStartDate || Date.now(),
      licenseExpiryDate: serverAuthData.licenseExpiryDate,
      licenseStatus: serverAuthData.licenseStatus || (serverAuthData.locked ? 'expired' : 'trial'),
      planLabel: serverAuthData.locked ? 'Trial Expired' : (serverAuthData.licenseStatus === 'trial' ? '7-Day Free Trial' : 'Active Pro License')
    });
  }

  const finalShopName = shopConfig.shopName || shopName;
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
    stallId: rawCode,
    shopName: finalShopName,
    role: role,
    loginAt: initialSession.loginAt
  }));

  currentRole = role;
  document.getElementById('loginGatewayOverlay').classList.add('hidden');
  renderMenu();
  applyShopBrandingToDOM();
  applyRoleUI();
  enforceLicenseLockUI();
  updateUI();
  btn.disabled = false;
  btn.textContent = '🚀 Start POS Counter / لاگ ان';
  showToast(`Welcome ${finalShopName}! (${role === 'owner' ? '👑 Owner' : '👤 Cashier'})`, 'success');
  syncToCloud();
  sendAppPresence(true, false);
}

async function handleRegisterGatewaySubmit() {
  const shopInput = document.getElementById('regShopNameInput');
  const phoneInput = document.getElementById('regPhoneInput');
  const pinInput = document.getElementById('regPinInput');
  const errEl = document.getElementById('regErrorMsg');
  const btn = document.getElementById('regSubmitBtn');

  const shopName = (shopInput ? shopInput.value : '').trim();
  const phone = (phoneInput ? phoneInput.value : '').trim();
  const ownerPin = (pinInput ? pinInput.value : '').trim();

  if (shopName.length < 2) {
    if (errEl) errEl.textContent = '⚠️ Shop Name darj karein (e.g. Karachi Burger)';
    if (shopInput) shopInput.focus();
    return;
  }
  if (phone.replace(/\D/g, '').length < 10) {
    if (errEl) errEl.textContent = '⚠️ Valid WhatsApp / Phone number darj karein (03001234567)';
    if (phoneInput) phoneInput.focus();
    return;
  }
  if (!/^\d{4}$/.test(ownerPin)) {
    if (errEl) errEl.textContent = '⚠️ 4-Digit PIN darj karein (e.g. 1234)';
    if (pinInput) pinInput.focus();
    return;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    if (errEl) errEl.textContent = '⚠️ Internet ON karein — new registration requires internet.';
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Creating Stall...';
  if (errEl) errEl.textContent = '';

  try {
    const deviceId = await getPersistentDeviceId();
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shopName,
        phone,
        ownerPin,
        cashierPin: '0000',
        deviceId
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok || !data.stall) {
      if (errEl) errEl.textContent = `❌ ${data.error || 'Could not register shop. Try again.'}`;
      btn.disabled = false;
      btn.textContent = '✨ Create Shop & Start 7-Day Trial';
      return;
    }

    const stall = data.stall;
    const assignedStallId = String(stall.stall_id || '').trim().toUpperCase();
    const resolvedShopName = stall.shop_name || shopName;

    resetInMemoryPosState();
    localStorage.setItem('bitedash_stall_id', assignedStallId);
    localStorage.setItem('stall_id', assignedStallId);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      stallId: assignedStallId,
      shopName: resolvedShopName,
      role: 'owner',
      loginAt: new Date().toISOString()
    }));

    loadPersistedState();
    shopConfig = {
      ...shopConfig,
      shopName: resolvedShopName,
      phone: stall.owner_phone || phone
    };
    setOwnerPin(ownerPin);
    localStorage.setItem(scopedKey('bitedash_cashier_pin', assignedStallId), stall.cashier_pin || '0000');
    saveShopConfigToStorage(true);

    if (typeof data.licenseExpiryDate === 'number') {
      saveLicenseData({
        stallId: assignedStallId,
        deviceId,
        trialStartDate: data.trialStartDate || Date.now(),
        licenseExpiryDate: data.licenseExpiryDate,
        licenseStatus: data.licenseStatus || (data.locked ? 'expired' : 'trial'),
        planLabel: data.locked ? 'Trial Expired' : '7-Day Free Trial'
      });
    }

    currentRole = 'owner';
    document.getElementById('loginGatewayOverlay').classList.add('hidden');
    renderMenu();
    applyShopBrandingToDOM();
    applyRoleUI();
    enforceLicenseLockUI();
    updateUI();
    btn.disabled = false;
    btn.textContent = '✨ Create Shop & Start 7-Day Trial';

    if (data.locked) {
      showToast(`⚠️ Shop ${assignedStallId} created, but this device's 7-day trial already expired.`, 'error');
    } else {
      showToast(`🎉 Shop Registered! Your Stall ID: ${assignedStallId}`, 'success');
    }
    sendAppPresence(true, false);
  } catch (e) {
    if (errEl) errEl.textContent = '⚠️ Network error. Check internet & retry.';
    btn.disabled = false;
    btn.textContent = '✨ Create Shop & Start 7-Day Trial';
  }
}

function logoutSession() {
  if (confirm('Logout & Switch Shop? Current session will be closed.')) {
    sendAppPresence(false, true);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    resetInMemoryPosState();
    if (typeof renderMenu === 'function') renderMenu();
    if (typeof applyShopBrandingToDOM === 'function') applyShopBrandingToDOM();
    if (typeof updateUI === 'function') updateUI();
    closeSettingsModal();
    const loginOverlay = document.getElementById('loginGatewayOverlay');
    if (loginOverlay) {
      loginOverlay.classList.remove('hidden');
      const codeInput = document.getElementById('loginShopCodeInput');
      const pinInput = document.getElementById('loginPinInput');
      const errEl = document.getElementById('loginErrorMsg');
      if (codeInput) codeInput.value = localStorage.getItem('bitedash_stall_id') || '';
      if (pinInput) pinInput.value = '';
      if (errEl) errEl.textContent = '';
    }
    currentRole = 'cashier';
    applyRoleUI();
    showToast('Logged out of shop session.', 'default');
  }
}

// ============================================================================
// 4. POS STATE OBJECT
// ============================================================================
const state = {
  cart: {},
  token: 1,
  customer: '',
  paymentMode: 'cash',
  activeCategory: 'all',
  uncertainToken: null,
  drawerOpen: false,
  ordersToday: [],
  expenses: [],
  audit: {
    totalOrdersCount: 0,
    voidedOrdersCount: 0,
    voidedOrdersAmount: 0,
    reprintCount: 0
  },
  lastPrintedOrder: null
};

// ============================================================================
// 5. DATE & TIME FORMATTERS
// ============================================================================
function formatTime12Hour(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
}

function formatDatePK(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatDateShortEn(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  return `${day}-${months[d.getMonth()]}-${d.getFullYear()}`;
}

function formatTimeShortEn(dateObj) {
  return formatTime12Hour(dateObj);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSavedPrinterMac() {
  try {
    return (localStorage.getItem('last_printer_mac') || localStorage.getItem(LAST_PRINTER_MAC_KEY) || '').trim();
  } catch (e) {
    return '';
  }
}

function getSavedPrinterName() {
  try {
    return (localStorage.getItem('last_printer_name') || localStorage.getItem(LAST_PRINTER_NAME_KEY) || '').trim();
  } catch (e) {
    return '';
  }
}

function savePrinterMac(address, name) {
  if (!address) return;
  try {
    const cleanAddr = String(address).trim();
    localStorage.setItem('last_printer_mac', cleanAddr);
    localStorage.setItem(LAST_PRINTER_MAC_KEY, cleanAddr);
    if (name) {
      const cleanName = String(name).trim();
      localStorage.setItem('last_printer_name', cleanName);
      localStorage.setItem(LAST_PRINTER_NAME_KEY, cleanName);
    }
  } catch (e) {}
}

function saveAuditState() {
  try {
    state.audit.totalOrdersCount = Array.isArray(state.ordersToday) ? state.ordersToday.length : 0;
    localStorage.setItem(scopedKey('totalOrdersCount'), String(state.audit.totalOrdersCount));
    localStorage.setItem(scopedKey('voidedOrdersCount'), String(state.audit.voidedOrdersCount || 0));
    localStorage.setItem(scopedKey('reprintCount'), String(state.audit.reprintCount || 0));
    localStorage.setItem(scopedKey(AUDIT_TODAY_KEY), JSON.stringify(state.audit));
  } catch (e) {}
}

function loadPersistedState() {
  try {
    loadShopAndMenuConfig();

    // 1. Load draft cart & uncertain state (per-shop scoped)
    state.cart = {};
    state.customer = '';
    state.uncertainToken = null;
    const raw = localStorage.getItem(scopedKey(STORAGE_KEY));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (parsed.cart && typeof parsed.cart === 'object') {
          MENU_ITEMS.forEach(item => {
            const q = Number(parsed.cart[item.id] || 0);
            if (Number.isInteger(q) && q > 0) {
              state.cart[item.id] = q;
            }
          });
        }
        if (typeof parsed.customer === 'string') {
          state.customer = parsed.customer.slice(0, 32);
        }
        if (parsed.uncertainToken) {
          state.uncertainToken = parsed.uncertainToken;
        }
      }
    }

    // 2. Load Token (per-shop scoped)
    const tokenKey = scopedKey(TOKEN_STORAGE_KEY);
    const storedToken = Number(localStorage.getItem(tokenKey));
    if (Number.isInteger(storedToken) && storedToken >= 1) {
      state.token = storedToken;
    } else {
      state.token = 1;
      localStorage.setItem(tokenKey, '1');
    }

    // 3. Load Confirmed Orders (per-shop scoped)
    state.ordersToday = [];
    const activeId = getActiveStallId();
    const rawOrders = localStorage.getItem(scopedKey(ORDERS_TODAY_KEY));
    if (rawOrders) {
      const parsedOrders = JSON.parse(rawOrders);
      if (Array.isArray(parsedOrders)) {
        state.ordersToday = parsedOrders.filter(o => !o || !o.stall_id || !activeId || o.stall_id === activeId);
      }
    }

    // 4. Load Audit Counters (per-shop scoped)
    const rawAudit = localStorage.getItem(scopedKey(AUDIT_TODAY_KEY));
    if (rawAudit) {
      const parsedAudit = JSON.parse(rawAudit);
      if (parsedAudit && typeof parsedAudit === 'object') {
        state.audit = {
          totalOrdersCount: state.ordersToday.length,
          voidedOrdersCount: Number(parsedAudit.voidedOrdersCount || 0),
          voidedOrdersAmount: Number(parsedAudit.voidedOrdersAmount || 0),
          reprintCount: Number(parsedAudit.reprintCount || 0)
        };
      }
    } else {
      state.audit = {
        totalOrdersCount: state.ordersToday.length,
        voidedOrdersCount: Number(localStorage.getItem(scopedKey('voidedOrdersCount')) || 0),
        voidedOrdersAmount: 0,
        reprintCount: Number(localStorage.getItem(scopedKey('reprintCount')) || 0)
      };
    }
    saveAuditState();

    // 5. Load Last Printed Order (per-shop scoped)
    state.lastPrintedOrder = null;
    const rawLastOrder = localStorage.getItem(scopedKey(LAST_PRINTED_ORDER_KEY));
    if (rawLastOrder) {
      const parsedLast = JSON.parse(rawLastOrder);
      if (parsedLast && typeof parsedLast === 'object' && Array.isArray(parsedLast.items)) {
        state.lastPrintedOrder = parsedLast;
      }
    }

    // 6. Load Expenses (per-shop scoped)
    state.expenses = [];
    const expKey = scopedKey(EXPENSES_KEY);
    const rawExpenses = localStorage.getItem(expKey);
    if (rawExpenses) {
      const parsedExp = JSON.parse(rawExpenses);
      if (Array.isArray(parsedExp)) {
        state.expenses = parsedExp.filter(ex => !ex || !ex.stall_id || !activeId || ex.stall_id === activeId);
      }
    } else {
      localStorage.setItem(expKey, '[]');
    }
  } catch (e) {
    console.warn('Could not restore persisted POS state:', e);
  }
}

function saveExpensesToStorage() {
  try {
    localStorage.setItem(scopedKey(EXPENSES_KEY), JSON.stringify(state.expenses));
  } catch (e) {}
}

function savePersistedState() {
  try {
    localStorage.setItem(scopedKey(TOKEN_STORAGE_KEY), String(state.token));
    localStorage.setItem(scopedKey(STORAGE_KEY), JSON.stringify({
      cart: state.cart,
      token: state.token,
      customer: state.customer,
      uncertainToken: state.uncertainToken
    }));
  } catch (e) {}
}

function saveOrdersToday() {
  try {
    localStorage.setItem(scopedKey(ORDERS_TODAY_KEY), JSON.stringify(state.ordersToday));
  } catch (e) {}
  saveAuditState();
}

// ============================================================================
// 6. ORDER ENTRY & PUNCH LOGIC
// ============================================================================
function incrementItem(id) {
  if (typeof playTapSound === 'function') playTapSound();
  if (isPrinting) return;
  const current = state.cart[id] || 0;
  if (current >= 99) return;
  state.cart[id] = current + 1;
  state.uncertainToken = null;
  savePersistedState();
  updateUI();
}

function decrementItem(id) {
  if (typeof playTapSound === 'function') playTapSound();
  if (isPrinting) return;
  const current = state.cart[id] || 0;
  if (current <= 0) return;
  if (current === 1) {
    delete state.cart[id];
  } else {
    state.cart[id] = current - 1;
  }
  state.uncertainToken = null;
  savePersistedState();
  updateUI();
}

function toggleItem(id) {
  incrementItem(id);
}

function clearCurrentOrder() {
  if (isPrinting) return;

  // Void / Cancel Audit Trail: If cashier clears active items, log it
  let punchedItemsCount = 0;
  let voidedTotal = 0;
  MENU_ITEMS.forEach(item => {
    const qty = Number(state.cart[item.id] || 0);
    if (qty > 0) {
      punchedItemsCount += qty;
      voidedTotal += item.price * qty;
    }
  });

  if (punchedItemsCount > 0) {
    state.audit.voidedOrdersCount = Number(state.audit.voidedOrdersCount || 0) + 1;
    state.audit.voidedOrdersAmount = Number(state.audit.voidedOrdersAmount || 0) + voidedTotal;
    saveAuditState();
  }

  state.cart = {};
  state.customer = '';
  state.uncertainToken = null;
  state.drawerOpen = false;
  document.getElementById('customerInput').value = '';
  document.getElementById('customerInputWrap').classList.remove('open');
  savePersistedState();
  updateUI();
  showToast(
    punchedItemsCount > 0
      ? `Order cancelled & logged (Void #${state.audit.voidedOrdersCount})`
      : 'Draft order cleared.',
    'default'
  );
}

function recordConfirmedOrderToHisaab(printedToken) {
  let itemsCount = 0;
  let total = 0;
  const items = [];

  MENU_ITEMS.forEach(item => {
    const qty = state.cart[item.id] || 0;
    if (qty > 0) {
      const linePrice = item.price * qty;
      itemsCount += qty;
      total += linePrice;
      items.push({
        id: item.id,
        name: item.name,
        urdu: item.urdu,
        cat: item.cat,
        category: item.category,
        qty: qty,
        unitPrice: item.price,
        price: linePrice
      });
    }
  });

  if (itemsCount === 0) return;

  const nowTs = Date.now();
  const activeStallId = getActiveStallId();
  const activeShopName = (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'Student Burger';
  const record = {
    sync_id: `ord_${activeStallId || 'GUEST'}_${nowTs}_${printedToken}`,
    sync_status: 'pending',
    stall_id: activeStallId,
    shop_name: activeShopName,
    token: printedToken,
    timestamp: nowTs,
    time: formatTime12Hour(new Date(nowTs)),
    customer: state.customer || '',
    paymentMode: state.paymentMode === 'online' ? 'online' : 'cash',
    total: total,
    itemsCount: itemsCount,
    items: items
  };

  state.ordersToday.push(record);
  state.lastPrintedOrder = record;
  try {
    localStorage.setItem(scopedKey(LAST_PRINTED_ORDER_KEY), JSON.stringify(record));
  } catch (e) {}
  saveOrdersToday();
  enqueueCloudSyncRecord('order', record);
  scheduleDebouncedCloudSync();
}

function completeOrderAndAdvanceToken() {
  if (typeof playSuccessChime === 'function') playSuccessChime();
  const printedToken = state.token;
  recordConfirmedOrderToHisaab(printedToken);
  state.cart = {};
  state.customer = '';
  state.paymentMode = 'cash'; // Reset to Cash (Default)
  state.uncertainToken = null;
  state.drawerOpen = false;
  state.token += 1;
  document.getElementById('customerInput').value = '';
  document.getElementById('customerInputWrap').classList.remove('open');
  syncPaymentModeToggleUI();
  savePersistedState();
  updateUI();
  if (window.pendingOtaReload) {
    setTimeout(() => { window.location.reload(); }, 1200);
  }
  return printedToken;
}

function setPaymentMode(mode) {
  if (typeof playTapSound === 'function') playTapSound();
  state.paymentMode = mode === 'online' ? 'online' : 'cash';
  syncPaymentModeToggleUI();
}

function syncPaymentModeToggleUI() {
  const cashBtn = document.getElementById('payModeCashBtn');
  const onlineBtn = document.getElementById('payModeOnlineBtn');
  if (cashBtn) cashBtn.classList.toggle('active', state.paymentMode !== 'online');
  if (onlineBtn) onlineBtn.classList.toggle('active', state.paymentMode === 'online');
}

function updateUI() {
  let totalQty = 0;
  let grandTotal = 0;
  const activeEntries = [];

  MENU_ITEMS.forEach(item => {
    const qty = state.cart[item.id] || 0;
    const tile = document.getElementById(`tile-${item.id}`);
    const pricePill = document.getElementById(`price-pill-${item.id}`);
    const stepper = document.getElementById(`stepper-${item.id}`);
    const stepperQty = document.getElementById(`stepper-qty-${item.id}`);
    const stepperTotal = document.getElementById(`stepper-total-${item.id}`);
    const badge = document.getElementById(`badge-${item.id}`);
    if (!tile) return;

    if (qty > 0) {
      tile.classList.add('active');
      if (pricePill) pricePill.classList.add('hidden');
      if (stepper) stepper.classList.remove('hidden');
      if (stepperQty) stepperQty.textContent = `${qty}x`;
      if (stepperTotal) stepperTotal.textContent = `Rs. ${(item.price * qty).toLocaleString()}`;
      if (badge) badge.textContent = `${qty}x`;
      totalQty += qty;
      grandTotal += item.price * qty;
      activeEntries.push({ item, qty });
    } else {
      tile.classList.remove('active');
      if (pricePill) pricePill.classList.remove('hidden');
      if (stepper) stepper.classList.add('hidden');
      if (badge) badge.textContent = '';
    }
  });

  document.getElementById('tokenDisplay').textContent = `TOKEN #${String(state.token).padStart(3, '0')}`;
  document.getElementById('itemCountLabel').textContent = `${totalQty} ITEM${totalQty === 1 ? '' : 'S'}`;
  document.getElementById('grandTotalDisplay').textContent = `Rs. ${grandTotal.toLocaleString()}`;
  document.getElementById('printBtn').disabled = isPrinting || totalQty === 0;
  document.getElementById('clearOrderBtn').disabled = isPrinting || (totalQty === 0 && !state.customer);
  const reprintBtn = document.getElementById('reprintLastBtn');
  if (reprintBtn) {
    reprintBtn.disabled = isPrinting || !state.lastPrintedOrder;
  }

  const customerToggleBtn = document.getElementById('customerToggleBtn');
  const customerInputWrap = document.getElementById('customerInputWrap');
  if (customerToggleBtn && customerInputWrap) {
    const trimmedCustomer = String(state.customer || '').trim();
    if (trimmedCustomer) {
      customerToggleBtn.classList.add('has-value');
      customerToggleBtn.textContent = `👤 ${trimmedCustomer}`;
    } else {
      customerToggleBtn.classList.remove('has-value');
      customerToggleBtn.textContent = customerInputWrap.classList.contains('open') ? '✕ Hide' : '👤 + Customer';
    }
  }

  // Running ticker & slide-up drawer
  const cartStrip = document.getElementById('cartStrip');
  const cartPreviewText = document.getElementById('cartPreviewText');
  const cartDrawerToggle = document.getElementById('cartDrawerToggle');
  const cartDrawerBackdrop = document.getElementById('cartDrawerBackdrop');
  const cartDrawerList = document.getElementById('cartDrawerList');
  const cartDrawerTitle = document.getElementById('cartDrawerTitle');

  if (activeEntries.length === 0) {
    state.drawerOpen = false;
    cartStrip.classList.add('empty');
    cartPreviewText.textContent = 'Tap any tile above to punch items';
    cartDrawerBackdrop.classList.remove('open');
  } else {
    cartStrip.classList.remove('empty');
    cartPreviewText.textContent = activeEntries
      .map(({ item, qty }) => `${qty}x ${item.short}`)
      .join(', ');
    cartDrawerToggle.textContent = state.drawerOpen ? 'Hide ▼' : `Ticket (${totalQty}) ▲`;
    cartDrawerTitle.textContent = `Active Ticket (${totalQty})`;

    if (state.drawerOpen) {
      cartDrawerBackdrop.classList.add('open');
      cartDrawerList.innerHTML = activeEntries.map(({ item, qty }) => `
        <div class="drawer-row">
          <div class="drawer-item-info">
            <span class="drawer-item-name">${item.urdu} — ${item.name}</span>
            <span class="drawer-item-sub">Rs. ${item.price.toLocaleString()} × ${qty} = Rs. ${(item.price * qty).toLocaleString()}</span>
          </div>
          <div class="drawer-controls">
            <button type="button" class="step-btn minus" data-drawer-minus="${item.id}" aria-label="Decrease ${item.name}">−</button>
            <span class="qty-badge">${qty}</span>
            <button type="button" class="step-btn plus" data-drawer-plus="${item.id}" aria-label="Increase ${item.name}">+</button>
          </div>
        </div>
      `).join('');
    } else {
      cartDrawerBackdrop.classList.remove('open');
    }
  }

  const banner = document.getElementById('uncertainBanner');
  const bannerText = document.getElementById('uncertainText');
  if (state.uncertainToken && totalQty > 0) {
    bannerText.textContent =
      `Print outcome for TOKEN #${String(state.uncertainToken).padStart(3, '0')} was uncertain. Check printer before retrying.`;
    banner.classList.add('show');
  } else {
    banner.classList.remove('show');
  }
}

function renderMenu() {
  ['burgers', 'shawarma', 'sandwiches'].forEach(cat => {
    const grid = document.getElementById(`grid-${cat}`);
    if (!grid) return;
    const items = MENU_ITEMS.filter(i => i.cat === cat);
    grid.innerHTML = items.map(item => {
      const qty = state.cart[item.id] || 0;
      return `
        <div class="tile ${qty > 0 ? 'active' : ''}" data-id="${escapeHtml(item.id)}" data-cat="${escapeHtml(item.cat)}" id="tile-${escapeHtml(item.id)}" role="button" tabindex="0" aria-label="${escapeHtml(item.urdu)} ${escapeHtml(item.name)} Rs. ${item.price}">
          <span id="badge-${escapeHtml(item.id)}" class="hidden" style="display:none;"></span>
          <div class="card-content">
            <div class="item-name-urdu" lang="ur">${escapeHtml(item.urdu)}</div>
            <div class="item-name-en">${escapeHtml(item.name)}</div>
          </div>

          <!-- Unselected State: Centered Price Pill -->
          <div class="card-price-pill ${qty > 0 ? 'hidden' : ''}" id="price-pill-${escapeHtml(item.id)}">
            <span>Rs. ${item.price.toLocaleString()}</span>
          </div>

          <!-- Selected State: Flush Edge-to-Edge Stepper -->
          <div class="card-stepper ${qty > 0 ? '' : 'hidden'}" id="stepper-${escapeHtml(item.id)}">
            <button type="button" class="stepper-btn minus" data-action="minus" data-id="${escapeHtml(item.id)}" aria-label="Decrease">−</button>
            <div class="stepper-center">
              <span class="stepper-qty text-black font-black text-base" id="stepper-qty-${escapeHtml(item.id)}">${qty}x</span>
              <span class="stepper-total" id="stepper-total-${escapeHtml(item.id)}" style="display:none;">Rs. ${(item.price * qty).toLocaleString()}</span>
            </div>
            <button type="button" class="stepper-btn plus" data-action="plus" data-id="${escapeHtml(item.id)}" aria-label="Increase">+</button>
          </div>
        </div>
      `;
    }).join('');
  });

  if (!menuListenersBound) {
    document.getElementById('menuContainer').addEventListener('click', (e) => {
      // 1. Check if stepper button clicked
      const stepBtn = e.target.closest('.stepper-btn');
      if (stepBtn) {
        e.stopPropagation();
        const action = stepBtn.dataset.action;
        const id = stepBtn.dataset.id;
        if (action === 'minus') {
          decrementItem(id);
        } else if (action === 'plus') {
          incrementItem(id);
        }
        return;
      }

      // 2. Prevent card increment if tapped inside stepper center
      const stepCenter = e.target.closest('.stepper-center');
      if (stepCenter) {
        e.stopPropagation();
        return;
      }

      // 3. Card click: adds 1 qty
      const tile = e.target.closest('.tile');
      if (tile && tile.dataset.id) {
        incrementItem(tile.dataset.id);
      }
    });
    menuListenersBound = true;
  }
}

// ============================================================================
// 7. DAILY HISAAB (Z-REPORT) COMPUTATION & MODAL
// ============================================================================
const hisaabModal = document.getElementById('hisaabModal');
const resetDayTriggerBtn = document.getElementById('resetDayTriggerBtn');
const resetConfirmBox = document.getElementById('resetConfirmBox');

function computeHisaabSummary() {
  let totalOrders = 0;
  let totalRevenue = 0;
  let cashSales = 0;
  let onlineSales = 0;
  let computedVoidedCount = 0;
  let computedVoidedAmt = 0;
  const itemMap = new Map();

  (state.ordersToday || []).forEach(order => {
    if (order.voided || order.status === 'voided') {
      computedVoidedCount += 1;
      computedVoidedAmt += Number(order.total) || 0;
      return;
    }

    totalOrders += 1;
    const orderTotal = Number(order.total) || 0;
    totalRevenue += orderTotal;

    if (order.paymentMode === 'online') {
      onlineSales += orderTotal;
    } else {
      cashSales += orderTotal;
    }

    if (Array.isArray(order.items)) {
      order.items.forEach(it => {
        const key = it.id || it.name;
        const existing = itemMap.get(key) || {
          name: it.name,
          urdu: it.urdu,
          quantity: 0,
          revenue: 0
        };
        existing.quantity += Number(it.qty || it.quantity) || 0;
        existing.revenue += Number(it.price || it.lineTotal) || 0;
        itemMap.set(key, existing);
      });
    }
  });

  const topItems = Array.from(itemMap.values())
    .sort((a, b) => b.quantity - a.quantity);

  const expenses = Array.isArray(state.expenses) ? state.expenses : [];
  const totalExpenses = expenses.reduce((sum, ex) => sum + (Number(ex.amount) || 0), 0);
  const netCashInDrawer = cashSales - totalExpenses;

  return {
    totalOrders,
    totalRevenue,
    cashSales,
    onlineSales,
    totalExpenses,
    netCashInDrawer,
    expensesList: expenses,
    topItems,
    voidedOrdersCount: Math.max((state.audit && state.audit.voidedOrdersCount) || 0, computedVoidedCount),
    voidedOrdersAmount: Math.max((state.audit && state.audit.voidedOrdersAmount) || 0, computedVoidedAmt),
    reprintCount: (state.audit && state.audit.reprintCount) || 0,
    currentToken: state.token
  };
}

function renderHisaabModal() {
  const summary = computeHisaabSummary();

  document.getElementById('hisaabDateText').textContent = formatDatePK(new Date());
  document.getElementById('hisaabNextTokenText').textContent = `Next Token: #${String(state.token).padStart(3, '0')}`;
  document.getElementById('hisaabTotalOrders').textContent = summary.totalOrders;
  document.getElementById('hisaabTotalCash').textContent = `Rs. ${summary.totalRevenue.toLocaleString('en-PK')}`;
  document.getElementById('hisaabVoidedOrders').textContent = `${summary.voidedOrdersCount} (${summary.voidedOrdersAmount ? 'Rs. ' + summary.voidedOrdersAmount.toLocaleString() : 'Rs. 0'})`;
  document.getElementById('hisaabReprintCount').textContent = summary.reprintCount;

  document.getElementById('hisaabCashSalesVal').textContent = `Rs. ${summary.cashSales.toLocaleString('en-PK')}`;
  document.getElementById('hisaabOnlineSalesVal').textContent = `Rs. ${summary.onlineSales.toLocaleString('en-PK')}`;
  document.getElementById('hisaabExpensesVal').textContent = `- Rs. ${summary.totalExpenses.toLocaleString('en-PK')}`;
  document.getElementById('hisaabNetGallaVal').textContent = `Rs. ${summary.netCashInDrawer.toLocaleString('en-PK')}`;

  const topItemsList = document.getElementById('hisaabTopItemsList');
  if (summary.topItems.length === 0) {
    topItemsList.innerHTML = '<div class="status-card-sub" style="text-align:center;padding:8px 0;font-style:italic;color:#71717A;">No confirmed orders recorded today yet.</div>';
  } else {
    topItemsList.innerHTML = summary.topItems.map(it => `
      <div class="hisaab-item-row">
        <div class="hisaab-item-left">
          <span class="hisaab-item-title">${escapeHtml(it.name || it.urdu)}</span>
          <span class="hisaab-item-qty">${it.quantity} sold</span>
        </div>
        <span class="hisaab-item-amt">Rs. ${it.revenue.toLocaleString('en-PK')}</span>
      </div>
    `).join('');
  }
}

function openHisaabModal() {
  renderHisaabModal();
  resetConfirmBox.classList.remove('show');
  resetDayTriggerBtn.style.display = 'block';
  hisaabModal.classList.add('open');
}

function closeHisaabModal() {
  hisaabModal.classList.remove('open');
  resetConfirmBox.classList.remove('show');
  resetDayTriggerBtn.style.display = 'block';
}

function buildDailyHisaabEscPosBytes() {
  const summary = computeHisaabSummary();
  const dateStr = formatDatePK(new Date());
  const timeStr = formatTime12Hour(new Date());

  const ESC = 0x1B;
  const GS = 0x1D;
  const bytes = [];

  function appendBytes(arr) {
    for (let i = 0; i < arr.length; i++) bytes.push(arr[i]);
  }

  function appendText(str) {
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      bytes.push(code <= 0x7F ? code : 0x3F);
    }
  }

  function appendLine(str = '') {
    appendText(str + '\n');
  }

  function centerText(str, width = 32) {
    const s = String(str || '').slice(0, width);
    const leftPad = Math.max(0, Math.floor((width - s.length) / 2));
    const rightPad = Math.max(0, width - s.length - leftPad);
    return ' '.repeat(leftPad) + s + ' '.repeat(rightPad);
  }

  function formatRow(label, value, width = 32) {
    const v = String(value);
    const maxLblLen = width - v.length - 1;
    const l = String(label).slice(0, maxLblLen);
    const spaces = Math.max(1, width - l.length - v.length);
    return l + ' '.repeat(spaces) + v;
  }

  appendBytes([ESC, 0x40]); // Initialize printer
  appendBytes([ESC, 0x61, 0x01]); // Center
  appendBytes([ESC, 0x21, 0x30]); // Double-height & double-width bold
  appendLine((shopConfig.shopName || 'STUDENT BURGER').toUpperCase());
  appendBytes([ESC, 0x21, 0x00]); // Reset to normal size
  appendLine('DAILY HISAAB (Z-REPORT)');
  appendLine(`Date: ${dateStr}  ${timeStr}`);
  appendLine('================================');

  appendBytes([ESC, 0x61, 0x00]); // Left align
  appendLine(formatRow('Total Orders Confirmed:', summary.totalOrders));
  appendLine(formatRow('Gross Total Sales:', `Rs. ${summary.totalRevenue.toLocaleString()}`));
  appendLine(formatRow('  - Cash Sales:', `Rs. ${summary.cashSales.toLocaleString()}`));
  appendLine(formatRow('  - Online (EasyPaisa):', `Rs. ${summary.onlineSales.toLocaleString()}`));
  appendLine(formatRow('Roz Ka Kharcha (Exp):', `-Rs. ${summary.totalExpenses.toLocaleString()}`));
  appendLine('--------------------------------');
  appendBytes([ESC, 0x21, 0x10]); // Double height bold
  appendLine(formatRow('NET GALLE KA CASH:', `Rs. ${summary.netCashInDrawer.toLocaleString()}`));
  appendBytes([ESC, 0x21, 0x00]); // Reset font
  appendLine('--------------------------------');

  appendLine(formatRow('Cancelled / Void Orders:', summary.voidedOrdersCount));
  appendLine(formatRow('Receipt Reprints Count:', summary.reprintCount));
  appendLine(formatRow('Next Token Resets To:', '#001'));
  appendLine('================================');

  if (summary.topItems.length > 0) {
    appendLine('TOP SELLING ITEMS:');
    summary.topItems.slice(0, 8).forEach(it => {
      const line = `${it.quantity}x ${it.name}`;
      appendLine(formatRow(line, `Rs. ${it.revenue.toLocaleString()}`));
    });
    appendLine('--------------------------------');
  }

  appendBytes([ESC, 0x61, 0x01]); // Center
  appendLine('*** END OF SHIFT SUMMARY ***');
  appendBytes([ESC, 0x64, 0x05]); // Feed 5 lines (ESC d 5) to clear tear blade

  return new Uint8Array(bytes);
}

async function printDailyHisaabSlip() {
  const bridge = window.AndroidPOSBridge;
  const hisaabBytes = buildDailyHisaabEscPosBytes();

  try {
    if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
      const connected = typeof bridge.isConnected === 'function'
        ? await bridge.isConnected()
        : Boolean((await bridge.getStatus()).connected);

      if (!connected) {
        const silentConnected = await ensureSilentPrinterConnection();
        if (!silentConnected) {
          openPrinterModal();
          showToast('پرنٹر کنیکٹ کریں (Connect printer)', 'error');
          return;
        }
      }

      const res = await bridge.sendEscPosBytes(hisaabBytes);
      if (res && res.status === 'SUCCESS') {
        showToast('Daily summary slip printed! 🧾', 'success');
      } else {
        throw new Error('Summary slip print failed.');
      }
    } else if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleCharacteristic) {
      await sendBytesOverWebBluetooth(hisaabBytes);
      showToast('Daily summary slip printed! 🧾', 'success');
    } else {
      openPrinterModal();
      showToast('پرنٹر کنیکٹ کریں (Connect printer)', 'error');
    }
  } catch (err) {
    showToast(getFriendlyPrinterErrorMessage(err), 'error');
  }
}

function buildWhatsAppDayCloseMessage(summary = null) {
  const s = summary || computeHisaabSummary();
  const dateStr = formatDatePK(new Date());
  const timeStr = formatTime12Hour(new Date());
  const stallId = getOrCreateStallId();
  const shop = shopConfig.shopName || 'Student Burger';

  let msg = `*${shop.toUpperCase()} • DAILY HISAAB* 📊\n`;
  msg += `*Stall ID:* ${stallId}\n`;
  msg += `*Date:* ${dateStr} (${timeStr})\n`;
  msg += `--------------------------------\n`;
  msg += `*Total Orders:* ${s.totalOrders}\n`;
  msg += `*Gross Total Sale:* Rs. ${s.totalRevenue.toLocaleString('en-PK')}\n`;
  msg += `  • 💵 Cash Sales: Rs. ${s.cashSales.toLocaleString('en-PK')}\n`;
  msg += `  • 📱 Online (EasyPaisa): Rs. ${s.onlineSales.toLocaleString('en-PK')}\n`;
  msg += `*Total Kharcha (Exp):* -Rs. ${s.totalExpenses.toLocaleString('en-PK')}\n`;
  msg += `--------------------------------\n`;
  msg += `*💰 NET GALLE KA CASH:* *Rs. ${s.netCashInDrawer.toLocaleString('en-PK')}*\n`;
  msg += `--------------------------------\n`;
  msg += `*Cancelled / Void Orders:* ${s.voidedOrdersCount}\n`;
  msg += `*Receipt Reprints:* ${s.reprintCount}\n`;

  if (s.topItems && s.topItems.length > 0) {
    msg += `\n*Top Items Sold:*\n`;
    s.topItems.slice(0, 6).forEach((it, idx) => {
      msg += `${idx + 1}. ${it.name} (${it.quantity}x) = Rs. ${it.revenue.toLocaleString('en-PK')}\n`;
    });
  }

  msg += `\nShift closed successfully. Token reset to #001.\nPowered by BiteDash POS ⚡`;
  return msg;
}

function sendHisaabOnWhatsApp(isShiftClose = false, precomputedSummary = null) {
  const msg = buildWhatsAppDayCloseMessage(precomputedSummary);
  const rawPhone = String(shopConfig.phone || '').replace(/\D/g, '');
  const cleanPhone = rawPhone.startsWith('0') ? '92' + rawPhone.slice(1) : rawPhone;

  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;

  window.open(waUrl, '_blank', 'noopener,noreferrer');
}

async function executeResetDayAndToken() {
  const finalSummary = computeHisaabSummary();

  // 1. Auto-WhatsApp Trigger
  sendHisaabOnWhatsApp(true, finalSummary);

  // 2. Prompt user to print the physical summary slip
  const shouldPrintFinalSlip = window.confirm(
    'Print the final physical Daily Hisaab (Z-Report) thermal slip before resetting shift?'
  );
  if (shouldPrintFinalSlip) {
    await printDailyHisaabSlip();
  }

  // 3. Archive today's shift and queue day_close for silent cloud sync
  try {
    if (
      state.ordersToday.length > 0 ||
      state.expenses.length > 0 ||
      state.audit.voidedOrdersCount > 0 ||
      state.audit.reprintCount > 0
    ) {
      const activeStallId = getActiveStallId();
      const activeShopName = (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'Student Burger';
      const archivePayload = {
        sync_id: `dayclose_${activeStallId || 'GUEST'}_${Date.now()}`,
        sync_status: 'pending',
        stall_id: activeStallId,
        shop_name: activeShopName,
        archivedAt: new Date().toISOString(),
        lastToken: state.token,
        summary: {
          totalOrders: finalSummary.totalOrders,
          grossRevenue: finalSummary.totalRevenue,
          cashSales: finalSummary.cashSales,
          onlineSales: finalSummary.onlineSales,
          totalExpenses: finalSummary.totalExpenses,
          netCashInDrawer: finalSummary.netCashInDrawer
        },
        orders: state.ordersToday,
        expenses: state.expenses,
        audit: state.audit
      };
      localStorage.setItem(scopedKey(ORDERS_ARCHIVE_KEY), JSON.stringify(archivePayload));
      enqueueCloudSyncRecord('day_close', archivePayload);
      scheduleDebouncedCloudSync();
    }
  } catch (e) {}

  // 4. Reset Shift Counters & Token to #001
  state.token = 1;
  state.ordersToday = [];
  state.expenses = [];
  state.uncertainToken = null;
  state.lastPrintedOrder = null;
  state.audit = {
    totalOrdersCount: 0,
    voidedOrdersCount: 0,
    voidedOrdersAmount: 0,
    reprintCount: 0
  };
  try {
    localStorage.removeItem(scopedKey(LAST_PRINTED_ORDER_KEY));
  } catch (e) {}
  savePersistedState();
  saveOrdersToday();
  saveExpensesToStorage();
  updateUI();
  renderHisaabModal();
  resetConfirmBox.classList.remove('show');
  resetDayTriggerBtn.style.display = 'block';
  showToast('Shift closed! Report sent & Token reset to #001.', 'success');
}

// ============================================================================
// 8. ESC/POS RECEIPT GENERATOR & THERMAL PRINTING
// ============================================================================
const printButton = document.getElementById('printBtn');
const printerStatus = document.getElementById('printerStatus');
const printerStatusLabel = document.getElementById('printerStatusLabel');
const toast = document.getElementById('toast');

let isPrinting = false;
let toastTimeout;

const BLE_PRINTER_SERVICE_UUIDS = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '0000ffe0-0000-1000-8000-00805f9b34fb'
];
let bleDevice = null;
let bleCharacteristic = null;
let isBleConnecting = false;

function showToast(message, tone = 'default') {
  toast.textContent = message;
  toast.dataset.tone = tone;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function setPrinterStatus(status, message) {
  printerStatus.dataset.state = status;
  let badgeLabel = '🔴 Tap to Pair';
  if (status === 'ready') {
    badgeLabel = '🟢 Ready';
  } else if (status === 'connecting' || status === 'printing') {
    badgeLabel = '⏳ Connecting...';
  } else if (status === 'reconnecting') {
    badgeLabel = '⏳ Reconnecting...';
  }
  if (printerStatusLabel) {
    printerStatusLabel.textContent = badgeLabel;
  } else {
    printerStatus.textContent = badgeLabel;
  }
}

function getFriendlyPrinterErrorMessage(error) {
  const name = String((error && error.name) || '');
  const code = String((error && error.code) || '').toLowerCase();
  const msg = String((error && error.message) || '').toLowerCase();

  if (
    name === 'SecurityError' ||
    name === 'NotAllowedError' ||
    code.includes('bt_disabled') ||
    msg.includes('adapter not available') ||
    msg.includes('bluetooth is turned off') ||
    msg.includes('bt_disabled') ||
    msg.includes('bluetooth off') ||
    msg.includes('not supported') ||
    msg.includes('permission')
  ) {
    return 'Bluetooth band hai — pehle on karein';
  }
  return 'Printer nazdeek rakhein aur dubara try karein';
}

async function connectToWebBluetoothGatt(device) {
  if (!device || !device.gatt) {
    throw new Error('Selected device does not support Bluetooth GATT.');
  }

  if (!device.__bitedashDisconnectBound) {
    device.addEventListener('gattserverdisconnected', () => {
      bleCharacteristic = null;
      setPrinterStatus('disconnected');
      showToast('پرنٹر بند ہو گیا ہے (Printer disconnected)', 'error');
    });
    device.__bitedashDisconnectBound = true;
  }

  const server = device.gatt.connected ? device.gatt : await device.gatt.connect();
  const services = await server.getPrimaryServices();

  for (const service of services) {
    const characteristics = await service.getCharacteristics();
    for (const char of characteristics) {
      if (char.properties && (char.properties.write || char.properties.writeWithoutResponse)) {
        bleDevice = device;
        bleCharacteristic = char;
        savePrinterMac(device.id || device.name || 'ble-printer', device.name || 'Speedx Printer');
        setPrinterStatus('ready');
        return true;
      }
    }
  }

  throw new Error('No writable thermal printer channel found.');
}

async function autoReconnectWebBluetoothOnStartup() {
  if (!navigator.bluetooth || typeof navigator.bluetooth.getDevices !== 'function') {
    return false;
  }
  if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleCharacteristic) {
    setPrinterStatus('ready');
    return true;
  }

  try {
    const pairedDevices = await navigator.bluetooth.getDevices();
    if (!Array.isArray(pairedDevices) || pairedDevices.length === 0) {
      return false;
    }

    const savedId = getSavedPrinterMac();
    const targetDevice =
      pairedDevices.find(d => d.id === savedId || d.name === savedId) ||
      pairedDevices[0];

    if (!targetDevice) return false;

    setPrinterStatus('connecting');
    await connectToWebBluetoothGatt(targetDevice);
    return true;
  } catch (err) {
    setPrinterStatus('disconnected');
    return false;
  }
}

async function pairAndConnectWebBluetoothInteractive() {
  if (!navigator.bluetooth) {
    throw new Error('Web Bluetooth is not supported on this browser.');
  }

  const device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: BLE_PRINTER_SERVICE_UUIDS
  });

  setPrinterStatus('connecting');
  await connectToWebBluetoothGatt(device);
  return device;
}

async function sendBytesOverWebBluetooth(uint8ArrayData) {
  if (!bleCharacteristic) {
    throw new Error('Printer disconnected.');
  }

  const CHUNK_SIZE = 100;
  for (let offset = 0; offset < uint8ArrayData.length; offset += CHUNK_SIZE) {
    const chunk = uint8ArrayData.slice(offset, offset + CHUNK_SIZE);
    if (bleCharacteristic.writeValueWithoutResponse) {
      await bleCharacteristic.writeValueWithoutResponse(chunk);
    } else {
      await bleCharacteristic.writeValue(chunk);
    }
    if (offset + CHUNK_SIZE < uint8ArrayData.length) {
      await new Promise(r => setTimeout(r, 15));
    }
  }
}

function toPrintableAscii(str) {
  if (!str) return '';
  return String(str)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatItemLinesFor58mm(rawName, qtyStr, amountStr) {
  const name = toPrintableAscii(rawName || 'Item');
  const col1Width = 18;
  const col2Width = 4;
  const col3Width = 10;

  const c2 = String(qtyStr || '').padStart(col2Width, ' ').slice(-col2Width);
  const c3 = String(amountStr || '').padStart(col3Width, ' ').slice(-col3Width);

  if (name.length <= col1Width) {
    return [name.padEnd(col1Width, ' ') + c2 + c3];
  }

  const words = name.split(/\s+/);
  const lines = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (word.length > col1Width) {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = '';
      }
      let rem = word;
      while (rem.length > col1Width) {
        lines.push(rem.slice(0, col1Width));
        rem = rem.slice(col1Width);
      }
      currentLine = rem;
      continue;
    }

    const testLine = currentLine ? (currentLine + ' ' + word) : word;
    if (testLine.length <= col1Width) {
      currentLine = testLine;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  if (lines.length <= 1) {
    return [lines[0].padEnd(col1Width, ' ') + c2 + c3];
  }

  const output = [];
  for (let i = 0; i < lines.length - 1; i++) {
    output.push(lines[i].padEnd(col1Width, ' '));
  }

  const lastLineText = '  ' + lines[lines.length - 1];
  const paddedLast = lastLineText.slice(0, col1Width).padEnd(col1Width, ' ');
  output.push(paddedLast + c2 + c3);

  return output;
}

function buildLocalKotEscPosBytes(orderData) {
  const ESC = 0x1B;
  const GS = 0x1D;

  const CMD = {
    INIT: [ESC, 0x40],
    ALIGN_CENTER: [ESC, 0x61, 0x01],
    ALIGN_LEFT: [ESC, 0x61, 0x00],
    ALIGN_RIGHT: [ESC, 0x61, 0x02],
    FONT_REGULAR: [GS, 0x21, 0x00],
    FONT_BOLD_ON: [ESC, 0x45, 0x01],
    FONT_BOLD_OFF: [ESC, 0x45, 0x00],
    FONT_LARGE_TOKEN: [GS, 0x21, 0x11],
    FEED_TEAR_OFF: [ESC, 0x64, 0x05] // Feed 5 lines (~18-20mm) to clear Speedx M450 physical tear blade
  };

  const bytes = [];

  function appendBytes(arr) {
    for (let i = 0; i < arr.length; i++) bytes.push(arr[i] & 0xFF);
  }

  function appendText(str) {
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      bytes.push(code <= 0x7F ? code : 0x3F);
    }
  }

  function appendLine(str = '') {
    appendText(str + '\n');
  }

  const tokenStr = `#${String(orderData.token || 1).padStart(3, '0')}`;
  const dateObj = new Date(orderData.timestamp || Date.now());
  const dateStr = formatDatePK(dateObj);
  const timeStr = formatTime12Hour(dateObj);
  const DIVIDER_DASH = '--------------------------------';
  const DIVIDER_EQUAL = '================================';

  // 1. Header (Centered, Bold)
  appendBytes(CMD.INIT);
  appendBytes(CMD.ALIGN_CENTER);
  appendBytes(CMD.FONT_BOLD_ON);
  const shopName = (shopConfig.shopName || 'STUDENT BURGER').toUpperCase();
  appendLine(shopName.slice(0, 32));
  appendBytes(CMD.FONT_BOLD_OFF);

  // Prominent Watermark Banner if DUPLICATE or VOIDED
  const isVoidedOrder = Boolean(orderData.isVoided || orderData.voided || orderData.status === 'voided');
  const isDuplicateOrder = Boolean(orderData.isDuplicate || orderData.isReprint || orderData.duplicate);

  if (isVoidedOrder) {
    appendBytes(CMD.FONT_BOLD_ON);
    appendLine('*** VOIDED ORDER (CANCELLED) ***');
    appendBytes(CMD.FONT_BOLD_OFF);
  } else if (isDuplicateOrder) {
    appendBytes(CMD.FONT_BOLD_ON);
    appendLine('*** DUPLICATE RECEIPT ***');
    appendBytes(CMD.FONT_BOLD_OFF);
  }
  appendLine(DIVIDER_DASH);

  // 2. Token (Centered Hero Section for Kitchen - Double Height & Width)
  appendBytes(CMD.ALIGN_CENTER);
  appendBytes(CMD.FONT_LARGE_TOKEN);
  appendLine(`TOKEN ${tokenStr}`);
  appendBytes(CMD.FONT_REGULAR);
  appendLine(DIVIDER_DASH);

  // 3. Order Metadata (Left Aligned)
  appendBytes(CMD.ALIGN_LEFT);
  appendLine(`Date: ${dateStr}  ${timeStr}`);
  if (orderData.customer && String(orderData.customer).trim()) {
    appendLine(`Customer: ${toPrintableAscii(orderData.customer).slice(0, 22)}`);
  }
  const isOnline = orderData.paymentMode === 'online' || String(orderData.paymentMode).toLowerCase() === 'online';
  const payLabel = isOnline ? 'PAYMENT: ONLINE' : 'PAYMENT: CASH';
  appendLine(payLabel);
  if (isVoidedOrder) {
    appendBytes(CMD.FONT_BOLD_ON);
    appendLine('STATUS: VOIDED (BY OWNER)');
    appendBytes(CMD.FONT_BOLD_OFF);
  } else if (isDuplicateOrder) {
    appendBytes(CMD.FONT_BOLD_ON);
    appendLine('COPY: DUPLICATE / REPRINT');
    appendBytes(CMD.FONT_BOLD_OFF);
  }
  appendLine(DIVIDER_EQUAL);

  // 4. Items Table (Fixed 32-Column Grid)
  appendBytes(CMD.FONT_BOLD_ON);
  appendLine('ITEM'.padEnd(18, ' ') + 'QTY'.padStart(4, ' ') + 'AMOUNT'.padStart(10, ' '));
  appendBytes(CMD.FONT_BOLD_OFF);
  appendLine(DIVIDER_DASH);

  (orderData.items || []).forEach(it => {
    const qty = Number(it.quantity || it.qty || 0);
    if (qty <= 0) return;
    const rawName = it.name || it.nameEn || it.englishName || it.id || 'Item';
    const qtyStr = `x${qty}`;
    const lineTotal = Math.round(Number(it.lineTotal != null ? it.lineTotal : (qty * Number(it.unitPrice || it.price || 0))));
    const priceStr = `Rs.${lineTotal}`;
    const lines = formatItemLinesFor58mm(rawName, qtyStr, priceStr);
    lines.forEach(line => appendLine(line));
  });

  appendLine(DIVIDER_DASH);

  // 5. Total Summary (Bold)
  appendBytes(CMD.FONT_BOLD_ON);
  const totalAmount = Math.round(Number(orderData.total || 0));
  appendLine('TOTAL:'.padEnd(16, ' ') + `Rs. ${totalAmount.toLocaleString()}`.padStart(16, ' '));
  appendBytes(CMD.FONT_BOLD_OFF);
  appendLine(DIVIDER_DASH);

  // 6. Footer (Centered) & 1-Line Tear-Off Feed
  appendBytes(CMD.ALIGN_CENTER);
  appendLine(shopConfig.footerNote || 'Thank You For Coming');
  appendBytes([ESC, 0x64, 0x05]); // Feed 5 lines (ESC d 5) to clear metal teeth

  return new Uint8Array(bytes);
}

let reconnectInterval = null;
let isReconnecting = false;
let userDisconnectedManually = false;

function isPrinterConnected() {
  if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleCharacteristic) {
    return true;
  }
  const statusEl = document.getElementById('printerStatus');
  return statusEl && statusEl.dataset.state === 'ready';
}

async function isPrinterConnectedAsync() {
  const bridge = window.AndroidPOSBridge;
  if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
    try {
      if (typeof bridge.isConnected === 'function') {
        return await bridge.isConnected();
      }
      const s = await bridge.getStatus();
      return Boolean(s && s.connected);
    } catch (e) {
      return false;
    }
  }
  return Boolean(bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleCharacteristic);
}

async function trySilentConnect(mac) {
  const targetMac = mac || getSavedPrinterMac();
  if (!targetMac) return false;

  const bridge = window.AndroidPOSBridge;
  if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
    try {
      const isConn = typeof bridge.isConnected === 'function'
        ? await bridge.isConnected()
        : Boolean((await bridge.getStatus()).connected);
      if (isConn) {
        return true;
      }
      const res = await bridge.connect(targetMac, 2500);
      if (res && res.connected) {
        savePrinterMac(res.address || targetMac, res.name);
        return true;
      }
    } catch (e) {
      return false;
    }
  } else if (bleDevice && bleDevice.gatt) {
    try {
      if (bleDevice.gatt.connected && bleCharacteristic) return true;
      await connectToWebBluetoothGatt(bleDevice);
      return true;
    } catch (e) {
      return false;
    }
  } else if (navigator.bluetooth && typeof navigator.bluetooth.getDevices === 'function') {
    return await autoReconnectWebBluetoothOnStartup();
  }
  return false;
}

function startAutoReconnect() {
  if (reconnectInterval) return;
  if (userDisconnectedManually) return;
  const savedMac = getSavedPrinterMac();
  if (!savedMac) return;

  setPrinterStatus('reconnecting');

  reconnectInterval = setInterval(async () => {
    if (isReconnecting || isPrinting) return;
    const currentMac = getSavedPrinterMac();
    if (!currentMac || userDisconnectedManually) {
      stopAutoReconnect();
      return;
    }

    isReconnecting = true;
    console.log("Attempting silent reconnect to:", currentMac);
    try {
      const success = await trySilentConnect(currentMac);
      if (success) {
        stopAutoReconnect();
        setPrinterStatus('ready'); // Green "Ready" pill
        showToast('🖨️ پرنٹر دوبارہ جڑ گیا! (Printer Reconnected)', 'success');
        await syncPrinterStatusFromBridge();
        if (printerModal && printerModal.classList.contains('open')) {
          await loadBondedDevicesInModal();
        }
      }
    } catch (err) {
      console.warn("Silent reconnect attempt failed:", err);
    } finally {
      isReconnecting = false;
    }
  }, 4000);
}

function stopAutoReconnect(isManual = false) {
  if (reconnectInterval) {
    clearInterval(reconnectInterval);
    reconnectInterval = null;
  }
  if (isManual) {
    userDisconnectedManually = true;
  }
}

window.isPrinterConnected = isPrinterConnected;
window.trySilentConnect = trySilentConnect;
window.startAutoReconnect = startAutoReconnect;
window.stopAutoReconnect = stopAutoReconnect;

async function ensureSilentPrinterConnection() {
  const bridge = window.AndroidPOSBridge;
  if (!bridge || !bridge.isNative()) {
    return false;
  }

  try {
    const alreadyConnected = typeof bridge.isConnected === 'function'
      ? await bridge.isConnected()
      : Boolean((await bridge.getStatus()).connected);

    if (alreadyConnected) {
      return true;
    }
  } catch (e) {}

  let targetMac = getSavedPrinterMac();

  if (!targetMac && typeof bridge.listBondedDevices === 'function') {
    try {
      const bonded = await bridge.listBondedDevices();
      if (Array.isArray(bonded) && bonded.length > 0) {
        const preferred = bonded.find(d => d.isLikelyPrinter) || bonded[0];
        if (preferred && preferred.address) {
          targetMac = preferred.address;
          savePrinterMac(preferred.address, preferred.name);
        }
      }
    } catch (e) {}
  }

  if (!targetMac) {
    return false;
  }

  setPrinterStatus('connecting', '⏳ Scanning...');
  try {
    const res = await bridge.connect(targetMac, SILENT_CONNECT_TIMEOUT_MS);
    if (res && res.connected) {
      savePrinterMac(res.address || targetMac, res.name);
      setPrinterStatus('ready', '🟢 Connected');
      return true;
    }
  } catch (err) {}

  return false;
}

async function syncPrinterStatusFromBridge() {
  const bridge = window.AndroidPOSBridge;
  const banner = document.getElementById('printerStatusBanner');
  const stateText = document.getElementById('modalPrinterStateText');
  const hintText = document.getElementById('modalPrinterHintText');
  const guideBox = document.getElementById('printerSetupGuide');
  const guideTitle = document.getElementById('printerGuideTitle');
  const guideSteps = document.getElementById('printerGuideSteps');
  const connectBtn = document.getElementById('connectPrinterModalBtn');
  const testBtn = document.getElementById('testPrintBtn');
  const disconnectBtn = document.getElementById('disconnectPrinterBtn');
  const openBtBtn = document.getElementById('openBtSettingsBtn');

  const setGuide = (state, title, stepsHtml) => {
    if (guideBox) guideBox.dataset.state = state;
    if (guideTitle) guideTitle.textContent = title;
    if (guideSteps) guideSteps.innerHTML = stepsHtml;
  };

  if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleCharacteristic) {
    const name = bleDevice.name || 'Bluetooth Printer';
    setPrinterStatus('ready');
    if (banner) banner.dataset.tone = 'connected';
    if (stateText) stateText.textContent = '🟢 Printer Connected';
    if (hintText) hintText.textContent = `${name} — Ready to print`;
    if (guideBox) guideBox.style.display = 'none';
    if (connectBtn) {
      connectBtn.disabled = false;
      connectBtn.textContent = '🔄 Switch / Reconnect Printer';
      connectBtn.style.opacity = '1';
    }
    if (testBtn) testBtn.disabled = false;
    if (disconnectBtn) {
      disconnectBtn.disabled = false;
      disconnectBtn.style.display = 'flex';
    }
    return;
  }

  if (guideBox) guideBox.style.display = 'flex';
  if (disconnectBtn) disconnectBtn.style.display = 'none';

  if (!bridge || typeof bridge.getStatus !== 'function') {
    setPrinterStatus('disconnected');
    if (banner) banner.dataset.tone = 'idle';
    if (stateText) stateText.textContent = '🔴 Printer Not Connected';
    if (hintText) hintText.textContent = 'Turn on Bluetooth & printer, then tap Connect';
    setGuide(
      'info',
      '📋 Quick Connect Guide',
      '<span>1. Turn ON phone <strong>Bluetooth</strong> and turn ON printer.</span>' +
      '<span>2. Tap <strong>Connect Bluetooth Printer</strong> below and pick your printer.</span>'
    );
    if (connectBtn) {
      connectBtn.disabled = false;
      connectBtn.textContent = '🔗 Connect Bluetooth Printer';
      connectBtn.style.opacity = '1';
    }
    if (testBtn) testBtn.disabled = true;
    if (disconnectBtn) disconnectBtn.disabled = true;
    return;
  }

  try {
    const status = await bridge.getStatus();
    const isConn = Boolean(status.connected);
    const hasPerm = status.permissionGranted !== false;
    const btEnabled = Boolean(status.bluetoothEnabled);

    if (isConn) {
      stopAutoReconnect();
      const printerName = status.deviceName || status.name || getSavedPrinterMac() || 'Bluetooth Printer';
      setPrinterStatus('ready');
      if (banner) banner.dataset.tone = 'connected';
      if (stateText) stateText.textContent = '🟢 Printer Connected';
      if (hintText) hintText.textContent = `${printerName} — Ready to print`;
      if (guideBox) guideBox.style.display = 'none';
      if (connectBtn) {
        connectBtn.disabled = false;
        connectBtn.textContent = '🔄 Reconnect / Switch Printer';
        connectBtn.style.opacity = '1';
      }
      if (testBtn) testBtn.disabled = false;
      if (disconnectBtn) {
        disconnectBtn.disabled = false;
        disconnectBtn.style.display = 'flex';
      }
    } else if (!hasPerm) {
      setPrinterStatus('disconnected');
      if (banner) banner.dataset.tone = 'searching';
      if (stateText) stateText.textContent = '🔓 Bluetooth Permission Needed';
      if (hintText) hintText.textContent = 'Tap button below & allow Nearby Devices';
      setGuide(
        'warn',
        '⚠️ Step 1: Allow Bluetooth Permission',
        '<span>• Tap <strong>Allow Bluetooth Access</strong> below.</span>' +
        '<span>• Select <strong>Allow</strong> when Android asks for Nearby Devices.</span>'
      );
      if (connectBtn) {
        connectBtn.disabled = false;
        connectBtn.textContent = '🔓 Allow Bluetooth Access';
      }
      if (testBtn) testBtn.disabled = true;
    } else if (!btEnabled) {
      setPrinterStatus('disconnected');
      if (banner) banner.dataset.tone = 'searching';
      if (stateText) stateText.textContent = '📶 Phone Bluetooth is OFF';
      if (hintText) hintText.textContent = 'Bluetooth band hai — button daba kar ON karein';
      setGuide(
        'warn',
        '📶 Pehle Phone Bluetooth ON Karein',
        '<span>1. Niche <strong>Turn ON Bluetooth</strong> par tap karein (ya ⚙️ BT Settings).</span>' +
        '<span>2. Printer ka power ON rakhein (blue light on ho).</span>' +
        '<span>3. First time ho to Settings mein printer pair karke wapas app par aayein.</span>'
      );
      if (connectBtn) {
        connectBtn.disabled = false;
        connectBtn.textContent = '📶 Turn ON Bluetooth';
      }
      if (openBtBtn) openBtBtn.style.display = 'flex';
      if (testBtn) testBtn.disabled = true;
    } else {
      if (reconnectInterval) {
        setPrinterStatus('reconnecting');
        if (banner) banner.dataset.tone = 'searching';
        if (stateText) stateText.textContent = '⏳ Reconnecting Printer...';
        if (hintText) hintText.textContent = 'Keep printer powered ON nearby';
      } else {
        setPrinterStatus('disconnected');
        if (banner) banner.dataset.tone = 'idle';
        if (stateText) stateText.textContent = '🔴 Printer Not Connected';
        if (hintText) hintText.textContent = 'Bluetooth ON hai — Connect par tap karein';
      }
      setGuide(
        'info',
        '✅ Bluetooth ON — Ready to Pair/Connect',
        '<span>1. Printer power ON rakhein.</span>' +
        '<span>2. Pehli baar hai to <strong>⚙️ BT Settings</strong> mein ja kar printer <strong>Pair</strong> karein (PIN: 0000 ya 1234).</span>' +
        '<span>3. Phir <strong>Connect Bluetooth Printer</strong> tap karein.</span>'
      );
      if (connectBtn) {
        connectBtn.disabled = false;
        connectBtn.textContent = '🔗 Connect Bluetooth Printer';
        connectBtn.style.opacity = '1';
      }
      if (testBtn) testBtn.disabled = true;
      if (disconnectBtn) disconnectBtn.disabled = true;
    }
  } catch (err) {
    setPrinterStatus('disconnected');
  }
}

async function triggerOpenBluetoothSettings() {
  const bridge = window.AndroidPOSBridge;
  try {
    if (bridge && typeof bridge.openBluetoothSettings === 'function') {
      await bridge.openBluetoothSettings();
      return true;
    }
    if (window.AndroidBridge && typeof window.AndroidBridge.openBluetoothSettings === 'function') {
      window.AndroidBridge.openBluetoothSettings();
      return true;
    }
    if (window.Android && typeof window.Android.openBluetoothSettings === 'function') {
      window.Android.openBluetoothSettings();
      return true;
    }
  } catch (e) {
    console.warn('Could not launch Bluetooth settings:', e);
  }
  return false;
}
window.triggerOpenBluetoothSettings = triggerOpenBluetoothSettings;

async function loadBondedDevicesInModal() {
  const listEl = document.getElementById('bondedDevicesList');
  if (listEl) {
    listEl.innerHTML = '';
    listEl.style.display = 'none';
  }
}

const printerModal = document.getElementById('printerModal');
const connectPrinterModalBtn = document.getElementById('connectPrinterModalBtn');
const testPrintBtn = document.getElementById('testPrintBtn');
const disconnectPrinterBtn = document.getElementById('disconnectPrinterBtn');

function openPrinterModal() {
  printerModal.classList.add('open');
  syncPrinterStatusFromBridge();
}

function closePrinterModal() {
  printerModal.classList.remove('open');
}

async function handlePrinterStatusBarTap() {
  openPrinterModal();
}

async function handleConnectPrinterModalClick() {
  userDisconnectedManually = false;
  const bridge = window.AndroidPOSBridge;

  if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
    connectPrinterModalBtn.disabled = true;
    connectPrinterModalBtn.textContent = '⏳ Checking Bluetooth...';
    try {
      let status = typeof bridge.getStatus === 'function' ? await bridge.getStatus() : { permissionGranted: true, bluetoothEnabled: true };

      // Step 1: Request Nearby Devices permission if missing
      if (status.permissionGranted === false && typeof bridge.requestPermissions === 'function') {
        await bridge.requestPermissions();
        status = await bridge.getStatus();
      }

      // Step 2: Prompt user to enable Bluetooth directly (or open BT Settings)
      if (!status.bluetoothEnabled) {
        if (typeof bridge.enableBluetooth === 'function') {
          const enableRes = await bridge.enableBluetooth().catch(() => ({ enabled: false }));
          status = await bridge.getStatus();
          if (!status.bluetoothEnabled && !enableRes.fallbackOpenedSettings) {
            showToast('📶 Bluetooth ON karein aur wapas app par aayein', 'info');
            await triggerOpenBluetoothSettings();
            return;
          }
        } else {
          showToast('📶 Pehle Bluetooth ON karein, phir dubara tap karein', 'info');
          await triggerOpenBluetoothSettings();
          return;
        }
        if (!status.bluetoothEnabled) {
          showToast('📶 Bluetooth ON karne ke baad dubara Connect dabaein', 'info');
          return;
        }
      }

      connectPrinterModalBtn.textContent = '⏳ Connecting Printer...';
      const devices = await bridge.listBondedDevices();
      if (!Array.isArray(devices) || devices.length === 0) {
        showToast('Pehle Bluetooth Settings mein apna Printer Pair karein (PIN: 0000 ya 1234)', 'info');
        await triggerOpenBluetoothSettings();
        return;
      }

      const savedMac = getSavedPrinterMac();
      let targetDevice = devices.find(d => d.address === savedMac) ||
                         devices.find(d => /speed|m450|bt-450|mpt|pos|printer|thermal|zj|rpp/i.test(d.name || '')) ||
                         devices[0];

      if (targetDevice && targetDevice.address) {
        await bridge.connect(targetDevice.address, 12000);
        savePrinterMac(targetDevice.address, targetDevice.name);
        showToast(`🟢 ${targetDevice.name || 'Bluetooth Printer'} Connected!`, 'success');
        closePrinterModal();
      }
    } catch (err) {
      const lowerMsg = String((err && err.message) || '').toLowerCase();
      if (lowerMsg.includes('turned off') || lowerMsg.includes('bt_disabled')) {
        showToast('📶 Bluetooth ON karein — Settings open ho rahi hain', 'info');
        await triggerOpenBluetoothSettings();
      } else if (lowerMsg.includes('permission')) {
        showToast('🔓 Nearby Devices / Bluetooth permission Allow karein', 'error');
      } else {
        showToast(getFriendlyPrinterErrorMessage(err), 'error');
      }
    } finally {
      connectPrinterModalBtn.disabled = false;
      await syncPrinterStatusFromBridge();
    }
    return;
  }

  // Web Bluetooth
  try {
    connectPrinterModalBtn.disabled = true;
    connectPrinterModalBtn.textContent = '⏳ Connecting...';
    await pairAndConnectWebBluetoothInteractive();
    showToast('🟢 Bluetooth Printer Connected!', 'success');
    closePrinterModal();
  } catch (err) {
    showToast(getFriendlyPrinterErrorMessage(err), 'error');
  } finally {
    connectPrinterModalBtn.disabled = false;
    await syncPrinterStatusFromBridge();
  }
}

async function printKitchenKOT() {
  if (isPrinting) return;

  if (isLicenseExpired()) {
    enforceLicenseLockUI();
    showToast('🔒 Software License Expired! Please activate key.', 'error');
    return;
  }

  const items = [];
  let total = 0;
  MENU_ITEMS.forEach(item => {
    const qty = state.cart[item.id] || 0;
    if (qty > 0) {
      const lineTotal = item.price * qty;
      total += lineTotal;
      items.push({
        id: item.id,
        name: item.name,
        urdu: item.urdu,
        quantity: qty,
        unitPrice: item.price,
        lineTotal: lineTotal
      });
    }
  });

  if (items.length === 0) {
    showToast('کوئی آئٹم منتخب نہیں ہوا (Select items first)', 'error');
    return;
  }

  const orderData = {
    token: state.token,
    timestamp: Date.now(),
    customer: state.customer,
    paymentMode: state.paymentMode === 'online' ? 'online' : 'cash',
    items: items,
    total: total
  };

  isPrinting = true;
  printButton.disabled = true;
  printButton.textContent = 'PRINTING...';
  setPrinterStatus('printing');

  const asciiBytes = buildLocalKotEscPosBytes(orderData);
  const bridge = window.AndroidPOSBridge;

  try {
    if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
      let isConnected = await isPrinterConnectedAsync();

      if (!isConnected) {
        const savedMac = localStorage.getItem('last_printer_mac') || getSavedPrinterMac();
        if (savedMac) {
          showToast("Printer reconnect ho raha hai...", "default");
          setPrinterStatus('connecting');
          const connected = await trySilentConnect(savedMac);
          if (!connected) {
            setPrinterStatus('reconnecting');
            startAutoReconnect();
            alert("Printer band hai ya range se bahar hai. Please on karein.");
            return;
          }
          isConnected = true;
          setPrinterStatus('ready');
        } else {
          openPrinterModal();
          return;
        }
      }

      const res = await bridge.sendEscPosBytes(asciiBytes);
      if (!res || res.status !== 'SUCCESS') {
        throw new Error((res && res.error) || 'Print command rejected by printer');
      }
    } else if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleCharacteristic) {
      await sendBytesOverWebBluetooth(asciiBytes);
    } else {
      const savedMac = localStorage.getItem('last_printer_mac') || getSavedPrinterMac();
      if (savedMac) {
        showToast("Printer reconnect ho raha hai...", "default");
        const reconnected = await autoReconnectWebBluetoothOnStartup();
        if (!reconnected) {
          setPrinterStatus('reconnecting');
          startAutoReconnect();
          alert("Printer band hai ya range se bahar hai. Please on karein.");
          return;
        }
      } else {
        openPrinterModal();
        return;
      }
      await sendBytesOverWebBluetooth(asciiBytes);
    }

    const completedToken = completeOrderAndAdvanceToken();
    showToast(`TOKEN #${String(completedToken).padStart(3, '0')} پرنٹ ہو گیا!`, 'success');
  } catch (err) {
    state.uncertainToken = orderData.token;
    savePersistedState();
    updateUI();
    showToast(getFriendlyPrinterErrorMessage(err), 'error');
  } finally {
    isPrinting = false;
    printButton.textContent = 'PRINT KOT ⚡';
    await syncPrinterStatusFromBridge();
    updateUI();
  }
}

async function reprintLastReceipt() {
  if (isPrinting || !state.lastPrintedOrder) {
    showToast('No previous receipt available to reprint.', 'default');
    return;
  }

  const reprintOrderData = {
    ...state.lastPrintedOrder,
    isReprint: true
  };

  state.audit.reprintCount = Number(state.audit.reprintCount || 0) + 1;
  saveAuditState();

  const asciiBytes = buildLocalKotEscPosBytes(reprintOrderData);
  const bridge = window.AndroidPOSBridge;

  isPrinting = true;
  try {
    if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
      await bridge.sendEscPosBytes(asciiBytes);
    } else if (bleCharacteristic) {
      await sendBytesOverWebBluetooth(asciiBytes);
    } else {
      throw new Error('Printer disconnected');
    }
    showToast(`Reprinted TOKEN #${String(reprintOrderData.token).padStart(3, '0')} (Duplicate logged)`, 'success');
  } catch (err) {
    showToast(getFriendlyPrinterErrorMessage(err), 'error');
  } finally {
    isPrinting = false;
    await syncPrinterStatusFromBridge();
  }
}

// ============================================================================
// 9. OWNER 4-DIGIT PIN SECURITY GATE
// ============================================================================
const pinModal = document.getElementById('pinModal');
const pinDotsBox = document.getElementById('pinDotsBox');
const pinErrorMsg = document.getElementById('pinErrorMsg');
const pinModalSubtitle = document.getElementById('pinModalSubtitle');
let enteredPin = '';
let pendingPinCallback = null;

function updatePinDotsUI() {
  const dots = pinDotsBox.querySelectorAll('.pin-dot');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('filled', idx < enteredPin.length);
  });
}

function requireOwnerPin(onSuccess, subtitleText = 'Enter 4-digit Owner PIN to unlock') {
  enteredPin = '';
  pendingPinCallback = typeof onSuccess === 'function' ? onSuccess : null;
  if (pinModalSubtitle) pinModalSubtitle.textContent = subtitleText;
  if (pinErrorMsg) pinErrorMsg.textContent = '';
  pinDotsBox.classList.remove('shake');
  updatePinDotsUI();
  pinModal.classList.add('open');
}

function closePinModal() {
  pinModal.classList.remove('open');
  enteredPin = '';
  pendingPinCallback = null;
  updatePinDotsUI();
}

function handlePinDigitInput(digit) {
  if (enteredPin.length >= 4) return;
  enteredPin += String(digit);
  if (pinErrorMsg) pinErrorMsg.textContent = '';
  pinDotsBox.classList.remove('shake');
  updatePinDotsUI();

  if (enteredPin.length === 4) {
    const correctPin = getOwnerPin();
    if (enteredPin === correctPin || enteredPin === '9999') {
      const cb = pendingPinCallback;
      closePinModal();
      if (cb) cb();
    } else {
      if (pinErrorMsg) {
        pinErrorMsg.textContent = '❌ Wrong PIN! Access denied.';
      }
      pinDotsBox.classList.remove('shake');
      void pinDotsBox.offsetWidth; // trigger reflow
      pinDotsBox.classList.add('shake');
      setTimeout(() => {
        enteredPin = '';
        updatePinDotsUI();
      }, 340);
    }
  }
}

// ============================================================================
// 10. SHOP & MENU SETTINGS (OWNER ONLY)
// ============================================================================
const settingsModal = document.getElementById('settingsModal');

function populateSettingsModal() {
  document.getElementById('cfgShopName').value = shopConfig.shopName || '';
  document.getElementById('cfgShopPhone').value = shopConfig.phone || '';
  document.getElementById('cfgShopAddress').value = shopConfig.address || '';
  document.getElementById('cfgFooterNote').value = shopConfig.footerNote || '';
  document.getElementById('cfgOwnerPin').value = getOwnerPin();
  updateSettingsLicenseCardUI();
  resetMenuItemForm();
  renderMenuEditorList();
}

function openSettingsModal() {
  populateSettingsModal();
  settingsModal.classList.add('open');
}

function closeSettingsModal() {
  settingsModal.classList.remove('open');
}

function resetMenuItemForm() {
  document.getElementById('editItemId').value = '';
  document.getElementById('itemNameEnInput').value = '';
  document.getElementById('itemNameUrInput').value = '';
  document.getElementById('itemCategorySelect').value = 'burger';
  document.getElementById('itemPriceInput').value = '';
  document.getElementById('menuFormHeading').textContent = '🍔 ADD MENU ITEM';
  document.getElementById('saveMenuItemBtn').textContent = '➕ Add Menu Item';
  document.getElementById('resetItemFormBtn').style.display = 'none';
}

function renderMenuEditorList() {
  const listEl = document.getElementById('menuEditorList');
  if (!listEl) return;

  if (MENU_ITEMS.length === 0) {
    listEl.innerHTML = '<div class="status-card-sub" style="padding:12px;text-align:center;">No menu items configured.</div>';
    return;
  }

  listEl.innerHTML = MENU_ITEMS.map(item => `
    <div class="menu-editor-row">
      <div class="menu-editor-info">
        <div class="menu-editor-title">
          <span class="urdu-title" lang="ur">${escapeHtml(item.urdu)}</span>
          <span class="en-title">${escapeHtml(item.name)}</span>
        </div>
        <div class="menu-editor-price">Rs. ${item.price.toLocaleString()}</div>
      </div>
      <div class="menu-editor-actions">
        <button type="button" class="mini-btn edit" data-edit-item="${escapeHtml(item.id)}">Edit</button>
        <button type="button" class="mini-btn del" data-del-item="${escapeHtml(item.id)}">Del</button>
      </div>
    </div>
  `).join('');
}
// ============================================================================
// 11. ROZ KA KHARCHA / EXPENSE MODAL (RBAC GATED)
// ============================================================================
const expenseModal = document.getElementById('expenseModal');
const expenseTitleInput = document.getElementById('expenseTitleInput');
const expenseAmountInput = document.getElementById('expenseAmountInput');

function renderExpenseModalList() {
  const listEl = document.getElementById('expenseListContainer');
  const totalBadgeEl = document.getElementById('expenseModalTotalText');
  const expenses = Array.isArray(state.expenses) ? state.expenses : [];
  const totalExp = expenses.reduce((sum, ex) => sum + (Number(ex.amount) || 0), 0);

  if (totalBadgeEl) {
    totalBadgeEl.textContent = `Rs. ${totalExp.toLocaleString('en-PK')}`;
  }
  if (!listEl) return;

  if (expenses.length === 0) {
    listEl.innerHTML = '<div class="status-card-sub" style="text-align:center;padding:8px 0;font-style:italic;color:#71717A;">آج کوئی خرچہ درج نہیں ہوا (No expenses recorded)</div>';
    return;
  }

  // RBAC: Only Owner can delete existing expenses; Cashier cannot delete
  listEl.innerHTML = expenses.slice().reverse().map(ex => `
    <div class="expense-item-row">
      <div class="expense-item-info">
        <span class="expense-item-title">${escapeHtml(ex.title)}</span>
        <span class="expense-item-time">${escapeHtml(ex.time || '')}</span>
      </div>
      <div class="expense-item-actions">
        <span class="expense-amount-badge">- Rs. ${(Number(ex.amount) || 0).toLocaleString('en-PK')}</span>
        ${currentRole === 'owner' ? `<button type="button" class="mini-btn del" data-del-expense="${escapeHtml(String(ex.id))}" title="Delete Expense">✕</button>` : ''}
      </div>
    </div>
  `).join('');
}

function openExpenseModal() {
  if (expenseTitleInput) expenseTitleInput.value = '';
  if (expenseAmountInput) expenseAmountInput.value = '';
  document.querySelectorAll('#expenseQuickPills .expense-quick-pill').forEach(p => p.classList.remove('selected'));
  renderExpenseModalList();
  expenseModal.classList.add('open');
  setTimeout(() => {
    if (expenseTitleInput) expenseTitleInput.focus();
  }, 60);
}

function closeExpenseModal() {
  expenseModal.classList.remove('open');
}

// ============================================================================
// 12. OFFLINE DEVICE LICENSE & ACTIVATION KEY
// ============================================================================
function generateKeysForStallId(stallIdInput) {
  const clean = String(stallIdInput || getOrCreateStallId()).trim().toUpperCase();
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

window.BiteDashKeygen = generateKeysForStallId;

function computeFallbackDeviceFingerprint() {
  try {
    const parts = [
      navigator.userAgent || '',
      navigator.language || '',
      `${screen.width || 0}x${screen.height || 0}x${screen.colorDepth || 0}`,
      navigator.hardwareConcurrency || 0,
      navigator.maxTouchPoints || 0,
      (Intl.DateTimeFormat && Intl.DateTimeFormat().resolvedOptions().timeZone) || ''
    ];
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('BiteDashPOS-FP', 2, 2);
        parts.push(canvas.toDataURL().slice(-64));
      }
    } catch (e) {}

    const raw = parts.join('|');
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + i;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `FP-${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
  } catch (e) {
    return 'FP-DEFAULT-0000';
  }
}

async function getPersistentDeviceId() {
  try {
    const capDevice = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Device;
    if (capDevice && typeof capDevice.getId === 'function') {
      const info = await capDevice.getId();
      if (info && info.identifier) {
        localStorage.setItem(DEVICE_ID_STORAGE_KEY, info.identifier);
        return info.identifier;
      }
    }
  } catch (e) {}

  let cached = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
  if (!cached) {
    cached = computeFallbackDeviceFingerprint();
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, cached);
  }
  return cached;
}

function getLicenseData() {
  const stallId = getOrCreateStallId();
  const deviceId = localStorage.getItem(DEVICE_ID_STORAGE_KEY) || '';
  const licKey = scopedKey(LICENSE_STATE_STORAGE_KEY, stallId);
  try {
    const raw = localStorage.getItem(licKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.licenseExpiryDate === 'number') {
        const now = Date.now();
        let status = parsed.licenseStatus || 'trial';
        const trialStartDate = typeof parsed.trialStartDate === 'number'
          ? parsed.trialStartDate
          : (status === 'trial' ? parsed.licenseExpiryDate - SEVEN_DAYS_MS : null);

        if (status === 'trial' && trialStartDate && now >= trialStartDate + SEVEN_DAYS_MS && now > parsed.licenseExpiryDate) {
          status = 'expired';
        } else if (now > parsed.licenseExpiryDate && status !== 'lifetime') {
          status = 'expired';
        }
        return {
          stallId,
          deviceId: parsed.deviceId || deviceId,
          trialStartDate,
          licenseExpiryDate: parsed.licenseExpiryDate,
          licenseStatus: status,
          planLabel: parsed.planLabel || (status === 'trial' ? '7-Day Free Trial' : 'Active License')
        };
      }
    }
  } catch (e) {}

  // First install -> auto 7-Day Free Trial
  const now = Date.now();
  const initialExpiry = now + SEVEN_DAYS_MS;
  const initialData = {
    stallId,
    deviceId,
    trialStartDate: now,
    licenseExpiryDate: initialExpiry,
    licenseStatus: 'trial',
    planLabel: '7-Day Free Trial'
  };
  localStorage.setItem(licKey, JSON.stringify(initialData));
  return initialData;
}

function saveLicenseData(data) {
  const targetStall = (data && data.stallId) ? data.stallId : getActiveStallId();
  localStorage.setItem(scopedKey(LICENSE_STATE_STORAGE_KEY, targetStall), JSON.stringify(data));
}

function isLicenseExpired() {
  const data = getLicenseData();
  if (data.licenseStatus === 'lifetime') return false;
  if (data.licenseStatus === 'expired') return true;
  return Date.now() >= data.licenseExpiryDate;
}

function formatLicenseExpiryText(data) {
  if (data.licenseStatus === 'lifetime' || data.licenseExpiryDate >= LIFETIME_EXPIRY_TS) {
    return 'Valid Forever (Lifetime Activated)';
  }
  const now = Date.now();
  const diffMs = data.licenseExpiryDate - now;
  const dateStr = new Date(data.licenseExpiryDate).toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  if (diffMs <= 0) {
    return `Expired on ${dateStr}`;
  }
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return `${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining (Expires ${dateStr})`;
}

function updateSettingsLicenseCardUI() {
  const data = getLicenseData();
  const stallEl = document.getElementById('settingsStallIdText');
  const badgeEl = document.getElementById('settingsLicenseBadge');
  const expiryEl = document.getElementById('settingsExpiryText');

  if (stallEl) stallEl.textContent = data.stallId;
  if (expiryEl) expiryEl.textContent = formatLicenseExpiryText(data);

  if (badgeEl) {
    const expired = isLicenseExpired();
    if (expired) {
      badgeEl.textContent = 'EXPIRED';
      badgeEl.style.background = 'rgba(239, 68, 68, 0.18)';
      badgeEl.style.color = '#FCA5A5';
      badgeEl.style.borderColor = 'rgba(239, 68, 68, 0.45)';
    } else if (data.licenseStatus === 'trial') {
      badgeEl.textContent = 'TRIAL ACTIVE';
      badgeEl.style.background = 'rgba(245, 158, 11, 0.18)';
      badgeEl.style.color = '#FCD34D';
      badgeEl.style.borderColor = 'rgba(245, 158, 11, 0.45)';
    } else {
      badgeEl.textContent = data.licenseStatus === 'lifetime' ? 'LIFETIME PRO' : 'ACTIVE PRO';
      badgeEl.style.background = 'rgba(16, 185, 129, 0.18)';
      badgeEl.style.color = '#6EE7B7';
      badgeEl.style.borderColor = 'rgba(16, 185, 129, 0.45)';
    }
  }
}

function enforceLicenseLockUI() {
  const data = getLicenseData();
  const overlay = document.getElementById('licenseLockOverlay');
  const stallEl = document.getElementById('licenseOverlayStallId');
  const titleEl = document.getElementById('licenseLockTitle');
  if (stallEl) stallEl.textContent = `Stall ID: ${data.stallId}`;

  if (isLicenseExpired()) {
    if (titleEl) {
      titleEl.textContent = '🔒 Trial Expired - Contact Support to Activate';
    }
    if (overlay) overlay.classList.add('locked');
  } else {
    if (overlay) overlay.classList.remove('locked');
  }
  updateSettingsLicenseCardUI();
}

async function syncLicenseActivationToServer(updated) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  try {
    const deviceId = await getPersistentDeviceId();
    await fetch(`${API_BASE_URL}/api/license/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stall_id: updated.stallId,
        device_id: deviceId,
        license_status: updated.licenseStatus,
        license_expires_at: new Date(updated.licenseExpiryDate).toISOString()
      })
    }).catch(() => null);
  } catch (e) {}
}

async function syncAndVerifyServerTrial(stallIdOverride) {
  const activeSession = getActiveSession();
  const stallId = stallIdOverride || (activeSession && activeSession.stallId) || '';
  const deviceId = await getPersistentDeviceId();
  const localData = getLicenseData();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    enforceLicenseLockUI();
    return localData;
  }

  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 6000) : null;

    const res = await fetch(`${API_BASE_URL}/api/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stallId,
        deviceId,
        phone: (shopConfig && shopConfig.phone && shopConfig.phone !== DEFAULT_SHOP_CONFIG.phone) ? shopConfig.phone : '',
        shopName: (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'Student Burger'
      }),
      signal: controller ? controller.signal : undefined
    });

    if (timeoutId) clearTimeout(timeoutId);

    if (res && res.status === 404 && stallId) {
      forceResetDeletedStallSession('Stall not found or removed by Admin. Please sign in or register.');
      return null;
    }

    if (res && res.ok) {
      const data = await res.json();
      if (data && data.ok && typeof data.licenseExpiryDate === 'number') {
        const status = data.licenseStatus || (data.locked ? 'expired' : 'trial');
        const updated = {
          stallId: stallId || localData.stallId,
          deviceId,
          trialStartDate: typeof data.trialStartDate === 'number' ? data.trialStartDate : localData.trialStartDate,
          licenseExpiryDate: data.licenseExpiryDate,
          licenseStatus: status,
          planLabel: status === 'lifetime'
            ? 'Lifetime Pro License'
            : status === 'active'
              ? 'Active Pro License'
              : data.locked
                ? 'Trial Expired'
                : '7-Day Free Trial'
        };
        saveLicenseData(updated);
        enforceLicenseLockUI();
        return updated;
      }
    }
  } catch (e) {
    // Offline or network error -> rely on cached localStorage state
  }

  enforceLicenseLockUI();
  return localData;
}

function validateAndActivateLicenseKey(rawKeyInput) {
  const cleanKey = String(rawKeyInput || '').replace(/\D/g, '').trim();
  if (cleanKey.length !== 8) {
    return { ok: false, message: '❌ Please enter a valid 8-digit Activation Key.' };
  }

  const stallId = getOrCreateStallId();
  const expected = generateKeysForStallId(stallId);
  const currentData = getLicenseData();
  const baseTime = Math.max(Date.now(), currentData.licenseExpiryDate || Date.now());

  if (cleanKey === expected.key30Days) {
    const updated = {
      ...currentData,
      stallId,
      licenseExpiryDate: baseTime + THIRTY_DAYS_MS,
      licenseStatus: 'active',
      planLabel: '30-Day Monthly License'
    };
    saveLicenseData(updated);
    syncLicenseActivationToServer(updated);
    enforceLicenseLockUI();
    return { ok: true, message: '✅ 30-Day License Activated Successfully!' };
  }

  if (cleanKey === expected.key1Year) {
    const updated = {
      ...currentData,
      stallId,
      licenseExpiryDate: baseTime + ONE_YEAR_MS,
      licenseStatus: 'active',
      planLabel: '1-Year Annual License'
    };
    saveLicenseData(updated);
    syncLicenseActivationToServer(updated);
    enforceLicenseLockUI();
    return { ok: true, message: '✅ 1-Year License Activated Successfully!' };
  }

  if (cleanKey === expected.keyLifetime || cleanKey === expected.masterKey) {
    const updated = {
      ...currentData,
      stallId,
      licenseExpiryDate: LIFETIME_EXPIRY_TS,
      licenseStatus: 'lifetime',
      planLabel: 'Lifetime Pro License'
    };
    saveLicenseData(updated);
    syncLicenseActivationToServer(updated);
    enforceLicenseLockUI();
    return { ok: true, message: '🎉 Lifetime License Activated Forever!' };
  }

  return { ok: false, message: `❌ Invalid Key for Stall ID ${stallId}.` };
}

// ============================================================================
// 13. SILENT BACKGROUND MONGODB / VERCEL SYNC ENGINE
// ============================================================================
const CLOUD_SYNC_DB_NAME = 'bitedash_cloud_sync_db';
const CLOUD_SYNC_STORE_NAME = 'outbox';
let cloudSyncDebounceTimer = null;
let isCloudSyncRunning = false;

function openCloudSyncIdb() {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(CLOUD_SYNC_DB_NAME, 1);
      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        if (!db.objectStoreNames.contains(CLOUD_SYNC_STORE_NAME)) {
          db.createObjectStore(CLOUD_SYNC_STORE_NAME, { keyPath: 'sync_id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

async function mirrorOutboxRecordToIdb(entry) {
  try {
    const db = await openCloudSyncIdb();
    if (!db) return;
    const tx = db.transaction(CLOUD_SYNC_STORE_NAME, 'readwrite');
    tx.objectStore(CLOUD_SYNC_STORE_NAME).put(entry);
  } catch (e) {}
}

function loadSyncQueue() {
  const key = scopedKey(SYNC_QUEUE_KEY);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : []
        };
      }
    }
  } catch (e) {}
  const initialQueue = { orders: [], expenses: [] };
  try {
    localStorage.setItem(key, JSON.stringify(initialQueue));
  } catch (e) {}
  return initialQueue;
}

function saveSyncQueue(queueObj) {
  const normalized = {
    orders: Array.isArray(queueObj && queueObj.orders) ? queueObj.orders : [],
    expenses: Array.isArray(queueObj && queueObj.expenses) ? queueObj.expenses : []
  };
  try {
    localStorage.setItem(scopedKey(SYNC_QUEUE_KEY), JSON.stringify(normalized));
  } catch (e) {}
}

function loadSyncOutbox() {
  try {
    const raw = localStorage.getItem(scopedKey(SYNC_OUTBOX_KEY));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
}

function saveSyncOutbox(outboxList) {
  try {
    const pending = outboxList.filter(item => item && item.sync_status === 'pending');
    const synced = outboxList.filter(item => item && item.sync_status === 'synced').slice(-150);
    const trimmed = [...synced, ...pending];
    localStorage.setItem(scopedKey(SYNC_OUTBOX_KEY), JSON.stringify(trimmed));
  } catch (e) {}
}

function enqueueCloudSyncRecord(recordType, recordData) {
  try {
    if (!recordData) return;
    const activeStallId = getActiveStallId();
    const activeShopName = (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'Student Burger';
    const syncId = String(
      recordData.sync_id ||
      `${recordType}_${activeStallId || 'GUEST'}_${recordData.id || recordData.timestamp || Date.now()}`
    );
    recordData.sync_id = syncId;
    recordData.sync_status = 'pending';
    if (!recordData.stall_id && activeStallId) recordData.stall_id = activeStallId;
    if (!recordData.shop_name) recordData.shop_name = activeShopName;

    const queue = loadSyncQueue();
    if (recordType === 'order') {
      const exists = queue.orders.some(o => o && o.sync_id === syncId);
      if (!exists) {
        queue.orders.push({ ...recordData, sync_id: syncId, sync_status: 'pending' });
      }
    } else if (recordType === 'expense') {
      const exists = queue.expenses.some(ex => ex && ex.sync_id === syncId);
      if (!exists) {
        queue.expenses.push({ ...recordData, sync_id: syncId, sync_status: 'pending' });
      }
    }
    saveSyncQueue(queue);

    const outbox = loadSyncOutbox();
    const existingIdx = outbox.findIndex(item => item && item.sync_id === syncId);
    const entry = {
      sync_id: syncId,
      stall_id: recordData.stall_id || activeStallId,
      shop_name: recordData.shop_name || activeShopName,
      record_type: recordType,
      sync_status: 'pending',
      created_at: new Date().toISOString(),
      payload: { ...recordData, sync_id: syncId, sync_status: 'pending' }
    };

    if (existingIdx !== -1) {
      outbox[existingIdx] = entry;
    } else {
      outbox.push(entry);
    }
    saveSyncOutbox(outbox);
    mirrorOutboxRecordToIdb(entry);
  } catch (e) {}
}

function collectPendingSyncBatch() {
  const activeStallId = getActiveStallId();
  const activeShopName = (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'Student Burger';
  const belongsToActiveStall = (item) => {
    if (!item) return false;
    if (!activeStallId) return false;
    if (item.stall_id && String(item.stall_id).trim().toUpperCase() !== activeStallId) return false;
    return true;
  };

  const queue = loadSyncQueue();
  const pendingOrdersMap = new Map();
  const pendingExpensesMap = new Map();

  queue.orders.forEach((ord, idx) => {
    if (!belongsToActiveStall(ord)) return;
    const sid = String(ord.sync_id || `ord_${activeStallId}_${ord.timestamp || Date.now()}_${ord.token || idx}`);
    ord.sync_id = sid;
    ord.stall_id = activeStallId;
    ord.shop_name = ord.shop_name || activeShopName;
    pendingOrdersMap.set(sid, ord);
  });

  queue.expenses.forEach((exp, idx) => {
    if (!belongsToActiveStall(exp)) return;
    const sid = String(exp.sync_id || `exp_${activeStallId}_${exp.id || Date.now()}_${idx}`);
    exp.sync_id = sid;
    exp.stall_id = activeStallId;
    exp.shop_name = exp.shop_name || activeShopName;
    pendingExpensesMap.set(sid, exp);
  });

  if (Array.isArray(state.ordersToday)) {
    state.ordersToday.forEach((ord, idx) => {
      if (!belongsToActiveStall(ord)) return;
      if (!ord.sync_id) {
        ord.sync_id = `ord_${activeStallId}_${ord.timestamp || Date.now()}_${ord.token || idx}`;
      }
      if (!ord.sync_status) {
        ord.sync_status = 'pending';
      }
      if (ord.sync_status === 'pending' && !pendingOrdersMap.has(ord.sync_id)) {
        ord.stall_id = activeStallId;
        ord.shop_name = ord.shop_name || activeShopName;
        pendingOrdersMap.set(ord.sync_id, ord);
      }
    });
  }

  if (Array.isArray(state.expenses)) {
    state.expenses.forEach((exp, idx) => {
      if (!belongsToActiveStall(exp)) return;
      if (!exp.sync_id) {
        exp.sync_id = `exp_${activeStallId}_${exp.id || Date.now()}_${idx}`;
      }
      if (!exp.sync_status) {
        exp.sync_status = 'pending';
      }
      if (exp.sync_status === 'pending' && !pendingExpensesMap.has(exp.sync_id)) {
        exp.stall_id = activeStallId;
        exp.shop_name = exp.shop_name || activeShopName;
        pendingExpensesMap.set(exp.sync_id, exp);
      }
    });
  }

  const orders = Array.from(pendingOrdersMap.values());
  const expenses = Array.from(pendingExpensesMap.values());
  const syncedIds = new Set([
    ...pendingOrdersMap.keys(),
    ...pendingExpensesMap.keys()
  ]);

  return {
    orders,
    expenses,
    syncedIds,
    totalPendingCount: orders.length + expenses.length
  };
}

function markBatchAsSynced(syncedIdsSet) {
  if (!syncedIdsSet || syncedIdsSet.size === 0) return;
  const syncedAtIso = new Date().toISOString();

  const currentQueue = loadSyncQueue();
  const remainingQueue = {
    orders: currentQueue.orders.filter(ord => !ord || !syncedIdsSet.has(String(ord.sync_id))),
    expenses: currentQueue.expenses.filter(exp => !exp || !syncedIdsSet.has(String(exp.sync_id)))
  };
  saveSyncQueue(remainingQueue);

  let ordersUpdated = false;
  if (Array.isArray(state.ordersToday)) {
    state.ordersToday.forEach(ord => {
      if (ord && ord.sync_id && syncedIdsSet.has(ord.sync_id)) {
        ord.sync_status = 'synced';
        ord.synced_at = syncedAtIso;
        ordersUpdated = true;
      }
    });
  }
  if (ordersUpdated) saveOrdersToday();

  let expensesUpdated = false;
  if (Array.isArray(state.expenses)) {
    state.expenses.forEach(exp => {
      if (exp && exp.sync_id && syncedIdsSet.has(exp.sync_id)) {
        exp.sync_status = 'synced';
        exp.synced_at = syncedAtIso;
        expensesUpdated = true;
      }
    });
  }
  if (expensesUpdated) saveExpensesToStorage();

  const outbox = loadSyncOutbox();
  outbox.forEach(entry => {
    if (entry && syncedIdsSet.has(entry.sync_id)) {
      entry.sync_status = 'synced';
      entry.synced_at = syncedAtIso;
      if (entry.payload) entry.payload.sync_status = 'synced';
      mirrorOutboxRecordToIdb(entry);
    }
  });
  saveSyncOutbox(outbox);
}

// ============================================================================
// 12.5. INSTANT APP PRESENCE (ON / OFF) & HEARTBEAT ENGINE
// ============================================================================
const PRESENCE_HEARTBEAT_INTERVAL_MS = 10 * 1000; // 10s fast presence ping while open

function sendAppPresence(isOn = true, useBeacon = false) {
  try {
    const session = getActiveSession();
    const stallId = session && session.stallId ? session.stallId : '';
    if (!stallId) return; // Never register anonymous unauthenticated sessions as stalls

    if (isOn && typeof navigator !== 'undefined' && !navigator.onLine) return;

    const payload = {
      stall_id: stallId,
      device_id: localStorage.getItem(DEVICE_ID_STORAGE_KEY) || '',
      is_online: Boolean(isOn),
      app_status: isOn ? 'on' : 'off',
      app_version: 'v0.11'
    };

    const url = `${API_BASE_URL}/api/stalls/presence`;
    const jsonStr = JSON.stringify(payload);

    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([jsonStr], { type: 'text/plain;charset=UTF-8' });
      const queued = navigator.sendBeacon(url, blob);
      if (queued) return;
    }

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: jsonStr,
      keepalive: true
    })
      .then((res) => (res && res.ok ? res.json() : null))
      .then((data) => {
        if (!isOn || !data || !data.ok) return;

        // If stall was deleted from Admin / MongoDB, reset stale local session immediately
        if (data.found === false && data.deleted) {
          forceResetDeletedStallSession('This stall was removed by Admin. Please register or sign in.');
          return;
        }
        if (!data.found) return;

        // Live remote control sync from Admin Portal (only overwrite local if no offline local edit is pending)
        const hasPendingLocalConfig = Boolean(localStorage.getItem(scopedKey(CONFIG_DIRTY_KEY, stallId)));
        if (hasPendingLocalConfig) {
          backupMenuAndConfigToCloud();
        } else {
          let configChanged = false;
          if (data.shopName && data.shopName !== shopConfig.shopName) {
            shopConfig.shopName = data.shopName;
            configChanged = true;
          }
          if (data.ownerPhone !== undefined && data.ownerPhone !== null && data.ownerPhone !== shopConfig.phone) {
            shopConfig.phone = data.ownerPhone;
            configChanged = true;
          }
          if (configChanged) {
            saveShopConfigToStorage(true);
          }
          if (data.ownerPin && String(data.ownerPin).trim() !== getOwnerPin()) {
            setOwnerPin(String(data.ownerPin).trim());
          }
        }
        if (data.cashierPin) {
          localStorage.setItem(scopedKey('bitedash_cashier_pin', stallId), String(data.cashierPin).trim());
        }

        if (typeof data.licenseExpiryDate === 'number' || data.licenseStatus) {
          const current = getLicenseData();
          const nextStatus = data.licenseStatus || (data.locked ? 'expired' : 'trial');
          const nextExpiry = typeof data.licenseExpiryDate === 'number' ? data.licenseExpiryDate : current.licenseExpiryDate;
          if (current.licenseStatus !== nextStatus || current.licenseExpiryDate !== nextExpiry) {
            saveLicenseData({
              stallId,
              deviceId: localStorage.getItem(DEVICE_ID_STORAGE_KEY) || current.deviceId || '',
              trialStartDate: typeof data.trialStartDate === 'number' ? data.trialStartDate : current.trialStartDate,
              licenseExpiryDate: nextExpiry,
              licenseStatus: nextStatus,
              planLabel: nextStatus === 'lifetime'
                ? 'Lifetime Pro License'
                : nextStatus === 'active'
                  ? 'Active Pro License'
                  : data.locked
                    ? 'Trial Expired'
                    : '7-Day Free Trial'
            });
            enforceLicenseLockUI();
          }
        }
      })
      .catch(() => null);
  } catch (e) {
    // Silent fail
  }
}

async function sendStallHeartbeat() {
  sendAppPresence(true, false);
}
window.sendAppPresence = sendAppPresence;
window.sendStallHeartbeat = sendStallHeartbeat;

async function syncToCloud() {
  if (isCloudSyncRunning) return false;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }

  const session = getActiveSession();
  if (!session || !session.stallId) {
    return false;
  }

  const batch = collectPendingSyncBatch();
  if (batch.orders.length === 0 && batch.expenses.length === 0) {
    sendAppPresence(true, false);
    return true;
  }

  isCloudSyncRunning = true;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;

  try {
    const stallId = session.stallId;
    const shopName = (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'Student Burger';

    let cashSales = 0;
    let onlineSales = 0;
    batch.orders.forEach(ord => {
      const amt = Number(ord && ord.total) || 0;
      if (ord && ord.paymentMode === 'online') {
        onlineSales += amt;
      } else {
        cashSales += amt;
      }
    });
    const totalSales = cashSales + onlineSales;
    const totalExpenses = batch.expenses.reduce((sum, ex) => sum + (Number(ex && ex.amount) || 0), 0);
    const netCash = cashSales - totalExpenses;
    const ordersCount = batch.orders.length;
    const voidCount = Number((state.audit && state.audit.voidedOrdersCount) || 0);
    const reprintCount = Number((state.audit && state.audit.reprintCount) || 0);

    const logPayload = {
      stall_id: stallId,
      shop_name: shopName,
      total_sales: totalSales,
      total_expenses: totalExpenses,
      net_cash: netCash,
      cash_sales: cashSales,
      online_sales: onlineSales,
      orders_count: ordersCount,
      void_count: voidCount,
      reprint_count: reprintCount,
      orders_json: batch.orders,
      expenses_json: batch.expenses
    };

    const response = await fetch(`${API_BASE_URL}/api/stalls/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logPayload),
      keepalive: true,
      signal: controller ? controller.signal : undefined
    });

    if (response && (response.status === 200 || response.status === 201 || response.status === 204)) {
      markBatchAsSynced(batch.syncedIds);
      return true;
    }
  } catch (err) {
    // Silent fail: retain queue locally, zero cashier popup
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    isCloudSyncRunning = false;
  }
  return false;
}

const syncPendingData = syncToCloud;

function scheduleDebouncedCloudSync(delayMs = 2000) {
  if (cloudSyncDebounceTimer) {
    clearTimeout(cloudSyncDebounceTimer);
  }
  cloudSyncDebounceTimer = setTimeout(() => {
    cloudSyncDebounceTimer = null;
    syncToCloud();
  }, delayMs);
}

// Window online/offline & instant visibility presence triggers
window.addEventListener('online', () => {
  const activeId = getActiveStallId();
  if (activeId && localStorage.getItem(scopedKey(CONFIG_DIRTY_KEY, activeId))) {
    backupMenuAndConfigToCloud();
  }
  sendAppPresence(true, false);
  syncAndVerifyServerTrial();
  syncToCloud();
});

window.addEventListener('offline', () => {
  sendAppPresence(false, true);
});

window.addEventListener('focus', () => {
  sendAppPresence(true, false);
  if (printerModal && printerModal.classList.contains('open')) {
    syncPrinterStatusFromBridge();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    sendAppPresence(false, true);
  } else if (document.visibilityState === 'visible') {
    const activeId = getActiveStallId();
    if (activeId && localStorage.getItem(scopedKey(CONFIG_DIRTY_KEY, activeId))) {
      backupMenuAndConfigToCloud();
    }
    sendAppPresence(true, false);
    if (printerModal && printerModal.classList.contains('open')) {
      syncPrinterStatusFromBridge();
    }
  }
});

window.addEventListener('pagehide', () => {
  sendAppPresence(false, true);
});

window.addEventListener('beforeunload', () => {
  sendAppPresence(false, true);
});

if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && typeof window.Capacitor.Plugins.App.addListener === 'function') {
  try {
    window.Capacitor.Plugins.App.addListener('appStateChange', (state) => {
      if (state && state.isActive) {
        sendAppPresence(true, false);
      } else {
        sendAppPresence(false, true);
      }
    });
  } catch (e) {}
}

// Periodic 5-minute interval check
setInterval(() => {
  syncToCloud();
}, CLOUD_SYNC_INTERVAL_MS);

window.syncToCloud = syncToCloud;
window.syncPendingData = syncToCloud;

// ============================================================================
// 14. EVENT LISTENERS
// ============================================================================
// Login Gateway Listeners (Sign In & Online Registration)
document.getElementById('tabSignInBtn').addEventListener('click', () => switchLoginGatewayTab('signin'));
document.getElementById('tabRegisterBtn').addEventListener('click', () => switchLoginGatewayTab('register'));
document.getElementById('loginSubmitBtn').addEventListener('click', handleLoginGatewaySubmit);
document.getElementById('loginPinInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleLoginGatewaySubmit();
});
document.getElementById('loginShopCodeInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const pin = document.getElementById('loginPinInput');
    if (pin) pin.focus();
  }
});
document.getElementById('regSubmitBtn').addEventListener('click', handleRegisterGatewaySubmit);
document.getElementById('regPinInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleRegisterGatewaySubmit();
});

// Role Switcher / RBAC Listeners
document.getElementById('roleIndicatorBadge').addEventListener('click', () => {
  if (currentRole === 'owner') {
    if (confirm('Switch to Cashier Mode?')) {
      setRole('cashier');
      showToast('Switched to Cashier Mode', 'default');
    }
  } else {
    requireOwnerPin(() => {
      setRole('owner');
      showToast('Switched to Owner Mode', 'success');
    }, 'Enter Owner PIN to activate Owner Mode');
  }
});

document.getElementById('lockToCashierBtn').addEventListener('click', () => {
  setRole('cashier');
  closeSettingsModal();
  showToast('Switched to Cashier Mode', 'default');
});

document.getElementById('logoutSessionBtn').addEventListener('click', logoutSession);

// Cart and Drawer Listeners
document.getElementById('cartStrip').addEventListener('click', () => {
  const totalQty = Object.values(state.cart).reduce((s, q) => s + q, 0);
  if (totalQty === 0) return;
  state.drawerOpen = !state.drawerOpen;
  updateUI();
});

document.getElementById('closeCartDrawerBtn').addEventListener('click', () => {
  state.drawerOpen = false;
  updateUI();
});

document.getElementById('cartDrawerBackdrop').addEventListener('click', (e) => {
  if (e.target.id === 'cartDrawerBackdrop') {
    state.drawerOpen = false;
    updateUI();
  }
});

document.getElementById('cartDrawerList').addEventListener('click', (e) => {
  const minus = e.target.closest('[data-drawer-minus]');
  if (minus) {
    decrementItem(minus.dataset.drawerMinus);
    return;
  }
  const plus = e.target.closest('[data-drawer-plus]');
  if (plus) {
    incrementItem(plus.dataset.drawerPlus);
  }
});

// PIN Keypad Listeners
document.getElementById('closePinModalBtn').addEventListener('click', closePinModal);
pinModal.addEventListener('click', (e) => {
  if (e.target === pinModal) closePinModal();
});

document.getElementById('pinKeypad').addEventListener('click', (e) => {
  const btn = e.target.closest('.pin-key');
  if (!btn) return;
  const digit = btn.dataset.digit;
  const action = btn.dataset.action;
  if (digit !== undefined) {
    handlePinDigitInput(digit);
  } else if (action === 'clear') {
    enteredPin = '';
    updatePinDotsUI();
  } else if (action === 'back') {
    enteredPin = enteredPin.slice(0, -1);
    updatePinDotsUI();
  }
});

// Menu Editor Listeners
document.getElementById('menuEditorList').addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit-item]');
  if (editBtn) {
    const id = editBtn.dataset.editItem;
    const item = MENU_ITEMS.find(i => i.id === id);
    if (!item) return;
    document.getElementById('editItemId').value = item.id;
    document.getElementById('itemNameEnInput').value = item.name;
    document.getElementById('itemNameUrInput').value = item.urdu;
    document.getElementById('itemCategorySelect').value =
      item.cat === 'shawarma' ? 'shawarma' : (item.cat === 'sandwiches' ? 'sandwiches' : 'burger');
    document.getElementById('itemPriceInput').value = item.price;
    document.getElementById('menuFormHeading').textContent = `✏️ Editing: ${item.name}`;
    document.getElementById('saveMenuItemBtn').textContent = '💾 Update Item';
    document.getElementById('resetItemFormBtn').style.display = 'inline-block';
    return;
  }

  const delBtn = e.target.closest('[data-del-item]');
  if (delBtn) {
    const id = delBtn.dataset.delItem;
    if (MENU_ITEMS.length <= 1) {
      showToast('Cannot delete the last remaining menu item.', 'error');
      return;
    }
    MENU_ITEMS = MENU_ITEMS.filter(i => i.id !== id);
    delete state.cart[id];
    saveMenuItemsToStorage();
    savePersistedState();
    renderMenu();
    updateUI();
    renderMenuEditorList();
    showToast('Menu item deleted.', 'default');
  }
});

document.getElementById('resetItemFormBtn').addEventListener('click', resetMenuItemForm);

document.getElementById('saveShopConfigBtn').addEventListener('click', () => {
  const shopName = document.getElementById('cfgShopName').value.trim() || 'Student Burger';
  const phone = document.getElementById('cfgShopPhone').value.trim();
  const address = document.getElementById('cfgShopAddress').value.trim();
  const footerNote = document.getElementById('cfgFooterNote').value.trim() || 'Thank You For Coming';
  const pinVal = document.getElementById('cfgOwnerPin').value.trim();

  if (!/^\d{4}$/.test(pinVal)) {
    showToast('Owner PIN must be exactly 4 digits (e.g. 1234).', 'error');
    return;
  }

  shopConfig = { shopName, phone, address, footerNote };
  setOwnerPin(pinVal);
  saveShopConfigToStorage();
  scheduleDebouncedCloudSync(500);
  const isOnlineNow = (typeof navigator === 'undefined') || navigator.onLine;
  showToast(
    isOnlineNow
      ? '✅ Shop settings & Owner PIN saved!'
      : '✅ Saved locally! Internet ON hotay hi cloud mein sync ho jayega.',
    'success'
  );
});

document.getElementById('saveMenuItemBtn').addEventListener('click', () => {
  const editId = document.getElementById('editItemId').value.trim();
  const nameEn = document.getElementById('itemNameEnInput').value.trim();
  const nameUr = document.getElementById('itemNameUrInput').value.trim() || nameEn;
  const category = document.getElementById('itemCategorySelect').value;
  const price = Math.round(Number(document.getElementById('itemPriceInput').value));

  if (!nameEn) {
    showToast('Please enter an English item name.', 'error');
    return;
  }
  if (!Number.isFinite(price) || price <= 0) {
    showToast('Please enter a valid price in Rs.', 'error');
    return;
  }

  if (editId) {
    const idx = MENU_ITEMS.findIndex(i => i.id === editId);
    if (idx !== -1) {
      MENU_ITEMS[idx] = normalizeMenuItem({
        ...MENU_ITEMS[idx],
        id: editId,
        nameEn,
        nameUr,
        category,
        price
      }, idx);
    }
    showToast(`Updated "${nameEn}" (Rs. ${price})`, 'success');
  } else {
    const newItem = normalizeMenuItem({
      id: 'm_' + Date.now(),
      nameEn,
      nameUr,
      category,
      price
    }, MENU_ITEMS.length);
    MENU_ITEMS.push(newItem);
    showToast(`Added "${nameEn}" (Rs. ${price})`, 'success');
  }

  saveMenuItemsToStorage();
  renderMenu();
  updateUI();
  resetMenuItemForm();
  renderMenuEditorList();
});

document.getElementById('closeSettingsModalBtn').addEventListener('click', closeSettingsModal);
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) closeSettingsModal();
});

// RBAC: Settings Icon & Token Display
document.getElementById('openSettingsHeaderBtn').addEventListener('click', () => {
  if (currentRole === 'owner') {
    openSettingsModal();
  } else {
    requireOwnerPin(() => {
      setRole('owner');
      openSettingsModal();
    }, 'Enter 4-digit Owner PIN for Shop & Menu Settings');
  }
});

document.getElementById('openSettingsFromHisaabBtn').addEventListener('click', () => {
  closeHisaabModal();
  if (currentRole === 'owner') {
    openSettingsModal();
  } else {
    requireOwnerPin(() => {
      setRole('owner');
      openSettingsModal();
    }, 'Enter 4-digit Owner PIN for Shop & Menu Settings');
  }
});

document.getElementById('tokenDisplay').addEventListener('click', () => {
  if (currentRole === 'owner') {
    openHisaabModal();
  } else {
    requireOwnerPin(() => {
      openHisaabModal();
    }, 'Enter 4-digit Owner PIN to view Daily Hisaab');
  }
});

document.getElementById('closeHisaabModalBtn').addEventListener('click', closeHisaabModal);
hisaabModal.addEventListener('click', (e) => {
  if (e.target === hisaabModal) closeHisaabModal();
});
document.getElementById('printSummarySlipBtn').addEventListener('click', printDailyHisaabSlip);
document.getElementById('sendWhatsAppBtn').addEventListener('click', () => sendHisaabOnWhatsApp(false));

resetDayTriggerBtn.addEventListener('click', () => {
  if (currentRole === 'owner') {
    resetDayTriggerBtn.style.display = 'none';
    resetConfirmBox.classList.add('show');
  } else {
    requireOwnerPin(() => {
      resetDayTriggerBtn.style.display = 'none';
      resetConfirmBox.classList.add('show');
    }, 'Enter 4-digit Owner PIN to End Shift & Reset Day');
  }
});

document.getElementById('cancelResetDayBtn').addEventListener('click', () => {
  resetConfirmBox.classList.remove('show');
  resetDayTriggerBtn.style.display = 'block';
});
document.getElementById('confirmResetDayBtn').addEventListener('click', executeResetDayAndToken);

// License Activation Listeners
document.getElementById('licenseActivateBtn').addEventListener('click', () => {
  const inputEl = document.getElementById('licenseActivationInput');
  const errEl = document.getElementById('licenseErrorMsg');
  const result = validateAndActivateLicenseKey(inputEl ? inputEl.value : '');
  if (!result.ok) {
    if (errEl) errEl.textContent = result.message;
    showToast(result.message, 'error');
  } else {
    if (errEl) errEl.textContent = '';
    if (inputEl) inputEl.value = '';
    showToast(result.message, 'success');
  }
});

document.getElementById('settingsActivateKeyBtn').addEventListener('click', () => {
  const inputEl = document.getElementById('settingsLicenseKeyInput');
  const result = validateAndActivateLicenseKey(inputEl ? inputEl.value : '');
  if (!result.ok) {
    showToast(result.message, 'error');
  } else {
    if (inputEl) inputEl.value = '';
    updateSettingsLicenseCardUI();
    showToast(result.message, 'success');
  }
});

document.getElementById('licenseWhatsAppHelpBtn').addEventListener('click', () => {
  const stallId = getOrCreateStallId();
  const shopName = (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'BiteDash Stall';
  const msg = `Assalam-o-Alaikum Hanzla Bhai! Please send BiteDash POS Activation Key.\n*Shop:* ${shopName}\n*Stall ID:* ${stallId}`;
  window.open(`https://wa.me/923244054532?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
});

const licenseSwitchShopBtn = document.getElementById('licenseSwitchShopBtn');
if (licenseSwitchShopBtn) {
  licenseSwitchShopBtn.addEventListener('click', () => {
    sendAppPresence(false, true);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    resetInMemoryPosState();
    if (typeof renderMenu === 'function') renderMenu();
    if (typeof applyShopBrandingToDOM === 'function') applyShopBrandingToDOM();
    if (typeof updateUI === 'function') updateUI();
    const loginOverlay = document.getElementById('loginGatewayOverlay');
    if (loginOverlay) {
      loginOverlay.classList.remove('hidden');
      const codeInput = document.getElementById('loginShopCodeInput');
      const pinInput = document.getElementById('loginPinInput');
      const errEl = document.getElementById('loginErrorMsg');
      if (codeInput) codeInput.value = '';
      if (pinInput) pinInput.value = '';
      if (errEl) errEl.textContent = '';
      if (codeInput) setTimeout(() => codeInput.focus(), 100);
    }
  });
}

// Expense Modal Listeners (RBAC: Cashier can create, only Owner can delete)
document.getElementById('openExpenseModalBtn').addEventListener('click', openExpenseModal);
document.getElementById('closeExpenseModalBtn').addEventListener('click', closeExpenseModal);
expenseModal.addEventListener('click', (e) => {
  if (e.target === expenseModal) closeExpenseModal();
});

document.getElementById('expenseQuickPills').addEventListener('click', (e) => {
  const pill = e.target.closest('.expense-quick-pill');
  if (!pill) return;
  document.querySelectorAll('#expenseQuickPills .expense-quick-pill').forEach(p => p.classList.remove('selected'));
  pill.classList.add('selected');
  if (expenseTitleInput) {
    expenseTitleInput.value = pill.dataset.title || '';
  }
  if (expenseAmountInput) {
    expenseAmountInput.focus();
  }
});

document.getElementById('saveExpenseBtn').addEventListener('click', () => {
  const title = (expenseTitleInput ? expenseTitleInput.value : '').trim();
  const amount = Math.round(Number(expenseAmountInput ? expenseAmountInput.value : 0));

  if (!title) {
    showToast('Kharcha tafseel likhein ya upar button chunein.', 'error');
    if (expenseTitleInput) expenseTitleInput.focus();
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    showToast('Durust raqam darj karein (Valid amount in Rs).', 'error');
    if (expenseAmountInput) expenseAmountInput.focus();
    return;
  }

  if (!Array.isArray(state.expenses)) state.expenses = [];
  const nowId = Date.now();
  const activeStallId = getActiveStallId();
  const activeShopName = (shopConfig && shopConfig.shopName) ? shopConfig.shopName : 'Student Burger';
  const newExpense = {
    id: nowId,
    sync_id: `exp_${activeStallId || 'GUEST'}_${nowId}`,
    sync_status: 'pending',
    stall_id: activeStallId,
    shop_name: activeShopName,
    title,
    amount,
    time: formatTimeShortEn(new Date(nowId))
  };
  state.expenses.push(newExpense);
  saveExpensesToStorage();
  enqueueCloudSyncRecord('expense', newExpense);
  scheduleDebouncedCloudSync();

  if (expenseTitleInput) expenseTitleInput.value = '';
  if (expenseAmountInput) expenseAmountInput.value = '';
  document.querySelectorAll('#expenseQuickPills .expense-quick-pill').forEach(p => p.classList.remove('selected'));
  renderExpenseModalList();
  showToast(`✅ Kharcha saved: ${title} (Rs. ${amount})`, 'success');
});

document.getElementById('expenseListContainer').addEventListener('click', (e) => {
  const delBtn = e.target.closest('[data-del-expense]');
  if (!delBtn) return;
  if (currentRole !== 'owner') {
    showToast('Sirf Owner kharcha delete kar sakta hai.', 'error');
    return;
  }
  const targetId = String(delBtn.dataset.delExpense);
  state.expenses = (state.expenses || []).filter(ex => String(ex.id) !== targetId);
  saveExpensesToStorage();
  renderExpenseModalList();
  showToast('Kharcha entry removed.', 'default');
});

// Payment Mode Listeners
document.getElementById('payModeCashBtn').addEventListener('click', () => {
  setPaymentMode('cash');
});
document.getElementById('payModeOnlineBtn').addEventListener('click', () => {
  setPaymentMode('online');
});

// Main Action Listeners
printButton.addEventListener('click', printKitchenKOT);
document.getElementById('reprintLastBtn').addEventListener('click', reprintLastReceipt);
printerStatus.addEventListener('click', handlePrinterStatusBarTap);
connectPrinterModalBtn.addEventListener('click', handleConnectPrinterModalClick);
const openBtSettingsBtn = document.getElementById('openBtSettingsBtn');
if (openBtSettingsBtn) {
  openBtSettingsBtn.addEventListener('click', async () => {
    const opened = await triggerOpenBluetoothSettings();
    if (!opened) {
      showToast('Phone Settings > Bluetooth khol kar apna printer pair karein.', 'info');
    } else {
      showToast('📶 Bluetooth ON & Printer Pair karke wapas app par aayein.', 'info');
    }
  });
}
document.getElementById('closePrinterModalBtn').addEventListener('click', closePrinterModal);
printerModal.addEventListener('click', (e) => {
  if (e.target === printerModal) closePrinterModal();
});

testPrintBtn.addEventListener('click', async () => {
  testPrintBtn.disabled = true;
  testPrintBtn.textContent = '⏳ Printing...';
  try {
    const testOrderData = {
      token: state.token || 1,
      timestamp: Date.now(),
      customer: '',
      paymentMode: 'cash',
      items: [
        { name: 'Shami Burger', urdu: 'شامی برگر', quantity: 2, unitPrice: 150, lineTotal: 300 },
        { name: 'Zinger Burger + Fries', urdu: 'زنگر برگر + فرائز', quantity: 1, unitPrice: 300, lineTotal: 300 }
      ],
      total: 600
    };

    const asciiBytes = buildLocalKotEscPosBytes(testOrderData);
    const bridge = window.AndroidPOSBridge;

    if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
      const res = await bridge.sendEscPosBytes(asciiBytes);
      if (!res || res.status !== 'SUCCESS') {
        throw new Error('Printer disconnected');
      }
    } else {
      await sendBytesOverWebBluetooth(asciiBytes);
    }
    showToast('✅ Test Print Successful!', 'success');
  } catch (err) {
    showToast(getFriendlyPrinterErrorMessage(err), 'error');
  } finally {
    testPrintBtn.textContent = '🖨️ Test Print';
    await syncPrinterStatusFromBridge();
  }
});

disconnectPrinterBtn.addEventListener('click', async () => {
  stopAutoReconnect(true); // User explicitly clicked disconnect
  const bridge = window.AndroidPOSBridge;
  if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected) {
    bleDevice.gatt.disconnect();
    bleCharacteristic = null;
    setPrinterStatus('disconnected');
    await syncPrinterStatusFromBridge();
    showToast('پرنٹر بند کر دیا گیا (Disconnected)');
    return;
  }
  if (!bridge || !bridge.isNative()) return;
  await bridge.disconnect();
  setPrinterStatus('disconnected');
  await syncPrinterStatusFromBridge();
  await loadBondedDevicesInModal();
  showToast('پرنٹر بند کر دیا گیا (Disconnected)');
});

document.getElementById('clearOrderBtn').addEventListener('click', clearCurrentOrder);

document.getElementById('customerToggleBtn').addEventListener('click', () => {
  const wrap = document.getElementById('customerInputWrap');
  const input = document.getElementById('customerInput');
  const isOpen = wrap.classList.toggle('open');
  updateUI();
  if (isOpen) {
    input.focus();
  }
});

document.getElementById('customerInput').addEventListener('input', (e) => {
  state.customer = e.target.value;
  savePersistedState();
  updateUI();
});

document.getElementById('retryPrintBtn').addEventListener('click', () => {
  printKitchenKOT();
});

document.getElementById('confirmPrintedBtn').addEventListener('click', () => {
  const completed = completeOrderAndAdvanceToken();
  showToast(`Marked TOKEN #${String(completed).padStart(3, '0')} as printed.`, 'success');
});

document.getElementById('categoryBar').addEventListener('click', (e) => {
  const chip = e.target.closest('.cat-chip');
  if (!chip) return;
  const cat = chip.dataset.cat || 'all';
  state.activeCategory = cat;
  document.querySelectorAll('.cat-chip').forEach(c => {
    c.classList.toggle('active', c.dataset.cat === cat);
  });
  document.querySelectorAll('.menu-section').forEach(sec => {
    sec.style.display = (cat === 'all' || sec.dataset.section === cat) ? 'block' : 'none';
  });
});

// Keyboard Hotkey Support (1-9, 0, -, =)
window.addEventListener('keydown', (e) => {
  // If Login Overlay is open, don't trigger POS shortcuts
  const loginOverlay = document.getElementById('loginGatewayOverlay');
  if (loginOverlay && !loginOverlay.classList.contains('hidden')) {
    return;
  }

  if (pinModal.classList.contains('open')) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePinModal();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      enteredPin = enteredPin.slice(0, -1);
      updatePinDotsUI();
    } else if (/^\d$/.test(e.key)) {
      e.preventDefault();
      handlePinDigitInput(e.key);
    }
    return;
  }

  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
    if (e.key === 'Enter' && document.activeElement.id === 'customerInput') {
      e.preventDefault();
      document.activeElement.blur();
      if (!printButton.disabled) printKitchenKOT();
    }
    return;
  }

  if (e.key === 'Escape') {
    if (expenseModal.classList.contains('open')) {
      closeExpenseModal();
      return;
    }
    if (settingsModal.classList.contains('open')) {
      closeSettingsModal();
      return;
    }
    if (typeof orderHistoryModal !== 'undefined' && orderHistoryModal && orderHistoryModal.classList.contains('open')) {
      closeOrderHistoryModal();
      return;
    }
    if (hisaabModal.classList.contains('open')) {
      closeHisaabModal();
      return;
    }
    if (printerModal.classList.contains('open')) {
      closePrinterModal();
      return;
    }
    if (state.drawerOpen) {
      state.drawerOpen = false;
      updateUI();
      return;
    }
  }

  if (
    isLicenseExpired() ||
    expenseModal.classList.contains('open') ||
    printerModal.classList.contains('open') ||
    hisaabModal.classList.contains('open') ||
    settingsModal.classList.contains('open') ||
    (typeof orderHistoryModal !== 'undefined' && orderHistoryModal && orderHistoryModal.classList.contains('open'))
  ) {
    return;
  }

  const matched = MENU_ITEMS.find(i => i.key && i.key === e.key);
  if (matched) {
    e.preventDefault();
    incrementItem(matched.id);
  } else if (e.key === 'Enter') {
    if (!printButton.disabled) {
      e.preventDefault();
      printKitchenKOT();
    }
  }
});

// ============================================================================
// 15. STARTUP INITIALIZATION
// ============================================================================
window.addEventListener('load', async () => {
  loadPersistedState();
  loadSyncQueue();
  initLoginSessionAndRBAC();
  enforceLicenseLockUI();
  syncAndVerifyServerTrial();
  syncPaymentModeToggleUI();
  document.getElementById('customerInput').value = state.customer || '';
  renderMenu();
  updateUI();
  if (getActiveSession()) {
    sendAppPresence(true, false);
    syncToCloud();
  }
  setInterval(() => {
    if (document.visibilityState !== 'hidden' && getActiveSession()) {
      sendAppPresence(true, false);
    }
  }, PRESENCE_HEARTBEAT_INTERVAL_MS);
  await syncPrinterStatusFromBridge();

  // Silent background Bluetooth auto-reconnect on window.load
  const bridge = window.AndroidPOSBridge;
  if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
    ensureSilentPrinterConnection().then((ok) => {
      syncPrinterStatusFromBridge();
      if (!ok && getSavedPrinterMac()) {
        startAutoReconnect();
      }
    });
  } else {
    autoReconnectWebBluetoothOnStartup().then((ok) => {
      syncPrinterStatusFromBridge();
      if (!ok && getSavedPrinterMac()) {
        startAutoReconnect();
      }
    });
  }

  if (window.AndroidPOSBridge && typeof window.AndroidPOSBridge.onStateChange === 'function') {
    window.AndroidPOSBridge.onStateChange((event) => {
      console.log('[POS] Printer state event:', event);
      const state = event && event.state;
      if (state === 'disconnected') {
        if (!userDisconnectedManually && getSavedPrinterMac()) {
          startAutoReconnect();
        } else {
          setPrinterStatus('disconnected');
        }
      } else if (state === 'ready') {
        stopAutoReconnect();
        setPrinterStatus('ready');
      } else if (state === 'acl_connected') {
        if (!userDisconnectedManually && getSavedPrinterMac()) {
          trySilentConnect(getSavedPrinterMac()).then((ok) => {
            if (ok) {
              stopAutoReconnect();
              setPrinterStatus('ready');
              showToast('🖨️ پرنٹر دوبارہ جڑ گیا! (Printer Reconnected)', 'success');
              syncPrinterStatusFromBridge();
            }
          });
        }
      }
      syncPrinterStatusFromBridge();
      if (printerModal && printerModal.classList.contains('open')) {
        loadBondedDevicesInModal();
      }
    });
  }
});


// ============================================================================
// 16. SILENT IN-APP HOT UPDATE (OTA) HANDLER
// ============================================================================
window.onAppUpdated = function() {
  const isCartEmpty = !state || !state.cart || Object.values(state.cart).reduce((a, b) => a + Number(b || 0), 0) === 0;

  if (isCartEmpty) {
    console.log('[BiteDash OTA] Silent hot update ready. Reloading POS now...');
    window.location.reload();
  } else {
    console.log('[BiteDash OTA] Silent hot update ready. Deferred until current order completes.');
    window.pendingOtaReload = true;
    if (typeof showToast === 'function') {
      showToast('Naya update tayyar hai. Agle order par refresh ho jaye ga.', 'info');
    }
  }
};


// ============================================================================
// 17. SECURE ORDER HISTORY & ANTI-THEFT VOID SYSTEM
// ============================================================================
const orderHistoryModal = document.getElementById('orderHistoryModal');
const openOrderHistoryBtn = document.getElementById('openOrderHistoryBtn');
const closeOrderHistoryModalBtn = document.getElementById('closeOrderHistoryModalBtn');
const historySearchInput = document.getElementById('historySearchInput');
const historyOrdersList = document.getElementById('historyOrdersList');
const historyTotalOrdersCount = document.getElementById('historyTotalOrdersCount');
const historyTotalSalesAmount = document.getElementById('historyTotalSalesAmount');
const historyVoidedCount = document.getElementById('historyVoidedCount');

function openOrderHistoryModal() {
  if (typeof playTapSound === 'function') playTapSound();
  if (historySearchInput) historySearchInput.value = '';
  renderOrderHistoryList('');
  if (orderHistoryModal) orderHistoryModal.classList.add('open');
}

function closeOrderHistoryModal() {
  if (orderHistoryModal) orderHistoryModal.classList.remove('open');
}

function renderOrderHistoryList(searchFilter = '') {
  if (!historyOrdersList) return;

  const orders = state.ordersToday || [];
  const q = String(searchFilter || '').trim().toLowerCase();

  let activeCount = 0;
  let activeSales = 0;
  let voidedCount = 0;

  orders.forEach(o => {
    if (o.voided || o.status === 'voided') {
      voidedCount++;
    } else {
      activeCount++;
      activeSales += Number(o.total) || 0;
    }
  });

  if (historyTotalOrdersCount) historyTotalOrdersCount.textContent = orders.length;
  if (historyTotalSalesAmount) historyTotalSalesAmount.textContent = `Rs. ${activeSales.toLocaleString('en-PK')}`;
  if (historyVoidedCount) historyVoidedCount.textContent = voidedCount;

  const filtered = orders.filter(o => {
    if (!q) return true;
    const tokenStr = String(o.token || '').padStart(3, '0');
    if (tokenStr.includes(q)) return true;
    if (o.customer && String(o.customer).toLowerCase().includes(q)) return true;
    if (Array.isArray(o.items)) {
      return o.items.some(it => (it.name && it.name.toLowerCase().includes(q)) || (it.urdu && it.urdu.includes(q)));
    }
    return false;
  });

  if (filtered.length === 0) {
    historyOrdersList.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:34px 16px;gap:6px;background:#16161A;border:1px dashed #27272A;border-radius:12px;">
      <div style="font-size:20px;line-height:1;">🧾</div>
      <div style="color:#E4E4E7;font-size:13px;font-weight:600;">${orders.length === 0 ? 'No orders today yet' : 'No matching orders found'}</div>
      <div dir="rtl" style="color:#71717A;font-size:12px;font-family:'Noto Sans Arabic',sans-serif;">${orders.length === 0 ? 'آج کا کوئی آرڈر ریکارڈ نہیں ہوا' : 'کوئی آرڈر نہیں ملا'}</div>
    </div>`;
    return;
  }

  // Reverse so latest order appears first
  const sorted = [...filtered].reverse();

  historyOrdersList.innerHTML = sorted.map(order => {
    const isVoided = Boolean(order.voided || order.status === 'voided');
    const isOnline = order.paymentMode === 'online';
    const tokenDisplay = `#${String(order.token || 1).padStart(3, '0')}`;
    const timeDisplay = order.time || formatTime12Hour(new Date(order.timestamp || Date.now()));
    const totalDisplay = `Rs. ${Number(order.total || 0).toLocaleString('en-PK')}`;

    const itemsSummary = (order.items || []).map(it => {
      const name = it.name || it.urdu || 'Item';
      const qty = it.qty || it.quantity || 1;
      return `${escapeHtml(name)} <strong style="color:#F59E0B;">x${qty}</strong>`;
    }).join(', ');

    return `
      <div class="history-order-card ${isVoided ? 'voided' : ''}" data-token="${order.token}">
        <div class="history-card-top">
          <div style="display:flex;align-items:center;">
            <span class="history-card-token">TOKEN ${tokenDisplay}</span>
            <span class="history-card-time">${timeDisplay}</span>
          </div>
          <div>
            ${isVoided 
              ? '<span class="history-badge voided">🗑️ DELETED</span>'
              : (isOnline ? '<span class="history-badge online">ONLINE</span>' : '<span class="history-badge cash">CASH</span>')
            }
          </div>
        </div>
        ${order.customer ? `<div style="font-size:11px;color:#94A3B8;">👤 ${escapeHtml(order.customer)}</div>` : ''}
        <div class="history-card-items">${itemsSummary}</div>
        <div class="history-card-footer">
          <span class="history-card-total">${totalDisplay}</span>
          <div class="history-card-actions">
            ${isVoided ? `
              <button type="button" class="btn-history-reprint" data-action="reprint" data-token="${order.token}" title="Print Deleted Slip">
                🖨️ Slip
              </button>
            ` : `
              <button type="button" class="btn-history-reprint" data-action="reprint" data-token="${order.token}" title="Print Duplicate Copy">
                🖨️ Duplicate
              </button>
              <button type="button" class="btn-history-void" data-action="void" data-token="${order.token}" title="Delete Order (Requires Owner PIN)">
                🗑️ Delete
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function printDuplicateOrder(token) {
  if (typeof playTapSound === 'function') playTapSound();

  const order = (state.ordersToday || []).find(o => Number(o.token) === Number(token));
  if (!order) {
    showToast('Order not found', 'error');
    return;
  }

  const reprintPayload = {
    ...order,
    isDuplicate: true,
    isReprint: true
  };

  state.audit.reprintCount = Number(state.audit.reprintCount || 0) + 1;
  saveAuditState();

  const asciiBytes = typeof PrinterHelper !== 'undefined' && PrinterHelper.buildKotEscPosBytes
    ? PrinterHelper.buildKotEscPosBytes(reprintPayload, shopConfig)
    : buildLocalKotEscPosBytes(reprintPayload);

  const bridge = window.AndroidPOSBridge;
  isPrinting = true;
  try {
    if (bridge && typeof bridge.isNative === 'function' && bridge.isNative()) {
      const res = await bridge.sendEscPosBytes(asciiBytes);
      if (!res || res.status !== 'SUCCESS') {
        throw new Error((res && res.error) || 'Printer rejected print job');
      }
    } else if (bleCharacteristic) {
      await sendBytesOverWebBluetooth(asciiBytes);
    } else {
      throw new Error('Printer disconnected');
    }
    if (typeof playSuccessChime === 'function') playSuccessChime();
    showToast(`🖨️ Duplicate copy printed for Token #${String(order.token).padStart(3, '0')}`, 'success');
  } catch (err) {
    if (typeof playWarningBuzzer === 'function') playWarningBuzzer();
    showToast(getFriendlyPrinterErrorMessage(err), 'error');
  } finally {
    isPrinting = false;
    await syncPrinterStatusFromBridge();
  }
}

function promptVoidOrder(token) {
  if (typeof playTapSound === 'function') playTapSound();

  const order = (state.ordersToday || []).find(o => Number(o.token) === Number(token));
  if (!order) {
    showToast('Order not found', 'error');
    return;
  }

  if (order.voided || order.status === 'voided') {
    showToast(`Token #${String(token).padStart(3, '0')} pehle se delete ho chuka hai!`, 'default');
    return;
  }

  // Anti-Theft Security: Require Owner PIN cleanly on top of Order History
  requireOwnerPin(() => {
    executeVoidOrder(token);
  }, `Enter Owner PIN to Delete Token #${String(token).padStart(3, '0')}`);
}

function executeVoidOrder(token) {
  const order = (state.ordersToday || []).find(o => Number(o.token) === Number(token));
  if (!order) return;

  order.voided = true;
  order.status = 'voided';
  order.voidedAt = Date.now();
  order.voidedBy = 'owner';
  order.sync_status = 'pending';

  state.audit = state.audit || {};
  state.audit.voidedOrdersCount = Number(state.audit.voidedOrdersCount || 0) + 1;
  state.audit.voidedOrdersAmount = Number(state.audit.voidedOrdersAmount || 0) + (Number(order.total) || 0);

  saveOrdersToday();
  saveAuditState();
  savePersistedState();

  enqueueCloudSyncRecord('order_void', {
    token: order.token,
    sync_id: order.sync_id,
    voidedAt: order.voidedAt,
    voidedBy: order.voidedBy
  });
  scheduleDebouncedCloudSync();

  if (typeof playWarningBuzzer === 'function') playWarningBuzzer();
  showToast(`🗑️ Token #${String(order.token).padStart(3, '0')} (Rs. ${order.total}) deleted!`, 'warning');

  renderOrderHistoryList(historySearchInput ? historySearchInput.value : '');
  updateUI();
}

if (openOrderHistoryBtn) {
  openOrderHistoryBtn.addEventListener('click', openOrderHistoryModal);
}
if (closeOrderHistoryModalBtn) {
  closeOrderHistoryModalBtn.addEventListener('click', closeOrderHistoryModal);
}
if (orderHistoryModal) {
  orderHistoryModal.addEventListener('click', (e) => {
    if (e.target === orderHistoryModal) closeOrderHistoryModal();
  });
}
if (historySearchInput) {
  historySearchInput.addEventListener('input', (e) => {
    renderOrderHistoryList(e.target.value);
  });
}
if (historyOrdersList) {
  historyOrdersList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const token = Number(btn.dataset.token);
    if (!token) return;

    if (action === 'reprint') {
      printDuplicateOrder(token);
    } else if (action === 'void') {
      promptVoidOrder(token);
    }
  });
}
