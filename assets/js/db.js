(function () {
  const KEY = 'tiger_vpn_db_v2';
  const SESSION_KEY = 'tiger_vpn_session';

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));
  const uid = (p='') => p + Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
  const nowISO = () => new Date().toISOString();
  const addDays = (date, days) => new Date(new Date(date).getTime() + days * 86400000).toISOString();

  // ---------- Seed ----------
  function seed() {
    const categories = [
      { id:'cat_vip', title:{fa:'اشتراک VIP',en:'VIP Subscription',ru:'VIP подписка',ar:'اشتراك VIP'},
        description:{fa:'سرورهای اختصاصی با بالاترین سرعت و پایداری برای گیم و ترید',en:'Dedicated servers for gaming and trading',ru:'Выделенные серверы',ar:'خوادم مخصصة'},
        active:true },
      { id:'cat_test', title:{fa:'اکانت تست',en:'Test Account',ru:'Тестовый аккаунт',ar:'حساب تجريبي'},
        description:{fa:'تست ۱ ساعته برای سنجش سرعت قبل از خرید',en:'1-hour test before purchase',ru:'1-часовой тест',ar:'اختبار لمدة ساعة'},
        active:true }
    ];
    const plans = [
      { id:'p1', categoryId:'cat_vip', tier:'single', durationDays:30,  volumeGB:50,   priceToman:149000, active:true,
        title:{fa:'تک کاربره - ۱ ماهه', en:'Single - 1 Month', ru:'Один - 1 месяц', ar:'فردي - شهر'} },
      { id:'p2', categoryId:'cat_vip', tier:'single', durationDays:90,  volumeGB:180,  priceToman:359000, active:true,
        title:{fa:'تک کاربره - ۳ ماهه', en:'Single - 3 Months', ru:'Один - 3 месяца', ar:'فردي - 3 أشهر'} },
      { id:'p3', categoryId:'cat_vip', tier:'single', durationDays:180, volumeGB:400,  priceToman:649000, active:true,
        title:{fa:'تک کاربره - ۶ ماهه', en:'Single - 6 Months', ru:'Один - 6 месяцев', ar:'فردي - 6 أشهر'} },
      { id:'p4', categoryId:'cat_vip', tier:'dual',   durationDays:30,  volumeGB:100,  priceToman:219000, active:true,
        title:{fa:'دو کاربره - ۱ ماهه', en:'Dual - 1 Month', ru:'Двойной - 1 месяц', ar:'مزدوج - شهر'} },
      { id:'p5', categoryId:'cat_vip', tier:'dual',   durationDays:90,  volumeGB:350,  priceToman:529000, active:true,
        title:{fa:'دو کاربره - ۳ ماهه', en:'Dual - 3 Months', ru:'Двойной - 3 месяца', ar:'مزدوج - 3 أشهر'} },
      { id:'p6', categoryId:'cat_vip', tier:'family', durationDays:30,  volumeGB:200,  priceToman:319000, active:true,
        title:{fa:'خانواده VIP - ۱ ماهه', en:'Family VIP - 1 Month', ru:'Семья VIP - 1 мес', ar:'عائلي VIP - شهر'} },
      { id:'p7', categoryId:'cat_vip', tier:'family', durationDays:30,  volumeGB:null, priceToman:499000, active:true,
        title:{fa:'نامحدود VIP - ۱ ماهه', en:'Unlimited VIP - 1 Month', ru:'Безлимит VIP - 1 мес', ar:'غير محدود VIP - شهر'} }
    ];
    const users = [
      { id:'u_admin', email:'admin@tiger.vpn', password:'admin123', name:'Admin', role:'admin',
        walletBalance:0, isBlocked:false, referralCode:'ADMIN01', referredBy:null, createdAt:nowISO() },
      { id:'u_demo', email:'demo@tiger.vpn', password:'demo123', name:'Demo User', role:'user',
        walletBalance:45000, isBlocked:false, referralCode:'DEMO01', referredBy:null, createdAt:nowISO() }
    ];
    const today = new Date();
    const start = new Date(today.getTime() - 15 * 86400000);
    const end   = new Date(today.getTime() + 15 * 86400000);
    const subs = [{
      id:'s_demo1', userId:'u_demo', planId:'p1', categoryId:'cat_vip',
      planTitle:{fa:'تک کاربره - ۱ ماهه',en:'Single - 1 Month',ru:'Один - 1 месяц',ar:'فردي - شهر'},
      tier:'single', type:'volume', totalGB:50, usedGB:31,
      startDate:start.toISOString(), endDate:end.toISOString(),
      subscriptionUrl:'https://sub.tiger.vpn/api/v1/client/subscribe?token='+uid('tok_'),
      emergencyUrl:'https://emergency.tiger.vpn/sub/'+uid('em_'),
      deliveredContent:[
        { type:'text', text:'اشتراک شما با موفقیت فعال شد. برای اتصال، لینک زیر را در کلاینت خود وارد کنید.' },
        { type:'link', text:'https://sub.tiger.vpn/api/v1/client/subscribe?token='+uid('tok_') }
      ],
      status:'active', hiddenAt:null, expiredNotifiedAt:null, createdAt:nowISO()
    }];
    const receipts = [{
      id:'r_demo1', userId:'u_demo', userEmail:'demo@tiger.vpn', userName:'Demo User',
      planId:'p2', planTitle:{fa:'تک کاربره - ۳ ماهه',en:'Single - 3 Months',ru:'Один - 3 месяца',ar:'فردي - 3 أشهر'},
      amountToman:359000, paymentMethod:'card', walletUsed:0,
      trackingCode:'1234567890', last4Card:'1234',
      receiptImage:null, status:'pending', adminNote:'',
      createdAt:nowISO(), reviewedAt:null
    }];
    const codes = [
      { id:'c1', code:'TIGER20', percentOff:20, active:true, maxUses:100, usedCount:0, expiresAt:null, scope:'all' }
    ];
    const db = {
      users, plans, categories, subscriptions:subs, receipts,
      discountCodes:codes,
      serviceRequests:[], walletTransactions:[],
      settings: {
        cardNumber:'6037-9975-1234-5678',
        cardHolder:'Ali Ahmadi',
        bankName:'Melli Bank',
        payment: { cardEnabled:true, cryptoEnabled:true, walletEnabled:true },
        crypto: {
          btc:  { enabled:true,  address:'bc1q...tiger', discount:5, network:'Bitcoin' },
          eth:  { enabled:true,  address:'0x...tiger',   discount:5, network:'ERC-20' },
          usdt: { enabled:true,  address:'T...tiger',    discount:8, network:'TRC-20' }
        },
        referral: { mode:'fixed', fixedAmount:20000, percent:10 }
      },
      createdAt: nowISO()
    };
    save(db);
    return db;
  }

  function init() { let db = load(); if (!db) db = seed(); return db; }

  const DB = {
    raw() { return init(); },
    save(db) { save(db); },
    reset() { localStorage.removeItem(KEY); localStorage.removeItem(SESSION_KEY); return seed(); },

    // ===== Users =====
    users() { return this.raw().users; },
    findUser(id) { return this.users().find(u => u.id === id); },
    findByEmail(email) { return this.users().find(u => u.email.toLowerCase() === email.toLowerCase()); },
    addUser({ email, password, name, role='user', referredBy=null }) {
      const db = this.raw();
      if (this.findByEmail(email)) return { ok:false, error:'exists' };
      const user = { id:uid('u_'), email, password, name, role,
        walletBalance:0, isBlocked:false,
        referralCode: uid('REF').toUpperCase().slice(0,8),
        referredBy, createdAt:nowISO() };
      db.users.push(user); save(db);
      // پاداش رفرال به معرف
      if (referredBy) {
        const ref = db.users.find(u => u.id === referredBy);
        const rs = db.settings.referral;
        if (ref && rs) {
          const bonus = rs.mode === 'fixed' ? rs.fixedAmount : 0;
          if (bonus > 0) {
            ref.walletBalance = (ref.walletBalance || 0) + bonus;
            db.walletTransactions.push({ id:uid('tx_'), userId:ref.id, amount:bonus, type:'referral', note:'Referral bonus for '+email, createdAt:nowISO() });
            save(db);
          }
        }
      }
      return { ok:true, user };
    },
    updateUser(id, patch) {
      const db = this.raw();
      const idx = db.users.findIndex(u => u.id === id);
      if (idx >= 0) { db.users[idx] = { ...db.users[idx], ...patch }; save(db); return true; }
      return false;
    },
    deleteUser(id) {
      const db = this.raw();
      db.users = db.users.filter(u => u.id !== id);
      db.subscriptions = db.subscriptions.filter(s => s.userId !== id);
      db.receipts = db.receipts.filter(r => r.userId !== id);
      db.serviceRequests = db.serviceRequests.filter(r => r.userId !== id);
      db.walletTransactions = db.walletTransactions.filter(t => t.userId !== id);
      save(db);
    },
    blockUser(id) { return this.updateUser(id, { isBlocked:true }); },
    unblockUser(id) { return this.updateUser(id, { isBlocked:false }); },

    // ===== Wallet =====
    walletBalance(id) { const u = this.findUser(id); return u ? (u.walletBalance || 0) : 0; },
    adjustWallet(id, delta, note='admin adjust') {
      const db = this.raw();
      const u = db.users.find(x => x.id === id);
      if (!u) return false;
      u.walletBalance = (u.walletBalance || 0) + delta;
      if (u.walletBalance < 0) u.walletBalance = 0;
      db.walletTransactions.push({ id:uid('tx_'), userId:id, amount:delta, type:delta>0?'topup':'purchase', note, createdAt:nowISO() });
      save(db); return true;
    },
    walletTx(userId) {
      return this.raw().walletTransactions.filter(t => t.userId === userId).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    // ===== Categories =====
    categories() { return this.raw().categories; },
    activeCategories() { return this.categories().filter(c => c.active); },
    findCategory(id) { return this.categories().find(c => c.id === id); },
    addCategory(cat) { const db = this.raw(); cat.id = uid('cat_'); cat.active = cat.active !== false; db.categories.push(cat); save(db); return cat; },
    updateCategory(id, patch) { const db = this.raw(); const i = db.categories.findIndex(c => c.id === id); if (i>=0) { db.categories[i] = {...db.categories[i], ...patch}; save(db); return true; } return false; },
    deleteCategory(id) { const db = this.raw(); db.categories = db.categories.filter(c => c.id !== id); db.plans = db.plans.filter(p => p.categoryId !== id); save(db); },

    // ===== Plans =====
    plans() { return this.raw().plans; },
    activePlans() { return this.plans().filter(p => p.active); },
    plansOfCategory(catId) { return this.activePlans().filter(p => p.categoryId === catId); },
    findPlan(id) { return this.plans().find(p => p.id === id); },
    addPlan(plan) { const db = this.raw(); plan.id = uid('p_'); plan.active = plan.active !== false; db.plans.push(plan); save(db); return plan; },
    updatePlan(id, patch) { const db = this.raw(); const i = db.plans.findIndex(p => p.id === id); if (i>=0) { db.plans[i] = {...db.plans[i], ...patch}; save(db); return true; } return false; },
    deletePlan(id) { const db = this.raw(); db.plans = db.plans.filter(p => p.id !== id); save(db); },

    // ===== Subscriptions =====
    subscriptions() { return this.raw().subscriptions; },
    subsOfUser(userId) { return this.subscriptions().filter(s => s.userId === userId && s.status !== 'hidden').sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)); },
    findSub(id) { return this.subscriptions().find(s => s.id === id); },
    addSubscription({ userId, plan, deliveredContent=[] }) {
      const db = this.raw();
      const start = new Date();
      const end = new Date(start.getTime() + plan.durationDays * 86400000);
      const sub = {
        id: uid('s_'), userId, planId: plan.id, categoryId: plan.categoryId,
        planTitle: plan.title, tier: plan.tier,
        type: plan.volumeGB ? 'volume' : 'unlimited',
        totalGB: plan.volumeGB || null, usedGB: 0,
        startDate: start.toISOString(), endDate: end.toISOString(),
        subscriptionUrl: 'https://sub.tiger.vpn/api/v1/client/subscribe?token=' + uid('tok_'),
        emergencyUrl: 'https://emergency.tiger.vpn/sub/' + uid('em_'),
        deliveredContent: deliveredContent.length ? deliveredContent : [
          { type:'text', text:'اشتراک شما فعال شد. لینک زیر را در کلاینت وارد کنید.' }
        ],
        status:'active', hiddenAt:null, expiredNotifiedAt:null, createdAt: nowISO()
      };
      db.subscriptions.push(sub); save(db);
      return sub;
    },
    updateSub(id, patch) { const db = this.raw(); const i = db.subscriptions.findIndex(s => s.id === id); if (i>=0) { db.subscriptions[i] = {...db.subscriptions[i], ...patch}; save(db); return true; } return false; },
    deleteSub(id) { const db = this.raw(); db.subscriptions = db.subscriptions.filter(s => s.id !== id); save(db); },
    adjustSubVolume(id, deltaGB) {
      const sub = this.findSub(id); if (!sub || sub.type !== 'volume') return false;
      const newUsed = Math.max(0, Math.min(sub.totalGB, sub.usedGB - deltaGB));
      return this.updateSub(id, { usedGB: newUsed });
    },
    adjustSubDays(id, deltaDays) {
      const sub = this.findSub(id); if (!sub) return false;
      const end = new Date(sub.endDate); end.setDate(end.getDate() + deltaDays);
      return this.updateSub(id, { endDate: end.toISOString() });
    },
    changeSubLink(id, newUrl, newEmergency) {
      const patch = { subscriptionUrl: newUrl };
      if (newEmergency) patch.emergencyUrl = newEmergency;
      return this.updateSub(id, patch);
    },
    hideSub(id) { return this.updateSub(id, { status:'hidden', hiddenAt: nowISO() }); },
    addDeliveredContent(subId, item) {
      const sub = this.findSub(subId); if (!sub) return false;
      sub.deliveredContent = sub.deliveredContent || [];
      sub.deliveredContent.push(item);
      return this.updateSub(subId, { deliveredContent: sub.deliveredContent });
    },

    // ===== Service Requests (Change Link / Renew) =====
    serviceRequests() { return this.raw().serviceRequests; },
    requestsOfUser(userId) { return this.serviceRequests().filter(r => r.userId === userId).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)); },
    addServiceRequest({ userId, subId, type, message }) {
      const db = this.raw();
      const req = { id:uid('req_'), userId, subId, type, message, status:'pending', createdAt:nowISO(), resolvedAt:null };
      db.serviceRequests.push(req); save(db); return req;
    },
    resolveServiceRequest(id, { deliveredContent=null, newSubLink=null, newEmergency=null } = {}) {
      const db = this.raw();
      const req = db.serviceRequests.find(r => r.id === id);
      if (!req || req.status !== 'pending') return { ok:false };
      const sub = db.subscriptions.find(s => s.id === req.subId);
      if (!sub) return { ok:false, error:'subNotFound' };
      if (req.type === 'change_link' && newSubLink) {
        sub.subscriptionUrl = newSubLink;
        if (newEmergency) sub.emergencyUrl = newEmergency;
      }
      if (req.type === 'renew') {
        const plan = db.plans.find(p => p.id === sub.planId);
        if (plan) sub.endDate = addDays(sub.endDate, plan.durationDays);
      }
      if (deliveredContent) {
        sub.deliveredContent = sub.deliveredContent || [];
        sub.deliveredContent.push(deliveredContent);
      }
      req.status = 'done'; req.resolvedAt = nowISO();
      save(db);
      return { ok:true, sub };
    },
    rejectServiceRequest(id, note='') {
      const db = this.raw();
      const req = db.serviceRequests.find(r => r.id === id);
      if (!req) return false;
      req.status = 'rejected'; req.adminNote = note; req.resolvedAt = nowISO();
      save(db); return true;
    },

    // ===== Receipts =====
    receipts() { return this.raw().receipts; },
    receiptsOfUser(userId) { return this.receipts().filter(r => r.userId === userId).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)); },
    findReceipt(id) { return this.receipts().find(r => r.id === id); },
    addReceipt(receipt) {
      const db = this.raw();
      receipt.id = uid('r_'); receipt.status = 'pending';
      receipt.adminNote = ''; receipt.createdAt = nowISO(); receipt.reviewedAt = null;
      db.receipts.push(receipt); save(db); return receipt;
    },
    approveReceipt(id, adminNote='') {
      const db = this.raw();
      const r = db.receipts.find(x => x.id === id);
      if (!r || r.status !== 'pending') return { ok:false };
      const plan = db.plans.find(p => p.id === r.planId);
      if (!plan) return { ok:false, error:'planNotFound' };
      // ساخت اشتراک
      const start = new Date();
      const end = new Date(start.getTime() + plan.durationDays * 86400000);
      const sub = {
        id:uid('s_'), userId:r.userId, planId:plan.id, categoryId:plan.categoryId,
        planTitle:plan.title, tier:plan.tier,
        type: plan.volumeGB ? 'volume' : 'unlimited',
        totalGB: plan.volumeGB || null, usedGB:0,
        startDate:start.toISOString(), endDate:end.toISOString(),
        subscriptionUrl:'https://sub.tiger.vpn/api/v1/client/subscribe?token='+uid('tok_'),
        emergencyUrl:'https://emergency.tiger.vpn/sub/'+uid('em_'),
        deliveredContent:[{ type:'text', text:'اشتراک شما با موفقیت فعال شد. برای اتصال از لینک زیر استفاده کنید.' }],
        status:'active', hiddenAt:null, expiredNotifiedAt:null, createdAt:nowISO()
      };
      db.subscriptions.push(sub);
      // کیف پول (اگر پرداخت ترکیبی)
      if (r.walletUsed && r.walletUsed > 0) {
        const u = db.users.find(x => x.id === r.userId);
        if (u) {
          u.walletBalance = Math.max(0, (u.walletBalance || 0) - r.walletUsed);
          db.walletTransactions.push({ id:uid('tx_'), userId:r.userId, amount:-r.walletUsed, type:'purchase', note:'خرید '+((plan.title && plan.title.en)||'plan'), createdAt:nowISO() });
        }
      }
      r.status = 'approved'; r.adminNote = adminNote; r.reviewedAt = nowISO();
      save(db);
      return { ok:true, sub };
    },
    rejectReceipt(id, adminNote='') {
      const db = this.raw();
      const r = db.receipts.find(x => x.id === id);
      if (!r) return false;
      r.status = 'rejected'; r.adminNote = adminNote; r.reviewedAt = nowISO();
      save(db); return true;
    },

    // ===== Discount Codes =====
    codes() { return this.raw().discountCodes; },
    findCode(code) { return this.codes().find(c => c.code.toUpperCase() === code.toUpperCase() && c.active); },
    addCode({ code, percentOff, maxUses, expiresAt }) {
      const db = this.raw();
      if (db.discountCodes.some(c => c.code.toUpperCase() === code.toUpperCase())) return { ok:false, error:'exists' };
      db.discountCodes.push({ id:uid('c_'), code:code.toUpperCase(), percentOff:Number(percentOff), active:true, maxUses:Number(maxUses)||0, usedCount:0, expiresAt:expiresAt||null, scope:'all' });
      save(db); return { ok:true };
    },
    useCode(code) {
      const db = this.raw();
      const c = db.discountCodes.find(x => x.code.toUpperCase() === code.toUpperCase() && x.active);
      if (!c) return { ok:false, error:'notFound' };
      if (c.expiresAt && new Date(c.expiresAt) < new Date()) return { ok:false, error:'expired' };
      if (c.maxUses > 0 && c.usedCount >= c.maxUses) return { ok:false, error:'exhausted' };
      c.usedCount = (c.usedCount || 0) + 1;
      save(db); return { ok:true, percentOff:c.percentOff };
    },
    deleteCode(id) { const db = this.raw(); db.discountCodes = db.discountCodes.filter(c => c.id !== id); save(db); },

    // ===== Settings =====
    settings() { return this.raw().settings; },
    updateSettings(patch) {
      const db = this.raw();
      db.settings = { ...db.settings, ...patch };
      save(db);
    },
    updatePaymentSettings(patch) {
      const db = this.raw();
      db.settings.payment = { ...db.settings.payment, ...patch };
      save(db);
    },
    updateCrypto(coin, patch) {
      const db = this.raw();
      db.settings.crypto[coin] = { ...db.settings.crypto[coin], ...patch };
      save(db);
    }
  };

  // ---------- AUTH ----------
  const AUTH = {
    current() { const id = localStorage.getItem(SESSION_KEY); return id ? DB.findUser(id) : null; },
    login(email, password) {
      const u = DB.findByEmail(email);
      if (!u || u.password !== password) return { ok:false };
      if (u.isBlocked) return { ok:false, error:'blocked' };
      localStorage.setItem(SESSION_KEY, u.id);
      return { ok:true, user:u };
    },
    register({ email, password, name, referredBy=null }) {
      const res = DB.addUser({ email, password, name, role:'user', referredBy });
      if (!res.ok) return res;
      localStorage.setItem(SESSION_KEY, res.user.id);
      return res;
    },
    logout() { localStorage.removeItem(SESSION_KEY); },
    isAdmin() { const u = this.current(); return u && u.role === 'admin'; }
  };

  window.DB = DB;
  window.AUTH = AUTH;
})();