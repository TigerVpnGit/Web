(function () {
  const { t, getLang, setLang } = window.I18N;
  const V = window.VIEWS;

  function applyTheme() {
    const s = localStorage.getItem('tv_theme') || 'light';
    document.body.classList.toggle('dark', s === 'dark');
    const b = document.getElementById('themeBtn');
    if (b) b.textContent = s === 'dark' ? '☀️' : '🌙';
  }
  function toggleTheme() {
    const c = localStorage.getItem('tv_theme') || 'light';
    localStorage.setItem('tv_theme', c === 'dark' ? 'light' : 'dark');
    applyTheme();
  }

  function toast(msg, type='success') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = 'toast show ' + type;
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3500);
  }

  function openModal(html) {
    document.getElementById('modal-root').innerHTML = `<div class="modal-overlay" onclick="if(event.target===this)window.App.closeModal()"><div class="modal">${html}</div></div>`;
  }
  function closeModal() { document.getElementById('modal-root').innerHTML = ''; }

  function compressImage(file, maxW = 900, q = 0.7) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = e => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          const s = Math.min(1, maxW / img.width);
          c.width = img.width * s; c.height = img.height * s;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', q));
        };
        img.onerror = reject; img.src = e.target.result;
      };
      r.onerror = reject; r.readAsDataURL(file);
    });
  }

  function copy(text) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(t('customer.copied'), 'success'); }
    catch { toast(t('common.error'), 'error'); }
    document.body.removeChild(ta);
  }

  function showImage(receiptId) {
    const r = window.DB.findReceipt(receiptId);
    if (!r || !r.receiptImage) return;
    openModal(`<h3>${t('checkout.receipt')}</h3><img src="${r.receiptImage}" style="width:100%;border-radius:10px"><div class="modal-actions"><button class="btn btn-primary" onclick="window.App.closeModal()">${t('common.close')}</button></div>`);
  }

  // ===== QR CODE (NEW) =====
  function showQR(url, subId) {
    const sub = window.DB.findSub(subId);
    const title = sub ? V.ttl(sub.planTitle) : 'Subscription';
    openModal(`
      <h3 style="text-align:center">${t('customer_new.qrTitle')}</h3>
      <div class="qr-modal-body">
        <div class="qr-box" id="qrContainer"></div>
        <div class="qr-caption">${t('customer_new.qrCaption')}</div>
        <div style="width:100%">
          <div class="link-card" style="margin-top:0">
            <div class="link-label main"><i class="ph-fill ph-link"></i>${esc ? '' : ''}${title}</div>
            <div class="link-row">
              <code>${url}</code>
              <button class="btn btn-ghost btn-sm" onclick="window.App.copy('${url}')">${t('customer.copy')}</button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-actions"><button class="btn btn-primary" onclick="window.App.closeModal()">${t('common.close')}</button></div>
    `);
    // Generate QR using qrcodejs
    const container = document.getElementById('qrContainer');
    if (window.QRCode && container) {
      new window.QRCode(container, {
        text: url,
        width: 220, height: 220,
        colorDark: '#0f172a', colorLight: '#ffffff',
        correctLevel: window.QRCode.CorrectLevel.H
      });
    } else {
      container.innerHTML = `<div style="padding:2rem;text-align:center;color:#666">QR library not loaded</div>`;
    }
  }

  // ===== SERVICE REQUEST FORM (NEW) =====
  function openRequestForm(subId, type) {
    const title = type === 'change_link' ? t('customer_new.requestChangeLink') : t('customer_new.requestRenew');
    openModal(`
      <h3>${title}</h3>
      <form id="reqForm">
        <div class="form-group">
          <label>${t('customer_new.requestDesc')}</label>
          <textarea name="message" class="input" rows="3" placeholder="..."></textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button>
          <button class="btn btn-primary">${t('customer_new.requestSent').split(' ')[0]}</button>
        </div>
      </form>
    `);
    document.getElementById('reqForm').onsubmit = e => {
      e.preventDefault();
      const user = window.AUTH.current();
      const msg = new FormData(e.target).get('message');
      window.DB.addServiceRequest({ userId: user.id, subId, type, message: msg });
      closeModal(); toast(t('customer_new.requestSent'), 'success'); render();
    };
  }

  // ===== WALLET TOP-UP (NEW) =====
  function openTopup() {
    const user = window.AUTH.current();
    const s = window.DB.settings();
    openModal(`
      <h3>${t('wallet.topup')}</h3>
      <div class="link-card" style="margin-bottom:1rem">
        <div class="link-label main"><i class="ph-fill ph-credit-card"></i>${t('checkout.cardNum')}</div>
        <div class="link-row"><code>${esc(s.cardNumber)}</code><button class="btn btn-ghost btn-sm" onclick="window.App.copy('${esc(s.cardNumber)}')">copy</button></div>
        <div class="link-label" style="margin-top:.5rem">${t('checkout.cardHolder')}: ${esc(s.cardHolder)}</div>
      </div>
      <form id="topupForm">
        <div class="form-group"><label>${t('wallet.amount')}</label><input name="amount" type="number" class="input" required min="10000" step="1000"></div>
        <div class="form-group"><label>${t('checkout.tracking')}</label><input name="tracking" class="input" required dir="ltr"></div>
        <div class="form-group"><label>${t('checkout.last4')}</label><input name="last4" class="input" required maxlength="4" dir="ltr" pattern="\\d{4}"></div>
        <div class="form-group"><label>${t('checkout.receipt')}</label>
          <label class="file-input"><i class="ph-bold ph-upload-simple" style="font-size:1.3rem"></i><span id="tuName">${t('checkout.upload')}</span><input type="file" id="tuFile" accept="image/*" required></label>
          <img id="tuPrev" class="file-preview" alt="">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button>
          <button class="btn btn-primary">${t('wallet.topupRequest')}</button>
        </div>
      </form>
    `);
    let imgData = null;
    const f = document.getElementById('tuFile');
    const p = document.getElementById('tuPrev');
    f.onchange = async () => {
      const file = f.files[0]; if (!file) return;
      document.getElementById('tuName').textContent = file.name;
      imgData = await compressImage(file, 900, 0.7);
      p.src = imgData; p.style.display = 'block';
    };
    document.getElementById('topupForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.DB.addReceipt({
        userId: user.id, userEmail: user.email, userName: user.name,
        planId: 'wallet_topup', planTitle: { fa:'شارژ کیف پول', en:'Wallet Top-up', ru:'Пополнение', ar:'شحن' },
        amountToman: Number(fd.get('amount')), paymentMethod:'card', walletUsed:0,
        trackingCode: fd.get('tracking'), last4Card: fd.get('last4'), receiptImage: imgData
      });
      closeModal(); toast(t('wallet.topupSent'), 'success');
    };
  }

  // ===== PAY WITH WALLET (NEW) =====
  function payWithWallet(planId, discountPercent) {
    const user = window.AUTH.current();
    const plan = window.DB.findPlan(planId);
    if (!plan || !user) return;
    const amount = Math.round(plan.priceToman * (1 - (discountPercent||0)/100));
    const wallet = window.DB.walletBalance(user.id);
    if (wallet < amount) { toast(t('payment.insufficient'), 'error'); return; }
    // مستقیم پرداخت
    window.DB.adjustWallet(user.id, -amount, 'خرید ' + (plan.title?.en||plan.title?.fa||'plan'));
    // ساخت اشتراک
    const sub = window.DB.addSubscription({ userId: user.id, plan });
    toast(t('common.success'), 'success');
    location.hash = '#/customer';
  }

  // ===== ADMIN ACTIONS =====
  function adminApprove(id) {
    const r = window.DB.findReceipt(id);
    if (!r) return;
    // اگر خرید شارژ کیف پول بود
    if (r.planId === 'wallet_topup') {
      window.DB.adjustWallet(r.userId, r.amountToman, 'topup approved');
      window.DB.approveReceipt(id);
      toast(t('common.success'), 'success'); render(); return;
    }
    const res = window.DB.approveReceipt(id);
    if (res.ok) { toast(t('common.success'), 'success'); render(); }
    else toast(t('common.error'), 'error');
  }
  function adminReject(id) {
    openModal(`<h3>${t('admin.reject')}</h3>
      <div class="form-group"><label>${t('admin_new.deliverHint')}</label><textarea id="rejNote" class="input" rows="2"></textarea></div>
      <div class="modal-actions"><button class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-danger" id="mkRej">${t('admin.reject')}</button></div>`);
    document.getElementById('mkRej').onclick = () => { window.DB.rejectReceipt(id, document.getElementById('rejNote').value); closeModal(); toast(t('common.success'), 'success'); render(); };
  }

  function openCategoryForm() {
    openModal(`
      <h3>${t('admin_new.addCategory')}</h3>
      <form id="catForm">
        <div class="form-group"><label>${t('admin_new.catTitle')} (FA)</label><input name="titleFa" class="input" required></div>
        <div class="form-group"><label>${t('admin_new.catTitle')} (EN)</label><input name="titleEn" class="input" required></div>
        <div class="form-group"><label>${t('admin_new.catDesc')} (FA)</label><textarea name="descFa" class="input" rows="2"></textarea></div>
        <div class="form-group"><label>${t('admin_new.catDesc')} (EN)</label><textarea name="descEn" class="input" rows="2"></textarea></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div>
      </form>
    `);
    document.getElementById('catForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.DB.addCategory({
        title: { fa: fd.get('titleFa'), en: fd.get('titleEn'), ru: fd.get('titleEn'), ar: fd.get('titleFa') },
        description: { fa: fd.get('descFa'), en: fd.get('descEn'), ru: fd.get('descEn'), ar: fd.get('descFa') }
      });
      closeModal(); toast(t('common.saveOk'), 'success'); render();
    };
  }
  function toggleCategory(id) {
    const c = window.DB.findCategory(id);
    if (c) { window.DB.updateCategory(id, { active: !c.active }); render(); }
  }
  function deleteCategory(id) {
    openModal(`<h3>${t('admin.deleteConfirm')}</h3>
      <div class="modal-actions"><button class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-danger" id="mkDel">${t('admin.delete')}</button></div>`);
    document.getElementById('mkDel').onclick = () => { window.DB.deleteCategory(id); closeModal(); toast(t('common.deleted'), 'success'); render(); };
  }

  function openPlanForm() {
    const cats = window.DB.categories();
    openModal(`
      <h3>${t('admin.addPlan')}</h3>
      <form id="planForm">
        <div class="form-group"><label>${t('admin_new.planCategory')}</label>
          <select name="catId" class="select">${cats.map(c => `<option value="${c.id}">${V.ttl(c.title)}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>${t('admin.planTitle')} FA</label><input name="titleFa" class="input" required></div>
        <div class="form-group"><label>${t('admin.planTitle')} EN</label><input name="titleEn" class="input" required></div>
        <div class="form-group"><label>${t('admin.tier')}</label><select name="tier" class="select"><option value="single">Single</option><option value="dual">Dual</option><option value="family">Family</option></select></div>
        <div class="form-group"><label>${t('admin.price')}</label><input name="price" type="number" class="input" required min="0"></div>
        <div class="form-group"><label>${t('admin.duration')} (days)</label><input name="duration" type="number" class="input" required value="30"></div>
        <div class="form-group"><label>${t('admin.volumeGB')} (empty = unlimited)</label><input name="volume" type="number" class="input" min="0"></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div>
      </form>
    `);
    document.getElementById('planForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const vol = fd.get('volume');
      window.DB.addPlan({
        categoryId: fd.get('catId'),
        title: { fa: fd.get('titleFa'), en: fd.get('titleEn'), ru: fd.get('titleEn'), ar: fd.get('titleFa') },
        tier: fd.get('tier'),
        priceToman: Number(fd.get('price')),
        durationDays: Number(fd.get('duration')),
        volumeGB: vol ? Number(vol) : null
      });
      closeModal(); toast(t('common.saveOk'), 'success'); render();
    };
  }
  function deletePlan(id) {
    openModal(`<h3>${t('admin.deleteConfirm')}</h3>
      <div class="modal-actions"><button class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-danger" id="mkDel">${t('admin.delete')}</button></div>`);
    document.getElementById('mkDel').onclick = () => { window.DB.deletePlan(id); closeModal(); toast(t('common.deleted'), 'success'); render(); };
  }

  function openCodeForm() {
    openModal(`
      <h3>${t('admin_new.addCode')}</h3>
      <form id="codeForm">
        <div class="form-group"><label>${t('admin_new.code')}</label><input name="code" class="input" required dir="ltr" style="text-transform:uppercase"></div>
        <div class="form-group"><label>${t('admin_new.percent')} (1-100)</label><input name="percent" type="number" class="input" required min="1" max="100"></div>
        <div class="form-group"><label>${t('admin_new.maxUses')} (0 = ∞)</label><input name="maxUses" type="number" class="input" value="0" min="0"></div>
        <div class="form-group"><label>${t('admin_new.expiresAt')}</label><input name="expiresAt" type="date" class="input"></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div>
      </form>
    `);
    document.getElementById('codeForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = window.DB.addCode({
        code: fd.get('code'), percentOff: Number(fd.get('percent')),
        maxUses: Number(fd.get('maxUses')), expiresAt: fd.get('expiresAt') || null
      });
      if (!res.ok) { toast(res.error, 'error'); return; }
      closeModal(); toast(t('common.saveOk'), 'success'); render();
    };
  }
  function deleteCode(id) {
    window.DB.deleteCode(id); toast(t('common.deleted'), 'success'); render();
  }

  function openAddSubFor(userId) {
    const plans = window.DB.activePlans();
    openModal(`
      <h3>${t('admin.addSub')}</h3>
      <form id="addSubForm">
        <div class="form-group"><label>${t('admin.planTitle')}</label>
          <select name="planId" class="select" required>
            ${plans.map(p => `<option value="${p.id}">${V.ttl(p.title)}</option>`).join('')}
          </select>
        </div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div>
      </form>
    `);
    document.getElementById('addSubForm').onsubmit = e => {
      e.preventDefault();
      const planId = new FormData(e.target).get('planId');
      const plan = window.DB.findPlan(planId);
      if (plan) { window.DB.addSubscription({ userId, plan }); closeModal(); toast(t('common.saveOk'), 'success'); render(); }
    };
  }

  function adjustWalletAdmin(userId) {
    const u = window.DB.findUser(userId);
    openModal(`
      <h3>${t('admin_new.adjustWallet')} — ${u?.email}</h3>
      <p class="h-muted" style="font-size:.85rem">Current: ${V.fmt(u?.walletBalance||0)} T</p>
      <form id="awForm">
        <div class="form-group"><label>${t('admin_new.walletDelta')} (+/-)</label><input name="delta" type="number" class="input" required dir="ltr" placeholder="10000 or -5000"></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div>
      </form>
    `);
    document.getElementById('awForm').onsubmit = e => {
      e.preventDefault();
      const delta = Number(new FormData(e.target).get('delta'));
      window.DB.adjustWallet(userId, delta, 'admin manual');
      closeModal(); toast(t('common.saveOk'), 'success'); render();
    };
  }
  function toggleBlock(userId) {
    const u = window.DB.findUser(userId);
    if (u.isBlocked) window.DB.unblockUser(userId); else window.DB.blockUser(userId);
    toast(t('common.saveOk'), 'success'); render();
  }

  function adjustVolume(id) {
    const sub = window.DB.findSub(id);
    if (!sub) return;
    openModal(`<h3>${t('admin.adjustVolume')} — ${V.fmt(sub.usedGB)}/${V.fmt(sub.totalGB)}</h3>
      <form id="avForm"><div class="form-group"><label>${t('admin.value')}</label><input name="value" type="number" class="input" required dir="ltr" placeholder="+5 or -3"></div>
      <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div></form>`);
    document.getElementById('avForm').onsubmit = e => {
      e.preventDefault();
      const v = Number(new FormData(e.target).get('value'));
      window.DB.adjustSubVolume(id, v);
      closeModal(); toast(t('common.saveOk'), 'success'); render();
    };
  }
  function adjustDays(id) {
    const sub = window.DB.findSub(id);
    if (!sub) return;
    openModal(`<h3>${t('admin.adjustDays')} — ${V.fmtDate(sub.endDate)}</h3>
      <form id="adForm"><div class="form-group"><label>${t('admin.value')} (days)</label><input name="value" type="number" class="input" required dir="ltr" placeholder="+30 or -5"></div>
      <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div></form>`);
    document.getElementById('adForm').onsubmit = e => {
      e.preventDefault();
      const v = Number(new FormData(e.target).get('value'));
      window.DB.adjustSubDays(id, v);
      closeModal(); toast(t('common.saveOk'), 'success'); render();
    };
  }
  function editEmergency(id) {
    const sub = window.DB.findSub(id);
    if (!sub) return;
    openModal(`<h3>${t('admin_new.emergencyURL')}</h3>
      <p class="h-muted" style="font-size:.82rem;margin-bottom:.5rem">${t('admin_new.setEmergencyHint')}</p>
      <form id="emForm"><div class="form-group"><label>URL</label><input name="url" class="input" dir="ltr" value="${sub.emergencyUrl||''}" required></div>
      <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin.save')}</button></div></form>`);
    document.getElementById('emForm').onsubmit = e => {
      e.preventDefault();
      const url = new FormData(e.target).get('url');
      window.DB.changeSubLink(id, sub.subscriptionUrl, url);
      closeModal(); toast(t('admin_new.emergencySaved'), 'success'); render();
    };
  }
  function deliverContent(id) {
    openModal(`
      <h3>${t('admin_new.deliverContent')}</h3>
      <p class="h-muted" style="font-size:.82rem;margin-bottom:.5rem">${t('admin_new.deliverHint')}</p>
      <form id="delForm">
        <div class="form-group"><label>Type</label>
          <select name="type" class="select" id="delType">
            <option value="text">Text</option>
            <option value="link">Link</option>
            <option value="image">Image (URL)</option>
            <option value="video">Video (URL)</option>
          </select>
        </div>
        <div class="form-group"><label>Content</label><textarea name="content" class="input" rows="3" required></textarea></div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-primary">${t('admin_new.deliverNow')}</button></div>
      </form>
    `);
    document.getElementById('delForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const type = fd.get('type');
      const content = fd.get('content');
      const item = type === 'image' || type === 'video' ? { type, data: content } : { type, text: content };
      window.DB.addDeliveredContent(id, item);
      closeModal(); toast(t('common.saveOk'), 'success'); render();
    };
  }
  function deleteSub(id) {
    openModal(`<h3>${t('admin.deleteConfirm')}</h3>
      <div class="modal-actions"><button class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-danger" id="mkDel">${t('admin.delete')}</button></div>`);
    document.getElementById('mkDel').onclick = () => { window.DB.deleteSub(id); closeModal(); toast(t('common.deleted'), 'success'); render(); };
  }

  function resolveRequest(id) {
    const req = window.DB.serviceRequests().find(r => r.id === id);
    if (!req) return;
    const sub = window.DB.findSub(req.subId);
    if (req.type === 'renew') {
      openModal(`<h3>${t('admin_new.processRequest')} — ${t('admin_new.renewReq')}</h3>
        <p class="h-muted">${t('customer.plan')}: ${V.ttl(sub?.planTitle)}</p>
        <p class="h-muted">${t('customer.daysLeft')}: ${sub ? Math.ceil((new Date(sub.endDate) - new Date())/86400000) : 0} → <b style="color:var(--accent)">+ ${window.DB.findPlan(sub?.planId)?.durationDays||0} روز</b></p>
        <form id="rrForm">
          <div class="form-group"><label>${t('admin_new.deliverContent')} (اختیاری)</label><textarea name="content" class="input" rows="2"></textarea></div>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-success">${t('admin_new.requestResolved')}</button></div>
        </form>`);
      document.getElementById('rrForm').onsubmit = e => {
        e.preventDefault();
        const content = new FormData(e.target).get('content');
        window.DB.resolveServiceRequest(id, { deliveredContent: content ? { type:'text', text: content } : null });
        closeModal(); toast(t('admin_new.requestResolved'), 'success'); render();
      };
    } else {
      openModal(`<h3>${t('admin_new.processRequest')} — ${t('admin_new.changeLinkReq')}</h3>
        <form id="rrForm">
          <div class="form-group"><label>${t('customer_new.mainLink')} (new)</label><input name="newLink" class="input" dir="ltr" value="${sub?.subscriptionUrl||''}" required></div>
          <div class="form-group"><label>${t('customer_new.emergencyLink')} (optional)</label><input name="newEmergency" class="input" dir="ltr" value="${sub?.emergencyUrl||''}"></div>
          <div class="form-group"><label>${t('admin_new.deliverContent')}</label><textarea name="content" class="input" rows="2"></textarea></div>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="window.App.closeModal()">${t('common.cancel')}</button><button class="btn btn-success">${t('admin_new.requestResolved')}</button></div>
        </form>`);
      document.getElementById('rrForm').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        window.DB.resolveServiceRequest(id, {
          newSubLink: fd.get('newLink'), newEmergency: fd.get('newEmergency'),
          deliveredContent: fd.get('content') ? { type:'text', text: fd.get('content') } : null
        });
        closeModal(); toast(t('admin_new.requestResolved'), 'success'); render();
      };
    }
  }
  function rejectRequest(id) {
    window.DB.rejectServiceRequest(id, 'rejected by admin');
    toast(t('common.success'), 'success'); render();
  }

  function togglePayment(key, checked) {
    window.DB.updatePaymentSettings({ [key]: checked });
    toast(t('common.saveOk'), 'success');
  }
  function saveCardSettings() {
    window.DB.updateSettings({
      cardNumber: document.getElementById('cardNumInput').value,
      cardHolder: document.getElementById('cardHolderInput').value
    });
    toast(t('common.saveOk'), 'success');
  }

  // ===== ROUTER =====
  function render() {
    V.header(); V.footer(); applyTheme();
    const hash = location.hash.slice(1) || '/';
    const path = hash.split('?')[0];
    const parts = path.split('/').filter(Boolean);
    const route = parts[0] || '';
    window.scrollTo(0, 0);

    switch (route) {
      case '': V.landing(); break;
      case 'category': V.categoryPage(parts[1]); break;
      case 'login': V.authPage('login'); break;
      case 'register': V.authPage('register'); break;
      case 'checkout': V.checkout(parts[1]); break;
      case 'customer': V.customer(); break;
      case 'wallet': V.walletPage(); break;
      case 'admin': V.admin(); break;
      default:
        document.getElementById('app').innerHTML = `<div class="container section"><div class="empty-state"><i class="ph ph-warning"></i>${t('common.notFound')}</div></div>`;
    }

    // handle scroll to sections on landing
    if (route === '' && hash.includes('#')) {
      const secId = hash.split('#')[1];
      if (secId) setTimeout(() => document.getElementById(secId)?.scrollIntoView({ behavior:'smooth' }), 100);
    }
  }

  function init() {
    setLang(getLang());
    window.DB.raw();
    window.addEventListener('hashchange', render);
    render();
  }

  window.App = {
    render, toggleTheme, toast, openModal, closeModal, compressImage, copy, showImage,
    showQR, openRequestForm, openTopup, payWithWallet,
    adminApprove, adminReject,
    openCategoryForm, toggleCategory, deleteCategory,
    openPlanForm, deletePlan, openCodeForm, deleteCode,
    openAddSubFor, adjustWalletAdmin, toggleBlock,
    adjustVolume, adjustDays, editEmergency, deliverContent, deleteSub,
    resolveRequest, rejectRequest,
    togglePayment, saveCardSettings
  };

  document.addEventListener('DOMContentLoaded', init);
})();