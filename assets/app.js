/* ============================================================
   Marklet — cliente
   ============================================================ */
const API = 'api.php';

const PALETTE = [
  '#6366f1', '#4f46e5', '#4338ca', '#3730a3',
  '#8b5cf6', '#7c3aed', '#a855f7', '#9333ea',
  '#ec4899', '#db2777', '#f43f5e', '#e11d48',
  '#ef4444', '#dc2626', '#f97316', '#ea580c',
  '#f59e0b', '#d97706', '#eab308', '#ca8a04',
  '#84cc16', '#65a30d', '#22c55e', '#16a34a',
  '#10b981', '#059669', '#14b8a6', '#0d9488',
  '#06b6d4', '#0891b2', '#0ea5e9', '#0284c7',
  '#3b82f6', '#2563eb', '#64748b', '#475569',
  '#334155', '#1e293b'
];

const BG_PRESETS = [
  { name: 'Dark Slate (Default)', value: '#0f172a' },
  { name: 'Midnight Violet', value: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0f172a 70%)' },
  { name: 'Cyber Space', value: 'linear-gradient(135deg, #180927 0%, #2b1055 50%, #0f172a 100%)' },
  { name: 'Deep Ocean', value: 'linear-gradient(135deg, #0b132b 0%, #1c2541 50%, #3a506b 100%)' },
  { name: 'Aurora Borealis', value: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)' },
  { name: 'Emerald Forest', value: 'linear-gradient(135deg, #064e3b 0%, #022c22 60%, #041410 100%)' },
  { name: 'Royal Indigo', value: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 100%)' },
  { name: 'Dark Velvet', value: 'linear-gradient(135deg, #3b0764 0%, #180927 100%)' },
  { name: 'Sunset Horizon', value: 'linear-gradient(135deg, #4a154b 0%, #2b1055 50%, #110726 100%)' },
  { name: 'Clean Light', value: '#f1f5f9' },
  { name: 'Soft Sky Light', value: 'linear-gradient(135deg, #e0f2fe 0%, #f1f5f9 100%)' },
  { name: 'Warm Dawn Light', value: 'linear-gradient(135deg, #fff7ed 0%, #fdf4ff 100%)' },
  { name: 'Pure Dark', value: '#000000' },
  { name: 'Pure White', value: '#ffffff' },
];

const STAMP_KEY = 'marklet_favicon_stamp';
function getStoredStamp() {
  const v = localStorage.getItem(STAMP_KEY);
  return v ? parseInt(v, 10) : 0;
}
function setStoredStamp(v) {
  localStorage.setItem(STAMP_KEY, String(v));
  state.favicon_stamp = v;
}

let state = { user: null, settings: {}, folders: [], favicons: {}, favicon_stamp: 0 };
let currentTheme = 'dark';
let currentGrid = {
  tv:                  320,
  breakpointTv:        1920,
  desktop:             320,
  breakpointLaptop:    1366,
  laptop:              300,
  breakpoint:          780,
  tablet:              320,
  breakpointFoldable:  640,
  foldable:            280,
  breakpointMobile:    420,
  mobile:              240,
};

/* ---------- utilidades ---------- */
async function api(action, data = null) {
  const opts = { method: data ? 'POST' : 'GET', credentials: 'same-origin' };
  const url = `${API}?action=${encodeURIComponent(action)}`;
  if (data) {
    opts.headers = { 'Content-Type': 'application/json' };
    opts.body = JSON.stringify(data);
  }
  const r = await fetch(url, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok && j.error) throw new Error(j.error);
  return j;
}

function showToast(msg, icon = 'fa-circle-check') {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<i class="fa-solid ${icon}"></i><span></span>`;
  el.querySelector('span').textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/* MD5 para Gravatar */
function md5(str){function r(n,c){return(n<<c)|(n>>>(32-c));}const X=[];let i,j;const len=str.length;for(i=0;i<len;i++)X[i>>2]|=(str.charCodeAt(i)&0xff)<<((i%4)*8);X[len>>2]|=0x80<<((len%4)*8);const bitLen=len*8;X[(((len+8)>>6)<<4)+14]=bitLen;let a=1732584193,b=-271733879,c=-1732584194,d=271733878;const S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];const K=[];for(i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);for(i=0;i<X.length;i+=16){const oa=a,ob=b,oc=c,od=d;for(j=0;j<64;j++){let f,g;if(j<16){f=(b&c)|(~b&d);g=j;}else if(j<32){f=(d&b)|(~d&c);g=(5*j+1)%16;}else if(j<48){f=b^c^d;g=(3*j+5)%16;}else{f=c^(b|~d);g=(7*j)%16;}const tmp=d;d=c;c=b;b=(b+r(a+f+K[j]+(X[i+g]|0),S[j]))|0;a=tmp;}a=(a+oa)|0;b=(b+ob)|0;c=(c+oc)|0;d=(d+od)|0;}function toHex(n){let s='';for(let k=0;k<4;k++)s+=((n>>(k*8))&0xff).toString(16).padStart(2,'0');return s;}return toHex(a)+toHex(b)+toHex(c)+toHex(d);}
function gravatarUrl(email,size=200){return `https://www.gravatar.com/avatar/${md5((email||'').trim().toLowerCase())}?d=identicon&s=${size}`;}
function getUserAvatar(user, size=80){
  if (user && user.avatar_url && user.avatar_url.trim()) return user.avatar_url.trim();
  return gravatarUrl(user ? user.email : '', size);
}

/* Contraste WCAG */
function hexToRgb(hex){hex=hex.replace('#','');if(hex.length===3)hex=hex.split('').map(c=>c+c).join('');return[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)];}
function luminance(rgb){const[r,g,b]=rgb.map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*r+0.7152*g+0.0722*b;}
function contrastRatio(a,b){const la=luminance(hexToRgb(a)),lb=luminance(hexToRgb(b));const l=Math.max(la,lb),d=Math.min(la,lb);return(l+0.05)/(d+0.05);}
function textColorFor(bg){
  if (!bg || !bg.startsWith('#') || bg.length < 4) return '#ffffff';
  try {
    const w='#ffffff',k='#0f172a';
    const cw=contrastRatio(bg,w),cb=contrastRatio(bg,k);
    if(cw>=4.5)return w;if(cb>=4.5)return k;
    return cw>cb?w:k;
  } catch { return '#ffffff'; }
}

function domainOf(url){
  try { const u = new URL(url.startsWith('http')?url:'https://'+url); return u.hostname.replace(/^www\./,''); }
  catch { return url.replace(/^https?:\/\//,'').split('/')[0]; }
}
function faviconUrl(url, force = false) {
  const d = domainOf(url);
  const stamp = state.favicon_stamp || getStoredStamp() || 0;
  let u = `favicon.php?domain=${encodeURIComponent(d)}&v=${stamp}`;
  if (force) u += '&force=1';
  return u;
}

/* ============================================================
   LOGIN & RECORDAR SESIÓN
   ============================================================ */
let loginMode = 'login';
async function loadCaptcha() {
  try {
    const r = await api('captcha');
    document.getElementById('captchaQuestion').textContent = r.question || '';
    document.getElementById('captchaInput').value = '';
  } catch {}
}
function setLoginMode(mode){
  loginMode = mode;
  document.getElementById('toggleMode').textContent = mode==='login' ? I18N.t('noAccount') : I18N.t('haveAccount');
  document.getElementById('toggleLink').textContent = mode==='login' ? I18N.t('doRegister') : I18N.t('doLogin');
  document.getElementById('loginBtn').textContent = mode==='login' ? I18N.t('login') : I18N.t('register');
  document.getElementById('loginError').textContent = '';
  const field = document.getElementById('captchaField');
  if (mode === 'register') { field.style.display = 'block'; loadCaptcha(); }
  else { field.style.display = 'none'; }
}
document.getElementById('toggleLink')?.addEventListener('click', () => setLoginMode(loginMode==='login'?'register':'login'));
document.getElementById('emailInput')?.addEventListener('input', e => {
  const v = e.target.value.trim();
  const src = (v && /.+@.+\..+/.test(v)) ? gravatarUrl(v,200) : 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&s=200';
  document.getElementById('loginAvatar').src = src;
});
document.getElementById('passInput')?.addEventListener('keydown', e => { if (e.key==='Enter') document.getElementById('loginBtn').click(); });
document.getElementById('loginBtn')?.addEventListener('click', async () => {
  const email = document.getElementById('emailInput').value.trim();
  const pass  = document.getElementById('passInput').value;
  const captcha = document.getElementById('captchaInput')?.value.trim();
  const remember = !!document.getElementById('rememberMeCheck')?.checked;
  const err = document.getElementById('loginError');
  err.textContent = '';
  try {
    const payload = { email, pass, remember };
    if (loginMode === 'register') payload.captcha = captcha;
    const res = await api(loginMode, payload);
    if (remember && res.remember_token) {
      localStorage.setItem('marklet_remember', res.remember_token);
    } else {
      localStorage.removeItem('marklet_remember');
    }
    location.reload();
  } catch(e) {
    err.textContent = e.message;
    if (loginMode === 'register') loadCaptcha();
  }
});
async function doLogout(){
  localStorage.removeItem('marklet_remember');
  await api('logout', {});
  location.reload();
}
document.getElementById('logoutBtn')?.addEventListener('click', doLogout);
document.getElementById('mLogoutBtn')?.addEventListener('click', doLogout);

/* ============================================================
   PERFIL DE USUARIO
   ============================================================ */
function openProfileModal(){
  if (!state.user) return;
  const u = state.user;
  document.getElementById('profileAvatarPreview').src = getUserAvatar(u, 120);
  document.getElementById('profileAvatarInput').value = u.avatar_url || '';
  document.getElementById('profileNameInput').value = u.display_name || u.email.split('@')[0];
  document.getElementById('profileEmailInput').value = u.email;
  document.getElementById('profileCurrentPass').value = '';
  document.getElementById('profileNewPass').value = '';
  document.getElementById('profileConfirmPass').value = '';
  document.getElementById('profileError').textContent = '';

  document.getElementById('profileAvatarInput').oninput = e => {
    const val = e.target.value.trim();
    document.getElementById('profileAvatarPreview').src = val || gravatarUrl(document.getElementById('profileEmailInput').value, 120);
  };
  document.getElementById('profileEmailInput').oninput = e => {
    if (!document.getElementById('profileAvatarInput').value.trim()) {
      document.getElementById('profileAvatarPreview').src = gravatarUrl(e.target.value, 120);
    }
  };

  document.getElementById('profileModal').style.display = 'flex';
}
document.getElementById('profileAvatarClearBtn')?.addEventListener('click', () => {
  const avatarInput = document.getElementById('profileAvatarInput');
  if (avatarInput) avatarInput.value = '';
  document.getElementById('profileAvatarPreview').src = gravatarUrl(document.getElementById('profileEmailInput').value, 120);
});
document.getElementById('userChipBtn')?.addEventListener('click', openProfileModal);
document.getElementById('mProfileBtn')?.addEventListener('click', () => {
  closeDropdown();
  openProfileModal();
});
document.getElementById('profileCancelBtn')?.addEventListener('click', () => {
  document.getElementById('profileModal').style.display = 'none';
});
document.getElementById('profileSaveBtn')?.addEventListener('click', async () => {
  const displayName = document.getElementById('profileNameInput').value.trim();
  const email = document.getElementById('profileEmailInput').value.trim();
  const avatarUrl = document.getElementById('profileAvatarInput').value.trim();
  const currentPass = document.getElementById('profileCurrentPass').value;
  const newPass = document.getElementById('profileNewPass').value;
  const confirmPass = document.getElementById('profileConfirmPass').value;
  const err = document.getElementById('profileError');
  err.textContent = '';

  if (!email) { err.textContent = I18N.t('errorEmptyEmail'); return; }
  if (newPass) {
    if (newPass.length < 4) { err.textContent = I18N.t('errorPassLength'); return; }
    if (newPass !== confirmPass) { err.textContent = I18N.t('errorPassMatch'); return; }
    if (!currentPass) { err.textContent = I18N.t('errorCurrentPassRequired'); return; }
  }

  try {
    const res = await api('user_update', {
      display_name: displayName,
      email: email,
      avatar_url: avatarUrl,
      current_pass: currentPass,
      new_pass: newPass,
    });
    state.user = res.user;
    document.getElementById('headerAvatar').src = getUserAvatar(state.user, 80);
    document.getElementById('headerName').textContent = state.user.display_name || state.user.email.split('@')[0];
    document.getElementById('profileModal').style.display = 'none';
    showToast(I18N.t('toastProfileUpdated') || 'Perfil actualizado', 'fa-check');
  } catch(e) {
    err.textContent = e.message;
  }
});

/* ============================================================
   TOGGLE ADD-FORM EN RESPONSIVE
   ============================================================ */
const toggleAddFormBtn = document.getElementById('toggleAddFormBtn');
const addForm = document.getElementById('addForm');
toggleAddFormBtn?.addEventListener('click', () => {
  if (addForm) {
    addForm.classList.toggle('open');
    if (addForm.classList.contains('open')) {
      document.getElementById('newUrl')?.focus();
    }
  }
});
document.getElementById('mToggleAddFormBtn')?.addEventListener('click', () => {
  closeDropdown();
  if (addForm) {
    addForm.classList.toggle('open');
    if (addForm.classList.contains('open')) {
      document.getElementById('newUrl')?.focus();
    }
  }
});

/* ============================================================
   CARGA DE ESTADO
   ============================================================ */
async function loadState(){
  const s = await api('state');
  state.user = s.user;
  state.settings = s.settings || {};
  state.folders = s.folders || [];
  state.favicons = s.favicons || {};
  state.favicon_stamp = s.favicon_stamp || 0;

  if (!s.favicon_stamp && getStoredStamp()) {
    state.favicon_stamp = getStoredStamp();
  } else if (s.favicon_stamp) {
    setStoredStamp(s.favicon_stamp);
  }

  // Idioma
  const savedLang = state.settings.language || localStorage.getItem('marklet_lang') || 'es';
  I18N.setLanguage(savedLang);

  currentTheme = state.settings.theme || 'dark';
  currentGrid = {
    tv:                  parseInt(state.settings.grid_tv ?? 320, 10),
    breakpointTv:        parseInt(state.settings.grid_breakpoint_tv ?? 1920, 10),
    desktop:             parseInt(state.settings.grid_desktop ?? 320, 10),
    breakpointLaptop:    parseInt(state.settings.grid_breakpoint_laptop ?? 1366, 10),
    laptop:              parseInt(state.settings.grid_laptop ?? 300, 10),
    breakpoint:          parseInt(state.settings.grid_breakpoint ?? 780, 10),
    tablet:              parseInt(state.settings.grid_tablet ?? 320, 10),
    breakpointFoldable:  parseInt(state.settings.grid_breakpoint_foldable ?? 640, 10),
    foldable:            parseInt(state.settings.grid_foldable ?? 280, 10),
    breakpointMobile:    parseInt(state.settings.grid_breakpoint_mobile ?? 420, 10),
    mobile:              parseInt(state.settings.grid_mobile ?? 240, 10),
  };

  document.getElementById('headerAvatar').src = getUserAvatar(state.user, 80);
  document.getElementById('headerName').textContent = state.user.display_name || state.user.email.split('@')[0];

  applyTheme();
  applyBg();
  applyRadius();
  applyCustomCss(state.settings.custom_css || '');
  applyAppearance();
  render();
  ensureFavicons();
}

/* ---------- Tema ---------- */
function applyTheme(){
  document.body.setAttribute('data-theme', currentTheme);
  const btn = document.getElementById('themeBtn');
  if (btn) btn.innerHTML = currentTheme==='dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}
document.getElementById('themeBtn')?.addEventListener('click', async () => {
  currentTheme = currentTheme==='dark'?'light':'dark';
  applyTheme();
  await api('settings_update', { theme: currentTheme });
});

/* ---------- Fondo global ---------- */
function applyBg(){
  const url = state.settings.bg_url || '';
  const color = state.settings.bg_color || '';
  if (color) {
    document.body.style.backgroundImage = 'none';
    if (color.includes('gradient')) {
      document.body.style.background = color;
      document.body.style.backgroundAttachment = 'fixed';
    } else {
      document.body.style.backgroundColor = color;
      document.body.style.backgroundImage = 'none';
    }
  } else if (url) {
    document.body.style.backgroundColor = '';
    document.body.style.backgroundImage = `url("${url}")`;
  } else {
    document.body.style.backgroundColor = '';
    document.body.style.backgroundImage = 'none';
  }
}

/* ---------- Redondeo de bordes (Cards, Modals, Fields) ---------- */
function applyRadius(){
  const s = state.settings || {};
  const root = document.documentElement;
  const rc = s.radius_cards != null ? parseInt(s.radius_cards, 10) : 14;
  const rm = s.radius_modals != null ? parseInt(s.radius_modals, 10) : 16;
  const rf = s.radius_fields != null ? parseInt(s.radius_fields, 10) : 10;
  root.style.setProperty('--radius-cards', rc + 'px');
  root.style.setProperty('--radius-modals', rm + 'px');
  root.style.setProperty('--radius-fields', rf + 'px');
}

/* ---------- CSS personalizado ---------- */
function applyCustomCss(css){
  let el = document.getElementById('user-custom-css');
  if (!el) { el = document.createElement('style'); el.id = 'user-custom-css'; document.head.appendChild(el); }
  el.textContent = css || '';
}

/* ---------- Apariencia global ---------- */
function applyAppearance(){
  const s = state.settings;
  const root = document.documentElement;
  const linkBg = s.link_bg || '';
  if (linkBg) {
    root.style.setProperty('--link-bg', linkBg);
    if (linkBg !== 'transparent' && linkBg.startsWith('#')) {
      const auto = textColorFor(linkBg);
      root.style.setProperty('--link-fg', auto);
    } else {
      root.style.setProperty('--link-fg', currentTheme === 'dark' ? '#e2e8f0' : '#0f172a');
    }
  } else {
    root.style.removeProperty('--link-bg');
    root.style.removeProperty('--link-fg');
  }
  const folderBg = s.folder_bg || '';
  const folderOp = s.folder_opacity != null ? parseFloat(s.folder_opacity) : 1;
  if (folderBg === 'transparent') {
    root.style.setProperty('--folder-bg', 'transparent');
  } else if (folderBg.startsWith('image:')) {
    root.style.setProperty('--folder-bg', `url("${folderBg.slice(6)}") center/cover no-repeat`);
  } else if (folderBg) {
    root.style.setProperty('--folder-bg', folderBg);
  } else {
    root.style.removeProperty('--folder-bg');
  }
  root.style.setProperty('--folder-opacity', String(folderOp));
}

/* ---------- Rejilla responsive por columnas reales (soporte infinito de columnas) ---------- */
function getBoardMetrics(){
  const w = window.innerWidth;
  // En <= 640px el padding es 12px (total 24px) y gap es 12px.
  // En > 640px el padding es 22px (total 44px) y gap es 18px.
  const pad = w <= 640 ? 24 : 44;
  const gap = w <= 640 ? 12 : 18;
  const avail = Math.max(0, w - pad);
  return { pad, gap, avail };
}

function calculateFittingCols(minW){
  const { gap, avail } = getBoardMetrics();
  if (avail <= minW) return 1;
  // Para N columnas, el ancho requerido es: N * minW + (N - 1) * gap = N * (minW + gap) - gap
  // Por tanto: N * (minW + gap) - gap <= avail  <=>  N <= (avail + gap) / (minW + gap)
  const fit = Math.floor((avail + gap) / (minW + gap));
  return Math.max(1, fit);
}

function getActiveBreakpointInfo(){
  const w = window.innerWidth;
  if (w < (currentGrid.breakpointMobile || 420)) {
    const minW = Math.max(50, currentGrid.mobile || 240);
    return { name: 'mobile', minWidth: minW, cols: calculateFittingCols(minW) };
  }
  if (w < (currentGrid.breakpointFoldable || 640)) {
    const minW = Math.max(50, currentGrid.foldable || 280);
    return { name: 'foldable', minWidth: minW, cols: calculateFittingCols(minW) };
  }
  if (w < currentGrid.breakpoint) {
    const minW = Math.max(50, currentGrid.tablet || 320);
    return { name: 'tablet', minWidth: minW, cols: calculateFittingCols(minW) };
  }
  if (w < currentGrid.breakpointLaptop) {
    const minW = Math.max(50, currentGrid.laptop || 300);
    return { name: 'laptop', minWidth: minW, cols: calculateFittingCols(minW) };
  }
  if (w < currentGrid.breakpointTv) {
    const minW = Math.max(50, currentGrid.desktop || 320);
    return { name: 'desktop', minWidth: minW, cols: calculateFittingCols(minW) };
  }
  const minW = Math.max(50, currentGrid.tv || 320);
  return { name: 'tv', minWidth: minW, cols: calculateFittingCols(minW) };
}

function computeColumns(){
  const info = getActiveBreakpointInfo();
  return info.cols;
}

function safeUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const u = url.trim();
  if (/^\s*(javascript|data|vbscript|file):/i.test(u)) return '#';
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(u) && !u.startsWith('/') && !u.startsWith('#')) {
    return 'https://' + u;
  }
  return u;
}

function applyFolderModes(){
  document.querySelectorAll('.folder').forEach(f => {
    f.classList.toggle('folder-noscroll', !!+state.settings.no_scroll_folders);
  });
}
window.addEventListener('resize', () => {
  render();
});

/* ============================================================
   RENDER (COLUMNAS REALES Y POSICIONAMIENTO SÓLIDO)
   ============================================================ */
let draggedItem = null;      // { type: 'link'|'folder', folderId, linkId, fromCol }
let dragPlaceholder = null;
let folderDropPlaceholder = null;
let bodyDropIndex = -1;

function updateFolderDropPlaceholder(columnEl, y) {
  if (!folderDropPlaceholder || folderDropPlaceholder.parentNode !== columnEl) {
    if (folderDropPlaceholder && folderDropPlaceholder.parentNode) folderDropPlaceholder.remove();
    folderDropPlaceholder = document.createElement('div');
    folderDropPlaceholder.className = 'folder-drop-placeholder';
  }

  const folders = [...columnEl.querySelectorAll('.folder')]
    .filter(f => !f.classList.contains('folder-dragging'));

  let before = null;
  for (const f of folders) {
    const r = f.getBoundingClientRect();
    if (y < r.top + r.height / 2) { before = f; break; }
  }

  if (before) {
    columnEl.insertBefore(folderDropPlaceholder, before);
  } else if (folders.length) {
    folders[folders.length - 1].after(folderDropPlaceholder);
  } else {
    columnEl.appendChild(folderDropPlaceholder);
  }

  let pos = 0;
  for (const f of folders) {
    const cmp = f.compareDocumentPosition(folderDropPlaceholder);
    if (cmp & Node.DOCUMENT_POSITION_FOLLOWING) pos++;
    else break;
  }
  return pos;
}

function removeFolderDropPlaceholder() {
  if (folderDropPlaceholder && folderDropPlaceholder.parentNode) {
    folderDropPlaceholder.remove();
  }
  folderDropPlaceholder = null;
}

function render(){
  const board = document.getElementById('board');
  if (!board) return;
  board.innerHTML = '';
  const bpInfo = getActiveBreakpointInfo();
  const cols = bpInfo.cols;

  document.documentElement.style.setProperty('--col-min-width', (cols <= 1 ? '100%' : `${bpInfo.minWidth}px`));

  // Crear columnas reales en el DOM
  const colElements = [];
  for (let c = 0; c < cols; c++) {
    const colDiv = document.createElement('div');
    colDiv.className = 'board-column';
    colDiv.dataset.col = String(c);
    setupColumnDrop(colDiv, c);
    board.appendChild(colDiv);
    colElements.push(colDiv);
  }

  // Agrupar carpetas por columna según su posición global ordenada
  // Ordenar primero todas las carpetas según su orden canónico (position)
  const sortedFolders = [...state.folders].sort((a, b) => {
    const pa = a.position ?? 0;
    const pb = b.position ?? 0;
    if (pa !== pb) return pa - pb;
    const ca = a.col_index ?? 0;
    const cb = b.col_index ?? 0;
    if (ca !== cb) return ca - cb;
    return (a.pos_index ?? 0) - (b.pos_index ?? 0);
  });

  const columnBuckets = Array.from({ length: cols }, () => []);
  sortedFolders.forEach((f, idx) => {
    // Si cols coincide con el número de columnas donde se configuraron los col_index (o si se asignó explícitamente),
    // f.col_index % cols distribuye de forma coherente.
    // Usando idx % cols garantizamos que NINGUNA columna quede vacía si hay carpetas disponibles.
    const assignedCol = idx % cols;
    columnBuckets[assignedCol].push(f);
  });

  columnBuckets.forEach((bucket, cIdx) => {
    bucket.forEach((f, pIdx) => {
      colElements[cIdx].appendChild(renderFolder(f, cIdx, pIdx));
    });
  });

  applyFolderModes();
}

function setupColumnDrop(colDiv, colIndex) {
  colDiv.addEventListener('dragover', e => {
    if (!draggedItem || draggedItem.type !== 'folder') return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    colDiv.classList.add('drag-target');
    updateFolderDropPlaceholder(colDiv, e.clientY);
  });

  colDiv.addEventListener('dragleave', e => {
    if (!colDiv.contains(e.relatedTarget)) {
      colDiv.classList.remove('drag-target');
      removeFolderDropPlaceholder();
    }
  });

  colDiv.addEventListener('drop', async e => {
    if (!draggedItem || draggedItem.type !== 'folder') return;
    e.preventDefault();
    e.stopPropagation();
    colDiv.classList.remove('drag-target');

    const dropPos = updateFolderDropPlaceholder(colDiv, e.clientY);
    removeFolderDropPlaceholder();

    const cols = computeColumns();
    const targetFolder = state.folders.find(f => f.id === draggedItem.folderId);
    if (!targetFolder) { draggedItem = null; return; }

    // Orden actual
    const sorted = [...state.folders].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    
    // Agrupar cómo están renderizadas actualmente
    const buckets = Array.from({ length: cols }, () => []);
    sorted.forEach((f, idx) => {
      buckets[idx % cols].push(f);
    });

    // Remover targetFolder de su bucket actual
    let removed = null;
    for (const b of buckets) {
      const idx = b.findIndex(x => x.id === targetFolder.id);
      if (idx !== -1) {
        removed = b.splice(idx, 1)[0];
        break;
      }
    }
    if (!removed) removed = targetFolder;

    // Insertar en dropPos en la columna destino
    const targetBucket = buckets[colIndex] || [];
    targetBucket.splice(dropPos, 0, removed);

    // Reconstruir lista plana alternada por filas para orden continuo y estable
    const maxLen = Math.max(...buckets.map(b => b.length));
    const newOrder = [];
    for (let r = 0; r < maxLen; r++) {
      for (let c = 0; c < cols; c++) {
        if (buckets[c] && buckets[c][r]) {
          newOrder.push(buckets[c][r]);
        }
      }
    }

    // Reasignar position y col_index / pos_index
    newOrder.forEach((f, idx) => {
      f.position = idx;
      f.col_index = idx % cols;
      f.pos_index = Math.floor(idx / cols);
    });

    draggedItem = null;
    render();

    try {
      const items = state.folders.map(f => ({
        id: f.id,
        col_index: f.col_index ?? 0,
        pos_index: f.pos_index ?? 0,
        position: f.position ?? 0
      }));
      await api('folders_reorder', { items });
    } catch(err) {
      showToast(err.message, 'fa-circle-exclamation');
    }
  });
}

function renderFolder(folder, colIndex, posIndex){
  const box = document.createElement('div');
  box.className = 'folder';
  box.dataset.folderId = folder.id;
  box.dataset.colIndex = String(colIndex);
  box.dataset.posIndex = String(posIndex);

  const bg = folder.color || '#6366f1';
  const fg = textColorFor(bg);

  /* --- HEAD --- */
  const head = document.createElement('div');
  head.className = 'folder-head';
  head.style.background = bg;
  head.style.color = fg;
  head.draggable = true;

  const title = document.createElement('div');
  title.className = 'folder-title';
  title.textContent = folder.name;
  title.title = folder.name;
  title.addEventListener('dblclick', e => {
    e.stopPropagation();
    enableTitleEdit(title, folder);
  });
  title.addEventListener('blur', async () => {
    title.contentEditable = 'false';
    const nn = title.textContent.trim() || folder.name;
    title.textContent = nn;
    if (nn !== folder.name) {
      folder.name = nn;
      await api('folder_update', { id: folder.id, name: nn });
    }
  });
  title.addEventListener('keydown', e => {
    if (e.key==='Enter') { e.preventDefault(); title.blur(); }
    if (e.key==='Escape') { title.textContent = folder.name; title.blur(); }
  });

  const actions = document.createElement('div');
  actions.className = 'folder-actions';

  const count = document.createElement('span');
  count.className = 'folder-count';
  count.style.background = fg === '#ffffff' ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.15)';
  count.style.color = fg;
  count.textContent = folder.links.length;
  actions.appendChild(count);

  // Botón renombrar herramienta
  const renameBtn = document.createElement('button');
  renameBtn.className = 'folder-btn';
  renameBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
  renameBtn.title = I18N.t('rename') || 'Renombrar';
  renameBtn.style.color = fg;
  renameBtn.addEventListener('click', e => {
    e.stopPropagation();
    enableTitleEdit(title, folder);
  });

  const addBtn = document.createElement('button');
  addBtn.className = 'folder-btn';
  addBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
  addBtn.title = I18N.t('addLinkHere');
  addBtn.style.color = fg;
  addBtn.addEventListener('click', e => { e.stopPropagation(); openAddInFolder(folder); });

  const colorBtn = document.createElement('button');
  colorBtn.className = 'folder-btn';
  colorBtn.innerHTML = '<i class="fa-solid fa-palette"></i>';
  colorBtn.title = I18N.t('headerColor');
  colorBtn.style.color = fg;
  colorBtn.addEventListener('click', e => {
    e.stopPropagation();
    const row = box.querySelector('.folder-color-picker-box');
    row.style.display = row.style.display==='none'?'flex':'none';
  });

  const delBtn = document.createElement('button');
  delBtn.className = 'folder-btn';
  delBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
  delBtn.title = I18N.t('deleteFolder');
  delBtn.style.color = fg;
  delBtn.addEventListener('click', e => {
    e.stopPropagation();
    askConfirm(I18N.t('deleteFolder'), I18N.t('confirmDeleteFolder', { name: folder.name, count: folder.links.length }), async () => {
      await api('folder_delete', { id: folder.id });
      state.folders = state.folders.filter(f => f.id !== folder.id);
      render();
      showToast(I18N.t('toastFolderDeleted'), 'fa-trash');
    });
  });

  actions.appendChild(renameBtn);
  actions.appendChild(addBtn);
  actions.appendChild(colorBtn);
  actions.appendChild(delBtn);

  head.appendChild(title);
  head.appendChild(actions);

  /* --- BODY --- */
  const body = document.createElement('div');
  body.className = 'folder-body';
  body.dataset.folderId = folder.id;

  // Folder color picker row
  const colorBox = document.createElement('div');
  colorBox.className = 'folder-color-picker-box';
  colorBox.style.cssText = 'display:none;flex-direction:column;gap:8px;padding:8px;background:var(--surface-2);border-radius:var(--radius-fields,10px);margin-bottom:8px;border:1px solid var(--border);';

  const colorRow = document.createElement('div');
  colorRow.className = 'color-row';
  PALETTE.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'swatch' + (c===folder.color?' active':'');
    sw.style.background = c;
    sw.addEventListener('click', async e => {
      e.stopPropagation();
      folder.color = c;
      await api('folder_update', { id: folder.id, color: c });
      render();
    });
    colorRow.appendChild(sw);
  });

  const customColorRow = document.createElement('div');
  customColorRow.style.cssText = 'display:flex;align-items:center;gap:8px;';
  const colorPicker = document.createElement('input');
  colorPicker.type = 'color';
  colorPicker.value = (folder.color && folder.color.startsWith('#')) ? folder.color : '#6366f1';
  colorPicker.style.cssText = 'width:32px;height:32px;border:none;border-radius:6px;cursor:pointer;background:transparent;';
  colorPicker.addEventListener('change', async () => {
    folder.color = colorPicker.value;
    await api('folder_update', { id: folder.id, color: colorPicker.value });
    render();
  });
  const colorHex = document.createElement('input');
  colorHex.type = 'text';
  colorHex.value = folder.color || '#6366f1';
  colorHex.placeholder = '#hex';
  colorHex.style.cssText = 'flex:1;padding:6px 8px;font-size:12px;border-radius:6px;';
  colorHex.addEventListener('change', async () => {
    const v = colorHex.value.trim();
    if (v) {
      folder.color = v;
      await api('folder_update', { id: folder.id, color: v });
      render();
    }
  });

  customColorRow.appendChild(colorPicker);
  customColorRow.appendChild(colorHex);
  colorBox.appendChild(colorRow);
  colorBox.appendChild(customColorRow);
  body.appendChild(colorBox);

  if (folder.links.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-msg';
    empty.innerHTML = `<i class="fa-regular fa-folder-open"></i> ${I18N.t('dragLinksHere')}`;
    body.appendChild(empty);
  } else {
    folder.links.forEach(l => body.appendChild(renderLink(folder, l)));
  }

  /* --- Drop de enlaces sobre el body --- */
  body.addEventListener('dragover', e => {
    if (!draggedItem || draggedItem.type !== 'link') return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    box.classList.add('drag-over');
    bodyDropIndex = updateDropPlaceholder(body, e.clientY);
  });

  body.addEventListener('dragleave', e => {
    if (!body.contains(e.relatedTarget)) {
      box.classList.remove('drag-over');
      removeDropPlaceholder();
      bodyDropIndex = -1;
    }
  });

  body.addEventListener('drop', async e => {
    if (!draggedItem || draggedItem.type !== 'link') return;
    e.preventDefault();
    e.stopPropagation();
    box.classList.remove('drag-over');

    const dropIndex = bodyDropIndex >= 0 ? bodyDropIndex : updateDropPlaceholder(body, e.clientY);
    removeDropPlaceholder();
    bodyDropIndex = -1;

    const fromF = state.folders.find(f => f.id === draggedItem.folderId);
    const toF   = folder;
    if (!fromF) { draggedItem = null; return; }
    const srcIdx = fromF.links.findIndex(l => l.id === draggedItem.linkId);
    if (srcIdx === -1) { draggedItem = null; return; }

    let finalPos = dropIndex;
    if (fromF.id === toF.id && srcIdx < dropIndex) {
      finalPos = dropIndex - 1;
    }

    if (fromF.id === toF.id && finalPos === srcIdx) {
      draggedItem = null;
      return;
    }

    const [bm] = fromF.links.splice(srcIdx, 1);
    const clampedPos = Math.max(0, Math.min(finalPos, toF.links.length));
    toF.links.splice(clampedPos, 0, bm);

    try {
      const groups = [];
      if (fromF.id !== toF.id) {
        groups.push({ folder_id: fromF.id, ids: fromF.links.map(l => l.id) });
        groups.push({ folder_id: toF.id,   ids: toF.links.map(l => l.id) });
      } else {
        groups.push({ folder_id: toF.id, ids: toF.links.map(l => l.id) });
      }
      await api('bookmarks_reorder', { groups });
    } catch(err) {
      showToast(err.message, 'fa-circle-exclamation');
    }
    draggedItem = null;
    render();
  });

  box.appendChild(head);
  box.appendChild(body);

  /* --- Drag de la carpeta --- */
  head.addEventListener('dragstart', e => {
    if (e.target.closest('.folder-btn') || e.target.closest('.folder-title[contenteditable="true"]')) { e.preventDefault(); return; }
    draggedItem = { type: 'folder', folderId: folder.id, fromCol: colIndex };
    box.classList.add('folder-dragging');
    box.style.opacity = '0.35';
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', 'folder:' + folder.id); } catch {}
  });
  head.addEventListener('dragend', () => {
    box.classList.remove('folder-dragging');
    box.style.opacity = '1';
    draggedItem = null;
    removeFolderDropPlaceholder();
  });

  return box;
}

function enableTitleEdit(titleEl, folder) {
  titleEl.contentEditable = 'true';
  titleEl.style.display = 'block';
  titleEl.focus();
  const r = document.createRange();
  r.selectNodeContents(titleEl);
  const s = window.getSelection();
  s.removeAllRanges();
  s.addRange(r);
}

function renderLink(folder, link){
  const el = document.createElement('div');
  el.className = 'link';
  el.draggable = true;

  /* Icono */
  const icon = document.createElement('div');
  icon.className = 'favicon';

  const d = domainOf(link.url);
  const file = state.favicons && state.favicons[d];

  if (file) {
    const img = document.createElement('img');
    img.src = `favicons/${file}`;
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => { icon.innerHTML = '<i class="fa-solid fa-globe"></i>'; };
    icon.appendChild(img);
  } else {
    icon.innerHTML = '<i class="fa-solid fa-globe"></i>';
    const probe = new Image();
    probe.onload = () => {
      icon.innerHTML = '';
      const realImg = document.createElement('img');
      realImg.src = probe.src;
      realImg.alt = '';
      icon.appendChild(realImg);
      if (!state.favicons) state.favicons = {};
      state.favicons[d] = d.replace(/[^a-z0-9\.\-]/g, '_') + '.png';
    };
    probe.onerror = () => {};
    probe.src = `favicon.php?domain=${encodeURIComponent(d)}`;
  }

  const nameEl = document.createElement('div');
  nameEl.className = 'link-name';
  const a = document.createElement('a');
  a.href = safeUrl(link.url);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = link.name || domainOf(link.url);
  nameEl.appendChild(a);

  const actions = document.createElement('div');
  actions.className = 'link-actions';

  const editBtn = document.createElement('button');
  editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
  editBtn.title = I18N.t('edit');
  editBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openEdit(folder.id, link.id); });

  const delBtn = document.createElement('button');
  delBtn.className = 'del';
  delBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
  delBtn.title = I18N.t('delete');
  delBtn.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    askConfirm(I18N.t('delete'), I18N.t('confirmDeleteBookmark', { name: link.name }), async () => {
      await api('bookmark_delete', { id: link.id });
      folder.links = folder.links.filter(l => l.id !== link.id);
      render();
      showToast(I18N.t('toastBookmarkDeleted'), 'fa-trash');
    });
  });

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  el.appendChild(icon);
  el.appendChild(nameEl);
  el.appendChild(actions);

  /* --- Drag del enlace --- */
  el.addEventListener('dragstart', e => {
    draggedItem = { type: 'link', folderId: folder.id, linkId: link.id };
    el.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', link.url); } catch {}
  });
  el.addEventListener('dragend', () => {
    el.classList.remove('dragging');
  });

  return el;
}

function updateDropPlaceholder(container, y){
  if (!dragPlaceholder || dragPlaceholder.parentNode !== container) {
    if (dragPlaceholder && dragPlaceholder.parentNode) dragPlaceholder.remove();
    dragPlaceholder = document.createElement('div');
    dragPlaceholder.className = 'drop-placeholder';
  }

  const links = [...container.querySelectorAll('.link')]
    .filter(l => !l.classList.contains('dragging'));

  let before = null;
  for (const l of links) {
    const r = l.getBoundingClientRect();
    if (y < r.top + r.height / 2) { before = l; break; }
  }

  if (before) {
    container.insertBefore(dragPlaceholder, before);
  } else if (links.length) {
    links[links.length - 1].after(dragPlaceholder);
  } else {
    container.appendChild(dragPlaceholder);
  }

  let pos = 0;
  for (const l of links) {
    const cmp = l.compareDocumentPosition(dragPlaceholder);
    if (cmp & Node.DOCUMENT_POSITION_FOLLOWING) pos++;
    else break;
  }
  return pos;
}

function removeDropPlaceholder(){
  if (dragPlaceholder && dragPlaceholder.parentNode) dragPlaceholder.remove();
  dragPlaceholder = null;
}

/* ---------- Favicons background ---------- */
const FETCHED_KEY = 'marklet_fetched_favicons';
function getFetchedSet(){
  try { return new Set(JSON.parse(sessionStorage.getItem(FETCHED_KEY)) || []); }
  catch { return new Set(); }
}
function saveFetchedSet(set){
  try { sessionStorage.setItem(FETCHED_KEY, JSON.stringify([...set])); } catch {}
}
async function ensureFavicons(){
  if (!state.favicon_stamp) {
    const stored = getStoredStamp();
    if (stored) state.favicon_stamp = stored;
    else setStoredStamp(Date.now());
  }
}

/* ============================================================
   AÑADIR MARCADOR (formulario global)
   ============================================================ */
document.getElementById('addForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const url = document.getElementById('newUrl').value.trim();
  const name = document.getElementById('newName').value.trim();
  const folderName = document.getElementById('newFolder').value.trim();
  if (!url) return;

  let folder = state.folders[0];
  if (folderName) {
    folder = state.folders.find(f => f.name.toLowerCase() === folderName.toLowerCase());
    if (!folder) {
      const r = await api('folder_create', { name: folderName, color: PALETTE[Math.floor(Math.random()*PALETTE.length)] });
      folder = { id: r.id, name: folderName, color: '#6366f1', links: [], col_index: 0, pos_index: state.folders.length };
      state.folders.push(folder);
    }
  }
  if (!folder) { showToast(I18N.t('toastEmptyFolder'), 'fa-circle-exclamation'); return; }

  try {
    const r = await api('bookmark_create', { url, name, folder_id: folder.id });
    folder.links.push({ id: r.id, url, name: r.name, folder_id: folder.id });
    document.getElementById('newUrl').value = '';
    document.getElementById('newName').value = '';
    document.getElementById('newFolder').value = '';
    const d = domainOf(url);
    try { await fetch(`favicon.php?domain=${encodeURIComponent(d)}&force=1`, { credentials: 'same-origin' }); } catch {}
    const fetched = getFetchedSet(); fetched.add(d); saveFetchedSet(fetched);
    try { const s = await api('state'); state.favicons = s.favicons || state.favicons; } catch {}
    render();
    showToast(I18N.t('toastBookmarkAdded'), 'fa-plus');
  } catch(err){ showToast(err.message, 'fa-circle-exclamation'); }
});

/* ============================================================
   MODAL: AÑADIR ENLACE DENTRO DE UNA CARPETA
   ============================================================ */
let addInFolderTarget = null;
function openAddInFolder(folder){
  addInFolderTarget = folder;
  const fname = document.getElementById('ailfFolderName');
  const url   = document.getElementById('ailfUrl');
  const name  = document.getElementById('ailfName');
  if (!fname) return;
  fname.value = folder.name;
  url.value = '';
  name.value = '';
  document.getElementById('addLinkInFolderModal').style.display = 'flex';
  setTimeout(() => url.focus(), 60);
}
document.addEventListener('DOMContentLoaded', () => {
  const cancel = document.getElementById('ailfCancelBtn');
  const save   = document.getElementById('ailfSaveBtn');
  const url    = document.getElementById('ailfUrl');
  const name   = document.getElementById('ailfName');
  if (!cancel || !save) return;

  cancel.addEventListener('click', () => {
    document.getElementById('addLinkInFolderModal').style.display = 'none';
    addInFolderTarget = null;
  });
  save.addEventListener('click', async () => {
    if (!addInFolderTarget) return;
    const u = url.value.trim();
    const n = name.value.trim();
    if (!u) { showToast(I18N.t('toastEmptyUrl'), 'fa-circle-exclamation'); return; }
    try {
      const r = await api('bookmark_create', { url: u, name: n, folder_id: addInFolderTarget.id });
      addInFolderTarget.links.push({ id: r.id, url: u, name: r.name, folder_id: addInFolderTarget.id });
      const d = domainOf(u);
      try { await fetch(`favicon.php?domain=${encodeURIComponent(d)}&force=1`, { credentials: 'same-origin' }); } catch {}
      try { const s = await api('state'); state.favicons = s.favicons || state.favicons; } catch {}
      document.getElementById('addLinkInFolderModal').style.display = 'none';
      addInFolderTarget = null;
      render();
      showToast(I18N.t('toastBookmarkAdded'), 'fa-plus');
    } catch(err){ showToast(err.message, 'fa-circle-exclamation'); }
  });
  if (url) url.addEventListener('keydown', e => { if (e.key==='Enter') save.click(); });
  if (name) name.addEventListener('keydown', e => { if (e.key==='Enter') save.click(); });
});

/* ============================================================
   NUEVA CARPETA
   ============================================================ */
let newFolderColor = PALETTE[0];
function buildColorRow(){
  const row = document.getElementById('folderColorRow');
  row.innerHTML = '';
  PALETTE.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'swatch' + (c===newFolderColor?' active':'');
    sw.style.background = c;
    sw.addEventListener('click', () => {
      newFolderColor = c;
      document.getElementById('folderColorPicker').value = c.startsWith('#') ? c : '#6366f1';
      document.getElementById('folderColorInput').value = c;
      row.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
    });
    row.appendChild(sw);
  });
  const picker = document.getElementById('folderColorPicker');
  const input = document.getElementById('folderColorInput');
  if (picker && input) {
    picker.value = newFolderColor.startsWith('#') ? newFolderColor : '#6366f1';
    input.value = newFolderColor;
    picker.oninput = () => {
      newFolderColor = picker.value;
      input.value = picker.value;
      row.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
    };
    input.oninput = () => {
      newFolderColor = input.value.trim();
      if (newFolderColor.startsWith('#')) picker.value = newFolderColor;
    };
  }
}
function openAddFolderModal(){
  newFolderColor = PALETTE[Math.floor(Math.random()*PALETTE.length)];
  document.getElementById('folderNameInput').value = '';
  buildColorRow();
  document.getElementById('folderModal').style.display = 'flex';
  setTimeout(() => document.getElementById('folderNameInput').focus(), 60);
}
document.getElementById('addFolderBtn')?.addEventListener('click', openAddFolderModal);
document.getElementById('mAddFolderBtn')?.addEventListener('click', () => {
  closeDropdown();
  openAddFolderModal();
});
document.getElementById('folderCancelBtn')?.addEventListener('click', () => document.getElementById('folderModal').style.display = 'none');
document.getElementById('folderCreateBtn')?.addEventListener('click', async () => {
  const name = document.getElementById('folderNameInput').value.trim();
  if (!name) { showToast(I18N.t('toastEmptyName'), 'fa-circle-exclamation'); return; }
  try {
    const r = await api('folder_create', { name, color: newFolderColor });
    state.folders.push({ id: r.id, name, color: newFolderColor, links: [], col_index: 0, pos_index: state.folders.length });
    document.getElementById('folderModal').style.display = 'none';
    render();
    showToast(I18N.t('toastFolderCreated'), 'fa-folder-plus');
  } catch(err){ showToast(err.message, 'fa-circle-exclamation'); }
});
document.getElementById('folderNameInput')?.addEventListener('keydown', e => {
  if (e.key==='Enter') document.getElementById('folderCreateBtn').click();
});

/* ============================================================
   ORGANIZAR CARPETAS (Posicionamiento por columnas exacto)
   ============================================================ */
function openReorderModal() {
  const list = document.getElementById('reorderList');
  if (!list) return;
  list.innerHTML = '';
  const cols = computeColumns();
  let maxAssigned = state.folders && state.folders.length
    ? state.folders.reduce((m, f) => Math.max(m, f.col_index ?? 0), 0)
    : 0;
  let availableCols = Math.max(4, cols, maxAssigned + 1);

  // Copia de trabajo
  let workingFolders = state.folders.map(f => ({ ...f }));
  let currentFilterCol = 'all';

  function renderList() {
    list.innerHTML = '';

    // Ordenar de forma sólida por columna y posición
    workingFolders.sort((a, b) => {
      const ca = a.col_index ?? 0;
      const cb = b.col_index ?? 0;
      if (ca !== cb) return ca - cb;
      return (a.pos_index ?? 0) - (b.pos_index ?? 0);
    });

    // Actualizar availableCols si alguna carpeta se asignó a columna superior
    const currentMax = workingFolders.reduce((m, f) => Math.max(m, f.col_index ?? 0), 0);
    availableCols = Math.max(availableCols, currentMax + 1);

    // Barra de herramientas dentro del modal: tabs de filtro y botón de equilibrar
    let toolbar = document.getElementById('reorderToolbar');
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.id = 'reorderToolbar';
      toolbar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap;';
      list.before(toolbar);
    }
    toolbar.innerHTML = '';

    const filterGroup = document.createElement('div');
    filterGroup.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;max-height:80px;overflow-y:auto;';
    const filterOptions = [{ val: 'all', label: 'Todas' }];
    for (let c = 0; c < availableCols; c++) {
      filterOptions.push({ val: String(c), label: `Col ${c + 1}` });
    }
    filterOptions.forEach(opt => {
      const btn = document.createElement('button');
      btn.textContent = opt.label;
      const isActive = currentFilterCol === opt.val;
      btn.style.cssText = `padding:4px 9px;font-size:11.5px;font-weight:600;border-radius:var(--radius-fields,6px);border:1px solid var(--border);cursor:pointer;background:${isActive ? 'var(--accent)' : 'var(--surface-2)'};color:${isActive ? '#fff' : 'var(--text)'};`;
      btn.onclick = () => {
        currentFilterCol = opt.val;
        renderList();
      };
      filterGroup.appendChild(btn);
    });

    const actionTools = document.createElement('div');
    actionTools.style.cssText = 'display:flex;gap:6px;align-items:center;';

    const addColBtn = document.createElement('button');
    addColBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Columna';
    addColBtn.title = 'Añadir nueva columna disponible de forma infinita';
    addColBtn.style.cssText = 'padding:4px 10px;font-size:11.5px;font-weight:600;border-radius:var(--radius-fields,6px);border:1px solid var(--border);cursor:pointer;background:var(--surface-2);color:var(--text);';
    addColBtn.onclick = () => {
      availableCols++;
      renderList();
    };

    const balanceBtn = document.createElement('button');
    balanceBtn.innerHTML = '<i class="fa-solid fa-scale-balanced"></i> Equilibrar';
    balanceBtn.title = 'Distribuir carpetas uniformemente entre las columnas';
    balanceBtn.style.cssText = 'padding:4px 10px;font-size:11.5px;font-weight:600;border-radius:var(--radius-fields,6px);border:1px solid var(--border);cursor:pointer;background:var(--surface-2);color:var(--text);';
    balanceBtn.onclick = () => {
      const targetCols = availableCols;
      workingFolders.forEach((f, idx) => {
        f.col_index = idx % targetCols;
        f.pos_index = Math.floor(idx / targetCols);
      });
      renderList();
    };

    actionTools.appendChild(addColBtn);
    actionTools.appendChild(balanceBtn);
    toolbar.appendChild(filterGroup);
    toolbar.appendChild(actionTools);

    const visibleFolders = currentFilterCol === 'all'
      ? workingFolders
      : workingFolders.filter(f => (f.col_index ?? 0) === parseInt(currentFilterCol, 10));

    visibleFolders.forEach((f) => {
      const item = document.createElement('div');
      item.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-fields,10px);box-sizing:border-box;';

      // Selector de columna (soporte infinito)
      const colLabel = document.createElement('span');
      colLabel.textContent = 'Col:';
      colLabel.style.cssText = 'font-size:11px;font-weight:700;color:var(--text-dim);';

      const colSelect = document.createElement('select');
      colSelect.style.cssText = 'width:62px;padding:3px 5px;font-size:12px;font-weight:700;background:var(--surface-solid);border:1px solid var(--border);color:var(--text);border-radius:6px;';
      for (let c = 0; c < availableCols; c++) {
        const opt = document.createElement('option');
        opt.value = String(c);
        opt.textContent = `${c + 1}`;
        if ((f.col_index ?? 0) === c) opt.selected = true;
        colSelect.appendChild(opt);
      }
      const newColOpt = document.createElement('option');
      newColOpt.value = 'new';
      newColOpt.textContent = '+ Col';
      colSelect.appendChild(newColOpt);

      colSelect.addEventListener('change', () => {
        if (colSelect.value === 'new') {
          f.col_index = availableCols;
          availableCols++;
          f.pos_index = 0;
        } else {
          const newCol = parseInt(colSelect.value, 10);
          f.col_index = newCol;
          const inNewCol = workingFolders.filter(other => other !== f && (other.col_index ?? 0) === newCol);
          f.pos_index = inNewCol.length;
        }
        renderList();
      });

      // Flechas subir / bajar dentro de la columna
      const arrowGroup = document.createElement('div');
      arrowGroup.style.cssText = 'display:flex;gap:2px;';

      const upBtn = document.createElement('button');
      upBtn.innerHTML = '<i class="fa-solid fa-chevron-up"></i>';
      upBtn.title = 'Subir en la columna';
      upBtn.style.cssText = 'width:24px;height:24px;padding:0;border:none;background:var(--surface-solid);color:var(--text);border-radius:4px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:10px;';
      upBtn.onclick = () => {
        const sameCol = workingFolders
          .filter(other => (other.col_index ?? 0) === (f.col_index ?? 0))
          .sort((a, b) => (a.pos_index ?? 0) - (b.pos_index ?? 0));
        const idxInCol = sameCol.indexOf(f);
        if (idxInCol > 0) {
          const prev = sameCol[idxInCol - 1];
          const temp = f.pos_index ?? idxInCol;
          f.pos_index = prev.pos_index ?? (idxInCol - 1);
          prev.pos_index = temp;
          renderList();
        }
      };

      const downBtn = document.createElement('button');
      downBtn.innerHTML = '<i class="fa-solid fa-chevron-down"></i>';
      downBtn.title = 'Bajar en la columna';
      downBtn.style.cssText = 'width:24px;height:24px;padding:0;border:none;background:var(--surface-solid);color:var(--text);border-radius:4px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:10px;';
      downBtn.onclick = () => {
        const sameCol = workingFolders
          .filter(other => (other.col_index ?? 0) === (f.col_index ?? 0))
          .sort((a, b) => (a.pos_index ?? 0) - (b.pos_index ?? 0));
        const idxInCol = sameCol.indexOf(f);
        if (idxInCol < sameCol.length - 1) {
          const next = sameCol[idxInCol + 1];
          const temp = f.pos_index ?? idxInCol;
          f.pos_index = next.pos_index ?? (idxInCol + 1);
          next.pos_index = temp;
          renderList();
        }
      };

      arrowGroup.appendChild(upBtn);
      arrowGroup.appendChild(downBtn);

      const colorDot = document.createElement('span');
      colorDot.style.cssText = `width:12px;height:12px;border-radius:50%;background:${f.color || '#6366f1'};flex-shrink:0;`;

      const nameSpan = document.createElement('span');
      nameSpan.textContent = f.name;
      nameSpan.style.cssText = 'flex:1;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';

      const countBadge = document.createElement('span');
      countBadge.textContent = `${f.links ? f.links.length : 0}`;
      countBadge.style.cssText = 'font-size:11px;color:var(--text-dim);background:var(--surface-solid);padding:2px 8px;border-radius:12px;';

      item.appendChild(colLabel);
      item.appendChild(colSelect);
      item.appendChild(arrowGroup);
      item.appendChild(colorDot);
      item.appendChild(nameSpan);
      item.appendChild(countBadge);
      list.appendChild(item);
    });
  }

  renderList();
  document.getElementById('reorderModal').style.display = 'flex';

  document.getElementById('reorderSaveBtn').onclick = async () => {
    // Normalizar pos_index por cada columna
    const colGroups = {};
    workingFolders.forEach(f => {
      const c = f.col_index ?? 0;
      if (!colGroups[c]) colGroups[c] = [];
      colGroups[c].push(f);
    });
    Object.keys(colGroups).forEach(c => {
      colGroups[c].sort((a, b) => (a.pos_index ?? 0) - (b.pos_index ?? 0));
      colGroups[c].forEach((f, idx) => {
        f.pos_index = idx;
        f.position = idx * availableCols + parseInt(c, 10);
      });
    });

    state.folders = workingFolders;
    render();
    document.getElementById('reorderModal').style.display = 'none';
    try {
      const items = state.folders.map(f => ({
        id: f.id,
        col_index: f.col_index ?? 0,
        pos_index: f.pos_index ?? 0,
        position: f.position ?? 0
      }));
      await api('folders_reorder', { items });
      showToast(I18N.t('toastOrderSaved') || 'Orden guardado', 'fa-bars-staggered');
    } catch (err) {
      showToast(err.message, 'fa-circle-exclamation');
    }
  };
  document.getElementById('reorderCancelBtn').onclick = () => {
    const tb = document.getElementById('reorderToolbar');
    if (tb) tb.remove();
    document.getElementById('reorderModal').style.display = 'none';
  };
}
document.getElementById('reorderBtn')?.addEventListener('click', openReorderModal);
document.getElementById('mReorderBtn')?.addEventListener('click', () => {
  closeDropdown();
  openReorderModal();
});

/* ============================================================
   IDIOMAS (10 idiomas)
   ============================================================ */
function openLangModal() {
  const list = document.getElementById('langList');
  list.innerHTML = '';
  I18N.languages.forEach(l => {
    const btn = document.createElement('button');
    btn.className = 'btn-ghost';
    btn.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:12px 16px;text-align:left;font-size:14px;border-radius:var(--radius-fields,10px);cursor:pointer;width:100%;';
    if (l.code === I18N.current) {
      btn.style.borderColor = 'var(--accent)';
      btn.style.background = 'rgba(99, 102, 241, .15)';
      btn.style.color = 'var(--accent-hover)';
      btn.style.fontWeight = '700';
    }
    btn.innerHTML = `<span><span style="font-size:18px;margin-right:10px;">${l.flag}</span>${l.name}</span>` +
                    (l.code === I18N.current ? '<i class="fa-solid fa-check"></i>' : '');
    btn.addEventListener('click', async () => {
      I18N.setLanguage(l.code);
      document.getElementById('langModal').style.display = 'none';
      if (state.user) {
        state.settings.language = l.code;
        try { await api('settings_update', { language: l.code }); } catch {}
      }
      render();
    });
    list.appendChild(btn);
  });
  document.getElementById('langModal').style.display = 'flex';
}
document.getElementById('langBtn')?.addEventListener('click', openLangModal);
document.getElementById('mLangBtn')?.addEventListener('click', () => {
  closeDropdown();
  openLangModal();
});
document.getElementById('langCloseBtn')?.addEventListener('click', () => {
  document.getElementById('langModal').style.display = 'none';
});

/* ============================================================
   EDITAR MARCADOR
   ============================================================ */
let editing = null;
function openEdit(folderId, linkId){
  const folder = state.folders.find(f => f.id === folderId);
  const link = folder?.links.find(l => l.id === linkId);
  if (!link) return;
  editing = { folderId, linkId };
  document.getElementById('editUrl').value = link.url;
  document.getElementById('editName').value = link.name;
  const sel = document.getElementById('editFolder');
  sel.innerHTML = '';
  state.folders.forEach(f => {
    const opt = document.createElement('option');
    opt.value = f.id; opt.textContent = f.name;
    if (f.id === folderId) opt.selected = true;
    sel.appendChild(opt);
  });
  document.getElementById('editModal').style.display = 'flex';
}
document.getElementById('editCancelBtn')?.addEventListener('click', () => { document.getElementById('editModal').style.display = 'none'; editing = null; });
document.getElementById('editSaveBtn')?.addEventListener('click', async () => {
  if (!editing) return;
  const url = document.getElementById('editUrl').value.trim();
  const name = document.getElementById('editName').value.trim();
  const newFolderId = parseInt(document.getElementById('editFolder').value, 10);
  if (!url) { showToast(I18N.t('toastEmptyUrl'), 'fa-circle-exclamation'); return; }
  try {
    const r = await api('bookmark_update', { id: editing.linkId, url, name, folder_id: newFolderId });
    const src = state.folders.find(f => f.id === editing.folderId);
    const dst = state.folders.find(f => f.id === newFolderId);
    const idx = src.links.findIndex(l => l.id === editing.linkId);
    if (idx !== -1) {
      const [bm] = src.links.splice(idx, 1);
      bm.url = url; bm.name = r.name;
      dst.links.push(bm);
    }
    const d = domainOf(url);
    try { await fetch(`favicon.php?domain=${encodeURIComponent(d)}&force=1`, { credentials: 'same-origin' }); } catch {}
    try { const s = await api('state'); state.favicons = s.favicons || state.favicons; } catch {}
    document.getElementById('editModal').style.display = 'none';
    editing = null;
    render();
    showToast(I18N.t('toastBookmarkUpdated'), 'fa-pen');
  } catch(err){ showToast(err.message, 'fa-circle-exclamation'); }
});

/* ============================================================
   CONFIRMAR
   ============================================================ */
let confirmCb = null;
function askConfirm(title, text, cb){
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmText').textContent = text;
  confirmCb = cb;
  document.getElementById('confirmModal').style.display = 'flex';
}
document.getElementById('confirmCancelBtn')?.addEventListener('click', () => { document.getElementById('confirmModal').style.display = 'none'; confirmCb = null; });
document.getElementById('confirmOkBtn')?.addEventListener('click', () => {
  document.getElementById('confirmModal').style.display = 'none';
  const cb = confirmCb; confirmCb = null;
  if (cb) cb();
});

/* ============================================================
   FONDO GLOBAL
   ============================================================ */
let bgTab = 'color', bgPending = null, bgPendingColor = null;

function renderBgPresets() {
  const row = document.getElementById('bgPresetsRow');
  if (!row) return;
  row.innerHTML = '';
  BG_PRESETS.forEach(p => {
    const sw = document.createElement('div');
    sw.className = 'swatch';
    sw.title = p.name;
    sw.style.background = p.value;
    if (state.settings.bg_color === p.value) sw.classList.add('active');
    sw.addEventListener('click', () => {
      row.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      bgPendingColor = p.value;
      const prev = document.getElementById('bgPreview');
      prev.style.display = 'block';
      prev.style.background = p.value;
      document.getElementById('bgCustomInput').value = p.value;
    });
    row.appendChild(sw);
  });
  const picker = document.getElementById('bgCustomPicker');
  const input = document.getElementById('bgCustomInput');
  if (picker && input) {
    picker.oninput = () => {
      bgPendingColor = picker.value;
      input.value = picker.value;
      row.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
    };
    input.oninput = () => {
      bgPendingColor = input.value.trim();
    };
  }
}

function openBgModal(){
  bgPending = null;
  bgPendingColor = state.settings.bg_color || '';
  const curUrl = state.settings.bg_url || '';
  const prev = document.getElementById('bgPreview');
  if (bgPendingColor) {
    prev.style.display = 'block';
    prev.style.background = bgPendingColor;
    prev.src = '';
  } else if (curUrl) {
    prev.src = curUrl;
    prev.style.display = 'block';
  } else {
    prev.style.display = 'none';
  }
  document.getElementById('bgUrlInput').value = curUrl.startsWith('data:') ? '' : curUrl;
  document.getElementById('bgFileInput').value = '';
  renderBgPresets();
  document.getElementById('bgModal').style.display = 'flex';
}
document.getElementById('bgBtn')?.addEventListener('click', openBgModal);
document.getElementById('mBgBtn')?.addEventListener('click', () => {
  closeDropdown();
  openBgModal();
});
document.querySelectorAll('.bg-tab').forEach(t => t.addEventListener('click', () => {
  document.querySelectorAll('.bg-tab').forEach(x => x.classList.remove('active'));
  t.classList.add('active');
  bgTab = t.dataset.tab;
  document.getElementById('bgColorTab').style.display = bgTab==='color'?'block':'none';
  document.getElementById('bgUrlTab').style.display = bgTab==='url'?'block':'none';
  document.getElementById('bgUploadTab').style.display = bgTab==='upload'?'block':'none';
}));
document.getElementById('bgUrlInput')?.addEventListener('input', e => {
  const v = e.target.value.trim();
  const prev = document.getElementById('bgPreview');
  if (v) { prev.src = v; prev.style.display = 'block'; bgPending = v; }
  else prev.style.display = 'none';
});
document.getElementById('bgFileInput')?.addEventListener('change', e => {
  const file = e.target.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = ev => {
    bgPending = ev.target.result;
    const prev = document.getElementById('bgPreview');
    prev.src = bgPending; prev.style.display = 'block';
  };
  r.readAsDataURL(file);
});
document.getElementById('bgCancelBtn')?.addEventListener('click', () => document.getElementById('bgModal').style.display = 'none');
document.getElementById('bgSaveBtn')?.addEventListener('click', async () => {
  if (bgTab === 'color') {
    const c = bgPendingColor || document.getElementById('bgCustomInput').value.trim();
    state.settings.bg_color = c;
    state.settings.bg_url = '';
    await api('settings_update', { bg_color: c, bg_url: '' });
  } else {
    const value = bgPending || document.getElementById('bgUrlInput').value.trim();
    state.settings.bg_url = value;
    state.settings.bg_color = '';
    await api('settings_update', { bg_url: value, bg_color: '' });
  }
  applyBg();
  document.getElementById('bgModal').style.display = 'none';
  showToast(I18N.t('toastBgUpdated'), 'fa-image');
});
document.getElementById('bgClearBtn')?.addEventListener('click', async () => {
  state.settings.bg_url = '';
  state.settings.bg_color = '';
  await api('settings_update', { bg_url: '', bg_color: '' });
  applyBg();
  document.getElementById('bgModal').style.display = 'none';
  showToast(I18N.t('toastBgDeleted'), 'fa-trash');
});

/* ============================================================
   AJUSTES DE REJILLA Y BORDES
   ============================================================ */
function openSettingsModal(){
  const gtv = currentGrid.tv || 320;
  const gbtv = currentGrid.breakpointTv || 1920;
  const gd = currentGrid.desktop || 320;
  const gblap = currentGrid.breakpointLaptop || 1366;
  const glap = currentGrid.laptop || 300;
  const gb = currentGrid.breakpoint || 780;
  const gt = currentGrid.tablet || 320;
  const gbfold = currentGrid.breakpointFoldable || 640;
  const gfold = currentGrid.foldable || 280;
  const gbmob = currentGrid.breakpointMobile || 420;
  const gmob = currentGrid.mobile || 240;

  const setVal = (rangeId, numId, val) => {
    const r = document.getElementById(rangeId);
    const n = document.getElementById(numId);
    if (r) r.value = val;
    if (n) n.value = val;
  };

  setVal('gridTvRange', 'gridTvNum', gtv);
  setVal('gridBreakpointTvRange', 'gridBreakpointTvNum', gbtv);
  setVal('gridDesktopRange', 'gridDesktopNum', gd);
  setVal('gridBreakpointLaptopRange', 'gridBreakpointLaptopNum', gblap);
  setVal('gridLaptopRange', 'gridLaptopNum', glap);
  setVal('gridBreakpointRange', 'gridBreakpointNum', gb);
  setVal('gridTabletRange', 'gridTabletNum', gt);
  setVal('gridBreakpointFoldableRange', 'gridBreakpointFoldableNum', gbfold);
  setVal('gridFoldableRange', 'gridFoldableNum', gfold);
  setVal('gridBreakpointMobileRange', 'gridBreakpointMobileNum', gbmob);
  setVal('gridMobileRange', 'gridMobileNum', gmob);

  document.getElementById('optLayout').value = state.settings.folder_layout || 'grid';
  document.getElementById('optNoScroll').checked = !!+state.settings.no_scroll_folders;

  const rc = state.settings.radius_cards != null ? parseInt(state.settings.radius_cards, 10) : 14;
  const rm = state.settings.radius_modals != null ? parseInt(state.settings.radius_modals, 10) : 16;
  const rf = state.settings.radius_fields != null ? parseInt(state.settings.radius_fields, 10) : 10;
  
  setVal('radiusCardsRange', 'radiusCardsNum', rc);
  setVal('radiusModalsRange', 'radiusModalsNum', rm);
  setVal('radiusFieldsRange', 'radiusFieldsNum', rf);

  document.getElementById('settingsModal').style.display = 'flex';
}
document.getElementById('settingsBtn')?.addEventListener('click', openSettingsModal);
document.getElementById('mSettingsBtn')?.addEventListener('click', () => {
  closeDropdown();
  openSettingsModal();
});

// Enlace bidireccional en tiempo real para todos los deslizadores y cajas numéricas
function bindSliderPair(rangeId, numId, onChange) {
  const range = document.getElementById(rangeId);
  const num = document.getElementById(numId);
  if (!range || !num) return;

  const onRange = () => {
    num.value = range.value;
    onChange(parseInt(range.value, 10));
  };
  const onNum = () => {
    let val = parseInt(num.value, 10);
    if (isNaN(val)) val = parseInt(range.min || 0, 10);
    range.value = val;
    onChange(val);
  };

  range.addEventListener('input', onRange);
  num.addEventListener('input', onNum);
  num.addEventListener('change', onNum);
}

bindSliderPair('gridTvRange', 'gridTvNum', v => {
  currentGrid.tv = v;
  render();
});
bindSliderPair('gridBreakpointTvRange', 'gridBreakpointTvNum', v => {
  currentGrid.breakpointTv = v;
  render();
});
bindSliderPair('gridDesktopRange', 'gridDesktopNum', v => {
  currentGrid.desktop = v;
  render();
});
bindSliderPair('gridBreakpointLaptopRange', 'gridBreakpointLaptopNum', v => {
  currentGrid.breakpointLaptop = v;
  render();
});
bindSliderPair('gridLaptopRange', 'gridLaptopNum', v => {
  currentGrid.laptop = v;
  render();
});
bindSliderPair('gridBreakpointRange', 'gridBreakpointNum', v => {
  currentGrid.breakpoint = v;
  render();
});
bindSliderPair('gridTabletRange', 'gridTabletNum', v => {
  currentGrid.tablet = v;
  render();
});
bindSliderPair('gridBreakpointFoldableRange', 'gridBreakpointFoldableNum', v => {
  currentGrid.breakpointFoldable = v;
  render();
});
bindSliderPair('gridFoldableRange', 'gridFoldableNum', v => {
  currentGrid.foldable = v;
  render();
});
bindSliderPair('gridBreakpointMobileRange', 'gridBreakpointMobileNum', v => {
  currentGrid.breakpointMobile = v;
  render();
});
bindSliderPair('gridMobileRange', 'gridMobileNum', v => {
  currentGrid.mobile = v;
  render();
});
bindSliderPair('radiusCardsRange', 'radiusCardsNum', v => {
  document.documentElement.style.setProperty('--radius-cards', v + 'px');
});
bindSliderPair('radiusModalsRange', 'radiusModalsNum', v => {
  document.documentElement.style.setProperty('--radius-modals', v + 'px');
});
bindSliderPair('radiusFieldsRange', 'radiusFieldsNum', v => {
  document.documentElement.style.setProperty('--radius-fields', v + 'px');
});

document.getElementById('settingsSaveBtn')?.addEventListener('click', async () => {
  const layout = document.getElementById('optLayout').value;
  const noscroll = document.getElementById('optNoScroll').checked ? 1 : 0;
  const rc = parseInt(document.getElementById('radiusCardsRange').value, 10);
  const rm = parseInt(document.getElementById('radiusModalsRange').value, 10);
  const rf = parseInt(document.getElementById('radiusFieldsRange').value, 10);

  await api('settings_update', {
    grid_tv: currentGrid.tv,
    grid_breakpoint_tv: currentGrid.breakpointTv,
    grid_desktop: currentGrid.desktop,
    grid_breakpoint_laptop: currentGrid.breakpointLaptop,
    grid_laptop: currentGrid.laptop,
    grid_tablet: currentGrid.tablet,
    grid_breakpoint: currentGrid.breakpoint,
    grid_foldable: currentGrid.foldable,
    grid_breakpoint_foldable: currentGrid.breakpointFoldable,
    grid_mobile: currentGrid.mobile,
    grid_breakpoint_mobile: currentGrid.breakpointMobile,
    folder_layout: layout,
    no_scroll_folders: noscroll,
    radius_cards: rc,
    radius_modals: rm,
    radius_fields: rf,
  });
  state.settings.grid_tv = currentGrid.tv;
  state.settings.grid_breakpoint_tv = currentGrid.breakpointTv;
  state.settings.grid_desktop = currentGrid.desktop;
  state.settings.grid_breakpoint_laptop = currentGrid.breakpointLaptop;
  state.settings.grid_laptop = currentGrid.laptop;
  state.settings.grid_tablet = currentGrid.tablet;
  state.settings.grid_breakpoint = currentGrid.breakpoint;
  state.settings.grid_foldable = currentGrid.foldable;
  state.settings.grid_breakpoint_foldable = currentGrid.breakpointFoldable;
  state.settings.grid_mobile = currentGrid.mobile;
  state.settings.grid_breakpoint_mobile = currentGrid.breakpointMobile;
  state.settings.folder_layout = layout;
  state.settings.no_scroll_folders = noscroll;
  state.settings.radius_cards = rc;
  state.settings.radius_modals = rm;
  state.settings.radius_fields = rf;

  applyRadius();
  render();
  document.getElementById('settingsModal').style.display = 'none';
  showToast(I18N.t('toastSettingsSaved'), 'fa-sliders');
});
document.getElementById('settingsResetBtn')?.addEventListener('click', () => {
  currentGrid = {
    tv: 320,
    breakpointTv: 1920,
    desktop: 320,
    breakpointLaptop: 1366,
    laptop: 300,
    breakpoint: 780,
    tablet: 320,
    breakpointFoldable: 640,
    foldable: 280,
    breakpointMobile: 420,
    mobile: 240,
  };
  const setVal = (rangeId, numId, val) => {
    const r = document.getElementById(rangeId);
    const n = document.getElementById(numId);
    if (r) r.value = val;
    if (n) n.value = val;
  };
  setVal('gridTvRange', 'gridTvNum', 320);
  setVal('gridBreakpointTvRange', 'gridBreakpointTvNum', 1920);
  setVal('gridDesktopRange', 'gridDesktopNum', 320);
  setVal('gridBreakpointLaptopRange', 'gridBreakpointLaptopNum', 1366);
  setVal('gridLaptopRange', 'gridLaptopNum', 300);
  setVal('gridBreakpointRange', 'gridBreakpointNum', 780);
  setVal('gridTabletRange', 'gridTabletNum', 320);
  setVal('gridBreakpointFoldableRange', 'gridBreakpointFoldableNum', 640);
  setVal('gridFoldableRange', 'gridFoldableNum', 280);
  setVal('gridBreakpointMobileRange', 'gridBreakpointMobileNum', 420);
  setVal('gridMobileRange', 'gridMobileNum', 240);
  setVal('radiusCardsRange', 'radiusCardsNum', 14);
  setVal('radiusModalsRange', 'radiusModalsNum', 16);
  setVal('radiusFieldsRange', 'radiusFieldsNum', 10);
  applyRadius();
  render();
});

/* ============================================================
   APARIENCIA GLOBAL
   ============================================================ */
function buildSwatches(containerId, currentValue, onPick, allowTransparent = false){
  const row = document.getElementById(containerId);
  row.innerHTML = '';
  if (allowTransparent) {
    const sw = document.createElement('div');
    sw.className = 'swatch transparent' + (currentValue==='transparent'?' active':'');
    sw.title = 'Transparente';
    sw.addEventListener('click', () => {
      row.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      onPick('transparent');
    });
    row.appendChild(sw);
  }
  PALETTE.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'swatch' + (c===currentValue?' active':'');
    sw.style.background = c;
    sw.addEventListener('click', () => {
      row.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      onPick(c);
    });
    row.appendChild(sw);
  });
}

let appearanceDraft = { link_bg: '', folder_bg: '', folder_opacity: 1 };
function openAppearanceModal(){
  appearanceDraft = {
    link_bg: state.settings.link_bg || '',
    folder_bg: state.settings.folder_bg || '',
    folder_opacity: state.settings.folder_opacity != null ? parseFloat(state.settings.folder_opacity) : 1,
  };
  buildSwatches('linkBgRow', appearanceDraft.link_bg, v => {
    appearanceDraft.link_bg = v;
    document.getElementById('linkBgCustom').value = v;
    if (v.startsWith('#')) document.getElementById('linkBgPicker').value = v;
  }, true);
  buildSwatches('folderBgRow', appearanceDraft.folder_bg, v => {
    appearanceDraft.folder_bg = v;
    document.getElementById('folderBgCustom').value = v;
    if (v.startsWith('#')) document.getElementById('folderBgPicker').value = v;
  }, true);

  const linkPicker = document.getElementById('linkBgPicker');
  const linkCustom = document.getElementById('linkBgCustom');
  if (linkPicker && linkCustom) {
    linkPicker.value = (appearanceDraft.link_bg && appearanceDraft.link_bg.startsWith('#')) ? appearanceDraft.link_bg : '#243449';
    linkCustom.value = appearanceDraft.link_bg;
    linkPicker.oninput = () => {
      appearanceDraft.link_bg = linkPicker.value;
      linkCustom.value = linkPicker.value;
    };
    linkCustom.oninput = () => {
      appearanceDraft.link_bg = linkCustom.value.trim();
      if (appearanceDraft.link_bg.startsWith('#')) linkPicker.value = appearanceDraft.link_bg;
    };
  }

  const folderPicker = document.getElementById('folderBgPicker');
  const folderCustom = document.getElementById('folderBgCustom');
  if (folderPicker && folderCustom) {
    folderPicker.value = (appearanceDraft.folder_bg && appearanceDraft.folder_bg.startsWith('#')) ? appearanceDraft.folder_bg : '#1e293b';
    folderCustom.value = appearanceDraft.folder_bg;
    folderPicker.oninput = () => {
      appearanceDraft.folder_bg = folderPicker.value;
      folderCustom.value = folderPicker.value;
    };
    folderCustom.oninput = () => {
      appearanceDraft.folder_bg = folderCustom.value.trim();
      if (appearanceDraft.folder_bg.startsWith('#')) folderPicker.value = appearanceDraft.folder_bg;
    };
  }

  document.getElementById('folderOpacity').value = appearanceDraft.folder_opacity;
  document.getElementById('folderOpacityVal').textContent = appearanceDraft.folder_opacity.toFixed(2);
  document.getElementById('appearanceModal').style.display = 'flex';
}
document.getElementById('appearanceBtn')?.addEventListener('click', openAppearanceModal);
document.getElementById('mAppearanceBtn')?.addEventListener('click', () => {
  closeDropdown();
  openAppearanceModal();
});
document.getElementById('folderOpacity')?.addEventListener('input', e => {
  appearanceDraft.folder_opacity = parseFloat(e.target.value);
  document.getElementById('folderOpacityVal').textContent = appearanceDraft.folder_opacity.toFixed(2);
});
document.getElementById('appearanceResetBtn')?.addEventListener('click', () => {
  appearanceDraft = { link_bg: '', folder_bg: '', folder_opacity: 1 };
  document.getElementById('linkBgCustom').value = '';
  document.getElementById('folderBgCustom').value = '';
  document.getElementById('folderOpacity').value = 1;
  document.getElementById('folderOpacityVal').textContent = '1.00';
  buildSwatches('linkBgRow', '', () => {}, true);
  buildSwatches('folderBgRow', '', () => {}, true);
});
document.getElementById('appearanceSaveBtn')?.addEventListener('click', async () => {
  await api('settings_update', {
    link_bg: appearanceDraft.link_bg,
    folder_bg: appearanceDraft.folder_bg,
    folder_opacity: appearanceDraft.folder_opacity,
  });
  state.settings.link_bg = appearanceDraft.link_bg;
  state.settings.folder_bg = appearanceDraft.folder_bg;
  state.settings.folder_opacity = appearanceDraft.folder_opacity;
  applyAppearance();
  document.getElementById('appearanceModal').style.display = 'none';
  showToast(I18N.t('toastAppearanceSaved'), 'fa-palette');
});

/* ============================================================
   CSS PERSONALIZADO
   ============================================================ */
function openCssModal(){
  document.getElementById('cssInput').value = state.settings.custom_css || '';
  document.getElementById('cssModal').style.display = 'flex';
}
document.getElementById('cssBtn')?.addEventListener('click', openCssModal);
document.getElementById('mCssBtn')?.addEventListener('click', () => {
  closeDropdown();
  openCssModal();
});
document.getElementById('cssCancelBtn')?.addEventListener('click', () => document.getElementById('cssModal').style.display = 'none');
document.getElementById('cssSaveBtn')?.addEventListener('click', async () => {
  const css = document.getElementById('cssInput').value;
  await api('settings_update', { custom_css: css });
  state.settings.custom_css = css;
  applyCustomCss(css);
  document.getElementById('cssModal').style.display = 'none';
  showToast(I18N.t('toastCssSaved'), 'fa-code');
});

/* ============================================================
   REFRESCAR FAVICONS
   ============================================================ */
async function doFavRefresh(btnElement) {
  const btn = btnElement || document.getElementById('favRefreshBtn');
  const prevIcon = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  try {
    const r = await api('favicons_refresh', {});
    const newStamp = r.stamp || Date.now();
    setStoredStamp(newStamp);
    const domains = r.domains || [];

    const CONCURRENCY = 6;
    let i = 0, ok = 0, fail = 0;
    async function worker(){
      while (i < domains.length) {
        const d = domains[i++];
        try {
          const res = await fetch(`favicon.php?domain=${encodeURIComponent(d)}&force=1&v=${newStamp}`, { credentials: 'same-origin', cache: 'no-store' });
          if (res.ok) ok++; else fail++;
        } catch { fail++; }
      }
    }
    await Promise.all(Array.from({length: Math.min(CONCURRENCY, domains.length || 1)}, worker));
    await loadState();
    showToast(
      `Favicons: ${ok}/${domains.length} descargados${fail ? ` · ${fail} con fallback` : ''}`,
      fail ? 'fa-triangle-exclamation' : 'fa-rotate'
    );
  } catch (err) {
    showToast(err.message || 'Error refrescando favicons', 'fa-circle-exclamation');
  } finally {
    btn.disabled = false;
    btn.innerHTML = prevIcon;
  }
}
document.getElementById('favRefreshBtn')?.addEventListener('click', () => doFavRefresh(document.getElementById('favRefreshBtn')));
document.getElementById('mFavRefreshBtn')?.addEventListener('click', () => {
  closeDropdown();
  doFavRefresh(document.getElementById('favRefreshBtn'));
});

/* ============================================================
   IMPORTAR CHROME
   ============================================================ */
function openImportModal(){
  document.getElementById('importFile').value = '';
  document.getElementById('importModal').style.display = 'flex';
}
document.getElementById('importBtn')?.addEventListener('click', openImportModal);
document.getElementById('mImportBtn')?.addEventListener('click', () => {
  closeDropdown();
  openImportModal();
});
document.getElementById('importCancelBtn')?.addEventListener('click', () => document.getElementById('importModal').style.display = 'none');
document.getElementById('importConfirmBtn')?.addEventListener('click', () => {
  const file = document.getElementById('importFile').files[0];
  if (!file) { showToast(I18N.t('bookmarksHtmlFile'), 'fa-circle-exclamation'); return; }
  const r = new FileReader();
  r.onload = async ev => {
    const parsed = parseChromeBookmarks(ev.target.result);
    if (!parsed.folders.length) { showToast(I18N.t('toastNoBookmarks'), 'fa-circle-exclamation'); return; }
    try {
      const res = await api('import_chrome', { folders: parsed.folders });
      document.getElementById('importModal').style.display = 'none';
      showToast(`${res.created} ${I18N.t('toastImportSuccess')}`, 'fa-file-import');
      await loadState();
    } catch(err){ showToast(err.message, 'fa-circle-exclamation'); }
  };
  r.readAsText(file);
});
function parseChromeBookmarks(html){
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const out = [];
  const rootDL = doc.querySelector('dl');
  if (!rootDL) return { folders: out };
  function processDL(dl, name){
    const links = []; const subs = [];
    dl.querySelectorAll(':scope > dt').forEach(dt => {
      const h3 = dt.querySelector(':scope > h3');
      const a  = dt.querySelector(':scope > a');
      if (h3) {
        let sub = dt.querySelector(':scope > dl');
        if (!sub && dt.nextElementSibling?.tagName === 'DL') sub = dt.nextElementSibling;
        if (sub) subs.push(processDL(sub, h3.textContent.trim()));
      } else if (a) {
        const href = a.getAttribute('href') || '';
        if (/^(https?|ftp):/i.test(href)) {
          links.push({ url: href, name: a.textContent.trim() || domainOf(href) });
        }
      }
    });
    return { name, links, subs };
  }
  const root = processDL(rootDL, 'Importados');
  function flatten(node){
    if (node.links.length) out.push({ name: node.name, links: node.links });
    node.subs.forEach(flatten);
  }
  flatten(root);
  return { folders: out };
}

/* ============================================================
   DROPDOWN MENÚ (TABLET / LAPTOP / MÓVIL)
   ============================================================ */
const menuBtn = document.getElementById('menuBtn');
const dropdown = document.getElementById('headerDropdown');
function closeDropdown(){
  if (dropdown) dropdown.style.display = 'none';
}
if (menuBtn && dropdown) {
  menuBtn.addEventListener('click', e => {
    e.stopPropagation();
    dropdown.style.display = dropdown.style.display === 'none' ? 'flex' : 'none';
  });
  document.addEventListener('click', e => {
    if (!dropdown.contains(e.target) && e.target !== menuBtn) {
      closeDropdown();
    }
  });
}

/* ============================================================
   INIT & AUTO-LOGIN
   ============================================================ */
(async function init(){
  const savedLang = localStorage.getItem('marklet_lang') || 'es';
  I18N.setLanguage(savedLang);

  if (document.body.dataset.logged === '1') {
    await loadState();
  } else {
    // Check remembered session for auto-login
    const rem = localStorage.getItem('marklet_remember');
    if (rem) {
      try {
        const r = await api('auto_login', { token: rem });
        if (r.ok) {
          location.reload();
          return;
        }
      } catch {
        localStorage.removeItem('marklet_remember');
      }
    }
  }
})();
