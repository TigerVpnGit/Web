(function () {
  const { t, getLang } = window.I18N;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = (n) => { const l = getLang(); const loc = l==='fa'?'fa-IR':l==='ar'?'ar-EG':l==='ru'?'ru-RU':'en-US'; try { return Number(n).toLocaleString(loc); } catch { return String(n); } };
  const fmtDate = (iso) => { if (!iso) return '—'; const l = getLang(); const loc = l==='fa'?'fa-IR':l==='ar'?'ar-EG':l==='ru'?'ru-RU':'en-US'; try { return new Date(iso).toLocaleDateString(loc, { year:'numeric', month:'short', day:'numeric' }); } catch { return '—'; } };
  const ttl = (obj) => obj ? (obj[getLang()] || obj.en || obj.fa || '') : '';

  // ===== HEADER =====
  function header() {
    const el = document.getElementById('site-header');
    const user = window.AUTH.current();
    const isAdmin = user && user.role === 'admin';
    const lang = getLang();
    el.innerHTML = `
      <div class="container header-inner">
        <a href="#/" class="logo"><span class="logo-badge">🐯</span><span>Tiger <span class="text-gradient">VPN</span></span></a>
        <nav class="nav-desktop">
          <a href="#/">${t('nav.home')}</a>
          <a href="#/#features">${t('nav.features')}</a>
          <a href="#/#categories">${t('nav.pricing')}</a>
          <a href="#/#download">${t('nav.download')}</a>
          ${user ? `<a href="#/customer">${t('nav.dashboard')}</a>` : ''}
          ${user ? `<a href="#/wallet">${t('wallet.title')}</a>` : ''}
          ${isAdmin ? `<a href="#/admin">${t('nav.admin')}</a>` : ''}
        </nav>
        <div class="header-actions">
          <select class="lang-select" id="langSelect" aria-label="Language">
            <option value="fa" ${lang==='fa'?'selected':''}>🇮🇷 فارسی</option>
            <option value="en" ${lang==='en'?'selected':''}>🇬🇧 English</option>
            <option value="ru" ${lang==='ru'?'selected':''}>🇷🇺 Русский</option>
            <option value="ar" ${lang==='ar'?'selected':''}>🇸🇦 العربية</option>
          </select>
          <button class="icon-btn" id="themeBtn" title="Theme">🌙</button>
          ${user
            ? `<button class="icon-btn" id="logoutBtn" title="${t('nav.logout')}">⎋</button>`
            : `<a class="btn btn-primary btn-sm btn-login-desktop" href="#/login">${t('nav.login')}</a>`}
          <button class="icon-btn mobile-menu-btn" id="mobileBtn">☰</button>
        </div>
      </div>
      <div class="mobile-drawer" id="mobileDrawer">
        <div class="drawer-panel">
          <button class="drawer-close" id="drawerClose">×</button>
          <a href="#/">${t('nav.home')}</a>
          <a href="#/#features">${t('nav.features')}</a>
          <a href="#/#categories">${t('nav.pricing')}</a>
          <a href="#/#download">${t('nav.download')}</a>
          ${user ? `<a href="#/customer">${t('nav.dashboard')}</a>` : ''}
          ${user ? `<a href="#/wallet">${t('wallet.title')}</a>` : ''}
          ${isAdmin ? `<a href="#/admin">${t('nav.admin')}</a>` : ''}
          ${user ? `<button id="logoutBtnMobile">${t('nav.logout')}</button>` : `<a href="#/login">${t('nav.login')}</a>`}
        </div>
      </div>
    `;
    document.getElementById('langSelect').onchange = e => { window.I18N.setLang(e.target.value); window.App.render(); };
    document.getElementById('themeBtn').onclick = () => window.App.toggleTheme();
    if (user) {
      document.getElementById('logoutBtn').onclick = () => { window.AUTH.logout(); location.hash = '#/'; window.App.render(); };
      const lbm = document.getElementById('logoutBtnMobile');
      if (lbm) lbm.onclick = () => { window.AUTH.logout(); location.hash = '#/'; window.App.render(); };
    }
    document.getElementById('mobileBtn').onclick = () => document.getElementById('mobileDrawer').classList.add('open');
    document.getElementById('drawerClose').onclick = () => document.getElementById('mobileDrawer').classList.remove('open');
    document.getElementById('mobileDrawer').onclick = e => { if (e.target.id === 'mobileDrawer') e.currentTarget.classList.remove('open'); };
  }

  // ===== FOOTER =====
  function footer() {
    const el = document.getElementById('site-footer');
    el.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-col"><h4>Tiger VPN</h4><p style="font-size:.85rem;color:var(--muted);line-height:1.8">${t('hero.desc')}</p></div>
          <div class="footer-col"><h4>${t('nav.pricing')}</h4><ul><li><a href="#/#categories">${t('nav.pricing')}</a></li><li><a href="#/customer">${t('customer.subs')}</a></li><li><a href="#/wallet">${t('wallet.title')}</a></li></ul></div>
          <div class="footer-col"><h4>${t('checkout.cardTitle')}</h4><ul><li>💳 ${esc(window.DB.settings().cardNumber)}</li><li>👤 ${esc(window.DB.settings().cardHolder)}</li></ul></div>
          <div class="footer-col"><h4>Support</h4><ul><li>📧 support@tiger.vpn</li><li>📢 @TigerVPN</li></ul></div>
        </div>
        <div class="footer-bottom">© ${new Date().getFullYear()} Tiger VPN</div>
      </div>
    `;
  }

  // ===== LANDING =====
  function landing() {
    const app = document.getElementById('app');
    const cats = window.DB.activeCategories();
    const plans = window.DB.activePlans();

    const catCard = (c) => {
      const cnt = window.DB.plansOfCategory(c.id).length;
      return `<div class="cat-card" onclick="location.hash='#/category/${c.id}'">
        <h3><i class="ph-bold ph-folder-open" style="color:var(--accent)"></i>${esc(ttl(c.title))}</h3>
        <p>${esc(ttl(c.description))}</p>
        <div class="cat-footer"><span class="plan-count">${cnt} ${t('pricing.month')}</span><span class="arrow">←</span></div>
      </div>`;
    };

    app.innerHTML = `
      <section class="hero">
        <div class="container"><div class="hero-grid">
          <div>
            <div style="display:inline-flex;align-items:center;gap:.5rem;padding:.4rem .9rem;border-radius:999px;background:rgba(56,189,248,.15);border:1px solid rgba(56,189,248,.3);font-size:.82rem;font-weight:700;margin-bottom:1.2rem;color:var(--accent)"><span style="width:8px;height:8px;border-radius:50%;background:var(--sky)"></span>${t('hero.badge')}</div>
            <h1>${t('hero.title1')} <span class="text-gradient">${t('hero.title2')}</span></h1>
            <p>${t('hero.desc')}</p>
            <div class="hero-cta"><a href="#categories" class="btn btn-primary">${t('hero.cta')}</a><a href="#features" class="btn btn-outline">${t('hero.learn')}</a></div>
            <div class="hero-stats">
              <div class="hero-stat"><strong>+15</strong><span>${t('hero.statLoc')}</span></div>
              <div class="hero-stat"><strong>99.9%</strong><span>${t('hero.statUp')}</span></div>
              <div class="hero-stat"><strong>24/7</strong><span>${t('hero.statSup')}</span></div>
            </div>
          </div>
          <div class="glass hero-visual">
            <div class="shield-box"><div class="shield-icon"><i class="ph-fill ph-shield-check"></i></div><strong>${t('customer.active')}</strong><small class="h-muted" dir="ltr">DE • Frankfurt • 42ms</small></div>
            <div class="devices-grid">
              <div class="device-tile"><i class="ph-fill ph-device-mobile"></i>Mobile</div>
              <div class="device-tile"><i class="ph-fill ph-device-tablet"></i>Tablet</div>
              <div class="device-tile"><i class="ph-fill ph-desktop"></i>Desktop</div>
              <div class="device-tile"><i class="ph-fill ph-television"></i>TV</div>
            </div>
          </div>
        </div></div>
      </section>

      <section id="features" class="section"><div class="container">
        <div class="section-head"><h2>${t('feat.title')}</h2><p>${t('feat.sub')}</p></div>
        <div class="grid-4">
          ${[1,2,3,4].map(i => `<div class="feature-card"><div class="feature-icon"><i class="ph-fill ph-${['rocket','shield-check','devices','headset'][i-1]}"></i></div><h3>${t('feat.f'+i)}</h3><p>${t('feat.f'+i+'d')}</p></div>`).join('')}
        </div>
      </div></section>

      <section id="categories" class="section" style="background:rgba(124,58,237,.03)"><div class="container">
        <div class="section-head"><h2>${t('pricing.title')}</h2><p>${t('pricing.sub')}</p></div>
        ${cats.length ? `<div class="cat-grid">${cats.map(catCard).join('')}</div>` : `<div class="empty-state"><i class="ph ph-package"></i>${t('pricing.empty')}</div>`}
      </div></section>

      <section id="download" class="section"><div class="container">
        <div class="section-head"><h2>${t('download.title')}</h2><p>${t('download.sub')}</p></div>
        <div class="tabs">
          <button class="tab-btn active" data-platform="ios"><i class="ph-fill ph-apple-logo"></i>${t('download.ios')}</button>
          <button class="tab-btn" data-platform="android"><i class="ph-fill ph-android-logo"></i>${t('download.android')}</button>
          <button class="tab-btn" data-platform="windows"><i class="ph-fill ph-windows-logo"></i>${t('download.windows')}</button>
          <button class="tab-btn" data-platform="tv"><i class="ph-fill ph-television"></i>${t('download.tv')}</button>
        </div>
        <div id="appList" class="app-grid"></div>
      </div></section>
    `;

    document.querySelectorAll('.tab-btn').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      renderApps(b.dataset.platform);
    });
    renderApps('ios');
  }

  function renderApps(platform) {
    const apps = {
      ios: [{name:'Happ Proxy Utility', sub:'App Store', color:'#0f172a', icon:'H'}, {name:'Streisand', sub:'All protocols', color:'#0284c7', icon:'S'}],
      android: [{name:'v2rayNG', sub:'APK', color:'#10b981', icon:'V'}, {name:'Hiddify Next', sub:'Fast', color:'#f97316', icon:'H'}],
      windows: [{name:'v2rayN', sub:'Win 64-bit', color:'#0284c7', icon:'W'}, {name:'Hiddify Desktop', sub:'Win/macOS', color:'#1e293b', icon:'D'}],
      tv: [{name:'v2rayNG TV', sub:'Android TV', color:'#f97316', icon:'TV'}, {name:'Hiddify TV', sub:'Smart TV', color:'#06b6d4', icon:'HT'}]
    };
    document.getElementById('appList').innerHTML = (apps[platform]||[]).map(a => `
      <a href="#" onclick="event.preventDefault();window.App.toast('${a.name} link soon','info')" class="app-card">
        <div style="display:flex;gap:.8rem;align-items:center"><div class="app-icon" style="background:${a.color}">${a.icon}</div><div class="app-info"><strong>${a.name}</strong><small>${a.sub}</small></div></div>
        <i class="ph-bold ph-download-simple" style="color:var(--accent);font-size:1.2rem"></i>
      </a>`).join('');
  }

  // ===== CATEGORY PAGE =====
  function categoryPage(catId) {
    const cat = window.DB.findCategory(catId);
    if (!cat) { document.getElementById('app').innerHTML = `<div class="container section"><div class="empty-state"><i class="ph ph-warning"></i>${t('common.notFound')}</div></div>`; return; }
    const plans = window.DB.plansOfCategory(catId);
    const planCard = (p, i) => {
      const popular = i === 1;
      return `<div class="plan-card ${popular?'popular':''}">
        ${popular ? `<div class="popular-badge">${t('pricing.popular')} 🔥</div>` : ''}
        <div class="plan-title">${esc(ttl(p.title))}</div>
        <div class="plan-price">${fmt(p.priceToman)} <small>T / ${p.durationDays} ${t('pricing.days')}</small></div>
        <ul class="plan-features">
          <li><i class="ph-fill ph-check-circle"></i>${p.volumeGB ? `${fmt(p.volumeGB)} ${t('pricing.volume')}` : t('pricing.unlimited')}</li>
          <li><i class="ph-fill ph-check-circle"></i>${esc(p.tier)}</li>
          <li><i class="ph-fill ph-check-circle"></i>${p.durationDays} ${t('pricing.days')}</li>
          <li><i class="ph-fill ph-check-circle"></i>24/7</li>
        </ul>
        <a href="#/checkout/${p.id}" class="btn btn-primary">${t('pricing.buy')}</a>
      </div>`;
    };
    document.getElementById('app').innerHTML = `
      <div class="container section">
        <div style="margin-bottom:1rem"><a href="#/" style="color:var(--accent);font-weight:700;text-decoration:none">← ${t('nav.home')}</a></div>
        <div class="glass" style="padding:1.5rem;margin-bottom:1.5rem">
          <h1 style="font-size:1.5rem;font-weight:900;margin-bottom:.5rem">${esc(ttl(cat.title))}</h1>
          <p class="h-muted" style="font-size:.9rem">${esc(ttl(cat.description))}</p>
        </div>
        <h2 style="font-size:1.2rem;font-weight:800;margin-bottom:1rem">${t('pricing.title')}</h2>
        ${plans.length ? `<div class="pricing-grid">${plans.map(planCard).join('')}</div>` : `<div class="empty-state"><i class="ph ph-package"></i>${t('pricing.empty')}</div>`}
      </div>
    `;
  }

  // ===== AUTH =====
  function authPage(mode) {
    document.getElementById('app').innerHTML = `
      <div class="glass auth-wrap">
        <div class="auth-tabs">
          <button class="auth-tab ${mode==='login'?'active':''}" data-mode="login">${t('auth.login')}</button>
          <button class="auth-tab ${mode==='register'?'active':''}" data-mode="register">${t('auth.register')}</button>
        </div>
        <h2 style="font-size:1.3rem;font-weight:900;margin-bottom:1rem">${mode==='login'?t('auth.loginTitle'):t('auth.registerTitle')}</h2>
        <form id="authForm">
          ${mode==='register'?`<div class="form-group"><label>${t('auth.name')}</label><input name="name" class="input" required></div>`:''}
          <div class="form-group"><label>${t('auth.email')}</label><input name="email" type="email" class="input" required dir="ltr"></div>
          <div class="form-group"><label>${t('auth.password')}</label><input name="password" type="password" class="input" required minlength="6"></div>
          ${mode==='register'?`<div class="form-group"><label>${t('auth.confirm')}</label><input name="confirm" type="password" class="input" required minlength="6"></div>`:''}
          <button class="btn btn-primary" style="width:100%">${mode==='login'?t('auth.login'):t('auth.register')}</button>
          <div id="authError" class="error-text" style="text-align:center;margin-top:.8rem"></div>
        </form>
        <div class="divider"></div>
        <div style="font-size:.78rem;color:var(--muted);text-align:center;line-height:1.8">
          <div>${t('auth.demoAdmin')}</div><div>${t('auth.demoUser')}</div>
        </div>
      </div>
    `;
    document.querySelectorAll('.auth-tab').forEach(b => b.onclick = () => location.hash = '#/' + (b.dataset.mode==='login'?'login':'register'));
    document.getElementById('authForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const err = document.getElementById('authError');
      const email = (fd.get('email')||'').trim();
      const password = fd.get('password')||'';
      if (mode === 'register') {
        const name = (fd.get('name')||'').trim();
        if (password !== fd.get('confirm')) { err.textContent = t('common.mismatch'); return; }
        const res = window.AUTH.register({ email, password, name });
        if (!res.ok) { err.textContent = t('common.exists'); return; }
        window.App.toast(t('common.success'), 'success');
        location.hash = '#/customer';
      } else {
        const res = window.AUTH.login(email, password);
        if (!res.ok) { err.textContent = t('common.wrongCreds'); return; }
        window.App.toast(t('common.success'), 'success');
        location.hash = res.user.role === 'admin' ? '#/admin' : '#/customer';
      }
    };
  }

  // ===== CHECKOUT (با انتخاب روش پرداخت) =====
  function checkout(planId) {
    const user = window.AUTH.current();
    if (!user) { location.hash = '#/login'; return; }
    const plan = window.DB.findPlan(planId);
    if (!plan) { document.getElementById('app').innerHTML = `<div class="container section"><div class="empty-state"><i class="ph ph-warning"></i>${t('common.notFound')}</div></div>`; return; }
    const s = window.DB.settings();
    const wallet = window.DB.walletBalance(user.id);
    const payEnabled = s.payment || {};
    const walletCanPay = payEnabled.walletEnabled && wallet > 0;

    document.getElementById('app').innerHTML = `
      <div class="container section">
        <div style="max-width:720px;margin:0 auto">
          <h1 style="font-size:1.6rem;font-weight:900;margin-bottom:1rem">${t('checkout.title')}</h1>

          <div class="glass" style="padding:1.3rem;margin-bottom:1rem">
            <strong style="font-size:1.05rem">${esc(ttl(plan.title))}</strong>
            <div style="display:flex;justify-content:space-between;margin-top:.8rem;font-size:.88rem">
              <span class="h-muted">${t('checkout.amount')}</span>
              <strong style="font-size:1.2rem;color:var(--accent)" id="checkoutAmount">${fmt(plan.priceToman)} T</strong>
            </div>
            <div style="display:flex;justify-content:space-between;margin-top:.4rem;font-size:.82rem;color:var(--muted)">
              <span>${t('wallet.balance')}</span>
              <span>${fmt(wallet)} T</span>
            </div>
          </div>

          <h3 style="font-size:1rem;font-weight:800;margin:1.2rem 0 .5rem">${t('payment.chooseMethod')}</h3>
          <div class="pay-grid" id="payGrid">
            ${payEnabled.cardEnabled !== false ? `
              <div class="pay-card selected" data-method="card">
                <i class="ph-fill ph-credit-card"></i>
                <strong>${t('payment.card')}</strong>
                <small>${t('payment.cardDesc')}</small>
              </div>` : ''}
            ${payEnabled.cryptoEnabled ? `
              <div class="pay-card" data-method="crypto">
                <i class="ph-fill ph-currency-btc"></i>
                <strong>${t('payment.crypto')}</strong>
                <small>${t('payment.cryptoDesc')}</small>
              </div>` : ''}
            ${walletCanPay ? `
              <div class="pay-card" data-method="wallet">
                ${wallet >= plan.priceToman ? `<span class="badge">${t('payment.walletEnough')}</span>` : `<span class="badge" style="background:var(--warning)">${t('payment.walletPartial')}</span>`}
                <i class="ph-fill ph-wallet"></i>
                <strong>${t('payment.wallet')}</strong>
                <small>${fmt(wallet)} T</small>
              </div>` : ''}
          </div>

          <div id="payContent"></div>
          <div id="coError" class="error-text" style="margin-top:.5rem"></div>
        </div>
      </div>
    `;

    let selectedMethod = payEnabled.cardEnabled !== false ? 'card' : (payEnabled.cryptoEnabled ? 'crypto' : 'wallet');
    let appliedDiscount = 0;
    let appliedCodeId = null;

    function renderPayContent() {
      const content = document.getElementById('payContent');
      const amount = Math.round(plan.priceToman * (1 - appliedDiscount/100));
      const walletToUse = selectedMethod === 'wallet' ? Math.min(wallet, amount) : 0;
      const remaining = selectedMethod === 'wallet' ? amount - walletToUse : amount;

      if (selectedMethod === 'card') {
        content.innerHTML = `
          <div class="glass" style="padding:1.3rem;margin-top:1rem">
            <h3 style="font-size:.95rem;font-weight:800;margin-bottom:.6rem">${t('checkout.cardTitle')}</h3>
            <div style="display:grid;gap:.5rem;font-size:.88rem">
              <div style="display:flex;justify-content:space-between"><span class="h-muted">${t('checkout.cardNum')}</span><strong dir="ltr">${esc(s.cardNumber)}</strong></div>
              <div style="display:flex;justify-content:space-between"><span class="h-muted">${t('checkout.cardHolder')}</span><strong>${esc(s.cardHolder)}</strong></div>
              <div style="display:flex;justify-content:space-between"><span class="h-muted">${t('checkout.amount')}</span><strong style="color:var(--accent)">${fmt(amount)} T</strong></div>
            </div>
          </div>
          <form id="receiptForm" class="glass" style="padding:1.3rem;margin-top:1rem">
            <div class="form-group"><label>${t('checkout.tracking')}</label><input name="trackingCode" class="input" required dir="ltr"></div>
            <div class="form-group"><label>${t('checkout.last4')}</label><input name="last4Card" class="input" required maxlength="4" dir="ltr" pattern="\\d{4}"></div>
            <div class="form-group"><label>${t('checkout.receipt')}</label>
              <label class="file-input"><i class="ph-bold ph-upload-simple" style="font-size:1.3rem"></i><span id="fileName">${t('checkout.upload')}</span><input type="file" id="receiptFile" accept="image/*" required></label>
              <img id="receiptPreview" class="file-preview" alt="">
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%">${t('checkout.submit')}</button>
          </form>
        `;
        setupCardForm(amount);
      } else if (selectedMethod === 'crypto') {
        const crypto = s.crypto || {};
        const available = Object.keys(crypto).filter(k => crypto[k].enabled);
        content.innerHTML = `
          <div class="glass" style="padding:1.3rem;margin-top:1rem">
            <h3 style="font-size:.95rem;font-weight:800;margin-bottom:.6rem">${t('payment.crypto')}</h3>
            <div class="form-group"><label>${t('payment.cryptoNetwork')}</label>
              <select class="select" id="cryptoCoin">
                ${available.map(k => `<option value="${k}">${k.toUpperCase()} — ${crypto[k].network} ${crypto[k].discount?`(${crypto[k].discount}% ${t('payment.cryptoDiscount')})`:''}</option>`).join('')}
              </select>
            </div>
            <div id="cryptoDetails"></div>
            <form id="cryptoReceiptForm" style="margin-top:1rem">
              <div class="form-group"><label>${t('checkout.tracking')} / TXID</label><input name="trackingCode" class="input" required dir="ltr"></div>
              <div class="form-group"><label>${t('checkout.receipt')}</label>
                <label class="file-input"><i class="ph-bold ph-upload-simple" style="font-size:1.3rem"></i><span id="fileName2">${t('checkout.upload')}</span><input type="file" id="cryptoFile" accept="image/*"></label>
                <img id="cryptoPreview" class="file-preview" alt="">
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%">${t('checkout.submit')}</button>
            </form>
          </div>
        `;
        function updateCryptoDetails() {
          const k = document.getElementById('cryptoCoin').value;
          const c = crypto[k];
          const discAmt = Math.round(amount * (1 - (c.discount||0)/100));
          document.getElementById('cryptoDetails').innerHTML = `
            <div class="link-card" style="background:rgba(56,189,248,.06)">
              <div class="link-label main"><i class="ph-fill ph-wallet"></i>${t('payment.cryptoAddress')}</div>
              <div class="link-row">
                <code>${esc(c.address)}</code>
                <button type="button" class="btn btn-ghost btn-sm" onclick="window.App.copy('${esc(c.address)}')">${t('customer.copy')}</button>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:.82rem;margin-top:.4rem">
                <span class="h-muted">${t('payment.cryptoAmount')}</span>
                <strong style="color:var(--accent)">${fmt(discAmt)} T</strong>
              </div>
              ${c.discount ? `<div class="help-text">✅ ${c.discount}% ${t('payment.cryptoDiscount')}</div>` : ''}
            </div>
          `;
        }
        document.getElementById('cryptoCoin').onchange = updateCryptoDetails;
        updateCryptoDetails();
        setupCryptoForm(amount, () => document.getElementById('cryptoCoin').value);
      } else if (selectedMethod === 'wallet') {
        content.innerHTML = `
          <div class="glass" style="padding:1.3rem;margin-top:1rem">
            <div style="display:flex;justify-content:space-between;font-size:.9rem;margin-bottom:.5rem">
              <span class="h-muted">${t('wallet.balance')}</span><strong>${fmt(wallet)} T</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:.9rem;margin-bottom:.5rem">
              <span class="h-muted">${t('payment.walletUsed')}</span><strong style="color:var(--success)">${fmt(walletToUse)} T</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:1rem;padding-top:.5rem;border-top:1px solid var(--border)">
              <span class="h-muted">${t('payment.remaining')}</span><strong style="color:var(--warning)">${fmt(remaining)} T</strong>
            </div>
            ${remaining > 0 ? `<div class="help-text" style="margin-top:.5rem">⚠️ ${t('payment.walletPartial')}</div>` : ''}
            <button class="btn btn-primary" style="width:100%;margin-top:1rem" onclick="window.App.payWithWallet('${plan.id}', ${appliedDiscount})">${t('payment.payNow')}</button>
          </div>
        `;
      }
    }

    function setupCardForm(amount) {
      let data = null;
      const fileEl = document.getElementById('receiptFile');
      const prev = document.getElementById('receiptPreview');
      const nameEl = document.getElementById('fileName');
      if (!fileEl) return;
      fileEl.onchange = async () => {
        const f = fileEl.files[0]; if (!f) return;
        nameEl.textContent = f.name;
        data = await window.App.compressImage(f, 900, 0.7);
        prev.src = data; prev.style.display = 'block';
      };
      document.getElementById('receiptForm').onsubmit = e => {
        e.preventDefault();
        const err = document.getElementById('coError');
        if (!data) { err.textContent = t('checkout.upload'); return; }
        const fd = new FormData(e.target);
        window.DB.addReceipt({
          userId: user.id, userEmail: user.email, userName: user.name,
          planId: plan.id, planTitle: plan.title,
          amountToman: amount, paymentMethod: 'card', walletUsed: 0,
          trackingCode: (fd.get('trackingCode')||'').trim(),
          last4Card: (fd.get('last4Card')||'').trim(),
          receiptImage: data
        });
        if (appliedDiscount > 0 && appliedCodeId) {
          // مصرف کد تخفیف
          window.DB.useCode(appliedCodeId);
        }
        window.App.toast(t('checkout.success'), 'success');
        location.hash = '#/customer';
      };
    }

    function setupCryptoForm(amount, getCoin) {
      let data = null;
      const fileEl = document.getElementById('cryptoFile');
      const prev = document.getElementById('cryptoPreview');
      if (fileEl) {
        fileEl.onchange = async () => {
          const f = fileEl.files[0]; if (!f) return;
          data = await window.App.compressImage(f, 900, 0.7);
          prev.src = data; prev.style.display = 'block';
        };
      }
      document.getElementById('cryptoReceiptForm').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        window.DB.addReceipt({
          userId: user.id, userEmail: user.email, userName: user.name,
          planId: plan.id, planTitle: plan.title,
          amountToman: amount, paymentMethod: 'crypto',
          cryptoCoin: getCoin(),
          walletUsed: 0,
          trackingCode: (fd.get('trackingCode')||'').trim(),
          last4Card: '',
          receiptImage: data
        });
        if (appliedDiscount > 0 && appliedCodeId) window.DB.useCode(appliedCodeId);
        window.App.toast(t('checkout.success'), 'success');
        location.hash = '#/customer';
      };
    }

    // discount code input
    const discountBox = document.createElement('div');
    discountBox.className = 'glass';
    discountBox.style.cssText = 'padding:1rem;margin-top:1rem';
    discountBox.innerHTML = `
      <label style="font-size:.85rem;font-weight:700;display:block;margin-bottom:.4rem">${t('admin_new.code')}</label>
      <div style="display:flex;gap:.5rem">
        <input id="discInput" class="input" placeholder="TIGER20" dir="ltr" style="text-transform:uppercase">
        <button type="button" class="btn btn-ghost" id="applyDiscBtn">${t('admin_new.percent')}</button>
      </div>
      <div id="discMsg" class="help-text"></div>
    `;
    document.getElementById('payContent').parentElement.insertBefore(discountBox, document.getElementById('payContent'));

    document.getElementById('applyDiscBtn').onclick = () => {
      const code = document.getElementById('discInput').value.trim();
      if (!code) return;
      const res = window.DB.useCode(code);
      if (!res.ok) { document.getElementById('discMsg').textContent = '❌ ' + res.error; return; }
      appliedDiscount = res.percentOff;
      appliedCodeId = code;
      document.getElementById('discMsg').textContent = '✅ ' + res.percentOff + '% ' + t('admin_new.percent');
      renderPayContent();
    };

    // pay method selection
    document.querySelectorAll('.pay-card').forEach(el => el.onclick = () => {
      document.querySelectorAll('.pay-card').forEach(x => x.classList.remove('selected'));
      el.classList.add('selected');
      selectedMethod = el.dataset.method;
      renderPayContent();
    });
    renderPayContent();
  }

  // ===== CUSTOMER PANEL =====
  function customer() {
    const user = window.AUTH.current();
    if (!user) { location.hash = '#/login'; return; }
    const subs = window.DB.subsOfUser(user.id);
    const receipts = window.DB.receiptsOfUser(user.id);
    const requests = window.DB.requestsOfUser(user.id);
    const now = new Date();

    const subCard = (s) => {
      const expired = new Date(s.endDate) < now;
      const status = expired ? 'expired' : 'active';
      const daysLeft = Math.max(0, Math.ceil((new Date(s.endDate) - now) / 86400000));
      const totalDays = Math.max(1, Math.round((new Date(s.endDate) - new Date(s.startDate)) / 86400000));
      const usagePct = s.type === 'volume' ? Math.min(100, Math.round((s.usedGB / s.totalGB) * 100)) : 0;
      const daysPct = Math.min(100, Math.round((daysLeft / totalDays) * 100));
      const nearExpiry = !expired && daysPct < 20;
      return `
        <div class="sub-card">
          <div class="sub-head">
            <div>
              <div class="sub-title">${esc(ttl(s.planTitle))}</div>
              <div class="sub-subtitle">
                <span><i class="ph-fill ph-calendar"></i>${fmtDate(s.startDate)} → ${fmtDate(s.endDate)}</span>
                <span><i class="ph-fill ph-hourglass"></i>${daysLeft} ${t('admin_new.days')}</span>
              </div>
            </div>
            <span class="sub-badge badge-${status}">${t('customer.'+status)}</span>
          </div>
          ${s.type === 'volume' ? `
            <div class="progress-wrap">
              <div class="progress-label"><span>${t('customer.usage')}: ${fmt(s.usedGB)} / ${fmt(s.totalGB)} ${t('pricing.volume')}</span><span>${usagePct}%</span></div>
              <div class="progress-bar"><div class="progress-fill ${usagePct>80?'warn':''}" style="width:${usagePct}%"></div></div>
            </div>
          ` : `<div class="progress-wrap"><div class="progress-label"><span>${t('pricing.unlimited')}</span><span>∞</span></div><div class="progress-bar"><div class="progress-fill" style="width:100%"></div></div></div>`}
          <div class="progress-wrap">
            <div class="progress-label"><span>${t('customer.daysLeft')}: ${daysLeft}</span><span>${daysPct}%</span></div>
            <div class="progress-bar"><div class="progress-fill ${nearExpiry?'warn':''}" style="width:${daysPct}%"></div></div>
          </div>
          ${nearExpiry ? `<div class="emergency-hint"><i class="ph-fill ph-warning"></i>${t('customer_new.expireWarning')}</div>` : ''}
          <div class="link-card">
            <div class="link-label main"><i class="ph-fill ph-link"></i>${t('customer_new.mainLink')}</div>
            <div class="link-row">
              <code>${esc(s.subscriptionUrl)}</code>
              <button class="btn btn-ghost btn-sm" onclick="window.App.copy('${esc(s.subscriptionUrl)}')">${t('customer.copy')}</button>
            </div>
          </div>
          <div class="link-card">
            <div class="link-label emergency"><i class="ph-fill ph-warning-octagon"></i>${t('customer_new.emergencyLink')}</div>
            <div class="link-row">
              <code>${esc(s.emergencyUrl)}</code>
              <button class="btn btn-ghost btn-sm" onclick="window.App.copy('${esc(s.emergencyUrl)}')">${t('customer.copy')}</button>
            </div>
            <div class="emergency-hint"><i class="ph-fill ph-info"></i>${t('customer_new.emergencyHint')}</div>
          </div>
          ${s.deliveredContent && s.deliveredContent.length ? `
            <div class="delivered-box">
              <div class="title"><i class="ph-fill ph-package"></i>${t('customer_new.deliveredContent')}</div>
              ${s.deliveredContent.map(item => {
                if (item.type === 'link') return `<div class="delivered-item"><button class="copy-inline" onclick="window.App.copy('${esc(item.text)}')">copy</button>${esc(item.text)}</div>`;
                if (item.type === 'image') return `<div class="delivered-item"><img src="${esc(item.data)}" alt=""></div>`;
                if (item.type === 'video') return `<div class="delivered-item"><video controls src="${esc(item.data)}"></video></div>`;
                return `<div class="delivered-item">${esc(item.text)}</div>`;
              }).join('')}
            </div>
          ` : ''}
          <div class="sub-actions">
            <button class="btn btn-outline" onclick="window.App.showQR('${esc(s.subscriptionUrl)}', '${esc(s.id)}')"><i class="ph-bold ph-qr-code"></i>${t('customer_new.showQR')}</button>
            <button class="btn btn-ghost" onclick="window.App.openRequestForm('${s.id}', 'change_link')"><i class="ph-bold ph-link-break"></i>${t('customer_new.changeLink')}</button>
            <button class="btn btn-ghost" onclick="window.App.openRequestForm('${s.id}', 'renew')"><i class="ph-bold ph-arrows-clockwise"></i>${t('customer_new.renew')}</button>
          </div>
        </div>
      `;
    };

    const receiptRow = (r) => `
      <tr>
        <td>${esc(ttl(r.planTitle))}</td>
        <td>${fmt(r.amountToman)}</td>
        <td>${fmtDate(r.createdAt)}</td>
        <td><span class="sub-badge badge-${r.status}">${t('customer.'+r.status)}</span></td>
        <td>${r.receiptImage ? `<img class="receipt-thumb" src="${r.receiptImage}" onclick="window.App.showImage('${r.id}')">` : '—'}</td>
      </tr>
    `;

    const reqRow = (r) => {
      const sub = window.DB.findSub(r.subId);
      const typeLabel = r.type === 'change_link' ? t('admin_new.changeLinkReq') : t('admin_new.renewReq');
      return `<div class="request-row">
        <div class="info"><strong>${typeLabel} — ${esc(ttl(sub?.planTitle))}</strong><small>${fmtDate(r.createdAt)}</small></div>
        <span class="sub-badge badge-${r.status === 'pending' ? 'pending' : r.status === 'done' ? 'approved' : 'rejected'}">${r.status}</span>
      </div>`;
    };

    document.getElementById('app').innerHTML = `
      <div class="panel-wrap">
        <div class="panel-header">
          <div><h1>${t('customer.title')}</h1><p class="h-muted" style="font-size:.85rem">${esc(user.email)}</p></div>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap">
            <a href="#/" class="btn btn-ghost">+ ${t('nav.buy')}</a>
            <a href="#/wallet" class="btn btn-primary"><i class="ph-bold ph-wallet"></i>${fmt(user.walletBalance||0)} T</a>
          </div>
        </div>
        <div class="panel-tabs">
          <button class="panel-tab active" data-tab="subs"><i class="ph ph-wifi-high"></i>${t('customer.subs')} (${subs.length})</button>
          <button class="panel-tab" data-tab="receipts"><i class="ph ph-receipt"></i>${t('customer.receipts')} (${receipts.length})</button>
          <button class="panel-tab" data-tab="requests"><i class="ph ph-paper-plane-tilt"></i>${t('customer_new.myRequests')} (${requests.length})</button>
        </div>
        <div id="tab-subs">${subs.length ? subs.map(subCard).join('') : `<div class="empty-state"><i class="ph ph-wifi-slash"></i>${t('customer.noSubs')}</div>`}</div>
        <div id="tab-receipts" class="hidden">
          ${receipts.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>${t('customer.plan')}</th><th>${t('customer.amount')}</th><th>${t('customer.date')}</th><th>${t('customer.status')}</th><th>${t('checkout.receipt')}</th></tr></thead><tbody>${receipts.map(receiptRow).join('')}</tbody></table></div>` : `<div class="empty-state"><i class="ph ph-receipt"></i>${t('customer.noReceipts')}</div>`}
        </div>
        <div id="tab-requests" class="hidden">
          ${requests.length ? requests.map(reqRow).join('') : `<div class="empty-state"><i class="ph ph-paper-plane-tilt"></i>${t('customer_new.noRequests')}</div>`}
        </div>
      </div>
    `;
    document.querySelectorAll('.panel-tab').forEach(b => b.onclick = () => {
      document.querySelectorAll('.panel-tab').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      ['subs','receipts','requests'].forEach(k => document.getElementById('tab-'+k).classList.toggle('hidden', k !== b.dataset.tab));
    });
  }

  // ===== WALLET =====
  function walletPage() {
    const user = window.AUTH.current();
    if (!user) { location.hash = '#/login'; return; }
    const txs = window.DB.walletTx(user.id);
    const s = window.DB.settings();
    document.getElementById('app').innerHTML = `
      <div class="container section" style="max-width:720px">
        <h1 style="font-size:1.5rem;font-weight:900;margin-bottom:1rem">${t('wallet.title')}</h1>
        <div class="wallet-hero">
          <div class="label">${t('wallet.balance')}</div>
          <div class="balance">${fmt(user.walletBalance||0)} T</div>
          <div class="actions">
            <button class="btn" onclick="window.App.openTopup()"><i class="ph-bold ph-plus"></i>${t('wallet.topup')}</button>
          </div>
        </div>
        <div class="glass" style="padding:1.3rem">
          <h3 style="font-size:1rem;font-weight:800;margin-bottom:.8rem">${t('wallet.history')}</h3>
          ${txs.length ? txs.map(tx => `
            <div class="tx-row">
              <div><strong>${esc(tx.note)}</strong><div class="tx-note">${fmtDate(tx.createdAt)}</div></div>
              <div class="tx-amount ${tx.amount >= 0 ? 'positive' : 'negative'}">${tx.amount >= 0 ? '+' : ''}${fmt(tx.amount)} T</div>
            </div>
          `).join('') : `<div class="empty-state" style="padding:1.5rem"><i class="ph ph-receipt"></i>${t('wallet.noHistory')}</div>`}
        </div>
      </div>
    `;
  }

  // ===== ADMIN =====
  function admin(activeTab='dash') {
    const user = window.AUTH.current();
    if (!user || user.role !== 'admin') { location.hash = '#/login'; return; }
    const db = window.DB.raw();
    const users = db.users;
    const subs = db.subscriptions;
    const receipts = [...db.receipts].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    const plans = db.plans;
    const cats = db.categories;
    const codes = db.discountCodes;
    const reqs = db.serviceRequests.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    const pendingReceipts = receipts.filter(r => r.status === 'pending');
    const pendingReqs = reqs.filter(r => r.status === 'pending');
    const approvedRevenue = receipts.filter(r => r.status === 'approved').reduce((sum, r) => sum + r.amountToman, 0);

    document.getElementById('app').innerHTML = `
      <div class="panel-wrap">
        <div class="panel-header"><h1>${t('admin.title')}</h1><div class="h-muted" style="font-size:.82rem">${esc(user.email)}</div></div>

        <div class="panel-tabs">
          <button class="panel-tab ${activeTab==='dash'?'active':''}" data-tab="dash"><i class="ph ph-chart-line"></i>${t('admin.tabDash')}</button>
          <button class="panel-tab ${activeTab==='receipts'?'active':''}" data-tab="receipts"><i class="ph ph-receipt"></i>${t('admin.tabReceipts')} ${pendingReceipts.length?`(${pendingReceipts.length})`:''}</button>
          <button class="panel-tab ${activeTab==='requests'?'active':''}" data-tab="requests"><i class="ph ph-paper-plane-tilt"></i>${t('admin_new.tabRequests')} ${pendingReqs.length?`(${pendingReqs.length})`:''}</button>
          <button class="panel-tab ${activeTab==='categories'?'active':''}" data-tab="categories"><i class="ph ph-folder"></i>${t('admin_new.tabCategories')}</button>
          <button class="panel-tab ${activeTab==='plans'?'active':''}" data-tab="plans"><i class="ph ph-package"></i>${t('admin.tabPlans')}</button>
          <button class="panel-tab ${activeTab==='codes'?'active':''}" data-tab="codes"><i class="ph ph-ticket"></i>${t('admin_new.tabCodes')}</button>
          <button class="panel-tab ${activeTab==='users'?'active':''}" data-tab="users"><i class="ph ph-users"></i>${t('admin.tabUsers')}</button>
          <button class="panel-tab ${activeTab==='subs'?'active':''}" data-tab="subs"><i class="ph ph-wifi-high"></i>${t('admin.tabSubs')}</button>
          <button class="panel-tab ${activeTab==='settings'?'active':''}" data-tab="settings"><i class="ph ph-gear"></i>${t('admin_new.tabSettings')}</button>
        </div>

        <!-- DASH -->
        <div id="tab-dash" class="${activeTab==='dash'?'':'hidden'}">
          <div class="stat-grid">
            <div class="stat-card"><div class="label">${t('admin.statUsers')}</div><div class="value">${users.length}</div></div>
            <div class="stat-card"><div class="label">${t('admin.statSubs')}</div><div class="value">${subs.filter(s => new Date(s.endDate) > new Date()).length}</div></div>
            <div class="stat-card"><div class="label">${t('admin.statRevenue')}</div><div class="value">${fmt(approvedRevenue)}</div></div>
            <div class="stat-card"><div class="label">${t('admin.statPending')}</div><div class="value">${pendingReceipts.length}</div></div>
          </div>
        </div>

        <!-- RECEIPTS -->
        <div id="tab-receipts" class="${activeTab==='receipts'?'':'hidden'}">
          ${pendingReceipts.length ? pendingReceipts.map(r => `
            <div class="glass" style="padding:1rem;margin-bottom:.8rem">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.6rem;margin-bottom:.5rem">
                <div><strong>${esc(r.userName || r.userEmail)}</strong><small class="h-muted" style="display:block;font-size:.78rem">${esc(r.userEmail)}</small></div>
                <span class="sub-badge badge-pending">${t('customer.pending')}</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.6rem;font-size:.82rem;margin-bottom:.6rem">
                <div><span class="h-muted">${t('customer.plan')}:</span> ${esc(ttl(r.planTitle))}</div>
                <div><span class="h-muted">${t('checkout.amount')}:</span> ${fmt(r.amountToman)}</div>
                <div><span class="h-muted">${t('checkout.tracking')}:</span> ${esc(r.trackingCode)}</div>
                <div><span class="h-muted">Method:</span> ${esc(r.paymentMethod||'card')}</div>
                ${r.last4Card ? `<div><span class="h-muted">Last4:</span> ${esc(r.last4Card)}</div>` : ''}
              </div>
              ${r.receiptImage ? `<img class="receipt-thumb" style="width:80px;height:80px" src="${r.receiptImage}" onclick="window.App.showImage('${r.id}')">` : ''}
              <div style="display:flex;gap:.4rem;margin-top:.8rem;flex-wrap:wrap">
                <button class="btn btn-success btn-sm" onclick="window.App.adminApprove('${r.id}')"><i class="ph-bold ph-check"></i>${t('admin.approve')}</button>
                <button class="btn btn-danger btn-sm" onclick="window.App.adminReject('${r.id}')"><i class="ph-bold ph-x"></i>${t('admin.reject')}</button>
              </div>
            </div>
          `).join('') : `<div class="empty-state"><i class="ph ph-check-circle"></i>${t('admin.noReceipts')}</div>`}
        </div>

        <!-- REQUESTS -->
        <div id="tab-requests" class="${activeTab==='requests'?'':'hidden'}">
          ${pendingReqs.length ? pendingReqs.map(r => {
            const u = users.find(x => x.id === r.userId);
            const sub = subs.find(s => s.id === r.subId);
            return `<div class="glass" style="padding:1rem;margin-bottom:.8rem">
              <div style="display:flex;justify-content:space-between;margin-bottom:.5rem">
                <div><strong>${r.type === 'change_link' ? t('admin_new.changeLinkReq') : t('admin_new.renewReq')}</strong>
                <small class="h-muted" style="display:block;font-size:.78rem">${esc(u?.email)} — ${esc(ttl(sub?.planTitle))}</small></div>
                <span class="sub-badge badge-pending">pending</span>
              </div>
              ${r.message ? `<div style="font-size:.84rem;padding:.5rem;background:rgba(0,0,0,.04);border-radius:8px;margin-bottom:.5rem">${esc(r.message)}</div>` : ''}
              <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.5rem">
                <button class="btn btn-success btn-sm" onclick="window.App.resolveRequest('${r.id}')"><i class="ph-bold ph-check"></i>${t('admin_new.processRequest')}</button>
                <button class="btn btn-danger btn-sm" onclick="window.App.rejectRequest('${r.id}')">✕ ${t('admin.reject')}</button>
              </div>
            </div>`;
          }).join('') : `<div class="empty-state"><i class="ph ph-check-circle"></i>${t('admin.noReceipts')}</div>`}
        </div>

        <!-- CATEGORIES -->
        <div id="tab-categories" class="${activeTab==='categories'?'':'hidden'}">
          <button class="btn btn-primary" style="margin-bottom:1rem" onclick="window.App.openCategoryForm()">+ ${t('admin_new.addCategory')}</button>
          <div class="table-wrap"><table class="table">
            <thead><tr><th>${t('admin_new.catTitle')}</th><th>${t('admin_new.catDesc')}</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${cats.length ? cats.map(c => `<tr>
                <td>${esc(ttl(c.title))}</td>
                <td style="font-size:.78rem;color:var(--muted)">${esc(ttl(c.description))}</td>
                <td><span class="sub-badge badge-${c.active?'active':'expired'}">${c.active?'✅':'❌'}</span></td>
                <td>
                  <button class="btn btn-ghost btn-sm" onclick="window.App.toggleCategory('${c.id}')">${c.active?'⏸':'▶'}</button>
                  <button class="btn btn-danger btn-sm" onclick="window.App.deleteCategory('${c.id}')">×</button>
                </td>
              </tr>`).join('') : `<tr><td colspan="4" style="text-align:center;color:var(--muted)">empty</td></tr>`}
            </tbody>
          </table></div>
        </div>

        <!-- PLANS -->
        <div id="tab-plans" class="${activeTab==='plans'?'':'hidden'}">
          <button class="btn btn-primary" style="margin-bottom:1rem" onclick="window.App.openPlanForm()">+ ${t('admin.addPlan')}</button>
          <div class="table-wrap"><table class="table">
            <thead><tr><th>${t('admin.planTitle')}</th><th>${t('admin_new.planCategory')}</th><th>${t('admin.price')}</th><th>${t('admin.duration')}</th><th>${t('admin.volumeGB')}</th><th>Actions</th></tr></thead>
            <tbody>
              ${plans.length ? plans.map(p => {
                const cat = cats.find(c => c.id === p.categoryId);
                return `<tr>
                  <td>${esc(ttl(p.title))}</td>
                  <td>${esc(ttl(cat?.title))}</td>
                  <td>${fmt(p.priceToman)}</td>
                  <td>${p.durationDays}</td>
                  <td>${p.volumeGB ? fmt(p.volumeGB) : t('admin.unlimitedPlan')}</td>
                  <td><button class="btn btn-danger btn-sm" onclick="window.App.deletePlan('${p.id}')">×</button></td>
                </tr>`;
              }).join('') : `<tr><td colspan="6" style="text-align:center;color:var(--muted)">${t('admin.noPlans')}</td></tr>`}
            </tbody>
          </table></div>
        </div>

        <!-- CODES -->
        <div id="tab-codes" class="${activeTab==='codes'?'':'hidden'}">
          <button class="btn btn-primary" style="margin-bottom:1rem" onclick="window.App.openCodeForm()">+ ${t('admin_new.addCode')}</button>
          <div class="table-wrap"><table class="table">
            <thead><tr><th>${t('admin_new.code')}</th><th>${t('admin_new.percent')}</th><th>${t('admin_new.usedCount')}</th><th>${t('admin_new.maxUses')}</th><th>Actions</th></tr></thead>
            <tbody>
              ${codes.length ? codes.map(c => `<tr>
                <td><code>${esc(c.code)}</code></td>
                <td>${c.percentOff}%</td>
                <td>${c.usedCount||0}</td>
                <td>${c.maxUses||'∞'}</td>
                <td><button class="btn btn-danger btn-sm" onclick="window.App.deleteCode('${c.id}')">×</button></td>
              </tr>`).join('') : `<tr><td colspan="5" style="text-align:center;color:var(--muted)">empty</td></tr>`}
            </tbody>
          </table></div>
        </div>

        <!-- USERS -->
        <div id="tab-users" class="${activeTab==='users'?'':'hidden'}">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>${t('auth.name')}</th><th>${t('admin.userEmail')}</th><th>Wallet</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${users.map(u => `<tr>
                <td>${esc(u.name)}</td>
                <td>${esc(u.email)}</td>
                <td>${fmt(u.walletBalance||0)}</td>
                <td>${u.isBlocked?'🚫':'✅'}</td>
                <td style="white-space:nowrap">
                  <button class="btn btn-ghost btn-sm" onclick="window.App.adjustWalletAdmin('${u.id}')">💰</button>
                  <button class="btn btn-ghost btn-sm" onclick="window.App.openAddSubFor('${u.id}')">+sub</button>
                  <button class="btn btn-${u.isBlocked?'success':'danger'} btn-sm" onclick="window.App.toggleBlock('${u.id}')">${u.isBlocked?'unblock':'block'}</button>
                </td>
              </tr>`).join('')}
            </tbody>
          </table></div>
        </div>

        <!-- SUBS -->
        <div id="tab-subs" class="${activeTab==='subs'?'':'hidden'}">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>User</th><th>${t('customer.plan')}</th><th>${t('admin.duration')}</th><th>${t('admin.volumeGB')}</th><th>Actions</th></tr></thead>
            <tbody>
              ${subs.length ? subs.map(s => {
                const u = users.find(x => x.id === s.userId);
                const daysLeft = Math.max(0, Math.ceil((new Date(s.endDate) - new Date()) / 86400000));
                return `<tr>
                  <td>${esc(u?.email)}</td>
                  <td>${esc(ttl(s.planTitle))}</td>
                  <td>${daysLeft}d</td>
                  <td>${s.type==='volume'?`${fmt(s.usedGB)}/${fmt(s.totalGB)}`:'∞'}</td>
                  <td style="white-space:nowrap">
                    ${s.type==='volume'?`<button class="btn btn-ghost btn-sm" onclick="window.App.adjustVolume('${s.id}')">vol</button>`:''}
                    <button class="btn btn-ghost btn-sm" onclick="window.App.adjustDays('${s.id}')">days</button>
                    <button class="btn btn-ghost btn-sm" onclick="window.App.editEmergency('${s.id}')">emg</button>
                    <button class="btn btn-ghost btn-sm" onclick="window.App.deliverContent('${s.id}')">deliver</button>
                    <button class="btn btn-danger btn-sm" onclick="window.App.deleteSub('${s.id}')">×</button>
                  </td>
                </tr>`;
              }).join('') : `<tr><td colspan="5" style="text-align:center;color:var(--muted)">${t('admin.noSubs')}</td></tr>`}
            </tbody>
          </table></div>
        </div>

        <!-- SETTINGS -->
        <div id="tab-settings" class="${activeTab==='settings'?'':'hidden'}">
          <div class="glass" style="padding:1.3rem;margin-bottom:1rem">
            <h3 style="font-size:1rem;font-weight:800;margin-bottom:.8rem">${t('admin_new.paymentSettings')}</h3>
            ${['cardEnabled','cryptoEnabled','walletEnabled'].map(k => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:.5rem 0;border-bottom:1px dashed var(--border)">
                <span>${t('admin_new.'+k.replace('Enabled',''))||k}</span>
                <input type="checkbox" ${db.settings.payment[k]?'checked':''} onchange="window.App.togglePayment('${k}', this.checked)">
              </div>
            `).join('')}
          </div>
          <div class="glass" style="padding:1.3rem">
            <h3 style="font-size:1rem;font-weight:800;margin-bottom:.8rem">${t('admin_new.settingsCard')}</h3>
            <div class="form-group"><label>${t('checkout.cardNum')}</label><input class="input" id="cardNumInput" value="${esc(db.settings.cardNumber)}" dir="ltr"></div>
            <div class="form-group"><label>${t('checkout.cardHolder')}</label><input class="input" id="cardHolderInput" value="${esc(db.settings.cardHolder)}"></div>
            <button class="btn btn-primary" onclick="window.App.saveCardSettings()">${t('admin.save')}</button>
          </div>
        </div>
      </div>
    `;
    document.querySelectorAll('.panel-tab').forEach(b => b.onclick = () => {
      document.querySelectorAll('.panel-tab').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      ['dash','receipts','requests','categories','plans','codes','users','subs','settings'].forEach(k => document.getElementById('tab-'+k)?.classList.toggle('hidden', k !== b.dataset.tab));
    });
  }

  window.VIEWS = { header, footer, landing, categoryPage, authPage, checkout, customer, walletPage, admin, esc, fmt, fmtDate, ttl };
})();