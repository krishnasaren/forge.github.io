// ============================================================
// FORGE — App Logic
// ============================================================

(function () {
  'use strict';

  // ─────────────────────────────────────────────
  // STATE
  // ─────────────────────────────────────────────
  const state = {
    page: 'home',       // 'home' | 'search' | 'package'
    query: '',
    category: null,
    packageId: null,
    activeTab: 'readme',
    activeInstallTab: 'forge',
    sortBy: 'relevance',
    theme: localStorage.getItem('forge-theme') || 'light',

  };


  // ─────────────────────────────────────────────
  // DOM
  // ─────────────────────────────────────────────
  const $ = id => document.getElementById(id);
  const $$ = sel => document.querySelectorAll(sel);

  // ─────────────────────────────────────────────
  // ROUTER
  // ─────────────────────────────────────────────
  function parseHash() {
    const raw = decodeURIComponent(window.location.hash.replace('#', ''));
    const parts = raw.split('/').filter(Boolean);
    return { seg0: parts[0], seg1: parts[1], seg2: parts[2] };
  }

  function route() {
    const { seg0, seg1 } = parseHash();

    if (seg0 === 'package' && seg1) {
      state.page = 'package';
      state.packageId = seg1;
      state.activeTab = 'readme';
      renderPackagePage(seg1);
    } else if (seg0 === 'search') {
      state.page = 'search';
      const urlParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
      state.query = urlParams.get('q') || seg1 || '';
      state.category = urlParams.get('cat') || null;
      renderSearchPage();
    } else {
      state.page = 'home';
      state.query = '';
      state.category = null;
      renderHome();
    }

    updateSidebarActive();
    window.scrollTo(0, 0);
  }

  function navigate(path) {
    window.location.hash = path;
  }

  // ─────────────────────────────────────────────
  // SIDEBAR
  // ─────────────────────────────────────────────
  function buildSidebar() {
    const nav = $('sidebar-nav');
    if (!nav) return;

    const navItems = [
      { icon: '⊞', label: 'Browse All', path: '#search', id: 'all' },
      { icon: '★', label: 'Popular',    path: '#search?sort=popular', id: 'popular' },
      { icon: '↑', label: 'Trending',   path: '#search?sort=trending', id: 'trending' },
      { icon: '✦', label: 'New',        path: '#search?sort=new', id: 'new' },
    ];

    nav.innerHTML = `
      <div class="sidebar-section">
        <div class="sidebar-label">Discover</div>
        ${navItems.map(i => `
          <button class="sidebar-nav-item" onclick="navigate('${i.path}')" data-id="${i.id}">
            <span class="nav-icon">${i.icon}</span>
            <span>${i.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="sidebar-divider"></div>

      <div class="sidebar-section">
        <div class="sidebar-label">Categories</div>
        ${REGISTRY.categories.map(c => `
          <button class="sidebar-nav-item" onclick="navigate('#search?cat=${c.id}')" data-cat="${c.id}">
            <span class="nav-icon">${c.icon}</span>
            <span>${c.label}</span>
            <span class="nav-count">${(c.count / 1000).toFixed(0)}K</span>
          </button>
        `).join('')}
      </div>
    `;

    const installBox = $('sidebar-install-box');
    if (installBox) {
      installBox.innerHTML = `
        <div class="install-label">Install Forge CLI</div>
        <div class="install-cmd" onclick="copyText('npm install -g forge-cli', this)">
          <span>npm install -g forge-cli</span>
          <button class="copy-btn-sm" title="Copy">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <rect x="4" y="4" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/>
              <path d="M10 4V2.5A1.5 1.5 0 0 0 8.5 1h-6A1.5 1.5 0 0 0 1 2.5v6A1.5 1.5 0 0 0 2.5 10H4" stroke="currentColor" stroke-width="1.3"/>
            </svg>
          </button>
        </div>
      `;
    }
  }

  function updateSidebarActive() {
    $$('.sidebar-nav-item').forEach(el => el.classList.remove('active'));
    if (state.page === 'home') {
      // no active
    } else if (state.page === 'search') {
      if (state.category) {
        const el = document.querySelector(`.sidebar-nav-item[data-cat="${state.category}"]`);
        if (el) el.classList.add('active');
      } else {
        const el = document.querySelector(`.sidebar-nav-item[data-id="all"]`);
        if (el) el.classList.add('active');
      }
    }
  }

  // ─────────────────────────────────────────────
  // MARKDOWN RENDERER (simple but solid)
  // ─────────────────────────────────────────────
  function renderMd(md) {
    if (!md) return '';
    const lines = md.replace(/\r/g, '').split('\n');
    let html = '';
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      if (line.startsWith('```')) {
        const lang = line.slice(3).trim() || 'code';
        let code = '';
        i++;
        while (i < lines.length && !lines[i].startsWith('```')) {
          code += lines[i] + '\n';
          i++;
        }
        i++;
        const highlighted = highlightCode(code.trimEnd(), lang);
        html += `<pre><div class="code-block-header"><span class="code-lang">${lang}</span><button class="code-copy-btn" onclick="copyCodeBlock(this)">Copy</button></div><code>${highlighted}</code></pre>`;
        continue;
      }

      // HR
      if (/^-{3,}$/.test(line.trim())) {
        html += '<hr>';
        i++;
        continue;
      }

      // Headings
      const hm = line.match(/^(#{1,3})\s+(.+)$/);
      if (hm) {
        const level = hm[1].length;
        html += `<h${level}>${inlineMd(hm[2])}</h${level}>`;
        i++;
        continue;
      }

      // Blockquote
      if (line.startsWith('>')) {
        html += `<blockquote><p>${inlineMd(line.slice(1).trim())}</p></blockquote>`;
        i++;
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(line)) {
        html += '<ul>';
        while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
          html += `<li>${inlineMd(lines[i].replace(/^[-*+]\s+/, ''))}</li>`;
          i++;
        }
        html += '</ul>';
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line)) {
        html += '<ol>';
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          html += `<li>${inlineMd(lines[i].replace(/^\d+\.\s+/, ''))}</li>`;
          i++;
        }
        html += '</ol>';
        continue;
      }

      // Paragraph
      if (line.trim()) {
        let para = line;
        i++;
        while (i < lines.length && lines[i].trim() && !lines[i].startsWith('#') && !lines[i].startsWith('```') && !lines[i].startsWith('>') && !/^[-*+]\s+/.test(lines[i]) && !/^\d+\.\s+/.test(lines[i]) && !/^-{3,}$/.test(lines[i])) {
          para += ' ' + lines[i].trim();
          i++;
        }
        html += `<p>${inlineMd(para)}</p>`;
        continue;
      }

      i++;
    }
    return html;
  }

  function inlineMd(text) {
    text = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    // Bold
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/__(.+?)__/g, '<strong>$1</strong>');
    // Italic
    text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
    text = text.replace(/_(.+?)_/g, '<em>$1</em>');
    // Code
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Link
    text = text.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank">$1</a>');
    // Strikethrough
    text = text.replace(/~~(.+?)~~/g, '<del>$1</del>');
    return text;
  }

  // ─────────────────────────────────────────────
  // SYNTAX HIGHLIGHTER
  // ─────────────────────────────────────────────
  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function highlightCode(raw, lang) {
    let code = esc(raw);
    if (lang === 'bash' || lang === 'shell' || lang === 'sh') {
      code = code
        .replace(/(#[^\n]*)/g, '<span class="tok-comment">$1</span>')
        .replace(/\b(forge|npm|yarn|pnpm|bun|node|npx)\b/g, '<span class="tok-builtin">$1</span>')
        .replace(/(add|install|remove|run|publish|update)\b/g, '<span class="tok-keyword">$1</span>')
        .replace(/(['"]).+?\1/g, '<span class="tok-string">$&</span>');
      return code;
    }
    if (lang === 'typescript' || lang === 'ts' || lang === 'javascript' || lang === 'js') {
      const STR = [], CMT = [];
      // Extract strings
      code = code.replace(/(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, m => {
        STR.push(m); return `@@S${STR.length-1}@@`;
      });
      // Extract comments
      code = code.replace(/\/\*[\s\S]*?\*\//g, m => { CMT.push(m); return `@@C${CMT.length-1}@@`; });
      code = code.replace(/\/\/[^\n]*/g, m => { CMT.push(m); return `@@C${CMT.length-1}@@`; });
      // Keywords
      code = code.replace(/\b(const|let|var|function|return|if|else|for|while|do|class|new|this|super|async|await|import|export|default|from|of|in|typeof|instanceof|try|catch|throw|break|continue|switch|case|type|interface|enum|extends|implements|abstract|as|declare|namespace|module|readonly|public|private|protected|static|void|null|undefined|true|false)\b/g, '<span class="tok-keyword">$1</span>');
      // Built-in types
      code = code.replace(/\b(string|number|boolean|any|never|unknown|object|Record|Array|Map|Set|Promise|Partial|Required|Readonly|Pick|Omit)\b/g, '<span class="tok-type">$1</span>');
      // Numbers
      code = code.replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-number">$1</span>');
      // Functions
      code = code.replace(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g, '<span class="tok-function">$1</span>(');
      // Restore
      STR.forEach((s,i) => code = code.replace(`@@S${i}@@`, `<span class="tok-string">${s}</span>`));
      CMT.forEach((c,i) => code = code.replace(`@@C${i}@@`, `<span class="tok-comment">${c}</span>`));
      return code;
    }
    if (lang === 'json') {
      code = code
        .replace(/("(?:[^"\\]|\\.)*")\s*:/g, '<span class="tok-function">$1</span>:')
        .replace(/:\s*("(?:[^"\\]|\\.)*")/g, ': <span class="tok-string">$1</span>')
        .replace(/\b(true|false|null)\b/g, '<span class="tok-keyword">$1</span>')
        .replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-number">$1</span>');
      return code;
    }
    return code;
  }

  // ─────────────────────────────────────────────
  // CATEGORY ICON
  // ─────────────────────────────────────────────
  const CAT_ICONS = {
    networking: '🌐', utilities: '🔧', crypto: '🔐',
    data: '📊', ui: '🎨', testing: '🧪', devtools: '⚙️', ai: '🤖',
  };

  function catIcon(cat) { return CAT_ICONS[cat] || '📦'; }

  // ─────────────────────────────────────────────
  // DOWNLOAD SPARKLINE
  // ─────────────────────────────────────────────
  function sparkline(max) {
    const bars = 12;
    const heights = Array.from({length: bars}, (_, i) => {
      const noise = (Math.sin(i * 2.4 + max * 0.001) + 1) * 0.5;
      const trend = i / bars;
      return Math.max(0.15, Math.min(1, noise * 0.6 + trend * 0.4));
    });
    return `<div class="dl-chart">${heights.map(h => `<div class="dl-bar" style="height:${Math.round(h*100)}%"></div>`).join('')}</div>`;
  }

  // ─────────────────────────────────────────────
  // RENDER HOME
  // ─────────────────────────────────────────────
  function renderHome() {
    const main = $('main-content');
    if (!main) return;

    const featured = getFeatured();
    const allPkgs = REGISTRY.packages;

    main.innerHTML = `
      <!-- HERO -->
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-eyebrow">
            <svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="4" fill="currentColor"/></svg>
            ${REGISTRY.config.total_packages} packages · Registry v${REGISTRY.config.version}
          </div>
          <h1 class="hero-title">
            The <em>modern</em><br>package registry.
          </h1>
          <p class="hero-sub">Discover, install, and publish packages.<br>Built for the next generation of developers.</p>
          <div class="hero-search">
            <input type="text" class="hero-search-input" id="hero-search-input"
              placeholder="Search 184,291 packages..."
              value="${esc(state.query)}"
              onkeydown="if(event.key==='Enter') doSearch(this.value)">
            <button class="hero-search-btn" onclick="doSearch(document.getElementById('hero-search-input').value)">
              Search →
            </button>
          </div>
          <div class="hero-stats">
            <div>
              <div class="hero-stat-val">${REGISTRY.config.total_packages}<span>+</span></div>
              <div class="hero-stat-label">Packages</div>
            </div>
            <div>
              <div class="hero-stat-val">${REGISTRY.config.total_downloads}</div>
              <div class="hero-stat-label">Downloads / month</div>
            </div>
            <div>
              <div class="hero-stat-val">${REGISTRY.config.total_maintainers}</div>
              <div class="hero-stat-label">Maintainers</div>
            </div>
          </div>
        </div>
      </section>

      <!-- CATEGORY BAR -->
      <div class="category-bar">
        ${REGISTRY.categories.map(c => `
          <button class="cat-chip" onclick="navigate('#search?cat=${c.id}')">
            ${c.icon} ${c.label}
            <span class="chip-count">${(c.count/1000).toFixed(0)}K</span>
          </button>
        `).join('')}
      </div>

      <!-- FEATURED -->
      <section class="page-section">
        <div class="section-header">
          <div class="section-title">Featured Packages</div>
          <a class="section-link" onclick="navigate('#search')">View all →</a>
        </div>
        <div class="pkg-grid stagger">
          ${featured.map(p => pkgCard(p)).join('')}
        </div>
      </section>

      <!-- ALL PACKAGES -->
      <section class="page-section">
        <div class="section-header">
          <div class="section-title">All Packages</div>
          <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-3)">${allPkgs.length} packages</span>
        </div>
        <div class="pkg-grid-compact">
          ${allPkgs.map(p => pkgRowCard(p)).join('')}
        </div>
      </section>
    `;
  }

  // ─────────────────────────────────────────────
  // RENDER SEARCH
  // ─────────────────────────────────────────────
  function renderSearchPage() {
    const main = $('main-content');
    if (!main) return;

    let results = state.category ? getByCategory(state.category) : searchPackages(state.query);

    if (state.sortBy === 'popular') {
      results = [...results].sort((a, b) => b.stats.weekly_downloads - a.stats.weekly_downloads);
    } else if (state.sortBy === 'new') {
      results = [...results].sort((a, b) => new Date(b.stats.created) - new Date(a.stats.created));
    }

    const catObj = state.category ? REGISTRY.categories.find(c => c.id === state.category) : null;
    const displayQuery = catObj ? `${catObj.icon} ${catObj.label}` : state.query || 'All Packages';

    main.innerHTML = `
      <!-- Category filter bar -->
      <div class="category-bar">
        <button class="cat-chip ${!state.category && !state.query ? 'active' : ''}" onclick="navigate('#search')">
          ⊞ All
        </button>
        ${REGISTRY.categories.map(c => `
          <button class="cat-chip ${state.category === c.id ? 'active' : ''}" onclick="navigate('#search?cat=${c.id}')">
            ${c.icon} ${c.label}
            <span class="chip-count">${(c.count/1000).toFixed(0)}K</span>
          </button>
        `).join('')}
      </div>

      <div class="results-header fade-in">
        <div class="results-count"><strong>${results.length}</strong> packages found</div>
        <div class="results-query">${displayQuery}</div>
      </div>

      <div class="results-controls">
        <label style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-3)">Sort by</label>
        <select class="sort-select" onchange="setSortBy(this.value)">
          <option value="relevance" ${state.sortBy === 'relevance' ? 'selected' : ''}>Relevance</option>
          <option value="popular"   ${state.sortBy === 'popular'   ? 'selected' : ''}>Most Downloaded</option>
          <option value="new"       ${state.sortBy === 'new'       ? 'selected' : ''}>Newest</option>
        </select>
        <span class="filter-label">${results.length} results</span>
      </div>

      <div class="results-list fade-in">
        ${results.length === 0 ? `
          <div class="empty">
            <div class="empty-icon">📭</div>
            <div class="empty-title">No packages found</div>
            <div class="empty-desc">Try a different search term or browse by category.</div>
          </div>
        ` : `
          <div class="pkg-grid-compact stagger">
            ${results.map(p => pkgRowCard(p)).join('')}
          </div>
        `}
      </div>
    `;
  }

  // ─────────────────────────────────────────────
  // RENDER PACKAGE PAGE
  // ─────────────────────────────────────────────
  function renderPackagePage(id) {
    const main = $('main-content');
    if (!main) return;

    const pkg = getPackage(id);
    if (!pkg) {
      main.innerHTML = `
        <div class="empty" style="padding:120px 40px">
          <div class="empty-icon">📦</div>
          <div class="empty-title">Package not found</div>
          <div class="empty-desc">The package "${esc(id)}" doesn't exist in this registry.</div>
        </div>`;
      return;
    }

    main.innerHTML = `
      <div class="detail-layout fade-in">
        <!-- ═══ LEFT: Main Content ═══ -->
        <div class="detail-main">

          <!-- Package Header -->
          <div class="pkg-header">
            <div class="pkg-header-top">
              <div class="pkg-icon">${catIcon(pkg.category)}</div>
              <div class="pkg-header-info">
                <div class="pkg-full-name">
                  ${pkg.scope ? `<span class="scope">${esc(pkg.scope)}/</span>` : ''}${esc(pkg.name)}
                </div>
                <p class="pkg-header-desc">${esc(pkg.description)}</p>
                <div class="pkg-header-meta">
                  ${pkg.badge ? `<span class="badge badge-${pkg.badge}">${pkg.badge}</span>` : ''}
                  <span class="meta-tag">v${esc(pkg.version)} · latest</span>
                  <span class="meta-sep">|</span>
                  <span class="meta-tag">${esc(pkg.license)}</span>
                  <span class="meta-sep">|</span>
                  <span class="meta-tag">Published ${esc(pkg.stats.last_publish)}</span>
                  ${pkg.homepage ? `<span class="meta-sep">|</span><span class="meta-tag"><a href="${esc(pkg.homepage)}" target="_blank">Homepage ↗</a></span>` : ''}
                  ${pkg.repository ? `<span class="meta-sep">|</span><span class="meta-tag"><a href="${esc(pkg.repository)}" target="_blank">Repository ↗</a></span>` : ''}
                </div>
              </div>
            </div>

            <!-- Tags -->
            <div class="pkg-tags" style="margin-top:8px">
              ${pkg.keywords.slice(0,8).map(k => `<span class="tag" onclick="navigate('#search?q=${encodeURIComponent(k)}')">${esc(k)}</span>`).join('')}
            </div>
          </div>

          <!-- Stats Strip -->
          <div class="pkg-stats-strip">
            <div class="stat-cell">
              <div class="stat-cell-val">${formatDownloads(pkg.stats.weekly_downloads)}</div>
              <div class="stat-cell-label">Weekly Downloads</div>
            </div>
            <div class="stat-cell">
              <div class="stat-cell-val">${formatDownloads(pkg.stats.monthly_downloads)}</div>
              <div class="stat-cell-label">Monthly</div>
            </div>
            <div class="stat-cell">
              <div class="stat-cell-val">${formatDownloads(pkg.stats.total_downloads)}</div>
              <div class="stat-cell-label">All Time</div>
            </div>
            <div class="stat-cell">
              <div class="stat-cell-val">${formatDownloads(pkg.stats.dependents)}</div>
              <div class="stat-cell-label">Dependents</div>
            </div>
            <div class="stat-cell">
              <div class="stat-cell-val">⭐ ${formatDownloads(pkg.stats.stars)}</div>
              <div class="stat-cell-label">Stars</div>
            </div>
          </div>

          <!-- Tabs -->
          <div class="detail-tabs" id="pkg-tabs">
            <button class="detail-tab active" data-tab="readme">📄 Readme</button>
            <button class="detail-tab" data-tab="versions">
              🏷 Versions <span class="tab-count">${pkg.versions.length}</span>
            </button>
            <button class="detail-tab" data-tab="deps">
              🔗 Dependencies
              <span class="tab-count">${Object.keys(pkg.dependencies || {}).length}</span>
            </button>
            <button class="detail-tab" data-tab="changelog">📋 Changelog</button>
          </div>

          <!-- Tab: README -->
          <div class="tab-content active" id="tab-readme">
            <div class="readme-wrap">
              <div class="md">${renderMd(pkg.readme)}</div>
            </div>
          </div>

          <!-- Tab: VERSIONS -->
          <div class="tab-content" id="tab-versions">
            <div class="versions-list">
              <div style="margin-bottom:20px;font-size:0.875rem;color:var(--text-3);font-family:var(--font-mono)">
                ${pkg.versions.length} published versions
              </div>
              ${pkg.versions.map(v => `
                <div class="version-row">
                  <span class="version-num">${esc(v.version)}</span>
                  ${v.tag ? `<span class="badge badge-${v.tag === 'latest' ? 'popular' : 'new'}">${v.tag}</span>` : ''}
                  <span class="version-date">${esc(v.date)}</span>
                  <span class="version-age">${relativeDate(v.date)}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Tab: DEPS -->
          <div class="tab-content" id="tab-deps">
            <div class="deps-section">
              <div class="deps-heading">Dependencies (${Object.keys(pkg.dependencies || {}).length})</div>
              ${renderDepList(pkg.dependencies)}

              <div class="deps-heading">Dev Dependencies (${Object.keys(pkg.devDependencies || {}).length})</div>
              ${renderDepList(pkg.devDependencies)}

              <div class="deps-heading">Peer Dependencies (${Object.keys(pkg.peerDependencies || {}).length})</div>
              ${renderDepList(pkg.peerDependencies)}
            </div>
          </div>

          <!-- Tab: CHANGELOG -->
          <div class="tab-content" id="tab-changelog">
            <div class="changelog-wrap">
              ${(pkg.changelog || []).map(cl => `
                <div class="changelog-item">
                  <div>
                    <div class="cl-version">v${esc(cl.version)}</div>
                    <div class="cl-date">${esc(cl.date)}</div>
                  </div>
                  <div class="cl-notes">${esc(cl.notes)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- ═══ RIGHT: Detail Sidebar ═══ -->
        <div class="detail-sidebar">

          <!-- Install Box -->
          <div class="install-box" id="install-box">
            <div class="install-box-header">
              ⚡ Install
            </div>
            <div class="install-tabs" id="install-tabs">
              ${Object.keys(pkg.install).map((mgr, idx) => `
                <button class="install-tab ${idx === 0 ? 'active' : ''}" data-mgr="${mgr}">${mgr}</button>
              `).join('')}
            </div>
            ${Object.entries(pkg.install).map(([mgr, cmd], idx) => `
              <div class="install-tab-content ${idx === 0 ? 'active' : ''}" id="install-${esc(mgr)}">
                <div class="install-cmd-row">
                  <span class="install-cmd-text">${esc(cmd)}</span>
                  <button class="copy-btn-icon" onclick="copyText('${esc(cmd)}', this)" title="Copy">
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                      <rect x="4" y="4" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/>
                      <path d="M10 4V2.5A1.5 1.5 0 0 0 8.5 1h-6A1.5 1.5 0 0 0 1 2.5v6A1.5 1.5 0 0 0 2.5 10H4" stroke="currentColor" stroke-width="1.3"/>
                    </svg>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Package Info -->
          <div class="info-list">
            <div class="info-row">
              <span class="info-key">Version</span>
              <span class="info-val amber">${esc(pkg.version)}</span>
            </div>
            <div class="info-row">
              <span class="info-key">License</span>
              <span class="info-val">${esc(pkg.license)}</span>
            </div>
            <div class="info-row">
              <span class="info-key">Published</span>
              <span class="info-val">${esc(pkg.stats.last_publish)}</span>
            </div>
            <div class="info-row">
              <span class="info-key">Created</span>
              <span class="info-val">${esc(pkg.stats.created)}</span>
            </div>
            <div class="info-row">
              <span class="info-key">Node</span>
              <span class="info-val">${esc(pkg.engines?.node || 'any')}</span>
            </div>
            <div class="info-row">
              <span class="info-key">Size</span>
              <span class="info-val">${esc(pkg.stats.unpacked_size)}</span>
            </div>
            <div class="info-row">
              <span class="info-key">Files</span>
              <span class="info-val">${esc(pkg.stats.total_files)} files</span>
            </div>
            <div class="info-row">
              <span class="info-key">Issues</span>
              <span class="info-val">${pkg.stats.open_issues > 0 ? `<span style="color:var(--amber)">${pkg.stats.open_issues} open</span>` : '<span class="green">None</span>'}</span>
            </div>
            ${pkg.types ? `
            <div class="info-row">
              <span class="info-key">Types</span>
              <span class="info-val green">✓ Included</span>
            </div>` : ''}
            ${pkg.sideEffects === false ? `
            <div class="info-row">
              <span class="info-key">Side Effects</span>
              <span class="info-val green">✓ None</span>
            </div>` : ''}
          </div>

          <!-- Maintainers -->
          <div>
            <div style="font-family:var(--font-mono);font-size:0.68rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--text-3);margin-bottom:12px;">
              Maintainers
            </div>
            <div class="maintainer-list">
              ${pkg.maintainers.map(m => `
                <div class="maintainer-card">
                  <div class="maintainer-avatar">${esc(m.avatar)}</div>
                  <div style="flex:1;min-width:0">
                    <div class="maintainer-name">${esc(m.name)}</div>
                    <div class="maintainer-handle">@${esc(m.username)} · since ${esc(m.joined)}</div>
                  </div>
                  <span class="maintainer-role role-${m.role}">${m.role}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Links -->
          <div class="info-list">
            ${pkg.homepage ? `<div class="info-row"><span class="info-key">Homepage</span><span class="info-val"><a href="${esc(pkg.homepage)}" target="_blank">↗ Website</a></span></div>` : ''}
            ${pkg.repository ? `<div class="info-row"><span class="info-key">Repository</span><span class="info-val"><a href="${esc(pkg.repository)}" target="_blank">↗ GitHub</a></span></div>` : ''}
            ${pkg.bugs ? `<div class="info-row"><span class="info-key">Bugs</span><span class="info-val"><a href="${esc(pkg.bugs)}" target="_blank">↗ Issues</a></span></div>` : ''}
            ${pkg.funding ? `<div class="info-row"><span class="info-key">Funding</span><span class="info-val"><a href="${esc(pkg.funding)}" target="_blank">↗ Sponsor</a></span></div>` : ''}
          </div>

          <!-- Download Chart -->
          <div>
            <div style="font-family:var(--font-mono);font-size:0.68rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--text-3);margin-bottom:10px;">
              Downloads (last 12 weeks)
            </div>
            ${sparkline(pkg.stats.weekly_downloads)}
            <div style="display:flex;justify-content:space-between;margin-top:6px;font-family:var(--font-mono);font-size:0.68rem;color:var(--text-3)">
              <span>3 months ago</span>
              <span>${formatDownloads(pkg.stats.weekly_downloads)}/wk</span>
            </div>
          </div>

        </div>
      </div>
    `;

    // Wire up tabs
    setupPkgTabs();
    setupInstallTabs();
  }

  function renderDepList(deps) {
    if (!deps || Object.keys(deps).length === 0) {
      return '<div class="dep-empty">No dependencies</div>';
    }
    return `
      <div class="dep-list">
        ${Object.entries(deps).map(([name, ver]) => `
          <div class="dep-row" onclick="navigate('#package/${encodeURIComponent(name.replace('@','').replace('/','--'))}')">
            <span class="dep-name">${esc(name)}</span>
            <span class="dep-version">${esc(ver)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ─────────────────────────────────────────────
  // CARD TEMPLATES
  // ─────────────────────────────────────────────
  function pkgCard(p) {
    return `
      <div class="pkg-card fade-up" onclick="navigate('#package/${p.id}')">
        <div class="pkg-card-top">
          <div class="pkg-name-row">
            ${p.scope ? `<span class="pkg-scope">${esc(p.scope)}/</span>` : ''}
            <span class="pkg-name">${esc(p.name)}</span>
            <span class="pkg-version">${esc(p.version)}</span>
            ${p.badge ? `<span class="badge badge-${p.badge}">${p.badge}</span>` : ''}
          </div>
          <span style="font-size:1.4rem">${catIcon(p.category)}</span>
        </div>
        <p class="pkg-desc">${esc(p.description)}</p>
        <div class="pkg-meta">
          <span class="pkg-meta-item">
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none"><path d="M7 1v9M3 7l4 4 4-4M2 13h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
            ${formatDownloads(p.stats.weekly_downloads)}/wk
          </span>
          <span class="pkg-meta-item">
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none"><path d="M7 1l1.8 3.6L13 5.3l-3 2.9.7 4.1L7 10.3l-3.7 2 .7-4.1L1 5.3l4.2-.7L7 1z" stroke="currentColor" stroke-width="1.3"/></svg>
            ${formatDownloads(p.stats.stars)}
          </span>
          <span class="pkg-meta-item">${esc(p.license)}</span>
          <span class="pkg-meta-item">Updated ${esc(p.stats.last_publish)}</span>
        </div>
        <div class="pkg-tags">
          ${p.keywords.slice(0,4).map(k => `<span class="tag">${esc(k)}</span>`).join('')}
        </div>
      </div>
    `;
  }

  function pkgRowCard(p) {
    return `
      <div class="pkg-card-row" onclick="navigate('#package/${p.id}')">
        <div>
          <div class="pkg-name-row" style="margin-bottom:5px">
            ${p.scope ? `<span class="pkg-scope" style="font-family:var(--font-mono);font-size:0.9rem;color:var(--text-3)">${esc(p.scope)}/</span>` : ''}
            <span style="font-family:var(--font-mono);font-size:0.9rem;color:var(--text-0);font-weight:500">${esc(p.name)}</span>
            <span class="pkg-version">${esc(p.version)}</span>
            ${p.badge ? `<span class="badge badge-${p.badge}">${p.badge}</span>` : ''}
          </div>
          <div style="font-size:0.82rem;color:var(--text-2);line-height:1.5;max-width:700px">${esc(p.description)}</div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--amber);margin-bottom:4px">${formatDownloads(p.stats.weekly_downloads)}/wk</div>
          <div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--text-3)">${esc(p.stats.last_publish)}</div>
        </div>
      </div>
    `;
  }

  // ─────────────────────────────────────────────
  // TAB WIRING
  // ─────────────────────────────────────────────
  function setupPkgTabs() {
    const tabs = $$('#pkg-tabs .detail-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const id = tab.dataset.tab;
        $$('.tab-content').forEach(c => c.classList.remove('active'));
        $(`tab-${id}`)?.classList.add('active');
      });
    });
  }

  function setupInstallTabs() {
    const tabs = $$('#install-tabs .install-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const mgr = tab.dataset.mgr;
        $$('.install-tab-content').forEach(c => c.classList.remove('active'));
        $(`install-${mgr}`)?.classList.add('active');
      });
    });
  }

  // ─────────────────────────────────────────────
  // HEADER SEARCH
  // ─────────────────────────────────────────────
  function setupHeaderSearch() {
    const input = $('header-search');
    if (!input) return;
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') doSearch(input.value);
    });

    // Keyboard shortcut
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
  }

  // ─────────────────────────────────────────────
  // UTILITIES
  // ─────────────────────────────────────────────
  function relativeDate(dateStr) {
    const then = new Date(dateStr);
    const now = new Date();
    const diffMs = now - then;
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays < 1) return 'Today';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays/7)}w ago`;
    if (diffDays < 365) return `${Math.floor(diffDays/30)}mo ago`;
    return `${Math.floor(diffDays/365)}y ago`;
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  // ─────────────────────────────────────────────
  // GLOBAL EXPOSED FUNCTIONS
  // ─────────────────────────────────────────────
  window.navigate = navigate;
  window.renderMd = renderMd;

  window.doSearch = function(q) {
    if (!q || !q.trim()) {
      navigate('#search');
    } else {
      navigate(`#search?q=${encodeURIComponent(q.trim())}`);
    }
  };

  window.setSortBy = function(val) {
    state.sortBy = val;
    renderSearchPage();
  };

  window.copyText = function(text, btn) {
    navigator.clipboard?.writeText(text).then(() => {
      showToast('Copied to clipboard!');
      if (btn) {
        const orig = btn.innerHTML;
        btn.style.color = 'var(--green)';
        setTimeout(() => { btn.style.color = ''; }, 1500);
      }
    }).catch(() => showToast('Copy failed'));
  };

  window.copyCodeBlock = function(btn) {
    const code = btn.closest('pre')?.querySelector('code');
    if (code) {
      window.copyText(code.textContent, btn);
      btn.textContent = 'Copied!';
      setTimeout(() => btn.textContent = 'Copy', 2000);
    }
  };

  function showToast(msg) {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  }


  //themeToggle
  let visit = 0;
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    state.theme = theme;
    localStorage.setItem('forge-theme', theme);
    if(visit > 0){
      window.location.reload();
    }
    visit += 1;

  }

  function toggleTheme() {

    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  }




  // ─────────────────────────────────────────────
  // INIT
  // ─────────────────────────────────────────────
  function init() {
    buildSidebar();
    setupHeaderSearch();
    applyTheme(state.theme);

    const sidebar = document.getElementById('sidebar');
const toggle = document.getElementById('mobile-sidebar-toggle');
const overlay = document.getElementById('sidebar-overlay');

toggle?.addEventListener('click', () => {
  document.body.classList.toggle('sidebar-open');
});

overlay?.addEventListener('click', () => {
  document.body.classList.remove('sidebar-open');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.body.classList.remove('sidebar-open');
  }
});

sidebar?.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('click', () => {
    document.body.classList.remove('sidebar-open');
  });
});

    // Theme toggle
    const themeToggle = $('theme-toggle');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);


    window.addEventListener('hashchange', route);
    route();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
