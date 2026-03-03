// ============================================================
// FORGE — Auth & Publish System
// ============================================================

(function () {
  'use strict';

  // ─────────────────────────────────────────────
  // CONFIG
  // ─────────────────────────────────────────────
  const API = 'api/auth.php';

  // ─────────────────────────────────────────────
  // AUTH STATE
  // ─────────────────────────────────────────────
  const auth = {
    user:  null,
    token: localStorage.getItem('forge_token') || null,

    setSession(token, user) {
      this.token = token;
      this.user  = user;
      if (token) localStorage.setItem('forge_token', token);
      else       localStorage.removeItem('forge_token');
      renderHeaderAuth();
    },

    clearSession() {
      this.setSession(null, null);
    },

    get isLoggedIn() { return !!this.user; },
  };

  // ─────────────────────────────────────────────
  // API CALL
  // ─────────────────────────────────────────────
  async function api(action, body = null, method = 'POST') {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (auth.token) opts.headers['X-Session-Token'] = auth.token;
    if (body)       opts.body = JSON.stringify(body);

    const res  = await fetch(`${API}?action=${action}`, opts);
    const data = await res.json().catch(() => ({ ok: false, error: 'Server error' }));
    return data;
  }

  async function apiGet(action, params = {}) {
    const qs = new URLSearchParams({ action, ...params }).toString();
    const res  = await fetch(`${API}?${qs}`, {
      headers: auth.token ? { 'X-Session-Token': auth.token } : {},
    });
    return res.json().catch(() => ({ ok: false, error: 'Server error' }));
  }

  // ─────────────────────────────────────────────
  // BOOTSTRAP: check session on load
  // ─────────────────────────────────────────────
  async function bootstrap() {
    if (!auth.token) { renderHeaderAuth(); return; }
    const res = await apiGet('me');
    if (res.ok && res.user) {
      auth.user = res.user;
    } else {
      auth.token = null;
      localStorage.removeItem('forge_token');
    }
    renderHeaderAuth();
  }

  function getAuthHTML() {
  if (auth.isLoggedIn) {
    return  `
      <button class="btn-header btn-header-ghost" onclick="Forge.openPublish()">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style="margin-right:5px">
          <path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
        Publish
      </button>
      <div class="user-menu-wrap" id="user-menu-wrap">
        <button class="user-avatar-btn" onclick="Forge.toggleUserMenu()" id="user-avatar-btn">
          <div class="user-avatar">${esc(auth.user.avatar || auth.user.username.slice(0,2).toUpperCase())}</div>
          <span class="user-name-label">${esc(auth.user.username)}</span>
          <svg width="10" height="10" viewBox="0 0 10 6" fill="none">
            <path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
        <div class="user-dropdown" id="user-dropdown">
          <div class="dropdown-header">
            <div class="dropdown-avatar">${esc(auth.user.avatar || auth.user.username.slice(0,2).toUpperCase())}</div>
            <div>
              <div class="dropdown-name">${esc(auth.user.name || auth.user.username)}</div>
              <div class="dropdown-handle">@${esc(auth.user.username)}</div>
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item" onclick="Forge.openDashboard()">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/></svg>
            Dashboard
          </button>
          <button class="dropdown-item" onclick="Forge.openProfile()">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="4.5" r="2.5" stroke="currentColor" stroke-width="1.3"/><path d="M2 12c0-2.761 2.239-5 5-5s5 2.239 5 5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
            Profile & Settings
          </button>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item dropdown-item-danger" onclick="Forge.logout()">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 2H2a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3M9 10l4-3-4-3M13 7H5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
            Sign Out
          </button>
        </div>
      </div>
    `;
  }

  return `
    <button class="btn-header btn-header-ghost" onclick="Forge.openSignIn()">Sign In</button>
    <button class="btn-header btn-header-primary" onclick="Forge.openRegister()">Create Account</button>
  `;
}

  //render side bar
  function renderSidebarAuth(data) {
    const sidebarAuth = document.getElementById('sidebar-auth');
    if (!sidebarAuth) return;
    sidebarAuth.innerHTML = data;

  }

  // ─────────────────────────────────────────────
  // HEADER AUTH RENDERING
  // ─────────────────────────────────────────────
  function renderHeaderAuth() {
    const actions = document.getElementById('header-actions');
    if (!actions) return;
    const data = getAuthHTML();
    actions.innerHTML = data;

    if (auth.isLoggedIn) {

      // Close dropdown on outside click
      setTimeout(() => {
        document.addEventListener('click', closeDropdownOnOutside);
      }, 0);
    } else {

    }
    renderSidebarAuth(data);
  }

  function closeDropdownOnOutside(e) {
    const wrap = document.getElementById('user-menu-wrap');
    if (wrap && !wrap.contains(e.target)) {
      document.getElementById('user-dropdown')?.classList.remove('open');
      document.removeEventListener('click', closeDropdownOnOutside);
    }
  }

  // ─────────────────────────────────────────────
  // MODAL ENGINE
  // ─────────────────────────────────────────────
  let activeModal = null;

  function openModal(id, html, opts = {}) {
    closeModal();
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-overlay';
    if (!opts.noDismiss) {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeModal();
      });
    }

    overlay.innerHTML = `
      <div class="modal ${opts.wide ? 'modal-wide' : ''} ${opts.extraWide ? 'modal-extra-wide' : ''}" id="modal-${id}" role="dialog">
        ${html}
      </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => overlay.classList.add('open'));
    activeModal = id;

    // Esc to close
    document.addEventListener('keydown', handleEsc);
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.classList.remove('open');
      setTimeout(() => overlay.remove(), 250);
    }
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleEsc);
    activeModal = null;
  }

  function handleEsc(e) {
    if (e.key === 'Escape') closeModal();
  }

  // ─────────────────────────────────────────────
  // SIGN IN MODAL
  // ─────────────────────────────────────────────
  function openSignIn(prefill = '') {
    openModal('signin', `
      <div class="modal-header">
        <div class="modal-logo">
          <div class="modal-brand-mark">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 5-10 5V3z" fill="#000"/></svg>
          </div>
          <span>Forge</span>
        </div>
        <button class="modal-close" onclick="Forge.closeModal()">✕</button>
      </div>

      <div class="modal-body">
        <h2 class="modal-title">Sign in to Forge</h2>
        <p class="modal-subtitle">Welcome back. Enter your credentials below.</p>

        <div id="auth-error" class="auth-error" style="display:none"></div>

        <div class="form-group">
          <label class="form-label">Username or Email</label>
          <input type="text" class="form-input" id="signin-login" placeholder="your-username" value="${esc(prefill)}" autocomplete="username">
        </div>

        <div class="form-group">
          <label class="form-label" style="display:flex;justify-content:space-between">
            Password
            <a href="#" class="form-link" onclick="event.preventDefault()">Forgot password?</a>
          </label>
          <div class="input-pw-wrap">
            <input type="password" class="form-input" id="signin-password" placeholder="••••••••" autocomplete="current-password">
            <button class="pw-toggle" type="button" onclick="window.togglePw('signin-password', this)">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/></svg>
            </button>
          </div>
        </div>

        <button class="btn-submit" id="signin-btn" onclick="Forge.submitSignIn()">
          <span>Sign In</span>
          <div class="btn-spinner" style="display:none"></div>
        </button>

        <p class="auth-switch">
          Don't have an account?
          <a href="#" onclick="event.preventDefault(); Forge.openRegister(document.getElementById('signin-login')?.value || '')">Create one →</a>
        </p>
      </div>
    `,{ noDismiss: true });

    // Focus input
    setTimeout(() => document.getElementById('signin-login')?.focus(), 100);

    // Enter key
    document.getElementById('modal-signin')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') submitSignIn();
    });
  }

  async function submitSignIn() {
    const btn   = document.getElementById('signin-btn');
    const login = document.getElementById('signin-login')?.value.trim();
    const pw    = document.getElementById('signin-password')?.value;

    if (!login || !pw) { showAuthError('Please fill in all fields.'); return; }

    setLoading(btn, true);
    clearAuthError();

    const res = await api('login', { login, password: pw });
    setLoading(btn, false);

    if (!res.ok) { showAuthError(res.error); return; }

    auth.setSession(res.token, res.user);
    closeModal();
    showToast(`Welcome back, ${res.user.name || res.user.username}! 👋`, 'success');
  }

  // ─────────────────────────────────────────────
  // REGISTER MODAL
  // ─────────────────────────────────────────────
  function openRegister(prefillUsername = '') {
    openModal('register', `
      <div class="modal-header">
        <div class="modal-logo">
          <div class="modal-brand-mark">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 5-10 5V3z" fill="#000"/></svg>
          </div>
          <span>Forge</span>
        </div>
        <button class="modal-close" onclick="Forge.closeModal()">✕</button>
      </div>

      <div class="modal-body">
        <h2 class="modal-title">Create your account</h2>
        <p class="modal-subtitle">Join 41,880 developers publishing on Forge.</p>

        <div id="auth-error" class="auth-error" style="display:none"></div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" class="form-input" id="reg-name" placeholder="Ada Lovelace" autocomplete="name">
          </div>
          <div class="form-group">
            <label class="form-label">
              Username
              <span class="form-hint" id="username-hint"></span>
            </label>
            <div class="input-prefix-wrap">
              <span class="input-prefix">@</span>
              <input type="text" class="form-input input-prefixed" id="reg-username"
                placeholder="yourname"
                value="${esc(prefillUsername)}"
                oninput="window.checkUsername && window.checkUsername(this.value)"
                autocomplete="username">
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" class="form-input" id="reg-email" placeholder="you@example.com" autocomplete="email">
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <div class="input-pw-wrap">
            <input type="password" class="form-input" id="reg-password" placeholder="Minimum 8 characters"
              autocomplete="new-password" oninput="window.updatePwStrength && window.updatePwStrength(this.value)">
            <button class="pw-toggle" type="button" onclick="window.togglePw('reg-password', this)">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/></svg>
            </button>
          </div>
          <div class="pw-strength-bar" id="pw-strength-bar">
            <div class="pw-strength-fill" id="pw-strength-fill"></div>
          </div>
          <div class="pw-strength-label" id="pw-strength-label"></div>
        </div>

        <div class="form-checkbox">
          <input type="checkbox" id="reg-terms" style="accent-color:var(--amber)">
          <label for="reg-terms" style="font-size:0.82rem;color:var(--text-2)">
            I agree to the <a href="#" class="form-link">Terms of Service</a> and <a href="#" class="form-link">Privacy Policy</a>
          </label>
        </div>

        <button class="btn-submit" id="reg-btn" onclick="Forge.submitRegister()">
          <span>Create Account</span>
          <div class="btn-spinner" style="display:none"></div>
        </button>

        <p class="auth-switch">
          Already have an account?
          <a href="#" onclick="event.preventDefault(); Forge.openSignIn(document.getElementById('reg-username')?.value || '')">Sign in →</a>
        </p>
      </div>
    `,{ noDismiss: true });

    setTimeout(() => document.getElementById('reg-name')?.focus(), 100);
  }

  // Password strength meter
  window.updatePwStrength = function(pw) {
    const fill  = document.getElementById('pw-strength-fill');
    const label = document.getElementById('pw-strength-label');
    if (!fill || !label) return;

    let score = 0;
    if (pw.length >= 8)  score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    const levels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const colors = ['', '#f26464', '#f5a623', '#f5a623', '#3ecf8e', '#3ecf8e'];
    const widths = ['0%', '20%', '40%', '60%', '80%', '100%'];

    fill.style.width = pw.length ? widths[score] : '0%';
    fill.style.background = colors[score];
    label.textContent = pw.length ? levels[score] : '';
    label.style.color = colors[score];
  };

  // Username availability check (debounced)
  let usernameTimer = null;
  window.checkUsername = function(val) {
    clearTimeout(usernameTimer);
    const hint = document.getElementById('username-hint');
    if (!hint) return;
    if (!val || val.length < 3) { hint.textContent = ''; return; }
    hint.textContent = '...';
    hint.style.color = 'var(--text-3)';
    usernameTimer = setTimeout(async () => {
      // Simple client-side check against known users in data
      const blocked = ['admin','root','forge','npm','system','api','www','support'];
      if (blocked.includes(val.toLowerCase())) {
        hint.textContent = '✕ Reserved';
        hint.style.color = 'var(--red)';
        return;
      }
      hint.textContent = '✓ Available';
      hint.style.color = 'var(--green)';
    }, 500);
  };

  async function submitRegister() {
    const btn      = document.getElementById('reg-btn');
    const name     = document.getElementById('reg-name')?.value.trim();
    const username = document.getElementById('reg-username')?.value.trim();
    const email    = document.getElementById('reg-email')?.value.trim();
    const password = document.getElementById('reg-password')?.value;
    const terms    = document.getElementById('reg-terms')?.checked;

    if (!name || !username || !email || !password) { showAuthError('Please fill in all fields.'); return; }
    if (!terms) { showAuthError('Please accept the Terms of Service.'); return; }
    if (password.length < 8) { showAuthError('Password must be at least 8 characters.'); return; }

    setLoading(btn, true);
    clearAuthError();

    const res = await api('register', { name, username, email, password });
    setLoading(btn, false);

    if (!res.ok) { showAuthError(res.error); return; }

    auth.setSession(res.token, res.user);
    closeModal();
    showToast(`Account created! Welcome to Forge, ${res.user.username}! 🎉`, 'success');
  }

  // ─────────────────────────────────────────────
  // PUBLISH WIZARD
  // ─────────────────────────────────────────────
  const publishState = {
    step: 1,
    data: {},
  };

  function openPublish() {
    if (!auth.isLoggedIn) { openSignIn(); return; }
    publishState.step = 1;
    publishState.data = {};
    renderPublishStep();
  }

  function renderPublishStep() {
    const steps = [
      { n: 1, label: 'Details' },
      { n: 2, label: 'Readme' },
      { n: 3, label: 'Publish' },
    ];

    const stepNav = steps.map(s => `
      <div class="wizard-step ${publishState.step === s.n ? 'active' : ''} ${publishState.step > s.n ? 'done' : ''}">
        <div class="wizard-step-num">${publishState.step > s.n ? '✓' : s.n}</div>
        <span>${s.label}</span>
      </div>
    `).join('<div class="wizard-step-line"></div>');

    let bodyHtml = '';

    if (publishState.step === 1) {
      const d = publishState.data;
      bodyHtml = `
        <div id="auth-error" class="auth-error" style="display:none"></div>
        <div class="form-row">
          <div class="form-group" style="flex:1.5">
            <label class="form-label">
              Package Name <span class="form-required">*</span>
              <span class="form-hint">Lowercase, hyphens OK. Optionally @scope/name</span>
            </label>
            <div class="input-prefix-wrap">
              <span class="input-prefix" style="font-size:0.85rem;opacity:0.5">pkg</span>
              <input type="text" class="form-input input-prefixed" id="pub-name" placeholder="my-package" value="${esc(d.name||'')}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Version <span class="form-required">*</span></label>
            <input type="text" class="form-input" id="pub-version" placeholder="1.0.0" value="${esc(d.version||'1.0.0')}">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Description <span class="form-required">*</span></label>
          <input type="text" class="form-input" id="pub-desc" placeholder="A short, clear description of what your package does..." maxlength="200" value="${esc(d.description||'')}">
          <div class="form-counter" id="desc-counter">0 / 200</div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Category</label>
            <select class="form-select" id="pub-category">
              ${Object.entries({
                utilities:'🔧 Utilities', networking:'🌐 Networking',
                crypto:'🔐 Cryptography', data:'📊 Data & Parsing',
                ui:'🎨 UI / Frontend', testing:'🧪 Testing',
                devtools:'⚙️ Dev Tools', ai:'🤖 AI / ML',
              }).map(([v,l]) => `<option value="${v}" ${d.category===v?'selected':''}>${l}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">License</label>
            <select class="form-select" id="pub-license">
              ${['MIT','Apache-2.0','GPL-3.0','ISC','BSD-3-Clause','BSD-2-Clause','MPL-2.0','UNLICENSED'].map(l =>
                `<option value="${l}" ${d.license===l?'selected':''}>${l}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Keywords <span class="form-hint">Comma-separated, up to 15</span></label>
          <input type="text" class="form-input" id="pub-keywords" placeholder="http, client, fetch, cache" value="${esc((d.keywords||[]).join(', '))}">
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Homepage URL</label>
            <input type="url" class="form-input" id="pub-homepage" placeholder="https://mypackage.dev" value="${esc(d.homepage||'')}">
          </div>
          <div class="form-group">
            <label class="form-label">Repository URL</label>
            <input type="url" class="form-input" id="pub-repo" placeholder="https://github.com/user/repo" value="${esc(d.repository||'')}">
          </div>
        </div>

        <div class="form-checkbox" style="margin-top:4px">
          <input type="checkbox" id="pub-private" style="accent-color:var(--amber)" ${d.private?'checked':''}>
          <label for="pub-private" style="font-size:0.82rem;color:var(--text-2)">
            <strong style="color:var(--text-0)">Private package</strong> — Only visible to you
          </label>
        </div>
      `;
    } else if (publishState.step === 2) {
      const d = publishState.data;
      bodyHtml = `
        <div id="auth-error" class="auth-error" style="display:none"></div>
        <div class="form-group" style="flex:1">
          <label class="form-label" style="display:flex;justify-content:space-between;align-items:center">
            <span>README <span class="form-hint">Supports Markdown</span></span>
            <div style="display:flex;gap:8px">
              <button class="tab-toggle-btn active" id="edit-btn" onclick="window.switchEditor && window.switchEditor('edit')">Edit</button>
              <button class="tab-toggle-btn" id="preview-btn" onclick="window.switchEditor && window.switchEditor('preview')">Preview</button>
            </div>
          </label>
          <div id="editor-wrap" style="position:relative;flex:1">
            <textarea class="form-textarea" id="pub-readme" placeholder="# My Package

Describe your package in detail. Supports full Markdown including code blocks.

## Installation

\`\`\`bash
forge add my-package
\`\`\`

## Usage

\`\`\`javascript
import { myFn } from 'my-package';
\`\`\`"
            >${esc(d.readme||'')}
            </textarea>
            <div class="md-preview" id="md-preview" style="display:none"></div>
          </div>
        </div>

        <div class="form-group" style="margin-top:16px">
          <label class="form-label">Changelog for this version <span class="form-hint">What changed?</span></label>
          <textarea class="form-textarea" id="pub-changelog" style="height:90px" placeholder="Initial release. Includes core API, TypeScript definitions, and full test coverage.">${esc(d.changelog||'')}</textarea>
        </div>
      `;
    } else if (publishState.step === 3) {
      const d = publishState.data;
      bodyHtml = `
        <div id="auth-error" class="auth-error" style="display:none"></div>
        <div class="publish-review">
          <div class="review-pkg-header">
            <div class="review-icon">${getCatIcon(d.category)}</div>
            <div>
              <div style="font-family:var(--font-mono);font-size:1.3rem;color:var(--text-0);font-weight:500">${esc(d.name)}</div>
              <div style="font-size:0.85rem;color:var(--text-2);margin-top:4px">${esc(d.description)}</div>
            </div>
            <div style="margin-left:auto">
              <span class="pkg-version">${esc(d.version)}</span>
            </div>
          </div>

          <div class="review-grid">
            <div class="review-item">
              <span class="review-label">Category</span>
              <span class="review-val">${esc(d.category)}</span>
            </div>
            <div class="review-item">
              <span class="review-label">License</span>
              <span class="review-val">${esc(d.license)}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Visibility</span>
              <span class="review-val" style="color:${d.private?'var(--amber)':'var(--green)'}">${d.private ? '🔒 Private' : '🌐 Public'}</span>
            </div>
            <div class="review-item">
              <span class="review-label">Publisher</span>
              <span class="review-val">@${esc(auth.user.username)}</span>
            </div>
            ${d.keywords?.length ? `
            <div class="review-item" style="grid-column:span 2">
              <span class="review-label">Keywords</span>
              <span class="review-val">${d.keywords.slice(0,8).map(k=>`<span class="tag">${esc(k)}</span>`).join('')}</span>
            </div>` : ''}
            ${d.homepage ? `
            <div class="review-item" style="grid-column:span 2">
              <span class="review-label">Homepage</span>
              <span class="review-val"><a href="${esc(d.homepage)}" target="_blank" style="color:var(--blue)">${esc(d.homepage)}</a></span>
            </div>` : ''}
          </div>

          <div class="publish-warning">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="flex-shrink:0;margin-top:1px"><path d="M8 1l7 13H1L8 1z" stroke="var(--amber)" stroke-width="1.3"/><path d="M8 6v4M8 11.5v1" stroke="var(--amber)" stroke-width="1.5" stroke-linecap="round"/></svg>
            <span>Once published, this package will be available to install immediately via <code>forge add ${esc(d.name)}</code>. You can unpublish later from your dashboard.</span>
          </div>
        </div>
      `;
    }

    openModal('publish', `
      <div class="modal-header">
        <div class="modal-logo">
          <div class="modal-brand-mark">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 5-10 5V3z" fill="#000"/></svg>
          </div>
          <span>Publish Package</span>
        </div>
        <button class="modal-close" onclick="Forge.closeModal()">✕</button>
      </div>

      <div class="wizard-nav">${stepNav}</div>

      <div class="modal-body modal-body-scroll">
        ${bodyHtml}
      </div>

      <div class="modal-footer">
        ${publishState.step > 1
          ? `<button class="btn-modal-ghost" onclick="Forge.wizardBack()">← Back</button>`
          : `<button class="btn-modal-ghost" onclick="Forge.closeModal()">Cancel</button>`
        }
        <div style="flex:1"></div>
        ${publishState.step < 3
          ? `<button class="btn-submit btn-submit-sm" onclick="Forge.wizardNext()">Continue →</button>`
          : `<button class="btn-submit btn-submit-sm" id="publish-btn" onclick="Forge.submitPublish()">
               <span>🚀 Publish</span>
               <div class="btn-spinner" style="display:none"></div>
             </button>`
        }
      </div>
    `, { wide: true , noDismiss: true });

    // Wire up description counter
    if (publishState.step === 1) {
      const desc = document.getElementById('pub-desc');
      const counter = document.getElementById('desc-counter');
      if (desc && counter) {
        counter.textContent = `${desc.value.length} / 200`;
        desc.addEventListener('input', () => counter.textContent = `${desc.value.length} / 200`);
      }
    }
  }

  // Collect step 1 data
  function collectStep1() {
    return {
      name:        document.getElementById('pub-name')?.value.trim(),
      version:     document.getElementById('pub-version')?.value.trim(),
      description: document.getElementById('pub-desc')?.value.trim(),
      category:    document.getElementById('pub-category')?.value,
      license:     document.getElementById('pub-license')?.value,
      keywords:    document.getElementById('pub-keywords')?.value.split(',').map(k=>k.trim()).filter(Boolean),
      homepage:    document.getElementById('pub-homepage')?.value.trim(),
      repository:  document.getElementById('pub-repo')?.value.trim(),
      private:     document.getElementById('pub-private')?.checked || false,
    };
  }

  function collectStep2() {
    return {
      readme:    document.getElementById('pub-readme')?.value || '',
      changelog: document.getElementById('pub-changelog')?.value.trim() || '',
    };
  }

  function validateStep1(d) {
    if (!d.name)                        return 'Package name is required.';
    if (!/^(@[a-z0-9\-]+\/)?[a-z0-9][a-z0-9\-_.]*$/.test(d.name)) return 'Invalid package name. Use lowercase, hyphens only.';
    if (!d.version || !/^\d+\.\d+\.\d+/.test(d.version)) return 'Version must follow semver (e.g. 1.0.0).';
    if (!d.description || d.description.length < 10) return 'Description must be at least 10 characters.';
    return null;
  }

  window.wizardNext = function() {
    if (publishState.step === 1) {
      const d = collectStep1();
      const err = validateStep1(d);
      if (err) { showAuthError(err); return; }
      publishState.data = { ...publishState.data, ...d };
    } else if (publishState.step === 2) {
      const d = collectStep2();
      publishState.data = { ...publishState.data, ...d };
    }
    publishState.step++;
    renderPublishStep();
  };

  window.wizardBack = function() {
    if (publishState.step === 2) {
      const d = collectStep2();
      publishState.data = { ...publishState.data, ...d };
    }
    publishState.step--;
    renderPublishStep();
  };

  window.switchEditor = function(mode) {
    const ta = document.getElementById('pub-readme');
    const preview = document.getElementById('md-preview');
    const editBtn = document.getElementById('edit-btn');
    const prevBtn = document.getElementById('preview-btn');
    if (!ta || !preview) return;

    if (mode === 'preview') {
      preview.innerHTML = `<div class="md">${window.renderMd ? renderMd(ta.value) : ta.value}</div>`;
      ta.style.display = 'none';
      preview.style.display = 'block';
      editBtn.classList.remove('active');
      prevBtn.classList.add('active');
    } else {
      ta.style.display = 'block';
      preview.style.display = 'none';
      editBtn.classList.add('active');
      prevBtn.classList.remove('active');
    }
  };

  async function submitPublish() {
    const btn = document.getElementById('publish-btn');
    setLoading(btn, true);
    clearAuthError();

    const payload = { ...publishState.data };

    const res = await api('publish', payload);
    setLoading(btn, false);

    if (!res.ok) { showAuthError(res.error); return; }

    closeModal();
    showToast(`🚀 ${res.message}`, 'success');

    // Open dashboard to show new package
    setTimeout(() => openDashboard(), 500);
  }

  // ─────────────────────────────────────────────
  // DASHBOARD
  // ─────────────────────────────────────────────
  async function openDashboard() {
    if (!auth.isLoggedIn) { openSignIn(); return; }

    openModal('dashboard', `
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="modal-brand-mark">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 5-10 5V3z" fill="#000"/></svg>
          </div>
          <span>Dashboard</span>
        </div>
        <button class="modal-close" onclick="Forge.closeModal()">✕</button>
      </div>

      <div class="dashboard-header">
        <div class="dashboard-user">
          <div class="dash-avatar">${esc(auth.user.avatar || auth.user.username.slice(0,2).toUpperCase())}</div>
          <div>
            <div class="dash-name">${esc(auth.user.name || auth.user.username)}</div>
            <div class="dash-handle">@${esc(auth.user.username)} · ${esc(auth.user.role || 'member')}</div>
          </div>
        </div>
        <button class="btn-submit btn-submit-sm" onclick="Forge.openPublish()">
          + Publish Package
        </button>
      </div>

      <div class="modal-body modal-body-scroll" id="dashboard-body">
        <div style="text-align:center;padding:40px;color:var(--text-3);font-family:var(--font-mono);font-size:0.8rem">
          <div style="margin-bottom:8px;animation:spin 0.6s linear infinite;display:inline-block">◌</div><br>Loading packages…
        </div>
      </div>
    `, { extraWide: true ,noDismiss: true });

    // Fetch packages
    const res = await api('my_packages', null, 'POST');
    const body = document.getElementById('dashboard-body');
    if (!body) return;

    if (!res.ok) {
      body.innerHTML = `<div class="auth-error" style="display:block">${esc(res.error)}</div>`;
      return;
    }

    if (res.packages.length === 0) {
      body.innerHTML = `
        <div class="empty" style="padding:60px 40px">
          <div class="empty-icon">📦</div>
          <div class="empty-title">No packages yet</div>
          <div class="empty-desc">Publish your first package to get started.</div>
          <button class="btn-submit btn-submit-sm" style="margin-top:20px" onclick="Forge.closeModal(); setTimeout(()=>Forge.openPublish(),200)">
            + Publish First Package
          </button>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div style="font-family:var(--font-mono);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--text-3);margin-bottom:16px">
        ${res.total} package${res.total === 1 ? '' : 's'}
      </div>
      <div class="dash-pkg-list">
        ${res.packages.map(p => `
          <div class="dash-pkg-row">
            <div class="dash-pkg-icon">${getCatIcon(p.category)}</div>
            <div class="dash-pkg-info">
              <div class="dash-pkg-name">
                ${esc(p.name)}
                ${p.private ? '<span class="badge badge-official" style="font-size:0.58rem">private</span>' : ''}
              </div>
              <div class="dash-pkg-desc">${esc(p.description)}</div>
              <div class="dash-pkg-meta">
                <span class="pkg-version">${esc(p.version)}</span>
                <span style="color:var(--text-3)">·</span>
                <span>${esc(p.versions)} version${p.versions===1?'':'s'}</span>
                <span style="color:var(--text-3)">·</span>
                <span>${esc(p.license)}</span>
                <span style="color:var(--text-3)">·</span>
                <span>Updated ${esc(p.updated)}</span>
              </div>
            </div>
            <div class="dash-pkg-stats">
              <div class="dash-stat">
                <div class="dash-stat-val">${formatDownloads ? formatDownloads(p.downloads) : p.downloads}</div>
                <div class="dash-stat-lbl">downloads</div>
              </div>
              <div class="dash-stat">
                <div class="dash-stat-val">⭐ ${p.stars}</div>
                <div class="dash-stat-lbl">stars</div>
              </div>
            </div>
            <div class="dash-pkg-actions">
              <button class="dash-action-btn" onclick="window.navigate('#package/${esc(p.name.replace('@','').replace('/','--'))}'); Forge.closeModal()">View</button>
              <button class="dash-action-btn dash-action-danger" onclick="Forge.confirmUnpublish('${esc(p.name)}')">Unpublish</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ─────────────────────────────────────────────
  // CONFIRM UNPUBLISH
  // ─────────────────────────────────────────────
  window.confirmUnpublish = async function(name) {
    if (!confirm(`Unpublish "${name}"? This will remove the package from the registry. This cannot be undone.`)) return;

    const res = await api('unpublish', { name });
    if (res.ok) {
      showToast(`Package ${name} unpublished.`, 'success');
      openDashboard();
    } else {
      showToast(res.error || 'Failed to unpublish.', 'error');
    }
  };

  // ─────────────────────────────────────────────
  // PROFILE & SETTINGS MODAL
  // ─────────────────────────────────────────────
  function openProfile() {
    if (!auth.isLoggedIn) return;
    const u = auth.user;

    openModal('profile', `
      <div class="modal-header">
        <span>Profile & Settings</span>
        <button class="modal-close" onclick="Forge.closeModal()">✕</button>
      </div>

      <div class="modal-body modal-body-scroll">
        <div id="auth-error" class="auth-error" style="display:none"></div>
        <div id="auth-success" class="auth-success" style="display:none"></div>

        <div class="settings-avatar-row">
          <div class="settings-avatar">${esc(u.avatar || u.username.slice(0,2).toUpperCase())}</div>
          <div>
            <div style="font-weight:600;color:var(--text-0);margin-bottom:3px">${esc(u.name || u.username)}</div>
            <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-3)">@${esc(u.username)}</div>
          </div>
        </div>

        <div class="settings-section-title">Public Profile</div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Display Name</label>
            <input type="text" class="form-input" id="prof-name" value="${esc(u.name||'')}">
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="prof-email" value="${esc(u.email||'')}">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Bio</label>
          <textarea class="form-textarea" id="prof-bio" style="height:80px" placeholder="Tell the community about yourself...">${esc(u.bio||'')}</textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Website</label>
            <input type="url" class="form-input" id="prof-website" placeholder="https://yoursite.dev" value="${esc(u.website||'')}">
          </div>
          <div class="form-group">
            <label class="form-label">GitHub Username</label>
            <div class="input-prefix-wrap">
              <span class="input-prefix">@</span>
              <input type="text" class="form-input input-prefixed" id="prof-github" placeholder="githubuser" value="${esc(u.github||'')}">
            </div>
          </div>
        </div>

        <button class="btn-submit btn-submit-sm" onclick="Forge.saveProfile()" style="margin-top:4px">
          Save Profile
        </button>

        <div class="settings-section-title" style="margin-top:32px">Change Password</div>

        <div class="form-group">
          <label class="form-label">Current Password</label>
          <input type="password" class="form-input" id="prof-current-pw" placeholder="••••••••">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">New Password</label>
            <input type="password" class="form-input" id="prof-new-pw" placeholder="Min. 8 characters">
          </div>
          <div class="form-group">
            <label class="form-label">Confirm New Password</label>
            <input type="password" class="form-input" id="prof-confirm-pw" placeholder="••••••••">
          </div>
        </div>

        <button class="btn-submit btn-submit-sm btn-submit-ghost" onclick="Forge.savePassword()">
          Update Password
        </button>

        <div class="settings-section-title" style="margin-top:32px;color:var(--red)">Danger Zone</div>
        <div class="danger-zone">
          <div>
            <div style="font-weight:600;font-size:0.875rem;color:var(--text-0)">Sign out of all devices</div>
            <div style="font-size:0.8rem;color:var(--text-3);margin-top:2px">Invalidates all active sessions.</div>
          </div>
          <button class="btn-danger-sm" onclick="Forge.logout()">Sign Out</button>
        </div>
      </div>
    `, { wide: true , noDismiss: true });
  }

  window.saveProfile = async function() {
    const body = {
      name:    document.getElementById('prof-name')?.value.trim(),
      email:   document.getElementById('prof-email')?.value.trim(),
      bio:     document.getElementById('prof-bio')?.value.trim(),
      website: document.getElementById('prof-website')?.value.trim(),
      github:  document.getElementById('prof-github')?.value.trim(),
    };
    clearAuthError();
    const res = await api('update_profile', body);
    if (!res.ok) { showAuthError(res.error); return; }
    auth.user = res.user;
    renderHeaderAuth();
    showAuthSuccess('Profile updated successfully!');
  };

  window.savePassword = async function() {
    const current = document.getElementById('prof-current-pw')?.value;
    const newPw   = document.getElementById('prof-new-pw')?.value;
    const confirm = document.getElementById('prof-confirm-pw')?.value;
    clearAuthError();
    if (!current || !newPw) { showAuthError('Please fill in all password fields.'); return; }
    if (newPw !== confirm)  { showAuthError('New passwords do not match.'); return; }
    const res = await api('update_profile', { current_password: current, new_password: newPw });
    if (!res.ok) { showAuthError(res.error); return; }
    document.getElementById('prof-current-pw').value = '';
    document.getElementById('prof-new-pw').value = '';
    document.getElementById('prof-confirm-pw').value = '';
    showAuthSuccess('Password updated!');
  };

  // ─────────────────────────────────────────────
  // LOGOUT
  // ─────────────────────────────────────────────
  async function logout() {
    await api('logout');
    auth.clearSession();
    closeModal();
    showToast('Signed out. See you soon!', 'success');
  }

  // ─────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────
  function setLoading(btn, loading) {
    if (!btn) return;
    const span = btn.querySelector('span');
    const spin = btn.querySelector('.btn-spinner');
    if (loading) {
      btn.disabled = true;
      if (span) span.style.opacity = '0.5';
      if (spin) spin.style.display = 'block';
    } else {
      btn.disabled = false;
      if (span) span.style.opacity = '1';
      if (spin) spin.style.display = 'none';
    }
  }

  function showAuthError(msg) {
    const el = document.getElementById('auth-error');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
  }

  function clearAuthError() {
    const el = document.getElementById('auth-error');
    if (el) { el.style.display = 'none'; el.textContent = ''; }
    const ok = document.getElementById('auth-success');
    if (ok) { ok.style.display = 'none'; }
  }

  function showAuthSuccess(msg) {
    const el = document.getElementById('auth-success');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
  }

  function showToast(msg, type = 'success') {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = `toast toast-${type}`;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  window.togglePw = function(id, btn) {
    const input = document.getElementById(id);
    if (!input) return;
    const isText = input.type === 'text';
    input.type = isText ? 'password' : 'text';
    btn.style.color = isText ? '' : 'var(--amber)';
  };

  function getCatIcon(cat) {
    const icons = { networking:'🌐', utilities:'🔧', crypto:'🔐', data:'📊', ui:'🎨', testing:'🧪', devtools:'⚙️', ai:'🤖' };
    return icons[cat] || '📦';
  }

  function esc(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ─────────────────────────────────────────────
  // TOGGLE USER MENU
  // ─────────────────────────────────────────────
  window.toggleUserMenu = function() {
    const dd = document.getElementById('user-dropdown');
    if (dd) dd.classList.toggle('open');
  };

  // ─────────────────────────────────────────────
  // EXPOSE GLOBALLY
  // ─────────────────────────────────────────────
  window.Forge = {
    openSignIn,
    openRegister,
    openPublish,
    openDashboard,
    openProfile,
    logout,
    closeModal,
    toggleUserMenu,
    submitSignIn,
    submitRegister:   () => submitRegister(),
    submitPublish:    () => submitPublish(),
    wizardNext:       window.wizardNext,
    wizardBack:       window.wizardBack,
    checkUsername:    window.checkUsername,
    updatePwStrength: window.updatePwStrength,
    togglePw:         window.togglePw,
    switchEditor:     window.switchEditor,
    saveProfile:      window.saveProfile,
    savePassword:     window.savePassword,
    confirmUnpublish: window.confirmUnpublish,
    getUser:   () => auth.user,
    isLoggedIn: () => auth.isLoggedIn,
  };

  // ─────────────────────────────────────────────
  // INIT
  // ─────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', bootstrap);

})();
