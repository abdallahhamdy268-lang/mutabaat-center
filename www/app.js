/* ==========================================================================
   نظام متابعة السنتر — النسخة الرابعة النهائية (V4 Bento UX-First)
   مجموعات شهرية + اختيار الحصة المفتوحة + التعويض + الحصص الإضافية + الامتحانات الشاملة
   + دفتر المتأخرات + حارس أرقام أولياء الأمور + مزامنة Firebase بـ workspaceId موحّد
   ========================================================================== */
(function () {
  'use strict';
  const E = window.DarsEngine;
  const Cloud = window.DarsFirebaseSync;
  const STORAGE_KEY = 'mutabaat_center_bento_v6';
  const TODAY = E.getLocalToday();
  const THIS_MONTH = E.getLocalMonth();

  const ICONS = {
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`,
    exam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    qr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M20 14v3h-1"/><path d="M14 20h6"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
    receipt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    help: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`
  };

  function prevMonthOf(ym) {
    const [y, m] = ym.split('-').map(Number);
    return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
  }

  function buildInitialData() {
    return {
      mode: 'light',
      muted: false,
      firebaseConfigText: "{\"apiKey\": \"AIzaSyD_5XbI4X27cArxfl2nzQC3-XnDPeuHT0w\", \"authDomain\": \"mutabaat-center.firebaseapp.com\", \"projectId\": \"mutabaat-center\", \"storageBucket\": \"mutabaat-center.firebasestorage.app\", \"messagingSenderId\": \"533113375879\", \"appId\": \"1:533113375879:web:f321027d00088d82ba3c22\"}",
      cloudConnected: false,
      cloudWorkspaceId: 'istishari_center',
      activeSession: { teacherId: 't_abdullah', role: 'owner', assistantId: null, assistantName: '' },
      teachers: {
        t_abdullah: {
          id: 't_abdullah',
          workspaceId: 'istishari_center',
          name: 'أ/ عبدالله حمدي (الاستشاري)',
          shortName: 'ع',
          subject: 'فلسفة ومنطق وعلم نفس',
          theme: 'navy',
          ownerPin: '1111',
          assistantCanSeeRevenue: false,
          assistants: [],
          groups: [],
          students: [],
          attendance: [],
          payments: [],
          extraPayments: [],
          revisions: [],
          revisionPayments: [],
          revisionGuests: [],
          booklets: [],
          bookletPayments: [],
          absentNotified: {},
          exams: [],
          templates: {
            present: 'ولي أمر الطالب/ {student} المحترم،\nنحيطكم علماً بحضور {student} حصة {subject} اليوم ({date}) مع {teacher}.{makeup}{grade}\nحالة الاشتراك: {payment}.',
            absent: 'ولي أمر الطالب/ {student} المحترم،\nنحيطكم علماً بتغيّب {student} عن حصة {subject} اليوم ({date}) مع {teacher}.\nنرجو التواصل للاطمئنان أو حجز حصة تعويض.',
            receipt: 'إيصال سداد رسمي ({serial})\nالأستاذ: {teacher}\nالطالب: {student} (كود #{code})\nالبيان: {period}\nالمبلغ المدفوع: {amount} ج.م\nتاريخ التحصيل الفعلي: {date}\nشكراً لتعاونكم.',
            exam: 'ولي أمر الطالب/ {student} المحترم،\nنتيجة {exam} في مادة {subject} مع {teacher}:\nالدرجة: {score} من {max} ({pct}%).{prev}\nنتمنى له دوام التفوق.'
          }
        }
      }
    };
  }

  let state = loadState();
  const ui = {
    locked: true,
    pinBuffer: '',
    pinError: '',
    tab: 'home',
    activeDate: TODAY,
    activeSessionGroupId: '',
    activeGradeFilter: 'all',
    homeView: 'sheet',
    expressCollect: localStorage.getItem('mutabaat_express_collect') === '1',
    rushFilter: '',
    activeBookletId: '',
    tourActive: false,
    tourStep: 0,
    extraSessionFee: 0,
    extraSessionTitle: 'حصة إضافية',
    activeRevisionId: '',
    activeStudentId: null,
    cmdQuery: '',
    studentsSubTab: 'students',
    studentsGroupFilter: 'all',
    selectedStudentId: null,
    paymentsMonth: THIS_MONTH,
    paymentsFilter: 'all',
    paymentsSearch: '',
    examsSearch: '',
    selectedExamId: null,
    activeQrScanner: null
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.teachers && parsed.activeSession) return parsed;
      }
    } catch (e) {}
    return buildInitialData();
  }

  function getTeacher() {
    const t = state.teachers[state.activeSession.teacherId] || Object.values(state.teachers)[0];
    if (!t.absentNotified) t.absentNotified = {};
    if (!t.extraPayments) t.extraPayments = [];
    if (!t.revisions) t.revisions = [];
    if (!t.revisionPayments) t.revisionPayments = [];
    if (!t.revisionGuests) t.revisionGuests = [];
    if (!t.exams) t.exams = [];
    if (!t.booklets) t.booklets = [];
    if (!t.bookletPayments) t.bookletPayments = [];
    if (!t.termArchives) t.termArchives = [];
    sortGroupsByOrder(t);
    return t;
  }

  function ensureActiveSessionGroup(t) {
    if (ui.activeSessionGroupId === 'extra' || ui.activeSessionGroupId === 'revision') return ui.activeSessionGroupId;
    if (ui.activeSessionGroupId && t.groups.some(g => g.id === ui.activeSessionGroupId)) return ui.activeSessionGroupId;
    ui.activeSessionGroupId = t.groups[0] ? t.groups[0].id : '';
    return ui.activeSessionGroupId;
  }

  const KEYS = ['groups','students','attendance','payments','extraPayments','revisions','revisionPayments','revisionGuests','booklets','bookletPayments','exams','assistants','voided','termArchives'];
  const SCAL = ['name','shortName','subject','theme','customThemeColor','logoDataUrl','ownerPin','assistantCanSeeRevenue','templates','monthPrices','currentTerm','termStartMonth'];
  const body = r => JSON.stringify({ ...r, u: undefined });
  const scal = t => JSON.stringify(SCAL.map(k => t[k]));
  const snap = {};
  function takeSnap(t) { snap[t.id] = { s: scal(t), r: {} }; KEYS.forEach(k => (t[k] || []).forEach(r => { snap[t.id].r[r.id] = body(r); })); }
  Object.values(state.teachers).forEach(takeSnap);
  function stamp(t) {
    const old = snap[t.id], now = Date.now(), seen = {};
    if (!old) return takeSnap(t);
    t.deleted = t.deleted || {};
    KEYS.forEach(k => (t[k] || []).forEach(r => { seen[r.id] = 1; if (old.r[r.id] !== body(r)) r.u = now; }));
    Object.keys(old.r).forEach(id => { if (!seen[id]) t.deleted[id] = now; });
    if (old.s !== scal(t)) t.su = now;
    takeSnap(t);
  }
  function mergeTeacher(l, r) {
    const m = { ...l, ...r };
    if ((l.su || 0) > (r.su || 0)) SCAL.concat('su').forEach(k => { m[k] = l[k]; });
    m.deleted = { ...(l.deleted || {}), ...(r.deleted || {}) };
    m.absentNotified = { ...(l.absentNotified || {}), ...(r.absentNotified || {}) };
    KEYS.forEach(k => {
      const map = new Map((r[k] || []).map(x => [x.id, x]));
      (l[k] || []).forEach(x => {
        const y = map.get(x.id);
        if (!y) return map.set(x.id, x);
        const [a, b] = (x.u || 0) > (y.u || 0) ? [x, y] : [y, x];
        map.set(x.id, k === 'exams' ? { ...a, scores: { ...b.scores, ...a.scores } } : a);
      });
      m[k] = [...map.values()].filter(x => !(m.deleted[x.id] >= (x.u || 0)));
    });
    sortGroupsByOrder(m);
    return m;
  }
  function sortGroupsByOrder(t) {
    if (!t || !Array.isArray(t.groups) || t.groups.length < 2) return;
    const hasCustom = t.groups.some(g => typeof g.sortOrder === 'number');
    if (!hasCustom) return;
    t.groups.sort((a, b) => {
      const oa = typeof a.sortOrder === 'number' ? a.sortOrder : 99999;
      const ob = typeof b.sortOrder === 'number' ? b.sortOrder : 99999;
      return oa - ob;
    });
  }
  const sig = t => KEYS.map(k => (t[k] || []).map(x => x.id + body(x)).sort().join()).join('|') + scal(t) + Object.keys(t.absentNotified || {}).length;
  function saveState(skipCloudPush) {
    const t = getTeacher();
    if (!skipCloudPush) stamp(t);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { showToast('تعذر الحفظ على الجهاز!'); }
    if (!skipCloudPush && state.cloudConnected && Cloud && Cloud.isReady()) Cloud.pushWorkspaceData(t.workspaceId || t.id, t).catch(() => showToast('لم تتم المزامنة'));
  }
  function listenCloud(tid, wid) {
    Cloud.subscribeWorkspace(wid, rem => {
      const m = mergeTeacher(state.teachers[tid], rem); m.id = tid; m.workspaceId = wid;
      state.teachers[tid] = m; takeSnap(m);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      if (sig(m) !== sig(rem)) Cloud.pushWorkspaceData(wid, m).catch(() => {});
      if (!/INPUT|TEXTAREA/.test(document.activeElement.tagName)) renderApp();
    }, () => showToast('مفيش صلاحية للمساحة دي أو المزامنة وقفت'));
  }

  function can(p) {
    if (isOwner()) return true;
    const a = (getTeacher().assistants || []).find(x => x.id === state.activeSession.assistantId);
    return !!a && (a.perms?.[p] ?? (p !== 'rev' || !!getTeacher().assistantCanSeeRevenue));
  }
  function isOwner() { return state.activeSession.role === 'owner'; }
  function currentActorName() { return isOwner() ? getTeacher().name : (state.activeSession.assistantName || 'مساعد'); }

  function renderLogoMarkup(t) {
    const src = (t && t.logoDataUrl) ? t.logoDataUrl : './icon-512.png';
    return `<img src="${src}" alt="شعار" style="width:100%; height:100%; object-fit:cover; border-radius:inherit; display:block;" />`;
  }

  function compressLogoFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('تعذّر قراءة الصورة'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('ملف الصورة غير صالح'));
        img.onload = () => {
          const size = 180;
          const cv = document.createElement('canvas');
          cv.width = size; cv.height = size;
          const ctx = cv.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.clearRect(0, 0, size, size);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(cv.toDataURL('image/png'));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function showToast(msg, onUndo) {
    const el = document.getElementById('toast');
    el.innerHTML = '';
    const sp = document.createElement('span');
    sp.textContent = msg;
    el.appendChild(sp);
    if (typeof onUndo === 'function') {
      const ub = document.createElement('button');
      ub.type = 'button';
      ub.className = 'toast-undo-btn';
      ub.textContent = '↩ تراجع';
      ub.addEventListener('click', () => {
        clearTimeout(showToast._t);
        el.classList.remove('show');
        onUndo();
      });
      el.appendChild(ub);
    }
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), typeof onUndo === 'function' ? 5200 : 3000);
  }

  /* ==========================================================================
     GLOBAL HARDWARE BARCODE/QR SCANNER (USB / Bluetooth HID)
     ========================================================================== */
  let hidBuf = '', hidLast = 0;
  document.addEventListener('keydown', (e) => {
    if (ui.locked || document.getElementById('modalBackdrop').classList.contains('open')) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (isInput && e.target.id !== 'cmdInput') return;

    const now = Date.now();
    if (now - hidLast > 80) hidBuf = '';
    hidLast = now;

    if (e.key === 'Enter' && hidBuf.length >= 2) {
      e.preventDefault();
      handleScannedCode(hidBuf.trim(), true);
      hidBuf = '';
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) hidBuf += e.key;
  });

  function handleScannedCode(raw, fromHardware) {
    const clean = String(raw || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/^#/, '').trim().toLowerCase();
    if (!clean) return;
    const t = getTeacher();
    const s = t.students.find(x => x.code.toLowerCase() === clean) || (/\d/.test(clean) ? null : t.students.find(x => x.name.toLowerCase().includes(clean)));
    if (!s) {
      E.playChime('error', state.muted);
      showToast(`لم يتم العثور على طالب بالكود: ${raw}`);
      return;
    }
    ui.activeStudentId = s.id;
    ui.cmdQuery = '';
    if (ui.tab !== 'home' && ui.tab !== 'exams') ui.tab = 'home';

    if (ui.tab === 'home') {
      const sessGid = ensureActiveSessionGroup(t);
      const makeup = E.isMakeupAttendance(s, sessGid);
      recordAttendance(s.id, ui.activeDate, sessGid, null, null);
      E.playChime('success', state.muted);
      const unpaid = E.getUnpaidMonthsForStudent(t, s, ui.activeDate.slice(0, 7));
      const makeupTxt = makeup ? ' (حضور تعويض ✓)' : '';
      const arrTxt = unpaid.length ? ` • عليه ${unpaid.length} شهر` : ' • خالص ✓';
      showToast(`${fromHardware ? 'قارئ خارجي: ' : ''}${s.name}${makeupTxt}${arrTxt}`);
    } else if (ui.tab === 'exams') {
      E.playChime('success', state.muted);
      showToast(`تم تحديد ${s.name} لرصد درجة الامتحان`);
    }
    renderApp();
  }

  /* ==========================================================================
     PIN LOGIN GATE (Real 4-Digit Switcher)
     ========================================================================== */
  function matchPinAccount(pin) {
    for (const t of Object.values(state.teachers)) {
      if (t.ownerPin === pin) return { teacherId: t.id, role: 'owner', assistantId: null, assistantName: '' };
      for (const a of (t.assistants || [])) {
        if (a.active && a.pin === pin) return { teacherId: t.id, role: 'assistant', assistantId: a.id, assistantName: a.name };
      }
    }
    return null;
  }

  function renderLoginGate() {
    const t = getTeacher();
    const dots = [0, 1, 2, 3].map(i => `<span class="pin-dot ${i < ui.pinBuffer.length ? 'filled' : ''}"></span>`).join('');
    document.getElementById('rootMount').innerHTML = `
      <div class="login-gate">
        <div class="login-card">
          <div class="login-logo" style="overflow:hidden; padding:0;">${renderLogoMarkup(t)}</div>
          <h1 class="login-title">متابعة السنتر</h1>
          <p class="login-sub">أدخل رمز PIN الخاص بك للدخول إلى مساحة عملك</p>
          <div class="pin-dots">${dots}</div>
          <div class="pin-err">${E.escHtml(ui.pinError)}</div>
          <div class="numpad" dir="ltr">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" class="num-key" data-pnum="${n}">${n}</button>`).join('')}
            <button type="button" class="num-key fn" data-pfn="clear">مسح</button>
            <button type="button" class="num-key" data-pnum="0">0</button>
            <button type="button" class="num-key fn" data-pfn="back">⌫</button>
          </div>
          <button type="button" class="btn-join-sec" id="btnJoin">أنا سكرتير: ربط جهازي بمساحة المدرس</button>
        </div>
      </div>
    `;
    const tryUnlock = (pin) => {
      const m = matchPinAccount(pin);
      if (m) {
        state.activeSession = m;
        ui.locked = false; ui.pinBuffer = ''; ui.pinError = ''; ui.tab = 'home'; ui.activeStudentId = null; ui.activeSessionGroupId = '';
        saveState(true); if (state.cloudConnected && Cloud.isReady()) listenCloud(m.teacherId, getTeacher().workspaceId || m.teacherId); E.playChime('success', state.muted); renderApp();
      } else {
        ui.pinError = 'رمز الدخول غير صحيح، حاول مرة أخرى'; ui.pinBuffer = '';
        E.playChime('error', state.muted); renderLoginGate();
      }
    };
    document.querySelectorAll('[data-pnum]').forEach(b => b.addEventListener('click', () => {
      if (ui.pinBuffer.length >= 4) return;
      ui.pinBuffer += b.getAttribute('data-pnum'); ui.pinError = '';
      if (ui.pinBuffer.length === 4) tryUnlock(ui.pinBuffer);
      else renderLoginGate();
    }));
    document.querySelectorAll('[data-pfn]').forEach(b => b.addEventListener('click', () => {
      const fn = b.getAttribute('data-pfn');
      ui.pinBuffer = fn === 'clear' ? '' : ui.pinBuffer.slice(0, -1); ui.pinError = '';
      renderLoginGate();
    }));
    document.querySelectorAll('[data-pquick]').forEach(b => b.addEventListener('click', () => tryUnlock(b.getAttribute('data-pquick'))));
  }

  /* ==========================================================================
     MAIN BENTO SHELL
     ========================================================================== */
  function renderMainShell() {
    const t = getTeacher();
    if (!isOwner() && ui.tab === 'settings') ui.tab = 'home';
    const navItems = [
      { id: 'home', label: 'الرئيسية', icon: ICONS.home },
      { id: 'exams', label: 'الامتحانات', icon: ICONS.exam },
      { id: 'students', label: 'الطلاب', icon: ICONS.users },
      { id: 'payments', label: 'المصاريف', icon: ICONS.wallet }
    ];
    if (isOwner()) navItems.push({ id: 'settings', label: 'الإعدادات', icon: ICONS.settings });

    let bodyHtml = '';
    if (ui.tab === 'home') bodyHtml = renderHomeBento();
    else if (ui.tab === 'exams') bodyHtml = renderExamsView();
    else if (ui.tab === 'students') bodyHtml = renderStudentsView();
    else if (ui.tab === 'payments') bodyHtml = renderPaymentsView();
    else if (ui.tab === 'settings') bodyHtml = renderSettingsView();

    const q = ui.cmdQuery.trim().toLowerCase();
    const matches = q ? t.students.filter(s => !s.archived && (s.code.toLowerCase().includes(q) || s.name.toLowerCase().includes(q) || (s.parentPhone || '').includes(q))).slice(0, 6) : [];

    document.getElementById('rootMount').innerHTML = `
      <div class="app-wrap">
        <header class="top-shell">
          <div class="top-row">
            <div class="brand-pill">
              <div class="brand-dot" style="overflow:hidden; padding:0;">${renderLogoMarkup(t)}</div>
              <div class="brand-text">
                <h1>${E.escHtml(t.name)}</h1>
                <span>${isOwner() ? E.escHtml(t.subject) : `السكرتير: ${E.escHtml(currentActorName())}`} • ${!state.cloudConnected ? 'محفوظ على الجهاز' : (navigator.onLine && Cloud.isReady() ? 'متصل بالسحابة 🟢' : 'غير متصل — محفوظ على الجهاز 🟠')}</span>
              </div>
            </div>

            <nav class="desktop-nav" aria-label="التنقل الرئيسي">
              ${navItems.map(n => `<button type="button" class="dnav-btn ${ui.tab === n.id ? 'active' : ''}" data-nav="${n.id}">${n.icon}<span>${n.label}</span></button>`).join('')}
            </nav>

            <div class="top-controls">
              <button type="button" class="circle-btn" id="btnToggleMode" title="الوضع الليلي / النهاري">${state.mode === 'dark' ? ICONS.sun : ICONS.moon}</button>
              <button type="button" class="circle-btn" id="btnLockApp" title="قفل الشاشة / تبديل المستخدم بـ PIN">${ICONS.lock}</button>
            </div>
          </div>

          <div class="cmd-wrap">
            <div class="cmd-bar">
              <input type="text" id="cmdInput" class="cmd-input" value="${E.escHtml(ui.cmdQuery)}" placeholder="اكتب كود الطالب (مثل 101) أو اسمه أو مرّر الكارنيه على القارئ الخارجي..." autocomplete="off" />
              <button type="button" class="cmd-qr-btn" id="btnCmdQr">${ICONS.qr}<span>مسح QR</span></button>
            </div>
            ${matches.length ? `
              <div style="margin-top:8px; background:var(--surface); border:1px solid var(--border); border-radius:16px; padding:6px; box-shadow:var(--shadow-md); display:flex; flex-direction:column; gap:4px;">
                ${matches.map(s => {
                  const grp = E.getGroupById(t, s.groupId);
                  const searchMonth = ui.tab === 'payments' ? (ui.paymentsMonth || THIS_MONTH) : (ui.activeDate || TODAY).slice(0, 7);
                  const unpaid = E.getUnpaidMonthsForStudent(t, s, searchMonth);
                  const paidAll = unpaid.length === 0;
                  const curFee = E.getStudentMonthlyFee(t, s, searchMonth);
                  const paidAmt = E.getPaidAmount(t, s.id, searchMonth);
                  const remAmt = Math.max(0, curFee - paidAmt);
                  const payLbl = paidAll
                    ? (curFee === 0 ? '✓ معفي' : '✓ خالص')
                    : (unpaid.length > 1 ? `متأخر (${unpaid.length})` : (paidAmt > 0 ? `متبقي ${remAmt}` : `تحصيل ${curFee}`));
                  return `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; width:100%; padding:6px 8px; border-radius:12px; background:var(--bg); border:1px solid var(--border);">
                      <button type="button" data-cmdpick="${s.id}" style="flex:1; min-width:0; padding:4px; border:none; background:transparent; cursor:pointer; text-align:right; color:var(--text);">
                        <div style="font-weight:800; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"><span class="code-tag" style="margin-inline-end:6px;"><bdi>#${E.escHtml(s.code)}</bdi></span>${E.escHtml(s.name)}</div>
                        <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${E.escHtml(grp ? grp.name : '')}</div>
                      </button>
                      <button type="button" class="rush-pill-btn ${paidAll ? 'done' : (unpaid.length > 1 ? 'late' : 'unpaid')}" data-cmdpay="${s.id}" ${!paidAll && !can('pay') ? 'disabled style="opacity:0.55;"' : ''}>${payLbl}</button>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}
          </div>
        </header>

        <main id="viewContainer">${bodyHtml}</main>
      </div>

      <nav class="bottom-nav" style="grid-template-columns: repeat(${navItems.length}, 1fr);" aria-label="شريط التنقل">
        ${navItems.map(n => `<button type="button" class="bnav-btn ${ui.tab === n.id ? 'active' : ''}" data-nav="${n.id}">${n.icon}<span>${n.label}</span></button>`).join('')}
      </nav>
    `;

    document.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => {
      ui.tab = b.getAttribute('data-nav'); renderApp();
    }));
    document.getElementById('btnStartTour')?.addEventListener('click', startGuidedTour);
    document.getElementById('btnToggleMode')?.addEventListener('click', () => {
      state.mode = state.mode === 'dark' ? 'light' : 'dark'; saveState(); renderApp();
    });
    document.getElementById('btnLockApp')?.addEventListener('click', () => {
      ui.locked = true; ui.pinBuffer = ''; ui.pinError = ''; renderApp();
    });
    document.getElementById('btnCmdQr')?.addEventListener('click', openQrScannerModal);

    const cmd = document.getElementById('cmdInput');
    if (cmd) {
      cmd.addEventListener('input', (e) => {
        ui.cmdQuery = e.target.value;
        const pos = cmd.selectionStart;
        renderMainShell();
        const ref = document.getElementById('cmdInput');
        if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
      });
      cmd.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && ui.cmdQuery.trim()) {
          e.preventDefault();
          handleScannedCode(ui.cmdQuery.trim(), false);
        }
      });
    }
    document.querySelectorAll('[data-cmdpick]').forEach(b => b.addEventListener('click', () => {
      const pickedId = b.getAttribute('data-cmdpick');
      ui.activeStudentId = pickedId;
      ui.cmdQuery = '';
      renderApp();
      openStudentQuickSheet(pickedId);
    }));
    document.querySelectorAll('[data-cmdpay]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const pickedId = b.getAttribute('data-cmdpay');
      const searchMonth = ui.tab === 'payments' ? (ui.paymentsMonth || THIS_MONTH) : (ui.activeDate || TODAY).slice(0, 7);
      ui.activeStudentId = pickedId;
      ui.cmdQuery = '';
      renderApp();
      triggerStudentMonthlyPay(pickedId, searchMonth, () => {
        setTimeout(() => {
          const inp = document.getElementById('cmdInput');
          if (inp) inp.focus();
        }, 120);
      });
    }));

    if (ui.tab === 'home') bindHomeEvents();
    else if (ui.tab === 'exams') bindExamsEvents();
    else if (ui.tab === 'students') bindStudentsEvents();
    else if (ui.tab === 'payments') bindPaymentsEvents();
    else if (ui.tab === 'settings') bindSettingsEvents();
  }

  /* ==========================================================================
     TAB 1: HOME BENTO WORKSPACE (Active Session + Arrears + Makeup + Exams Tile)
     ========================================================================== */
  function renderHomeBento() {
    const t = getTeacher();
    const date = ui.activeDate;
    const month = date.slice(0, 7);
    const sessGid = ensureActiveSessionGroup(t);
    const isExtra = sessGid === 'extra';
    const isRevision = sessGid === 'revision';
    const activeRev = isRevision ? ((ui.activeRevisionId && t.revisions.find(r => r.id === ui.activeRevisionId)) || t.revisions[0] || null) : null;
    if (isRevision && activeRev) ui.activeRevisionId = activeRev.id;
    const sessGroup = (!isExtra && !isRevision) ? E.getGroupById(t, sessGid) : null;
    const ms = E.computeMonthlySummary(t, month, 'all');
    const canSeeRev = can('rev');

    // Group-scoped attendance & absents (Revision filters by revision grade; Extra shows all students)
    const activeStudents = t.students.filter(s => !s.archived);
    const groupStudents = isRevision
      ? activeStudents.filter(s => {
          if (!activeRev || !activeRev.grade || activeRev.grade === 'all') return true;
          const g = E.getGroupById(t, s.groupId);
          return g && g.grade === activeRev.grade;
        })
      : (isExtra ? activeStudents : activeStudents.filter(s => s.groupId === sessGid));
    const absents = (isExtra || isRevision) ? [] : E.getSessionAbsents(t, date, sessGid);
    const unsentAbsents = absents.filter(s => !(t.absentNotified && t.absentNotified[`${date}_${s.id}`]));
    const effectiveSessionKey = isRevision ? ('rev:' + (activeRev ? activeRev.id : 'general')) : sessGid;
    const presentTodayCount = t.attendance.filter(a => a.date === date && a.status === 'present' && (
      isRevision ? a.sessionGroupId === effectiveSessionKey
      : isExtra ? a.sessionGroupId === 'extra'
      : (a.sessionGroupId === sessGid || (!a.sessionGroupId && groupStudents.some(gs => gs.id === a.studentId)))
    )).length;

    const active = (ui.activeStudentId && t.students.find(s => s.id === ui.activeStudentId)) || groupStudents[0] || t.students[0] || null;
    const quickChips = (groupStudents.length ? groupStudents : t.students).slice(0, 7);

    let heroHtml = `<div class="empty-state">أضف أول طالب لتبدأ العمل فوراً.</div>`;
    if (active) {
      const rec = t.attendance.find(a => a.studentId === active.id && a.date === date) || null;
      const grp = E.getGroupById(t, active.groupId);
      const unpaidMonths = E.getUnpaidMonthsForStudent(t, active, month);
      const isPaidAll = unpaidMonths.length === 0;
      const totalArrears = unpaidMonths.reduce((sum, u) => sum + u.fee, 0);
      const willBeMakeup = E.isMakeupAttendance(active, sessGid);
      const extraPaidToday = isExtra && t.extraPayments.some(ep => ep.studentId === active.id && ep.date === date);

      heroHtml = `
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
            <span style="font-size:13px; color:var(--accent); font-weight:800;">
              ${isRevision ? `مراجعة (${E.escHtml(activeRev ? activeRev.title : 'غير محددة')})` : (isExtra ? `حصة إضافية (${E.escHtml(ui.extraSessionTitle)})` : `الحصة المفتوحة: ${E.escHtml(sessGroup ? sessGroup.name : '')}`)} • ${E.formatDateAr(date)}
            </span>
            <input type="date" id="bentoDatePick" value="${E.escHtml(date)}" style="background:rgba(255,255,255,0.12); color:#FFFFFF; border:1px solid rgba(255,255,255,0.2); border-radius:10px; padding:4px 10px; font-size:12px; font-weight:700;" />
          </div>

          <div class="chips-row" style="margin-bottom:14px;">
            ${quickChips.map(s => `
              <button type="button" class="hero-chip ${s.id === active.id ? 'active' : ''}" data-bpick="${s.id}">
                <bdi>#${E.escHtml(s.code)}</bdi> ${E.escHtml(s.name.split(' ')[0])}
              </button>
            `).join('')}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div>
              <div style="font-size:24px; font-weight:900; line-height:1.3;">${E.escHtml(active.name)}</div>
              <div class="muted" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:4px;">
                <span>${E.escHtml(grp ? grp.name : 'بدون مجموعة')}</span>
                <button type="button" class="badge-verified ${active.parentVerified ? 'yes' : 'no'}" id="btnToggleVerifyPhone" title="اضغط لتأكيد رقم ولي الأمر">
                  ${active.parentVerified ? '✓ رقم ولي الأمر موثّق' : '⚠ رقم ولي الأمر غير موثّق'}
                </button>
              </div>
            </div>
            <span style="background:var(--accent); color:#141B2D; font-weight:900; padding:4px 12px; border-radius:10px; font-size:14px;"><bdi>#${E.escHtml(active.code)}</bdi></span>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:12px;">
            <span style="background:${isPaidAll ? 'rgba(34,197,94,0.22)' : 'rgba(239,68,68,0.25)'}; color:${isPaidAll ? '#4ADE80' : '#FCA5A5'}; padding:4px 12px; border-radius:999px; font-size:13px; font-weight:800;">
              ${isPaidAll
                ? `خالص حتى ${E.formatMonthAr(month)} ✓`
                : `متأخر: ${unpaidMonths.map(u => u.label.split(' ')[0]).join(' + ')} (${totalArrears} ج.م)`}
            </span>
            <span style="background:rgba(255,255,255,0.12); color:#FFFFFF; padding:4px 12px; border-radius:999px; font-size:13px; font-weight:700;">
              ${rec ? (rec.isMakeup ? 'حاضر (تعويض) ✓' : 'حاضر اليوم ✓') : 'لم يُحضّر بعد'}
            </span>
            ${willBeMakeup ? `<span class="badge-makeup">⇄ تعويض من مجموعة أخرى</span>` : ''}
            ${rec ? `<button type="button" class="btn-undo-hero" id="btnUndoAttend">تراجع / إلغاء الحضور</button>` : ''}
          </div>

          <div class="hero-grade-row">
            <span style="font-size:13px; font-weight:700;">درجة الحصة (اختياري):</span>
            <input type="text" id="heroGradeScore" inputmode="decimal" placeholder="الدرجة" value="${E.escHtml(rec ? (rec.gradeScore || '') : '')}" />
            <span style="font-size:13px; opacity:0.8;">من</span>
            <input type="text" id="heroGradeMax" inputmode="decimal" placeholder="20" value="${E.escHtml(rec ? (rec.gradeMax || '20') : '20')}" />
          </div>
        </div>

        <div class="hero-actions-grid">
          <button type="button" class="btn btn-gold" id="btnHeroAttend">${ICONS.check}<span>${rec ? 'تحديث الحضور' : (willBeMakeup ? 'تسجيل حضور تعويض' : 'تسجيل حضور')}</span></button>
          ${isExtra && ui.extraSessionFee > 0 ? `
            <button type="button" class="btn ${extraPaidToday ? 'btn-outline' : 'btn-white'}" id="btnHeroExtraPay" style="${extraPaidToday ? 'background:rgba(255,255,255,0.14); color:#FFFFFF; border-color:rgba(255,255,255,0.28);' : ''}">
              ${ICONS.receipt}<span>${extraPaidToday ? 'تم تحصيل الحصة ✓' : `تحصيل إضافي (${ui.extraSessionFee} ج.م)`}</span>
            </button>
          ` : `
            <button type="button" class="btn ${isPaidAll ? 'btn-outline' : 'btn-white'}" id="btnHeroPayOrRec" style="${isPaidAll ? 'background:rgba(255,255,255,0.14); color:#FFFFFF; border-color:rgba(255,255,255,0.28);' : ''}">
              ${ICONS.receipt}<span>${isPaidAll ? 'إيصال الشهر' : (unpaidMonths.length > 1 ? `تحصيل شهر (${unpaidMonths.length} متأخر)` : `تحصيل ${unpaidMonths[0].label.split(' ')[0]} (${unpaidMonths[0].fee} ج.م)`)}</span>
            </button>
          `}
          <button type="button" class="btn btn-whatsapp" id="btnHeroWa">${ICONS.whatsapp}<span>واتساب ولي الأمر</span></button>
          <button type="button" class="btn btn-outline" id="btnHeroReport" style="background:rgba(255,255,255,0.14); color:#fff; border-color:rgba(255,255,255,0.3);">📊 تقرير ولي الأمر</button>
        </div>
      `;
    }

    const latestExam = t.exams.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0] || null;
    const latestStats = latestExam ? E.getExamStats(t, latestExam.id) : null;
    const r = 38;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - ms.rate / 100);

    const grades = E.getGradesList(t);
    const visibleGroups = ui.activeGradeFilter === 'all' ? t.groups : t.groups.filter(g => g.grade === ui.activeGradeFilter);
    const activeGradeForBooklets = isRevision ? (activeRev && activeRev.grade ? activeRev.grade : '') : (sessGroup && sessGroup.grade ? sessGroup.grade : '');
    const visibleBooklets = E.getBookletsForGrade(t, activeGradeForBooklets);
    const activeBooklet = (ui.activeBookletId && visibleBooklets.find(b => b.id === ui.activeBookletId)) || visibleBooklets[0] || null;
    if (activeBooklet) ui.activeBookletId = activeBooklet.id;
    if (activeBooklet) ui.activeBookletId = activeBooklet.id;
    const latestExamForSheet = latestExam;
    const rf = (ui.cmdQuery || '').trim().toLowerCase();
    const sheetStudents = groupStudents.filter(s => !s.archived && (!rf || s.name.toLowerCase().includes(rf) || s.code.toLowerCase().includes(rf) || (s.parentPhone || '').includes(rf)));
    const today = E.getLocalToday(), ids = new Set(groupStudents.map(s => s.id));
    const here = new Set(t.attendance.filter(a => a.date === today).map(a => a.studentId));
    sheetStudents.sort((a, b) => here.has(a.id) - here.has(b.id));
    const last = [...new Set(t.attendance.filter(a => ids.has(a.studentId) && a.date < today).map(a => a.date))].sort().slice(-2);
    const activeGroupStudents = groupStudents.filter(s => !s.archived);
    const gone = last.length < 2 ? [] : activeGroupStudents.filter(s => (s.joinedMonth || '') <= last[0].slice(0, 7) && !t.attendance.some(a => a.studentId === s.id && last.includes(a.date)));
    const revGuests = (isRevision && activeRev)
      ? (t.revisionGuests || []).filter(g => g.revisionId === activeRev.id).slice().reverse()
      : [];
    const revRegPresentCount = (isRevision && activeRev)
      ? groupStudents.filter(s => t.attendance.some(a => a.studentId === s.id && a.date === date && a.status === 'present' && a.sessionGroupId === effectiveSessionKey)).length
      : 0;
    const revTotalCollectedThisRev = (isRevision && activeRev)
      ? (t.revisionPayments || []).filter(rp => rp.revisionId === activeRev.id).reduce((sum, rp) => sum + (Number(rp.amount) || 0), 0)
      : 0;
    const revQuickBarHtml = (isRevision && activeRev) ? `
      <div class="rev-quick-box">
        <div class="rev-quick-head">
          <div style="font-weight:900; font-size:14px; color:var(--accent);">⚡ تسجيل سريع لطالب مراجعة (خارجي / ضيف — بدون اشتراك شهري)</div>
          <div style="font-size:12px; color:var(--text-muted); font-weight:700;">
            طلابك الحاضرون: <b>${revRegPresentCount}</b> • ضيوف خارجيون: <b>${revGuests.length}</b> • الإجمالي: <b>${revRegPresentCount + revGuests.length}</b>${canSeeRev ? ` • تحصيل المراجعة: <b>${revTotalCollectedThisRev} ج.م</b>` : ''}
          </div>
        </div>
        <form id="revGuestForm" class="rev-quick-form">
          <input type="text" id="inRevGuestName" class="input" required placeholder="اسم الطالب الخارجي..." style="flex:2; min-width:160px;" />
          <input type="tel" id="inRevGuestPhone" class="input" placeholder="هاتف ولي الأمر (اختياري)" style="flex:1.2; min-width:140px; direction:ltr; text-align:right;" />
          <input type="number" id="inRevGuestFee" class="input" min="0" value="${Number(activeRev.fee) || 0}" placeholder="المبلغ" style="width:92px; text-align:center; font-weight:800;" title="رسوم المراجعة لهذا الطالب (ج.م)" />
          <button type="submit" class="btn btn-primary btn-sm" style="min-height:42px; white-space:nowrap;">⚡ ${Number(activeRev.fee) > 0 ? 'حضر ودفع' : 'تسجيل حضور'}</button>
        </form>
        ${revGuests.length ? `
          <div class="rev-guest-list">
            ${revGuests.map(g => {
              const gp = (t.revisionPayments || []).find(p => p.id === g.paymentId || (p.studentId === g.id && p.revisionId === activeRev.id));
              return `
                <div class="rev-guest-chip">
                  <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <span class="rev-guest-badge">ضيف</span>
                    <strong style="font-size:13px;">${E.escHtml(g.name)}</strong>
                    ${g.phone ? `<span style="font-size:12px; color:var(--text-muted);"><bdi>${E.escHtml(g.phone)}</bdi></span>` : ''}
                  </div>
                  <div style="display:flex; align-items:center; gap:6px;">
                    <button type="button" class="rush-pill-btn done" data-rev-guest-rec="${g.id}" style="min-height:30px; padding:2px 9px; font-size:12px;">
                      ✓ ${Number(g.amount) > 0 ? `${g.amount} ج.م` : 'مجاني'}
                    </button>
                    ${g.phone ? `<button type="button" class="btn btn-outline btn-sm" data-rev-guest-wa="${g.id}" style="min-height:30px; padding:2px 8px; font-size:12px;">واتساب</button>` : ''}
                    ${isOwner() ? `<button type="button" class="btn btn-danger-outline btn-sm" data-rev-guest-del="${g.id}" style="min-height:30px; padding:2px 8px; font-size:12px;" title="حذف الضيف">✕</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    ` : '';
    const rushInfo = (isRevision && activeRev)
      ? revQuickBarHtml
      : (gone.length ? `<div class="rush-warn">⚠️ غابوا آخر حصتين: ${gone.map(s => E.escHtml(s.name)).join('، ')}</div>` : '');

    const backupReminderHtml = shouldShowWeeklyBackupReminder(t) ? `
      <div class="backup-reminder-bar" id="backupReminderBar">
        <div>
          <strong>💾 تذكير أسبوعي بالنسخة الاحتياطية</strong>
          <span>مرّ أكثر من أسبوع على آخر نسخة احتياطية — احفظ نسخة لبياناتك بلمسة واحدة.</span>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="btnWeeklyBackupNow">حفظ نسخة الآن</button>
          <button type="button" class="btn btn-outline btn-sm" id="btnWeeklyBackupSnooze">لاحقاً</button>
        </div>
      </div>
    ` : '';

    const rushSheetHtml = `
      <section class="rush-sheet-wrap" id="tourRushSheet">
        <div class="rush-head">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <h2 class="section-title" style="margin:0;">${isRevision ? (activeRev ? `مراجعة: ${E.escHtml(activeRev.title)}` : 'المراجعات النهائية') : (isExtra ? `حصة إضافية: ${E.escHtml(ui.extraSessionTitle)}` : E.escHtml(sessGroup ? sessGroup.name : 'الحصة الحالية'))} (${sheetStudents.length})</h2>
            <span style="font-size:12px; font-weight:800; color:var(--text-muted);">حضور ${presentTodayCount}/${activeGroupStudents.length}${canSeeRev ? ` • ${ms.totalCollected} ج.م` : ''}</span>
          </div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="btnEndSession">🏁 إنهاء الحصة${!isExtra && !isRevision && absents.length ? ` (${absents.length} غائب)` : ''}</button>
            ${isRevision ? (activeRev ? `<button type="button" class="btn btn-outline btn-sm" id="btnRushAddGuest">${ICONS.plus}<span>ضيف مراجعة</span></button>` : '') : (can('stu') ? `<button type="button" class="btn btn-outline btn-sm" id="btnRushAddStu">${ICONS.plus}<span>طالب</span></button>` : '')}
            <button type="button" class="btn btn-outline btn-sm" id="btnMoreTools">⋯ المزيد</button>
          </div>
        </div>

        ${rushInfo}

        <div class="session-stu-list">
          ${sheetStudents.length ? sheetStudents.map(s => {
            const rec = t.attendance.find(a => a.studentId === s.id && a.date === date && a.status === 'present' && (!isRevision || a.sessionGroupId === effectiveSessionKey));
            const unpaid = E.getUnpaidMonthsForStudent(t, s, month);
            const paidAll = unpaid.length === 0;
            let payBtnHtml = '';
            if (isRevision) {
              const rp = activeRev ? E.getStudentRevisionPayment(t, s.id, activeRev.id) : null;
              const fee = activeRev ? (Number(activeRev.fee) || 0) : 0;
              payBtnHtml = activeRev
                ? `<button type="button" class="rush-pill-btn ${rp ? 'done' : (fee > 0 ? 'unpaid' : '')}" data-rush-rev="${s.id}" ${!rp && !can('pay') ? 'disabled style="opacity:0.55;"' : ''}>${rp ? `✓ ${rp.amount} ج.م` : (fee > 0 ? `تحصيل ${fee}` : 'مجاني')}</button>`
                : `<span style="font-size:12px; color:var(--text-muted);">—</span>`;
            } else if (isExtra) {
              const ep = E.getStudentExtraPayment(t, s.id, date);
              const fee = Number(ui.extraSessionFee) || 0;
              payBtnHtml = `<button type="button" class="rush-pill-btn ${ep ? 'done' : (fee > 0 ? 'unpaid' : '')}" data-rush-extra="${s.id}" ${!ep && !can('pay') ? 'disabled style="opacity:0.55;"' : ''}>${ep ? `✓ ${ep.amount} ج.م` : (fee > 0 ? `تحصيل ${fee}` : 'مجاني')}</button>`;
            } else {
              const curFee = E.getStudentMonthlyFee(t, s, month);
              const paidAmt = E.getPaidAmount(t, s.id, month);
              const remAmt = Math.max(0, curFee - paidAmt);
              const lbl = paidAll
                ? (curFee === 0 ? '✓ معفي' : '✓ مدفوع')
                : (unpaid.length > 1 ? `متأخر (${unpaid.length})` : (paidAmt > 0 ? `متبقي ${remAmt}` : `تحصيل ${curFee}`));
              payBtnHtml = `<button type="button" class="rush-pill-btn ${paidAll ? 'done' : (unpaid.length > 1 ? 'late' : 'unpaid')}" data-rush-pay="${s.id}" ${!paidAll && !can('pay') ? 'disabled style="opacity:0.55;"' : ''}>${lbl}</button>`;
            }
            return `
              <div class="session-stu-row">
                <button type="button" class="session-stu-main" data-open-quick="${s.id}">
                  <div class="session-stu-name">
                    <span class="code-tag"><bdi>#${E.escHtml(s.code)}</bdi></span>
                    <span>${E.escHtml(s.name)}</span>
                    ${s.archived ? '<span class="pill pill-warn" style="font-size:10px;">مؤرشف</span>' : ''}
                  </div>
                </button>
                <div class="session-stu-actions">
                  <button type="button" class="rush-pill-btn ${rec ? 'done' : ''}" data-rush-att="${s.id}">${rec ? '✓ حاضر' : 'حضور'}</button>
                  ${payBtnHtml}
                </div>
              </div>
            `;
          }).join('') : `${!t.groups.length ? `
            <div style="text-align:center; padding:26px 14px;">
              <div style="font-size:16px; font-weight:900; margin-bottom:6px;">النظام جاهز وفارغ تماماً ✨</div>
              <div style="font-size:13px; color:var(--text-muted); margin-bottom:14px;">ابدأ بإضافة أول مجموعة بالاسم والموعد والاشتراك الذي تحدده، ثم أضف طلابك.</div>
              ${isOwner() ? `<button type="button" class="btn btn-primary" id="btnEmptyAddGroup">+ إضافة أول مجموعة الآن</button>` : ''}
            </div>
          ` : `<div class="empty-state">لا يوجد طلاب مطابقون — اضغط <strong>«+ طالب»</strong> لإضافة طالب جديد.</div>`}`}
        </div>
      </section>
    `;

    return `
      ${backupReminderHtml}
      <div class="session-bar" id="tourSessionBar">
        ${grades.length > 1 ? `
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; width:100%; padding-bottom:6px; border-bottom:1px solid var(--border); margin-bottom:4px;">
            <span class="session-bar-label">الصف:</span>
            <button type="button" class="chip ${ui.activeGradeFilter === 'all' ? 'active' : ''}" data-gfilt="all">الكل</button>
            ${grades.map(gr => `<button type="button" class="chip ${ui.activeGradeFilter === gr ? 'active' : ''}" data-gfilt="${E.escHtml(gr)}">${E.escHtml(gr)}</button>`).join('')}
          </div>
        ` : ''}

        ${visibleGroups.map(g => `
          <button type="button" class="session-pill ${sessGid === g.id ? 'active' : ''}" data-sessgrp="${g.id}">
            ${E.escHtml(g.name)}
          </button>
        `).join('')}
        <button type="button" class="session-pill extra-pill ${isExtra ? 'active' : ''}" data-sessgrp="extra">+ إضافية</button>
        <button type="button" class="session-pill rev-pill ${isRevision ? 'active' : ''}" data-sessgrp="revision">★ مراجعة</button>

        ${isExtra ? `
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; width:100%; padding-top:6px;">
            <input type="text" id="inExtraTitle" class="input" value="${E.escHtml(ui.extraSessionTitle)}" placeholder="عنوان الحصة الإضافية" style="max-width:210px; min-height:36px; padding:4px 10px; font-size:13px;" />
            <label class="extra-fee-box">
              <span>رسوم الإضافية:</span>
              <input type="number" id="inExtraFee" value="${ui.extraSessionFee}" min="0" step="10" />
              <span>ج.م</span>
            </label>
          </div>
        ` : ''}
        ${isRevision ? `
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; width:100%; padding-top:6px;">
            ${t.revisions.length ? `
              <select id="selActiveRevision" class="input" style="width:auto; min-height:38px; padding:4px 10px; font-size:13px; font-weight:800;">
                ${t.revisions.map(rv => `<option value="${rv.id}" ${activeRev && activeRev.id === rv.id ? 'selected' : ''}>${E.escHtml(rv.title)} — ${Number(rv.fee) > 0 ? `${rv.fee} ج.م` : 'مجانية'}${rv.grade && rv.grade !== 'all' ? ` (${E.escHtml(rv.grade)})` : ''}</option>`).join('')}
              </select>
            ` : `<span style="font-size:13px; color:var(--text-muted); font-weight:700;">لا توجد مراجعات بعد:</span>`}
            ${isOwner() ? `<button type="button" class="btn btn-primary btn-sm" id="btnAddRevision">${ICONS.plus}<span>مراجعة</span></button>` : ''}
            ${isOwner() && activeRev ? `<button type="button" class="btn btn-outline btn-sm" id="btnEditRevision">تعديل</button><button type="button" class="btn btn-danger-outline btn-sm" id="btnDelRevision">حذف</button>` : ''}
          </div>
        ` : ''}
      </div>

      ${rushSheetHtml}
    `;
  }

  function bindHomeEvents() {
    const t = getTeacher();
    const date = ui.activeDate;
    const month = date.slice(0, 7);
    const sessGid = ensureActiveSessionGroup(t);
    const isExtra = sessGid === 'extra';
    const isRevision = sessGid === 'revision';
    const groupStudents = isExtra ? t.students : t.students.filter(s => s.groupId === sessGid);
    const active = (ui.activeStudentId && t.students.find(s => s.id === ui.activeStudentId)) || groupStudents[0] || t.students[0] || null;

    document.querySelectorAll('[data-gfilt]').forEach(b => b.addEventListener('click', () => {
      ui.activeGradeFilter = b.getAttribute('data-gfilt');
      const filtered = ui.activeGradeFilter === 'all' ? t.groups : t.groups.filter(g => g.grade === ui.activeGradeFilter);
      if (filtered.length && !filtered.some(g => g.id === ui.activeSessionGroupId)) ui.activeSessionGroupId = filtered[0].id;
      renderApp();
    }));
    document.getElementById('btnBarAddGroup')?.addEventListener('click', () => openGroupFormModal(null));
    document.querySelectorAll('[data-hview]').forEach(b => b.addEventListener('click', () => {
      ui.homeView = b.getAttribute('data-hview'); renderApp();
    }));
    document.getElementById('btnRushAddStu')?.addEventListener('click', () => openStudentFormModal(null));
    document.getElementById('btnRushBulkImport')?.addEventListener('click', () => openBulkImportModal());
    document.getElementById('btnEmptyAddGroup')?.addEventListener('click', () => openGroupFormModal(null));
    document.getElementById('btnToggleExpress')?.addEventListener('click', () => {
      if (!isOwner()) return showToast('تبديل التحصيل بلمسة للمدرس فقط');
      ui.expressCollect = !ui.expressCollect;
      try { localStorage.setItem('mutabaat_express_collect', ui.expressCollect ? '1' : '0'); } catch (e) {}
      showToast(ui.expressCollect ? '⚡ تم تفعيل التحصيل الفوري بلمسة واحدة' : 'تم التحويل للتحصيل بنافذة تأكيد');
      renderApp();
    });
    document.getElementById('btnAddBooklet')?.addEventListener('click', () => openBookletFormModal(null));
    document.getElementById('btnEditBooklet')?.addEventListener('click', () => openBookletFormModal(ui.activeBookletId));
    document.getElementById('selActiveBooklet')?.addEventListener('change', (e) => { ui.activeBookletId = e.target.value; renderApp(); });
    const rfInp = document.getElementById('inRushFilter');
    if (rfInp) {
      rfInp.addEventListener('input', (e) => {
        ui.rushFilter = e.target.value;
        const pos = rfInp.selectionStart;
        renderMainShell();
        const ref = document.getElementById('inRushFilter');
        if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
      });
    }
    document.querySelectorAll('[data-open-card]').forEach(b => b.addEventListener('click', () => {
      ui.activeStudentId = b.getAttribute('data-open-card'); ui.homeView = 'card'; renderApp();
    }));
    document.querySelectorAll('[data-rush-att]').forEach(b => b.addEventListener('click', () => {
      const sid = b.getAttribute('data-rush-att');
      const revKey = 'rev:' + (ui.activeRevisionId || 'general');
      const matchAtt = (a) => a.studentId === sid && a.date === date && (
        isRevision ? a.sessionGroupId === revKey : !(a.sessionGroupId || '').startsWith('rev:')
      );
      const curT = getTeacher();
      const ex = curT.attendance.find(a => matchAtt(a) && a.status === 'present');
      if (ex) {
        const stuObj = curT.students.find(x => x.id === sid);
        cancelAttendanceWithUndo(sid, matchAtt, stuObj ? stuObj.name : '');
      } else {
        recordAttendance(sid, date, isRevision ? revKey : sessGid, null, null);
        E.playChime('success', state.muted); showToast('تم تسجيل الحضور ✓'); renderApp();
      }
    }));
    document.querySelectorAll('[data-rush-pay]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-rush-pay'));
      if (!s) return;
      const unpaid = E.getUnpaidMonthsForStudent(t, s, month);
      if (!unpaid.length) {
        const pay = E.getStudentPaymentForMonth(t, s.id, month);
        if (pay) openReceiptModal(pay, s, `اشتراك شهر ${E.formatMonthAr(month)}`);
      } else if (unpaid.length === 1) {
        if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
        if (ui.expressCollect) {
          const p = recordMonthlyPayment(s.id, unpaid[0].month, unpaid[0].fee);
          E.playChime('success', state.muted); renderApp();
          showToast(`✓ تم تحصيل ${unpaid[0].fee} ج.م (${unpaid[0].label}) من ${s.name}`, p ? () => {
            const cur = getTeacher();
            cur.payments = (cur.payments || []).filter(x => x.id !== p.id);
            saveState(); renderApp(); showToast('تم التراجع عن التحصيل ↩');
          } : null);
        } else {
          openCollectPaymentModal({
            type: 'monthly', student: s, defaultAmount: unpaid[0].fee, defaultMonth: unpaid[0].month,
            title: `تحصيل اشتراك — ${unpaid[0].label}`, badge: 'اشتراك شهري',
            onConfirm: (amt, chosenMonth, showRec) => {
              const p = recordMonthlyPayment(s.id, chosenMonth, amt);
              E.playChime('success', state.muted); renderApp();
              if (showRec && p) openReceiptModal(p, s, `اشتراك شهر ${E.formatMonthAr(chosenMonth)}`);
            }
          });
        }
      } else {
        openChooseMonthPayModal(s, unpaid);
      }
    }));
    document.querySelectorAll('[data-rush-bk]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-rush-bk'));
      const bk = t.booklets.find(x => x.id === ui.activeBookletId);
      if (!s || !bk) return;
      const ex = E.getStudentBookletPayment(t, s.id, bk.id);
      if (ex) { openReceiptModal(ex, s, `مذكرة: ${bk.title}`); return; }
      if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
      if (ui.expressCollect) {
        const bp = { id: 'bp_' + Date.now(), serial: E.generateReceiptSerial(t, TODAY), studentId: s.id, bookletId: bk.id, amount: Number(bk.price) || 0, month: bk.month || ui.paymentsMonth || THIS_MONTH, paidAt: TODAY, recordedBy: currentActorName() };
        t.bookletPayments.push(bp);
        saveState(); E.playChime('success', state.muted); renderApp();
        showToast(`✓ استلم ${s.name} — ${bk.title}${Number(bk.price) > 0 ? ` (${bk.price} ج.م)` : ''}`, () => {
          const cur = getTeacher();
          cur.bookletPayments = (cur.bookletPayments || []).filter(x => x.id !== bp.id);
          saveState(); renderApp(); showToast('تم التراجع عن تسليم المذكرة ↩');
        });
      } else {
        openCollectPaymentModal({
          type: 'booklet', student: s, defaultAmount: Number(bk.price) || 0, defaultMonth: bk.month || ui.paymentsMonth || THIS_MONTH,
          title: `مذكرة: ${bk.title}`, badge: Number(bk.price) > 0 ? 'مذكرة مدفوعة' : 'استلام مجاني',
          onConfirm: (amt, chosenMonth, showRec) => {
            const bp = { id: 'bp_' + Date.now(), serial: E.generateReceiptSerial(t, TODAY), studentId: s.id, bookletId: bk.id, amount: amt, month: chosenMonth, paidAt: TODAY, recordedBy: currentActorName() };
            t.bookletPayments.push(bp);
            saveState(); E.playChime('success', state.muted); renderApp();
            if (showRec) openReceiptModal(bp, s, `مذكرة: ${bk.title}`);
          }
        });
      }
    }));
    document.querySelectorAll('[data-rush-wa]').forEach(b => b.addEventListener('click', () => sendPresentWA(b.getAttribute('data-rush-wa'))));
    document.querySelectorAll('[data-quick-fee]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      openQuickFeeModal(b.getAttribute('data-quick-fee'));
    }));

    document.querySelectorAll('[data-sessgrp]').forEach(b => b.addEventListener('click', () => {
      ui.activeSessionGroupId = b.getAttribute('data-sessgrp');
      ui.activeStudentId = null;
      renderApp();
    }));
    document.getElementById('inExtraTitle')?.addEventListener('change', (e) => {
      ui.extraSessionTitle = e.target.value.trim() || 'حصة إضافية';
      renderApp();
    });
    document.getElementById('inExtraFee')?.addEventListener('change', (e) => {
      ui.extraSessionFee = Math.max(0, Number(e.target.value) || 0);
      renderApp();
    });
    document.getElementById('selActiveRevision')?.addEventListener('change', (e) => {
      ui.activeRevisionId = e.target.value;
      renderApp();
    });
    document.getElementById('btnAddRevision')?.addEventListener('click', () => openRevisionFormModal(null));
    document.getElementById('btnEditRevision')?.addEventListener('click', () => openRevisionFormModal(ui.activeRevisionId));
    document.getElementById('btnDelRevision')?.addEventListener('click', () => {
      const rv = t.revisions.find(r => r.id === ui.activeRevisionId);
      if (!rv) return;
      openConfirmModal(`حذف ${rv.title}؟`, 'سيتم حذف المراجعة من القائمة.', () => {
        t.revisions = t.revisions.filter(r => r.id !== rv.id);
        ui.activeRevisionId = t.revisions[0] ? t.revisions[0].id : '';
        saveState(); showToast('تم حذف المراجعة'); renderApp();
      });
    });
    document.querySelectorAll('[data-rush-rev]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-rush-rev'));
      const rv = t.revisions.find(r => r.id === ui.activeRevisionId);
      if (!s || !rv) return;
      const ex = E.getStudentRevisionPayment(t, s.id, rv.id);
      if (ex) { openReceiptModal(ex, s, `مراجعة: ${rv.title}`); return; }
      if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
      if (ui.expressCollect) {
        const rp = { id: 'rp_' + Date.now(), serial: E.generateReceiptSerial(t, TODAY), studentId: s.id, revisionId: rv.id, amount: Number(rv.fee) || 0, paidAt: TODAY, recordedBy: currentActorName() };
        t.revisionPayments.push(rp);
        saveState(); E.playChime('success', state.muted); renderApp();
        showToast(`✓ تحصيل مراجعة ${rv.title} (${Number(rv.fee) || 0} ج.م) من ${s.name}`, () => {
          const cur = getTeacher();
          cur.revisionPayments = (cur.revisionPayments || []).filter(x => x.id !== rp.id);
          saveState(); renderApp(); showToast('تم التراجع عن تحصيل المراجعة ↩');
        });
      } else {
        openCollectPaymentModal({
          type: 'revision', student: s, defaultAmount: Number(rv.fee) || 0, defaultMonth: (rv.date || TODAY).slice(0, 7),
          title: `مراجعة: ${rv.title}`, badge: 'حصة مراجعة مستقلة',
          onConfirm: (amt, chosenMonth, showRec) => {
            const rp = { id: 'rp_' + Date.now(), serial: E.generateReceiptSerial(t, TODAY), studentId: s.id, revisionId: rv.id, amount: amt, paidAt: chosenMonth === TODAY.slice(0,7) ? TODAY : `${chosenMonth}-01`, recordedBy: currentActorName() };
            t.revisionPayments.push(rp);
            saveState(); E.playChime('success', state.muted); renderApp();
            if (showRec) openReceiptModal(rp, s, `مراجعة: ${rv.title}`);
          }
        });
      }
    }));
    document.getElementById('revGuestForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const rv = t.revisions.find(r => r.id === ui.activeRevisionId);
      if (!rv) return;
      const gName = (document.getElementById('inRevGuestName')?.value || '').trim();
      if (!gName) return;
      const rawPh = (document.getElementById('inRevGuestPhone')?.value || '').trim();
      const gPhone = rawPh ? E.normalizePhone(rawPh) : '';
      const gFee = Math.max(0, Number(document.getElementById('inRevGuestFee')?.value) || 0);
      if (gFee > 0 && !can('pay')) return showToast('التحصيل مش من صلاحياتك');
      const gid = 'rg_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      const pid = 'rp_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      const guest = { id: gid, revisionId: rv.id, name: gName, phone: gPhone, date, amount: gFee, paymentId: pid, recordedBy: currentActorName() };
      const rp = { id: pid, serial: E.generateReceiptSerial(t, TODAY), studentId: gid, guestName: gName, isGuest: true, revisionId: rv.id, amount: gFee, paidAt: date, recordedBy: currentActorName() };
      t.revisionGuests.push(guest);
      t.revisionPayments.push(rp);
      saveState(); E.playChime('success', state.muted);
      showToast(`تم تسجيل ${gName} في المراجعة ✓`);
      renderApp();
      setTimeout(() => document.getElementById('inRevGuestName')?.focus(), 40);
    });
    document.querySelectorAll('[data-rev-guest-rec]').forEach(b => b.addEventListener('click', () => {
      const g = (t.revisionGuests || []).find(x => x.id === b.getAttribute('data-rev-guest-rec'));
      const rv = t.revisions.find(r => r.id === ui.activeRevisionId);
      if (!g || !rv) return;
      const rp = (t.revisionPayments || []).find(p => p.id === g.paymentId || (p.studentId === g.id && p.revisionId === rv.id));
      if (!rp) return;
      openReceiptModal(rp, { id: g.id, name: g.name + ' (ضيف مراجعة)', code: 'ضيف', parentPhone: g.phone || '' }, `مراجعة: ${rv.title}`);
    }));
    document.querySelectorAll('[data-rev-guest-wa]').forEach(b => b.addEventListener('click', () => {
      const g = (t.revisionGuests || []).find(x => x.id === b.getAttribute('data-rev-guest-wa'));
      const rv = t.revisions.find(r => r.id === ui.activeRevisionId);
      if (!g || !rv || !g.phone) return;
      const txt = `السلام عليكم ولي أمر الطالب/ة ${g.name}، نؤكد حضور حصة (${rv.title})${Number(g.amount) > 0 ? ` وسداد رسوم المراجعة (${g.amount} ج.م)` : ''} بتاريخ ${E.formatDateAr(g.date || date)}. — ${t.name}`;
      window.open(E.buildWhatsAppUrl(g.phone, txt), '_blank', 'noopener');
    }));
    document.querySelectorAll('[data-rev-guest-del]').forEach(b => b.addEventListener('click', () => {
      const gid = b.getAttribute('data-rev-guest-del');
      const g = (t.revisionGuests || []).find(x => x.id === gid);
      if (!g) return;
      openConfirmModal(`حذف ${g.name}؟`, 'سيتم حذف تسجيل الضيف وإيصاله من هذه المراجعة.', () => {
        t.revisionGuests = (t.revisionGuests || []).filter(x => x.id !== gid);
        t.revisionPayments = (t.revisionPayments || []).filter(p => p.id !== g.paymentId && p.studentId !== gid);
        saveState(); showToast('تم حذف تسجيل الضيف'); renderApp();
      });
    }));
    document.querySelectorAll('[data-rush-extra]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-rush-extra'));
      if (!s) return;
      const ex = E.getStudentExtraPayment(t, s.id, date);
      if (ex) { openReceiptModal(ex, s, ex.title || ui.extraSessionTitle); return; }
      if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
      if (ui.expressCollect) {
        const ep = { id: 'ep_' + Date.now(), serial: E.generateReceiptSerial(t, TODAY), studentId: s.id, date, amount: Number(ui.extraSessionFee) || 0, title: ui.extraSessionTitle, paidAt: TODAY, recordedBy: currentActorName() };
        t.extraPayments.push(ep);
        saveState(); E.playChime('success', state.muted); renderApp();
        showToast(`✓ تحصيل إضافية (${Number(ui.extraSessionFee) || 0} ج.م) من ${s.name}`, () => {
          const cur = getTeacher();
          cur.extraPayments = (cur.extraPayments || []).filter(x => x.id !== ep.id);
          saveState(); renderApp(); showToast('تم التراجع عن تحصيل الإضافية ↩');
        });
      } else {
        openCollectPaymentModal({
          type: 'extra', student: s, defaultAmount: Number(ui.extraSessionFee) || 0, defaultMonth: date.slice(0, 7),
          title: `حصة إضافية: ${ui.extraSessionTitle}`, badge: 'حصة إضافية',
          onConfirm: (amt, chosenMonth, showRec) => {
            const ep = { id: 'ep_' + Date.now(), serial: E.generateReceiptSerial(t, TODAY), studentId: s.id, date, amount: amt, title: ui.extraSessionTitle, paidAt: TODAY, recordedBy: currentActorName() };
            t.extraPayments.push(ep);
            saveState(); E.playChime('success', state.muted); renderApp();
            if (showRec) openReceiptModal(ep, s, ep.title);
          }
        });
      }
    }));
    document.getElementById('bentoDatePick')?.addEventListener('change', (e) => { ui.activeDate = e.target.value || TODAY; renderApp(); });
    document.querySelectorAll('[data-bpick]').forEach(b => b.addEventListener('click', () => { ui.activeStudentId = b.getAttribute('data-bpick'); renderApp(); }));

    document.getElementById('btnToggleVerifyPhone')?.addEventListener('click', () => {
      if (!active) return;
      active.parentVerified = !active.parentVerified;
      saveState();
      showToast(active.parentVerified ? `تم توثيق رقم ولي أمر ${active.name} ✓` : 'تم إلغاء علامة التوثيق');
      renderApp();
    });

    document.getElementById('btnHeroAttend')?.addEventListener('click', () => {
      if (!active) return;
      const sc = (document.getElementById('heroGradeScore')?.value || '').trim();
      const mx = (document.getElementById('heroGradeMax')?.value || '').trim();
      const makeup = E.isMakeupAttendance(active, sessGid);
      recordAttendance(active.id, date, sessGid, sc, mx);
      E.playChime('success', state.muted);
      showToast(makeup ? `تم تسجيل حضور تعويض لـ ${active.name} ✓` : `تم تسجيل حضور ${active.name} ✓`);
      renderApp();
    });

    document.getElementById('btnUndoAttend')?.addEventListener('click', () => {
      if (!active) return;
      t.attendance = t.attendance.filter(a => !(a.studentId === active.id && a.date === date));
      saveState();
      showToast(`تم إلغاء تحضير ${active.name}`);
      renderApp();
    });

    document.getElementById('btnHeroPayOrRec')?.addEventListener('click', () => {
      if (!active) return;
      const unpaid = E.getUnpaidMonthsForStudent(t, active, month);
      if (!unpaid.length) {
        const pay = E.getStudentPaymentForMonth(t, active.id, month);
        if (pay) openReceiptModal(pay, active, `اشتراك شهر ${E.formatMonthAr(month)}`);
      } else if (unpaid.length === 1) {
        const p = recordMonthlyPayment(active.id, unpaid[0].month, unpaid[0].fee);
        E.playChime('success', state.muted); renderApp();
        openReceiptModal(p, active, `اشتراك شهر ${unpaid[0].label}`);
      } else {
        openChooseMonthPayModal(active, unpaid);
      }
    });

    document.getElementById('btnHeroExtraPay')?.addEventListener('click', () => {
      if (!active || ui.extraSessionFee <= 0) return;
      const existing = t.extraPayments.find(ep => ep.studentId === active.id && ep.date === date);
      if (existing) {
        openReceiptModal(existing, active, existing.title || ui.extraSessionTitle);
        return;
      }
      const ep = {
        id: 'ep_' + Date.now(), serial: E.generateReceiptSerial(t, TODAY),
        studentId: active.id, date, amount: ui.extraSessionFee,
        title: ui.extraSessionTitle, paidAt: TODAY, recordedBy: currentActorName()
      };
      if (can('pay')) t.extraPayments.push(ep);
      saveState(); E.playChime('success', state.muted); renderApp();
      openReceiptModal(ep, active, ep.title);
    });

    document.getElementById('btnHeroWa')?.addEventListener('click', () => { if (active) sendPresentWA(active.id); });
    document.getElementById('btnHeroReport')?.addEventListener('click', () => { if (active) openParentReportModal(active.id); });
    document.getElementById('btnBentoAddStu')?.addEventListener('click', () => openStudentFormModal(null));
    document.getElementById('btnBentoBatchA4')?.addEventListener('click', openBatchPrintModal);
    document.getElementById('btnBentoNewExam')?.addEventListener('click', () => openExamFormModal());
    document.getElementById('btnBentoExcel')?.addEventListener('click', exportCsvReport);
    document.getElementById('btnBentoExamsGo')?.addEventListener('click', () => { ui.tab = 'exams'; renderApp(); });

    document.getElementById('btnQueueNext')?.addEventListener('click', () => {
      const next = E.getSessionAbsents(t, date, sessGid).find(s => !(t.absentNotified && t.absentNotified[`${date}_${s.id}`]));
      if (next) sendAbsentWA(next.id);
    });
    document.querySelectorAll('[data-abs-wa]').forEach(b => b.addEventListener('click', () => sendAbsentWA(b.getAttribute('data-abs-wa'))));
  }

  /* ==========================================================================
     TAB 2: COMPREHENSIVE & BI-WEEKLY EXAMS (الامتحانات الشاملة)
     ========================================================================== */
  function renderExamsView() {
    const t = getTeacher();
    const exams = t.exams.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const activeExam = (ui.selectedExamId && t.exams.find(e => e.id === ui.selectedExamId)) || exams[0] || null;
    if (activeExam) ui.selectedExamId = activeExam.id;
    const stats = activeExam ? E.getExamStats(t, activeExam.id) : null;
    const exf = (ui.examsSearch || '').trim().toLowerCase();
    const targetStudents = activeExam
      ? t.students.filter(s => {
          const hasScore = activeExam.scores && activeExam.scores[s.id] != null && activeExam.scores[s.id] !== '';
          if (s.archived && !hasScore) return false;
          const inGrp = !activeExam.groupId || activeExam.groupId === 'all' || s.groupId === activeExam.groupId;
          if (!inGrp) return false;
          if (!exf) return true;
          return (s.name || '').toLowerCase().includes(exf) || (s.code || '').toLowerCase().includes(exf) || (s.parentPhone || '').includes(exf) || (s.phone || '').includes(exf);
        })
      : [];

    return `
      <div class="two-pane">
        <section class="b-tile">
          <div class="section-head">
            <h2 class="section-title">الامتحانات الشاملة (${exams.length})</h2>
            <button type="button" class="btn btn-primary btn-sm" id="btnCreateExam">${ICONS.plus}<span>امتحان جديد</span></button>
          </div>
          <div class="list-stack">
            ${exams.map(ex => {
              const st = E.getExamStats(t, ex.id);
              const g = ex.groupId && ex.groupId !== 'all' ? E.getGroupById(t, ex.groupId) : null;
              return `
                <div class="item-row ${activeExam && activeExam.id === ex.id ? 'selected' : ''}" data-sel-exam="${ex.id}" style="cursor:pointer;">
                  <div class="item-info">
                    <div class="item-name">${E.escHtml(ex.title)}</div>
                    <div class="item-meta">
                      <span>${E.formatDateAr(ex.date)}</span>
                      <span>من ${ex.maxScore}</span>
                      <span>${g ? E.escHtml(g.name) : 'كل المجموعات'}</span>
                      <span>رُصد ${st.gradedCount}</span>
                    </div>
                  </div>
                </div>
              `;
            }).join('') || `<div class="empty-state">اضغط «امتحان جديد» لإنشاء أول امتحان شامل أو نصف شهري.</div>`}
          </div>
        </section>

        <section class="b-tile">
          ${activeExam ? `
            <div class="section-head">
              <div>
                <h2 class="section-title">${E.escHtml(activeExam.title)}</h2>
                <div style="font-size:12px; color:var(--text-muted);">التاريخ: ${E.formatDateAr(activeExam.date)} • الدرجة العظمى: ${activeExam.maxScore} • المتوسط: ${stats.avg}</div>
              </div>
              ${isOwner() ? `<button type="button" class="btn btn-danger-outline btn-sm" id="btnDelExam">حذف</button>` : ''}
            </div>

            ${stats.topStudents.length ? `
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px; padding:10px 12px; border-radius:14px; background:var(--bg);">
                <span style="font-size:12px; font-weight:900; color:var(--text-muted); align-self:center;">أوائل الامتحان:</span>
                ${stats.topStudents.map((ts, i) => `
                  <span style="display:inline-flex; align-items:center; gap:6px; background:var(--surface); border:1px solid var(--border); padding:4px 10px; border-radius:999px; font-size:12px; font-weight:800;">
                    <span class="rank-badge">${i + 1}</span>
                    <span>${E.escHtml(ts.name.split(' ')[0])} (${ts.score}/${activeExam.maxScore})</span>
                  </span>
                `).join('')}
              </div>
            ` : ''}

            <input type="text" id="inExamsSearch" class="input" value="${E.escHtml(ui.examsSearch)}" placeholder="بحث سريع بالاسم أو الكود أو رقم التليفون..." style="margin-bottom:10px; min-height:40px;" />
            <div class="list-stack">
              ${targetStudents.map(s => {
                const sc = activeExam.scores && activeExam.scores[s.id] != null ? activeExam.scores[s.id] : '';
                const hasScore = sc !== '' && !isNaN(Number(sc));
                const pct = hasScore && activeExam.maxScore > 0 ? Math.round((Number(sc) / activeExam.maxScore) * 100) : null;
                return `
                  <div class="item-row ${ui.activeStudentId === s.id ? 'selected' : ''}">
                    <div class="item-info">
                      <div class="item-name"><span class="code-tag" style="margin-inline-end:6px;"><bdi>#${E.escHtml(s.code)}</bdi></span>${E.escHtml(s.name)}</div>
                      <div class="item-meta">
                        <span>${hasScore ? `النسبة: ${pct}%` : 'لم تُرصد بعد'}</span>
                      </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <input type="number" class="exam-score-input" data-ex-score="${s.id}" value="${E.escHtml(sc)}" min="0" max="${activeExam.maxScore}" step="0.5" placeholder="الدرجة" />
                      <button type="button" class="btn btn-whatsapp btn-sm" data-ex-wa="${s.id}" ${hasScore ? '' : 'disabled style="opacity:0.45;"'}>${ICONS.whatsapp}</button>
                    </div>
                  </div>
                `;
              }).join('') || `<div class="empty-state">لا يوجد طلاب في نطاق هذا الامتحان.</div>`}
            </div>
          ` : `<div class="empty-state">اختر امتحاناً من القائمة أو أنشئ امتحاناً جديداً.</div>`}
        </section>
      </div>
    `;
  }

  function bindExamsEvents() {
    const t = getTeacher();
    const activeExam = t.exams.find(e => e.id === ui.selectedExamId);
    document.getElementById('btnCreateExam')?.addEventListener('click', openExamFormModal);
    document.getElementById('inExamsSearch')?.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      ui.examsSearch = e.target.value;
      renderApp();
      const el = document.getElementById('inExamsSearch');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    });
    document.querySelectorAll('[data-sel-exam]').forEach(r => r.addEventListener('click', () => {
      ui.selectedExamId = r.getAttribute('data-sel-exam'); renderApp();
    }));
    document.querySelectorAll('[data-ex-score]').forEach(inp => inp.addEventListener('change', (e) => {
      if (!activeExam) return;
      const sid = inp.getAttribute('data-ex-score');
      const v = e.target.value.trim();
      activeExam.scores = activeExam.scores || {};
      if (v === '') delete activeExam.scores[sid];
      else if (Number(v) >= 0 && Number(v) <= activeExam.maxScore) activeExam.scores[sid] = Number(v);
      else { e.target.value = ''; return showToast(`الدرجة من 0 إلى ${activeExam.maxScore}`); }
      saveState(); showToast('تم حفظ الدرجة ✓');
      const wa = document.querySelector(`[data-ex-wa="${sid}"]`); wa.disabled = v === ''; wa.style.opacity = v === '' ? .45 : 1;
    }));
    document.querySelectorAll('[data-ex-wa]').forEach(b => b.addEventListener('click', () => {
      if (!activeExam) return;
      const sid = b.getAttribute('data-ex-wa');
      const s = t.students.find(x => x.id === sid);
      if (!s || activeExam.scores[sid] == null) return;
      const score = Number(activeExam.scores[sid]);
      const pct = activeExam.maxScore > 0 ? Math.round((score / activeExam.maxScore) * 100) : 0;
      const prev = E.getPreviousExamScore(t, sid, activeExam.id);
      const prevLine = prev ? `\n(الامتحان السابق «${prev.title}»: ${prev.score} من ${prev.maxScore})` : '';
      const msg = E.renderTemplate(t.templates.exam, {
        student: s.name, subject: t.subject, teacher: t.name,
        exam: activeExam.title, score, max: activeExam.maxScore, pct, prev: prevLine
      });
      openWA(s.parentPhone, msg);
    }));
    document.getElementById('btnDelExam')?.addEventListener('click', () => {
      if (!isOwner() || !activeExam) return;
      openConfirmModal(`حذف ${activeExam.title}؟`, 'سيتم حذف درجات هذا الامتحان نهائياً.', () => {
        t.exams = t.exams.filter(e => e.id !== activeExam.id);
        ui.selectedExamId = null;
        saveState(); showToast('تم حذف الامتحان'); renderApp();
      });
    });
  }

  /* ==========================================================================
     TAB 3: STUDENTS & GROUPS (Clean Monthly Groups Only + Transfer + Verified Phone)
     ========================================================================== */
  function renderStudentsView() {
    const t = getTeacher();
    const activeCount = t.students.filter(s => !s.archived).length;
    const archivedCount = t.students.filter(s => s.archived).length;
    if (ui.studentsSubTab === 'groups') {
      return `
        <div class="seg-tabs">
          <button type="button" class="seg-btn" data-ssub="students">الطلاب (${activeCount})</button>
          <button type="button" class="seg-btn active" data-ssub="groups">المجموعات (${t.groups.length})</button>
          <button type="button" class="seg-btn" data-ssub="archived">📦 الأرشيف (${archivedCount})</button>
        </div>
        <section class="b-tile">
          <div class="section-head">
            <h2 class="section-title">المجموعات والأسعار الشهرية</h2>
            ${isOwner() ? `<button type="button" class="btn btn-primary btn-sm" id="btnAddGroup">${ICONS.plus}<span>مجموعة جديدة</span></button>` : ''}
          </div>
          <div class="list-stack">
            ${t.groups.map((g, idx) => {
              const cnt = t.students.filter(s => s.groupId === g.id && !s.archived).length;
              return `
                <div class="item-row">
                  <div class="item-info">
                    <div class="item-name">${E.escHtml(g.name)}</div>
                    <div class="item-meta"><span>${E.escHtml(g.grade || '')}</span><span>${cnt} طالب</span><span>${g.monthlyFee} ج.م/شهر</span></div>
                  </div>
                  <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                    ${isOwner() && t.groups.length > 1 ? `
                      <button type="button" class="btn btn-outline btn-sm" data-move-grp="${g.id}" data-dir="-1" title="تحريك لأعلى" style="min-width:34px; padding:4px 8px;${idx === 0 ? ' opacity:0.35;' : ''}" ${idx === 0 ? 'disabled' : ''}>▲</button>
                      <button type="button" class="btn btn-outline btn-sm" data-move-grp="${g.id}" data-dir="1" title="تحريك لأسفل" style="min-width:34px; padding:4px 8px;${idx === t.groups.length - 1 ? ' opacity:0.35;' : ''}" ${idx === t.groups.length - 1 ? 'disabled' : ''}>▼</button>
                    ` : ''}
                    ${can('stu') ? `<button type="button" class="btn btn-outline btn-sm" data-edit-group="${g.id}">تعديل</button>` : ''}
                    ${isOwner() ? `<button type="button" class="btn btn-danger-outline btn-sm" data-del-group="${g.id}">حذف</button>` : ''}
                  </div>
                </div>
              `;
            }).join('') || `<div class="empty-state">لا توجد مجموعات بعد.</div>`}
          </div>
        </section>
      `;
    }

    const isArchView = ui.studentsSubTab === 'archived';
    const baseStudents = t.students.filter(s => isArchView ? !!s.archived : !s.archived);
    const list = baseStudents.filter(s => ui.studentsGroupFilter === 'all' || s.groupId === ui.studentsGroupFilter);
    const sel = list.find(s => s.id === ui.selectedStudentId) || list[0] || null;
    if (sel) ui.selectedStudentId = sel.id;

    return `
      <div class="seg-tabs">
        <button type="button" class="seg-btn ${!isArchView ? 'active' : ''}" data-ssub="students">الطلاب (${activeCount})</button>
        <button type="button" class="seg-btn" data-ssub="groups">المجموعات (${t.groups.length})</button>
        <button type="button" class="seg-btn ${isArchView ? 'active' : ''}" data-ssub="archived">📦 الأرشيف (${archivedCount})</button>
      </div>
      ${(() => {
        const b = t.lastImportBatch;
        if (!b || !b.id) return '';
        const remCnt = t.students.filter(x => x.importBatchId === b.id).length;
        if (!remCnt) return '';
        const canUndoBatch = isOwner() || (can('stu') && b.by === currentActorName() && b.at === TODAY);
        if (!canUndoBatch) return '';
        return `<div class="undo-batch-bar">
          <div>
            <strong>آخر استيراد جماعي (${remCnt} طالب)</strong>
            <span>المجموعة: ${E.escHtml(b.groupName || '')} • بواسطة: ${E.escHtml(b.by || '')} (${E.escHtml(b.at || '')})</span>
          </div>
          <button type="button" class="btn btn-danger-outline btn-sm" id="btnUndoLastImport">↩ تراجع وحذف الدفعة</button>
        </div>`;
      })()}

      <div class="two-pane">
        <section class="b-tile">
          <div class="section-head">
            <h2 class="section-title">الطلاب</h2>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" id="btnStuBatchA4">${ICONS.printer}<span>A4</span></button>
              <button type="button" class="btn btn-outline btn-sm" id="btnStudentsBulkImport">${ICONS.download}<span>استيراد إكسيل</span></button>
              <button type="button" class="btn btn-primary btn-sm" id="btnAddStudent">${ICONS.plus}<span>طالب</span></button>
            </div>
          </div>
          <div class="chips-row" style="margin-bottom:10px;">
            <button type="button" class="chip ${ui.studentsGroupFilter === 'all' ? 'active' : ''}" data-sgroup="all">الكل</button>
            ${t.groups.map(g => `<button type="button" class="chip ${ui.studentsGroupFilter === g.id ? 'active' : ''}" data-sgroup="${g.id}">${E.escHtml(g.name)}</button>`).join('')}
          </div>
          <div class="list-stack">
            ${list.map(s => {
              const grp = E.getGroupById(t, s.groupId);
              return `
                <div class="item-row ${sel && sel.id === s.id ? 'selected' : ''}" data-sel-stu="${s.id}" style="cursor:pointer;">
                  <div class="item-info">
                    <div class="item-name"><span class="code-tag" style="margin-inline-end:6px;"><bdi>#${E.escHtml(s.code)}</bdi></span>${E.escHtml(s.name)}</div>
                    <div class="item-meta">
                      <span>${E.escHtml(grp ? grp.name : '')}</span>
                      <span><bdi>${E.escHtml(s.parentPhone)}</bdi> ${s.parentVerified ? '✓' : '⚠'}</span>
                    </div>
                  </div>
                </div>
              `;
            }).join('') || `<div class="empty-state">لا يوجد طلاب في هذه المجموعة.</div>`}
          </div>
        </section>

        <section class="b-tile">
          ${sel ? `
            <div class="section-head">
              <h2 class="section-title">الكارنيه المزدوج (QR + باركود)</h2>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${can('stu') ? `<button type="button" class="btn btn-outline btn-sm" data-transfer-stu="${sel.id}">نقل مجموعة</button><button type="button" class="btn btn-outline btn-sm" data-edit-stu="${sel.id}">تعديل</button>` : ''}
                ${isOwner() ? `<button type="button" class="btn btn-outline btn-sm" data-arch-stu="${sel.id}">${sel.archived ? '↩ إعادة تفعيل' : '📦 أرشفة (منقطع)'}</button><button type="button" class="btn btn-danger-outline btn-sm" data-del-stu="${sel.id}">حذف</button>` : ''}
              </div>
            </div>
            ${buildDualIdCardHtml(t, sel)}
            <div style="display:flex; align-items:center; justify-content:space-between; margin-top:10px; padding:8px 12px; border-radius:12px; background:var(--bg);">
              <span style="font-size:13px; font-weight:700;">ولي الأمر: <bdi>${E.escHtml(sel.parentPhone)}</bdi></span>
              <button type="button" class="badge-verified badge-verified-light ${sel.parentVerified ? 'yes' : 'no'}" data-verify-stu="${sel.id}">
                ${sel.parentVerified ? '✓ رقم موثّق' : 'اضغط لتوثيق الرقم'}
              </button>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
              <button type="button" class="btn btn-primary btn-sm" id="btnPrintA4Profile">${ICONS.printer}<span>طباعة 8 على A4</span></button>
              <button type="button" class="btn btn-whatsapp btn-sm" data-send-code="${sel.id}">${ICONS.whatsapp}<span>إرسال الكود</span></button>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-parent-report="${sel.id}" style="width:100%; margin-top:8px; border-color:var(--primary); color:var(--primary); font-weight:800;">📊 تقرير الطالب الشامل لولي الأمر (واتساب / طباعة)</button>
            ${sel.note ? `<div style="margin-top:10px; padding:10px 12px; background:var(--warning-bg); color:var(--warning); border-radius:12px; font-size:13px; font-weight:700;">ملاحظة: ${E.escHtml(sel.note)}</div>` : ''}
          ` : `<div class="empty-state">اختر طالباً لعرض الكارنيه.</div>`}
        </section>
      </div>
    `;
  }

  function bindStudentsEvents() {
    const t = getTeacher();
    document.querySelectorAll('[data-ssub]').forEach(b => b.addEventListener('click', () => { ui.studentsSubTab = b.getAttribute('data-ssub'); renderApp(); }));
    document.querySelectorAll('[data-sgroup]').forEach(b => b.addEventListener('click', () => { ui.studentsGroupFilter = b.getAttribute('data-sgroup'); renderApp(); }));
    document.querySelectorAll('[data-sel-stu]').forEach(r => r.addEventListener('click', () => { ui.selectedStudentId = r.getAttribute('data-sel-stu'); renderApp(); }));
    document.getElementById('btnAddStudent')?.addEventListener('click', () => openStudentFormModal(null));
    document.getElementById('btnStudentsBulkImport')?.addEventListener('click', () => openBulkImportModal());
    document.getElementById('btnStuBatchA4')?.addEventListener('click', openBatchPrintModal);
    document.getElementById('btnPrintA4Profile')?.addEventListener('click', openBatchPrintModal);
    document.querySelectorAll('[data-transfer-stu]').forEach(b => b.addEventListener('click', () => openTransferStudentModal(b.getAttribute('data-transfer-stu'))));
    document.querySelectorAll('[data-edit-stu]').forEach(b => b.addEventListener('click', () => openStudentFormModal(b.getAttribute('data-edit-stu'))));
    document.querySelectorAll('[data-verify-stu]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-verify-stu'));
      if (!s) return;
      s.parentVerified = !s.parentVerified;
      saveState(); showToast(s.parentVerified ? 'تم توثيق الرقم ✓' : 'تم إلغاء التوثيق'); renderApp();
    }));
    document.querySelectorAll('[data-send-code]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-send-code'));
      if (s) openWA(s.phone || s.parentPhone, `أهلاً يا ${s.name}، كود الحضور الخاص بك مع ${t.name} هو: #${s.code}`);
    }));
    document.querySelectorAll('[data-arch-stu]').forEach(b => b.addEventListener('click', () => {
      if (!isOwner()) return;
      const s = t.students.find(x => x.id === b.getAttribute('data-arch-stu'));
      if (!s) return;
      s.archived = !s.archived;
      s.archivedMonth = s.archived ? THIS_MONTH : '';
      saveState(); showToast(s.archived ? `تمت أرشفة ${s.name} (توقّفت شهوره الجديدة)` : `تمت إعادة تفعيل ${s.name} ✓`); renderApp();
    }));
    document.querySelectorAll('[data-del-stu]').forEach(b => b.addEventListener('click', () => {
      if (!isOwner()) return;
      const sid = b.getAttribute('data-del-stu');
      const s = t.students.find(x => x.id === sid);
      if (!s) return;
      openConfirmModal(`حذف الطالب ${s.name}؟`, 'سيتم حذف الطالب وسجلاته نهائياً.', () => {
        t.students = t.students.filter(x => x.id !== sid);
        t.attendance = t.attendance.filter(a => a.studentId !== sid);
        ui.selectedStudentId = null;
        saveState(); showToast('تم الحذف'); renderApp();
      });
    }));
    document.querySelectorAll('[data-move-grp]').forEach(b => b.addEventListener('click', () => {
      if (!isOwner()) return showToast('ترتيب المجموعات للمدرس فقط');
      const curT = getTeacher();
      const gid = b.getAttribute('data-move-grp');
      const dir = Number(b.getAttribute('data-dir')) || 0;
      const idx = curT.groups.findIndex(x => x.id === gid);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= curT.groups.length) return;
      const moved = curT.groups.splice(idx, 1)[0];
      curT.groups.splice(target, 0, moved);
      curT.groups.forEach((g, i) => { g.sortOrder = i; });
      saveState(); renderApp();
    }));
    document.getElementById('btnAddGroup')?.addEventListener('click', () => openGroupFormModal(null));
    document.querySelectorAll('[data-edit-group]').forEach(b => b.addEventListener('click', () => openGroupFormModal(b.getAttribute('data-edit-group'))));
    document.querySelectorAll('[data-del-group]').forEach(b => b.addEventListener('click', () => {
      if (!isOwner()) return;
      const gid = b.getAttribute('data-del-group');
      const grp = E.getGroupById(t, gid);
      if (t.students.some(s => s.groupId === gid && !s.archived)) return showToast('انقل طلاب المجموعة النشطين أولاً');
      openConfirmModal(`حذف مجموعة ${grp ? grp.name : ''}؟`, 'سيتم حذف المجموعة نهائياً من القائمة.', () => {
        t.groups = t.groups.filter(g => g.id !== gid);
        saveState(); showToast('تم حذف المجموعة ✓'); renderApp();
      });
    }));
  }

  /* ==========================================================================
     TAB 4: PAYMENTS & RECEIPTS (Clean Monthly + Cumulative Arrears + Extra)
     ========================================================================== */
  function renderPaymentsView() {
    const t = getTeacher();
    const canSeeRev = can('rev');
    const m = ui.paymentsMonth;
    const ms = E.computeMonthlySummary(t, m, 'all');
    const pq = (ui.paymentsSearch || '').trim().toLowerCase();
    const list = t.students.filter(s => {
      const paid = !!E.getStudentPaymentForMonth(t, s.id, m);
      if (s.archived && !paid) return false;
      if (!paid && s.joinedMonth > m) return false;
      if (ui.paymentsFilter === 'paid' && !paid) return false;
      if (ui.paymentsFilter === 'unpaid' && paid) return false;
      if (!pq) return true;
      return (s.name || '').toLowerCase().includes(pq) || (s.code || '').toLowerCase().includes(pq) || (s.parentPhone || '').includes(pq) || (s.phone || '').includes(pq);
    });
    const groupRows = t.groups.map(g => {
      const allGStus = t.students.filter(s => s.groupId === g.id);
      const allGIds = new Set(allGStus.map(s => s.id));
      const gPays = t.payments.filter(p => p.month === m && allGIds.has(p.studentId));
      const paidIds = new Set(gPays.map(p => p.studentId));
      const activeGStus = allGStus.filter(s => !s.archived || paidIds.has(s.id));
      const subTotal = gPays.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
      const bkTotal = (t.bookletPayments || [])
        .filter(bp => allGIds.has(bp.studentId) && ((bp.month || (bp.paidAt || '').slice(0, 7)) === m))
        .reduce((acc, bp) => acc + (Number(bp.amount) || 0), 0);
      return { name: g.name, count: activeGStus.length, paid: paidIds.size, unpaid: Math.max(0, activeGStus.length - paidIds.size), subTotal, bkTotal, total: subTotal + bkTotal };
    });
    const grandSub = groupRows.reduce((a, r) => a + r.subTotal, 0);
    const grandBk = groupRows.reduce((a, r) => a + r.bkTotal, 0);
    const grandAll = grandSub + grandBk;

    return `
      <section class="b-tile" style="margin-bottom:14px;">
        <div class="section-head">
          <div>
            <h2 class="section-title">اشتراكات شهر ${E.formatMonthAr(m)}</h2>
            <div style="font-size:13px; color:var(--text-muted);">
              ${canSeeRev ? `اشتراكات: ${ms.collected} ج.م${ms.bookletsCollected ? ` + مذكرات: ${ms.bookletsCollected} ج.م` : ''}${ms.revisionCollected ? ` + مراجعات: ${ms.revisionCollected} ج.م` : ''}${ms.extraCollected ? ` + إضافية: ${ms.extraCollected} ج.م` : ''} • الإجمالي: ${ms.totalCollected} ج.م` : `دفع ${ms.paidCount} من ${ms.totalStudents} (${ms.rate}%)`}
            </div>
          </div>
          <input type="month" id="inputPayMonth" class="input" value="${E.escHtml(m)}" style="width:auto; min-height:42px; padding:6px 12px;" />
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${canSeeRev ? `<button type="button" class="btn btn-outline btn-sm" id="btnDailyCashbox">💵 تقفيل اليومية</button>` : ''}
            ${isOwner() ? `<button type="button" class="btn btn-outline btn-sm" id="btnMonthPrices">🏷 تسعير شهور المراجعة</button>` : ''}
            <button type="button" class="btn btn-primary btn-sm" id="btnLate">📋 المتأخرين</button>
          </div>
        </div>
        ${groupRows.length ? `
          <div class="group-report-wrap">
            <table class="group-report-table">
              <thead>
                <tr>
                  <th>المجموعة</th>
                  <th>الطلاب</th>
                  <th>دفع</th>
                  <th>متأخر</th>
                  ${canSeeRev ? '<th>الاشتراكات</th><th>المذكرات</th><th>الإجمالي</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${groupRows.map(r => `
                  <tr>
                    <td style="font-weight:800;">${E.escHtml(r.name)}</td>
                    <td>${r.count}</td>
                    <td style="color:var(--success); font-weight:800;">${r.paid}</td>
                    <td style="color:${r.unpaid ? 'var(--danger)' : 'var(--text-muted)'}; font-weight:800;">${r.unpaid}</td>
                    ${canSeeRev ? `<td>${r.subTotal} ج.م</td><td>${r.bkTotal} ج.م</td><td style="font-weight:900;">${r.total} ج.م</td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
              ${canSeeRev ? `
                <tfoot>
                  <tr>
                    <td colspan="4">إجمالي شهر ${E.formatMonthAr(m)}</td>
                    <td>${grandSub} ج.م</td>
                    <td>${grandBk} ج.م</td>
                    <td>${grandAll} ج.م</td>
                  </tr>
                </tfoot>
              ` : ''}
            </table>
          </div>
        ` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:space-between; margin-bottom:12px;">
          <div class="chips-row">
            <button type="button" class="chip ${ui.paymentsFilter === 'all' ? 'active' : ''}" data-pfilt="all">الكل (${ms.totalStudents})</button>
            <button type="button" class="chip ${ui.paymentsFilter === 'paid' ? 'active' : ''}" data-pfilt="paid">دفع (${ms.paidCount})</button>
            <button type="button" class="chip ${ui.paymentsFilter === 'unpaid' ? 'active' : ''}" data-pfilt="unpaid">متأخر (${ms.unpaidCount})</button>
          </div>
          <input type="text" id="inPaySearch" class="input" value="${E.escHtml(ui.paymentsSearch)}" placeholder="بحث بالاسم أو الكود أو التليفون..." style="max-width:280px; min-height:40px;" />
        </div>
        <div class="list-stack">
          ${list.map(s => {
            const grp = E.getGroupById(t, s.groupId);
            const pay = E.getStudentPaymentForMonth(t, s.id, m);
            const fee = E.getStudentMonthlyFee(t, s, m);
            const paidSoFar = E.getPaidAmount(t, s.id, m);
            const remFee = Math.max(0, fee - paidSoFar);
            const unpaidAll = E.getUnpaidMonthsForStudent(t, s, THIS_MONTH);
            return `
              <div class="item-row">
                <div class="item-info">
                  <div class="item-name"><span class="code-tag" style="margin-inline-end:6px;"><bdi>#${E.escHtml(s.code)}</bdi></span>${E.escHtml(s.name)}</div>
                  <div class="item-meta">
                    <span>${E.escHtml(grp ? grp.name : '')}</span>
                    <span>${pay ? `مدفوع ${paidSoFar} ج.م (${E.formatDateAr(pay.paidAt)})` : (paidSoFar > 0 ? `دفع ${paidSoFar} — متبقي ${remFee} ج.م` : `متأخر ${fee} ج.م`)}</span>
                    ${unpaidAll.length > 1 ? `<span style="color:var(--danger); font-weight:800;">إجمالي المتأخر: ${unpaidAll.length} شهور</span>` : ''}
                  </div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" data-stu-months="${s.id}" title="تسجيل أو تعديل مدفوعات الشهور السابقة">سجل الشهور</button>
                  ${pay ? `
                    <button type="button" class="btn btn-outline btn-sm" data-open-rec="${s.id}">${ICONS.receipt}<span>إيصال</span></button>
                  ` : `
                    ${can('pay') ? `<button type="button" class="btn btn-primary btn-sm" data-pay-mon="${s.id}">تحصيل ${remFee}</button>` : ''}
                    <button type="button" class="btn btn-whatsapp btn-sm" data-rem-wa="${s.id}">${ICONS.whatsapp}</button>
                  `}
                </div>
              </div>
            `;
          }).join('') || `<div class="empty-state">لا توجد نتائج مطابقة.</div>`}
        </div>
      </section>
    `;
  }

  function bindPaymentsEvents() {
    const t = getTeacher();
    const m = ui.paymentsMonth;
    document.getElementById('inputPayMonth')?.addEventListener('change', (e) => { ui.paymentsMonth = e.target.value || THIS_MONTH; renderApp(); });
    document.getElementById('inPaySearch')?.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      ui.paymentsSearch = e.target.value;
      renderApp();
      const el = document.getElementById('inPaySearch');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    });
    document.querySelectorAll('[data-pfilt]').forEach(b => b.addEventListener('click', () => { ui.paymentsFilter = b.getAttribute('data-pfilt'); renderApp(); }));
    document.querySelectorAll('[data-pay-mon]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-pay-mon'));
      if (!s || !can('pay')) return;
      const fullFee = E.getStudentMonthlyFee(t, s, m);
      const rem = Math.max(0, fullFee - E.getPaidAmount(t, s.id, m));
      openCollectPaymentModal({
        type: 'monthly', student: s, defaultAmount: rem, defaultMonth: m,
        title: `تحصيل اشتراك — ${E.formatMonthAr(m)}`, badge: rem < fullFee ? `استكمال قسط (متبقي ${rem})` : 'اشتراك شهري',
        onConfirm: (amt, chosenMonth, showRec) => {
          const p = recordMonthlyPayment(s.id, chosenMonth, amt);
          E.playChime('success', state.muted); renderApp();
          if (showRec && p) openReceiptModal(p, s, `اشتراك شهر ${E.formatMonthAr(chosenMonth)}`);
        }
      });
    }));
    document.querySelectorAll('[data-stu-months]').forEach(b => b.addEventListener('click', () => openStudentMonthsLedgerModal(b.getAttribute('data-stu-months'))));
    document.querySelectorAll('[data-open-rec]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-open-rec'));
      const p = s && E.getStudentPaymentForMonth(t, s.id, m);
      if (p) openReceiptModal(p, s, `اشتراك شهر ${E.formatMonthAr(m)}`);
    }));
    document.querySelectorAll('[data-rem-wa]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-rem-wa'));
      if (!s) return;
      const g = E.getGroupById(t, s.groupId);
      openWA(s.parentPhone, `ولي أمر الطالب/ ${s.name} المحترم، تذكير ودي بسداد اشتراك شهر ${E.formatMonthAr(m)} (${E.getStudentMonthlyFee(t, s)} ج.م) في مادة ${t.subject} مع ${t.name}.`);
    }));
  }

  /* ==========================================================================
     TAB 5: SETTINGS (Brand + Assistants + Shared workspaceId Firebase Sync)
     ========================================================================== */
  function renderSettingsView() {
    const t = getTeacher();
    return `
      <div class="two-pane">
        <section class="b-tile">
          <h2 class="section-title" style="margin-bottom:12px;">هوية المدرس ورمز الدخول</h2>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="field">
              <label>شعار السنتر / اللوجو (يظهر في الشريط العلوي وشاشة الدخول)</label>
              <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                <div style="width:56px; height:56px; border-radius:16px; overflow:hidden; border:2px solid var(--border); background:var(--hero-bg); flex-shrink:0;">
                  ${renderLogoMarkup(t)}
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                    <span>تغيير اللوجو من الجهاز</span>
                    <input type="file" id="inLogoFile" accept="image/*" style="display:none;" />
                  </label>
                  ${t.logoDataUrl ? `<button type="button" class="btn btn-danger-outline btn-sm" id="btnResetLogo">استعادة الافتراضي</button>` : ''}
                </div>
              </div>
            </div>
            <div class="field"><label>اسم المدرس / السنتر (يظهر داخل التطبيق والإيصالات)</label><input id="inTName" class="input" value="${E.escHtml(t.name)}" /></div>
            <div class="field"><label>المادة الدراسية</label><input id="inTSub" class="input" value="${E.escHtml(t.subject)}" /></div>
            <div class="field"><label>رمز PIN للدخول (4 أرقام)</label><input id="inTPin" class="input" maxlength="4" inputmode="numeric" value="${E.escHtml(t.ownerPin)}" /></div>
            <div class="field">
              <label>لون الهوية (الثيم)</label>
              <div class="chips-row" style="align-items:center;">
                ${[
                  { id: 'navy', l: 'كحلي وذهبي', c: '#141B2D' },
                  { id: 'emerald', l: 'زمردي', c: '#0A4F3A' },
                  { id: 'plum', l: 'أرجواني عنابي', c: '#5E1437' },
                  { id: 'teal', l: 'بترولي', c: '#0A5261' },
                  { id: 'slate', l: 'أزرق رمادي', c: '#1E3A5F' }
                ].map(th => `
                  <button type="button" class="chip ${t.theme === th.id ? 'active' : ''}" data-set-theme="${th.id}" style="display:inline-flex; align-items:center; gap:6px;">
                    <span class="theme-dot" style="background:${th.c};"></span><span>${th.l}</span>
                  </button>
                `).join('')}
                <label class="theme-custom-wrap" title="اختر أي لون تحبه">
                  <input type="color" id="inCustomTheme" value="${/^#[0-9a-fA-F]{6}$/.test(t.customThemeColor || '') ? t.customThemeColor : '#5E1437'}" />
                  <span>لون مخصص</span>
                </label>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btnSaveBrand" style="align-self:flex-start;">حفظ التغييرات</button>
          </div>
        </section>

        <section class="b-tile">
          <h2 class="section-title" style="margin-bottom:12px;">الفريق والنسخ الاحتياطي</h2>
          <div class="settings-group">
            <div class="settings-row" id="rowManageAssistants">
              <div><div style="font-weight:800;">السكرتارية والمساعدون (${(t.assistants || []).length})</div><div style="font-size:12px; color:var(--text-muted);">إضافة سكرتير برمز PIN مخصص وصلاحيات محدودة</div></div>
              <span>←</span>
            </div>
            <label class="settings-row">
              <div><div style="font-weight:800;">إظهار إجمالي الإيرادات للسكرتير</div><div style="font-size:12px; color:var(--text-muted);">مغلق افتراضياً للحفاظ على الخصوصية</div></div>
              <input type="checkbox" id="chkAsstRev" ${t.assistantCanSeeRevenue ? 'checked' : ''} style="width:20px; height:20px;" />
            </label>
            <div class="settings-row" id="rowStartNewTerm" style="background:rgba(30,58,95,0.06); border-radius:12px;">
              <div>
                <div style="font-weight:900; color:var(--primary);">🎓 بدء ترم جديد (${t.currentTerm === 'term2' ? 'الترم الحالي: الثاني' : 'الترم الحالي: الأول'})</div>
                <div style="font-size:12px; color:var(--text-muted);">أرشفة اللي مشيوا + فصل امتحانات ومذكرات الترم الأول مع بقاء طلابك ومجموعاتك</div>
              </div>
              <span>←</span>
            </div>
            ${(t.termArchives && t.termArchives.length) ? `
              <div class="settings-row" id="rowViewTermArchive">
                <div><div style="font-weight:800;">📂 أرشيف الترم السابق (${t.termArchives.length})</div><div style="font-size:12px; color:var(--text-muted);">مراجعة الامتحانات والمذكرات والمراجعات المؤرشفة</div></div>
                <span>←</span>
              </div>
            ` : ''}
            <div class="settings-row" id="rowExportCsv">
              <div><div style="font-weight:800;">تصدير كشف Excel عربي (CSV)</div><div style="font-size:12px; color:var(--text-muted);">كشف كامل بالطلاب وحالة السداد والمتأخرات</div></div>
              <span>←</span>
            </div>
            <div class="settings-row" id="rowExportJson">
              <div><div style="font-weight:800;">حفظ نسخة احتياطية كاملة (JSON)</div><div style="font-size:12px; color:var(--text-muted);">لأمان البيانات على جهازك</div></div>
              <span>←</span>
            </div>
            <label class="settings-row"><div style="font-weight:800;">استرجاع نسخة احتياطية</div><input type="file" id="inRestore" accept=".json" /></label>
            <div class="settings-row" id="rowResetDemo" style="color:var(--danger);">
              <div><div style="font-weight:800;">مسح كل البيانات</div><div style="font-size:12px; color:var(--text-muted);">يمسح كل طلابك ومدفوعاتك الحقيقية</div></div>
              <span>←</span>
            </div>
          </div>

          <details style="margin-top:14px;">
            <summary style="cursor:pointer; font-size:13px; font-weight:800; color:var(--text-muted);">إعدادات متقدمة (المزامنة السحابية الموحّدة Firebase)</summary>
            <div class="settings-group" style="margin-top:10px;">
              <div class="settings-row" id="rowAdvancedCloud">
                <div>
                  <div style="font-weight:800;">ربط Firebase (${state.cloudConnected ? 'متصل 🟢' : 'محلي'})</div>
                  <div style="font-size:12px; color:var(--text-muted);">معرّف المساحة المشترك: <bdi>${E.escHtml(t.workspaceId || t.id)}</bdi></div>
                </div>
                <span>←</span>
              </div>
            </div>
          </details>
        </section>
      </div>
    `;
  }

  function bindSettingsEvents() {
    const t = getTeacher();
    document.getElementById('rowManageAssistants')?.addEventListener('click', openAssistantsModal);
    document.getElementById('chkAsstRev')?.addEventListener('change', (e) => { t.assistantCanSeeRevenue = e.target.checked; saveState(); showToast('تم تحديث صلاحية السكرتير'); });
    document.getElementById('rowStartNewTerm')?.addEventListener('click', openStartTermModal);
    document.getElementById('rowViewTermArchive')?.addEventListener('click', openTermArchiveModal);
    document.getElementById('rowExportCsv')?.addEventListener('click', exportCsvReport);
    document.getElementById('rowExportJson')?.addEventListener('click', exportJsonBackup);
    document.getElementById('inRestore')?.addEventListener('change', async e => {
      try {
        const d = JSON.parse(await e.target.files[0].text());
        const n = (d.teachers && (d.teachers[t.id] || Object.values(d.teachers)[0])) || null;
        if (!n || !n.students) return showToast('ملف النسخة الاحتياطية غير صالح');
        openConfirmModal('استعادة النسخة الاحتياطية؟', 'سيتم استبدال البيانات الحالية ببيانات ملف النسخة الاحتياطية.', () => {
          state.teachers[t.id] = { ...n, id: t.id, workspaceId: t.workspaceId, deleted: t.deleted };
          saveState(); renderApp(); showToast('تم استرجاع النسخة ✓');
        });
      } catch (err) { showToast('ملف غير صالح'); }
    });
    document.getElementById('rowResetDemo')?.addEventListener('click', () => {
      openConfirmModal('⚠️ مسح كل بياناتك الحقيقية؟', 'سيتم مسح جميع الطلاب والمجموعات والحضور والإيصالات والامتحانات الحالية في حسابك فقط، والاحتفاظ باسمك ورمز PIN وإعدادات Firebase.', () => {
        t.students = [];
        t.groups = [];
        t.attendance = [];
        t.payments = [];
        t.extraPayments = [];
        t.bookletPayments = [];
        t.absentNotified = {};
        t.exams = [];
        ui.activeStudentId = null;
        ui.selectedStudentId = null;
        ui.selectedExamId = null;
        ui.activeSessionGroupId = '';
        saveState(); showToast('تم تفريغ البيانات — يمكنك البدء بإضافة مجموعاتك وطلابك الآن ✓'); renderApp();
      });
    });
    document.getElementById('rowAdvancedCloud')?.addEventListener('click', openFirebaseModal);
    document.querySelectorAll('[data-set-theme]').forEach(b => b.addEventListener('click', () => {
      t.theme = b.getAttribute('data-set-theme');
      t.customThemeColor = '';
      saveState(); applyTheme(t); renderApp();
    }));
    document.getElementById('inCustomTheme')?.addEventListener('input', (e) => {
      t.theme = 'custom';
      t.customThemeColor = e.target.value;
      applyTheme(t);
    });
    document.getElementById('inCustomTheme')?.addEventListener('change', (e) => {
      t.theme = 'custom';
      t.customThemeColor = e.target.value;
      saveState(); applyTheme(t); renderApp();
    });
    document.getElementById('inLogoFile')?.addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        t.logoDataUrl = await compressLogoFile(f);
        saveState(); showToast('تم تحديث شعار السنتر بنجاح ✓'); renderApp();
      } catch (err) {
        showToast(err.message || 'تعذّر تحميل اللوجو');
      }
    });
    document.getElementById('btnResetLogo')?.addEventListener('click', () => {
      t.logoDataUrl = '';
      saveState(); showToast('تمت استعادة الشعار الافتراضي ✓'); renderApp();
    });
    document.getElementById('btnSaveBrand')?.addEventListener('click', () => {
      const n = document.getElementById('inTName').value.trim();
      const s = document.getElementById('inTSub').value.trim();
      const p = document.getElementById('inTPin').value.replace(/\D/g, '').slice(0, 4);
      if (n) { t.name = n; t.shortName = n.replace(/^أ\/\s*/, '').charAt(0) || 'م'; }
      if (s) t.subject = s;
      if (p.length === 4) t.ownerPin = p;
      saveState(); showToast('تم حفظ بياناتك بنجاح ✓'); renderApp();
    });
  }

  /* ==========================================================================
     CORE ACTIONS & MODALS
     ========================================================================== */
  function recordAttendance(studentId, date, sessionGroupId, gradeScore, gradeMax) {
    const t = getTeacher();
    const s = t.students.find(x => x.id === studentId);
    const isMakeup = E.isMakeupAttendance(s, sessionGroupId);
    const isRevAtt = String(sessionGroupId || '').startsWith('rev:');
    const ex = t.attendance.find(a => a.studentId === studentId && a.date === date && (isRevAtt ? a.sessionGroupId === sessionGroupId : !(a.sessionGroupId || '').startsWith('rev:')));
    if (ex) {
      ex.status = 'present';
      ex.sessionGroupId = sessionGroupId;
      ex.isMakeup = isMakeup;
      if (gradeScore !== null) {
        ex.gradeScore = gradeScore; // Fixed: empty string now clears grade!
        ex.gradeMax = gradeMax || '20';
      }
      ex.recordedBy = currentActorName();
    } else {
      t.attendance.push({
        id: 'att_' + Date.now(), studentId, date, status: 'present',
        sessionGroupId, isMakeup,
        gradeScore: gradeScore || '', gradeMax: gradeMax || '20',
        recordedBy: currentActorName()
      });
    }
    saveState();
  }

  function cancelAttendanceWithUndo(sid, matchAtt, stuName) {
    const curT = getTeacher();
    const removed = (curT.attendance || []).filter(a => matchAtt(a)).map(a => ({ ...a }));
    if (!removed.length) return;
    curT.attendance = (curT.attendance || []).filter(a => !matchAtt(a));
    saveState();
    renderApp();
    const hasGrade = removed.some(r => r.gradeScore !== undefined && r.gradeScore !== null && String(r.gradeScore).trim() !== '');
    const gradeNote = hasGrade ? ' (مع الدرجة)' : '';
    showToast(`تم إلغاء تحضير ${stuName || 'الطالب'}${gradeNote}`, () => {
      const c2 = getTeacher();
      c2.attendance = c2.attendance || [];
      c2.deleted = c2.deleted || {};
      const now = Date.now() + 2;
      removed.forEach(orig => {
        if (!c2.attendance.some(x => x.id === orig.id)) {
          delete c2.deleted[orig.id];
          c2.attendance.push({ ...orig, u: now });
        }
      });
      saveState();
      renderApp();
      showToast(`✓ تم استرجاع حضور ${stuName || 'الطالب'}${gradeNote}`);
    });
  }

  function recordMonthlyPayment(studentId, month, amount) {
    if (!can('pay')) { showToast('التحصيل مش من صلاحياتك'); return null; }
    const t = getTeacher();
    const ex = E.getStudentPaymentForMonth(t, studentId, month);
    if (ex) return ex;
    const who = t.students.find(x => x.id === studentId);
    if (!who) return null;
    const due = E.getStudentMonthlyFee(t, who, month);
    const alreadyPaid = E.getPaidAmount(t, studentId, month);
    const left = Math.max(0, due - alreadyPaid);
    const cleanAmt = (amount === undefined || amount === null) ? left : Math.max(0, Number(amount) || 0);
    if (cleanAmt === 0 && left > 0) { showToast('أدخل مبلغاً أكبر من صفر'); return null; }
    const pay = {
      id: 'pay_' + Date.now() + '_' + Math.floor(Math.random() * 100), due, serial: E.generateReceiptSerial(t, TODAY),
      studentId, month, amount: cleanAmt,
      paidAt: TODAY, recordedBy: currentActorName()
    };
    t.payments.push(pay);
    saveState();
    return pay;
  }

  function sendPresentWA(sid) {
    const t = getTeacher();
    const s = t.students.find(x => x.id === sid);
    if (!s) return;
    const rec = t.attendance.find(a => a.studentId === s.id && a.date === ui.activeDate);
    const m = ui.activeDate.slice(0, 7);
    const makeupLine = rec && rec.isMakeup ? '\n(حضور تعويض في مجموعة أخرى)' : '';
    const gradeLine = rec && rec.gradeScore ? `\nدرجة الحصة: ${rec.gradeScore}${rec.gradeMax ? ' من ' + rec.gradeMax : ''}.` : '';
    const unpaid = E.getUnpaidMonthsForStudent(t, s, m);
    const payText = unpaid.length === 0 ? `خالص حتى ${E.formatMonthAr(m)} ✓` : `متأخر: ${unpaid.map(u => u.label).join(' + ')}`;
    openWA(s.parentPhone, E.renderTemplate(t.templates.present, {
      student: s.name, subject: t.subject, teacher: t.name,
      date: E.formatDateAr(ui.activeDate), makeup: makeupLine, grade: gradeLine, payment: payText
    }));
  }

  function sendAbsentWA(sid) {
    const t = getTeacher();
    const s = t.students.find(x => x.id === sid);
    if (!s) return;
    t.absentNotified = t.absentNotified || {};
    t.absentNotified[`${ui.activeDate}_${s.id}`] = true;
    saveState(); // Persisted & synced across devices!
    openWA(s.parentPhone, E.renderTemplate(t.templates.absent, {
      student: s.name, subject: t.subject, teacher: t.name, date: E.formatDateAr(ui.activeDate)
    }));
    renderApp();
  }

  function openWA(phone, msg) {
    const url = E.buildWhatsAppUrl(phone, msg);
    if (!url) { showToast('رقم واتساب غير مسجّل'); return; }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBackdrop').classList.add('open');
  }
  function closeModal() {
    if (ui.activeQrScanner) { try { ui.activeQrScanner.stop().catch(() => {}); } catch (e) {} ui.activeQrScanner = null; }
    document.getElementById('modalBackdrop').classList.remove('open');
  }

  function openChooseMonthPayModal(s, unpaidMonths) {
    openModal(`اختيار الشهر المدفوع — ${s.name}`, `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:13px; color:var(--text-muted);">الطالب عليه <strong>${unpaidMonths.length} شهور متأخرة</strong>. اختر الشهر الذي يدفعه الآن (سيُكتب في الإيصال الشهر المدفوع + تاريخ اليوم الفعلي):</div>
        ${unpaidMonths.map(u => `
          <button type="button" class="btn btn-outline" data-pick-paym="${u.month}" data-pick-fee="${u.fee}" style="justify-content:space-between; width:100%;">
            <span>اشتراك شهر ${E.escHtml(u.label)}</span>
            <strong>${u.fee} ج.م</strong>
          </button>
        `).join('')}
      </div>
    `);
    document.querySelectorAll('[data-pick-paym]').forEach(b => b.addEventListener('click', () => {
      const pm = b.getAttribute('data-pick-paym');
      const fee = Number(b.getAttribute('data-pick-fee')) || 0;
      const p = recordMonthlyPayment(s.id, pm, fee);
      closeModal(); E.playChime('success', state.muted); renderApp();
      openReceiptModal(p, s, `اشتراك شهر ${E.formatMonthAr(pm)}`);
    }));
  }

  function openCollectPaymentModal({ type, student, defaultAmount, defaultMonth, title, badge, onConfirm }) {
    const t = getTeacher();
    const g = E.getGroupById(t, student.groupId);
    const showMonthPick = (type === 'monthly' || type === 'booklet' || type === 'revision');
    const monthLabel = type === 'booklet' ? 'الشهر المالي لحساب المذكرة' : (type === 'revision' ? 'الشهر المالي للمراجعة' : 'شهر الاشتراك');
    openModal('تحصيل سداد', `
      <div class="collect-card">
        <div class="collect-stu-row">
          <div>
            <div style="font-size:16px; font-weight:900;">${E.escHtml(student.name)}</div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">#${E.escHtml(student.code || '—')} • ${E.escHtml(g ? g.name : 'بدون مجموعة')}</div>
          </div>
          <span class="collect-badge">${E.escHtml(badge || 'سداد')}</span>
        </div>
        <div class="collect-title-bar">${E.escHtml(title)}</div>
        <form id="collectPayForm" style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:grid; grid-template-columns:${showMonthPick ? '1fr 1fr' : '1fr'}; gap:10px;">
            <div class="field">
              <label>المبلغ المحصّل (ج.م)</label>
              <input id="fColAmt" type="number" min="0" step="1" class="input" value="${Number(defaultAmount) || 0}" ${!isOwner() ? 'readonly style="opacity:0.75;"' : 'style="font-size:18px; font-weight:900; text-align:center;"'} />
            </div>
            ${showMonthPick ? `
              <div class="field">
                <label>${monthLabel}</label>
                <input id="fColMonth" type="month" class="input" value="${E.escHtml(defaultMonth || THIS_MONTH)}" />
              </div>
            ` : ''}
          </div>
          <div id="colAmtErr" style="display:none; font-size:12.5px; font-weight:800; color:var(--danger); background:rgba(220,38,38,0.08); border:1px solid rgba(220,38,38,0.28); padding:8px 10px; border-radius:10px;"></div>
          <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:8px; margin-top:4px;">
            <button type="submit" class="btn btn-primary" id="btnColFast" style="min-height:46px;">✓ تأكيد التحصيل</button>
            <button type="button" class="btn btn-outline" id="btnColWithRec" style="min-height:46px;">🧾 تحصيل + إيصال</button>
          </div>
        </form>
      </div>
    `);
    const showColErr = (msg) => {
      const box = document.getElementById('colAmtErr');
      if (box) { box.textContent = msg; box.style.display = 'block'; }
      showToast(msg);
    };
    const commitPayment = (amt, chosenMonth, showRec) => {
      closeModal();
      const res = onConfirm(amt, chosenMonth, showRec);
      if (!showRec && res !== false) {
        showToast(amt > 0 ? `تم تحصيل ${amt} ج.م من ${student.name} ✓` : `تم التسجيل (مجاني) لـ ${student.name} ✓`);
      }
    };
    const finish = (showRec) => {
      const rawVal = (document.getElementById('fColAmt')?.value ?? '').trim();
      const chosenMonth = (document.getElementById('fColMonth')?.value || defaultMonth || THIS_MONTH);
      if (rawVal === '' || isNaN(Number(rawVal)) || Number(rawVal) < 0) {
        return showColErr('أدخل مبلغاً صحيحاً أكبر من 0');
      }
      const amt = Number(rawVal);
      let maxAllowed = Math.max(0, Number(defaultAmount) || 0);
      if (type === 'monthly') {
        const curT = getTeacher();
        const due = E.getStudentMonthlyFee(curT, student, chosenMonth);
        const alreadyPaid = E.getPaidAmount(curT, student.id, chosenMonth);
        maxAllowed = Math.max(0, due - alreadyPaid);
      }
      if (amt === 0 && (type === 'monthly' || maxAllowed > 0)) {
        return showColErr('أدخل مبلغاً أكبر من 0');
      }
      if (maxAllowed > 0 && amt > maxAllowed) {
        if (!isOwner()) {
          return showColErr(`لا يمكن تحصيل مبلغ أكبر من المتبقي (${maxAllowed} ج.م)`);
        }
        return openConfirmModal(
          '⚠️ مبلغ أكبر من المتبقي',
          `المبلغ المُدخل (${amt} ج.م) أكبر من المتبقي (${maxAllowed} ج.م) للطالب ${student.name}. هل أنت متأكد من تأكيد تحصيل ${amt} ج.م؟`,
          () => commitPayment(amt, chosenMonth, showRec)
        );
      }
      commitPayment(amt, chosenMonth, showRec);
    };
    document.getElementById('collectPayForm').addEventListener('submit', (e) => { e.preventDefault(); finish(false); });
    document.getElementById('btnColWithRec').addEventListener('click', () => finish(true));
  }

  function openReceiptModal(pay, s, periodLabel) {
    if (!pay) return;
    const t = getTeacher();
    const g = E.getGroupById(t, s.groupId);
    const rObj = {
      serial: pay.serial, teacherName: t.name, subject: t.subject,
      studentName: s.name, studentCode: s.code,
      groupName: g ? g.name : '',
      periodLabel, amount: pay.amount,
      paidAtLabel: E.formatDateAr(pay.paidAt || TODAY),
      recordedBy: pay.recordedBy || currentActorName(),
      accentColor: getComputedStyle(document.body).getPropertyValue('--primary').trim() || '#1E3A5F'
    };
    openModal('إيصال سداد رسمي', `
      <div class="thermal-preview receipt-exec">
        <div class="receipt-banner">
          <div class="receipt-logo-wrap">${renderLogoMarkup(t)}</div>
          <div class="receipt-teacher-name">${E.escHtml(rObj.teacherName)}</div>
          <div class="receipt-teacher-sub">${E.escHtml(rObj.subject)}</div>
          <div class="receipt-serial-pill"><bdi>${E.escHtml(rObj.serial)}</bdi></div>
        </div>
        <div class="receipt-amount-hero">
          <span class="receipt-paid-badge">✓ تم السداد بنجاح</span>
          <div class="receipt-amount-val">${rObj.amount} <span>ج.م</span></div>
        </div>
        <div class="receipt-rows">
          <div class="receipt-row"><span class="r-lbl">اسم الطالب</span><strong class="r-val">${E.escHtml(rObj.studentName)}</strong></div>
          <div class="receipt-row"><span class="r-lbl">كود الطالب</span><strong class="r-val"><bdi>#${E.escHtml(rObj.studentCode)}</bdi></strong></div>
          ${rObj.groupName ? `<div class="receipt-row"><span class="r-lbl">المجموعة</span><strong class="r-val">${E.escHtml(rObj.groupName)}</strong></div>` : ''}
          <div class="receipt-row"><span class="r-lbl">البيان</span><strong class="r-val">${E.escHtml(rObj.periodLabel)}</strong></div>
          <div class="receipt-row"><span class="r-lbl">تاريخ التحصيل</span><strong class="r-val">${E.escHtml(rObj.paidAtLabel)}</strong></div>
          <div class="receipt-row"><span class="r-lbl">المُحصِّل</span><strong class="r-val">${E.escHtml(rObj.recordedBy)}</strong></div>
        </div>
        <div class="receipt-foot-note">إيصال إلكتروني معتمد — نظام متابعة السنتر</div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:14px;">
        <button type="button" class="btn btn-whatsapp btn-sm" id="btnRecWa">${ICONS.whatsapp}<span>إرسال واتساب</span></button>
        <button type="button" class="btn btn-primary btn-sm" id="btnRecPng">${ICONS.download}<span>صورة PNG</span></button>
        <button type="button" class="btn btn-outline btn-sm" id="btnRec58">${ICONS.printer}<span>حراري 58mm</span></button>
        <button type="button" class="btn btn-outline btn-sm" id="btnRec80">${ICONS.printer}<span>حراري 80mm</span></button>
      </div>
    `);
    if (isOwner()) {
      document.getElementById('modalBody').insertAdjacentHTML('beforeend', '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;"><button type="button" class="btn btn-outline btn-sm" id="btnEditRecAmt">✎ تعديل المبلغ</button><button type="button" class="btn btn-danger-outline btn-sm" id="btnVoid">↩ إلغاء الإيصال</button></div>');
      document.getElementById('btnEditRecAmt').addEventListener('click', () => {
        const c = getTeacher();
        const kind = ['payments','extraPayments','bookletPayments','revisionPayments'].find(k => (c[k] || []).some(x => x.id === pay.id));
        if (!kind) return showToast('تعذّر تحديد نوع الإيصال');
        openEditTxModal(kind, pay.id, () => {
          const updated = (getTeacher()[kind] || []).find(x => x.id === pay.id);
          if (updated) openReceiptModal(updated, s, periodLabel);
        });
      });
      let armed = false;
      document.getElementById('btnVoid').addEventListener('click', (e) => {
        const btn = e.currentTarget;
        if (!armed) {
          armed = true;
          btn.textContent = '⚠ اضغط مرة أخرى لتأكيد الإلغاء والتراجع نهائياً';
          btn.style.background = 'var(--danger)'; btn.style.color = '#fff';
          return;
        }
        const c = getTeacher();
        ['payments','extraPayments','bookletPayments','revisionPayments'].forEach(k => { c[k] = (c[k] || []).filter(x => x.id !== pay.id); });
        (c.voided = c.voided || []).push({ ...pay, id: 'void_' + pay.id, voidedBy: currentActorName(), voidedAt: E.getLocalToday() });
        saveState(); closeModal(); showToast('تم إلغاء الإيصال والتراجع عن التحصيل ✓'); renderApp();
      });
    }
    document.getElementById('btnRecWa').addEventListener('click', () => {
      openWA(s.parentPhone, E.renderTemplate(t.templates.receipt, { serial: rObj.serial, teacher: rObj.teacherName, student: rObj.studentName, code: rObj.studentCode, period: rObj.periodLabel, amount: rObj.amount, date: rObj.paidAtLabel }));
    });
    document.getElementById('btnRecPng').addEventListener('click', () => {
      const url = E.generateReceiptPngDataUrl(rObj);
      savePngDataUrl(url, `${rObj.serial}.png`);
    });
    document.getElementById('btnRec58').addEventListener('click', () => {
      const recEl = document.querySelector('#modalBody .thermal-preview');
      printOrExportHtmlDoc(`إيصال ${rObj.serial}`, recEl ? recEl.outerHTML : '', `${rObj.serial}_58mm.html`, 'print-thermal-58', null);
    });
    document.getElementById('btnRec80').addEventListener('click', () => {
      const recEl = document.querySelector('#modalBody .thermal-preview');
      printOrExportHtmlDoc(`إيصال ${rObj.serial}`, recEl ? recEl.outerHTML : '', `${rObj.serial}_80mm.html`, 'print-thermal-80', null);
    });
  }

  function buildDualIdCardHtml(t, s) {
    const g = E.getGroupById(t, s.groupId);
    return `
      <div class="id-card">
        <div class="dual-id-head">
          <div><div style="font-size:15px; font-weight:900;">${E.escHtml(t.name)}</div><div style="font-size:11px; opacity:0.85;">${E.escHtml(t.subject)}</div></div>
          <span class="dual-id-code"><bdi>#${E.escHtml(s.code)}</bdi></span>
        </div>
        <div class="dual-id-body">
          <div class="qr-box">${E.buildQrSvg(s.code)}</div>
          <div style="min-width:0;">
            <div style="font-size:16px; font-weight:900;">${E.escHtml(s.name)}</div>
            <div style="font-size:12px; color:#475569; margin-top:3px;">${E.escHtml(g ? g.name : '')}</div>
            <div style="font-size:11px; color:#64748B; margin-top:6px;">ولي الأمر: <bdi>${E.escHtml(s.parentPhone)}</bdi></div>
          </div>
        </div>
        <div class="barcode-strip">${E.buildBarcodeSvg(s.code, 34)}</div>
      </div>
    `;
  }

  function openBatchPrintModal() {
    const t = getTeacher();
    openModal('طباعة الكارنيهات (8 على ورقة A4)', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="field"><label>اختر المجموعة</label>
          <select id="selBatchG" class="input"><option value="all">كل الطلاب (${t.students.length})</option>${t.groups.map(g => `<option value="${g.id}">${E.escHtml(g.name)}</option>`).join('')}</select>
        </div>
        <button type="button" class="btn btn-primary" id="btnRunBatch" style="width:100%;">${ICONS.printer}<span>طباعة / حفظ PDF</span></button>
      </div>
    `);
    document.getElementById('btnRunBatch').addEventListener('click', () => {
      const f = document.getElementById('selBatchG').value;
      const list = t.students.filter(s => !s.archived && (f === 'all' || s.groupId === f));
      if (!list.length) return showToast('لا يوجد طلاب في هذه المجموعة');
      const cardsHtml = `<div class="batch-grid">${list.map(s => `<div class="batch-card-cell">${buildDualIdCardHtml(t, s)}</div>`).join('')}</div>`;
      closeModal();
      printOrExportHtmlDoc(`كارنيهات_${t.name}`, cardsHtml, `كارنيهات_${TODAY}.html`, 'print-batch-a4', 'printBatchArea');
    });
  }

  function openQrScannerModal() {
    openModal('مسح كود الطالب بالكاميرا', `
      <div style="display:flex; flex-direction:column; gap:12px; text-align:center;">
        <div id="qrCamArea" style="width:100%; min-height:240px; border-radius:16px; overflow:hidden; background:#0F172A; display:flex; align-items:center; justify-content:center; color:#FFFFFF; font-size:13px;">جاري تشغيل الكاميرا...</div>
        <div style="font-size:12px; color:var(--text-muted);">وجّه الكاميرا لـ QR الطالب — أو استخدم القارئ الخارجي USB/Bluetooth مباشرة في أي وقت.</div>
      </div>
    `);
    if (typeof window.Html5Qrcode !== 'function') { document.getElementById('qrCamArea').textContent = 'تأكد من فتح التطبيق عبر رابط HTTPS أو تطبيق الأندرويد لتشغيل الكاميرا.'; return; }
    try {
      const sc = new window.Html5Qrcode('qrCamArea');
      ui.activeQrScanner = sc;
      sc.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 210, height: 210 } }, (txt) => {
        closeModal(); handleScannedCode(txt, false);
      }, () => {}).catch(() => { const el = document.getElementById('qrCamArea'); if (el) el.textContent = 'اسمح بصلاحية الكاميرا من المتصفح أو إعدادات الهاتف.'; });
    } catch (e) {}
  }

  function openTransferStudentModal(sid) {
    if (!can('stu')) return showToast('نقل الطلاب مش من صلاحياتك');
    const t = getTeacher();
    const s = t.students.find(x => x.id === sid);
    if (!s) return;
    const currGrp = E.getGroupById(t, s.groupId);
    openModal(`نقل الطالب: ${s.name}`, `
      <form id="transferStuForm" style="display:flex; flex-direction:column; gap:12px;">
        <div style="padding:10px 12px; border-radius:12px; background:var(--bg); font-size:13px; color:var(--text-muted);">
          المجموعة الحالية: <strong style="color:var(--text);">${E.escHtml(currGrp ? currGrp.name : 'بدون مجموعة')}</strong>
        </div>
        <div class="field">
          <label>نقل إلى مجموعة</label>
          <select id="fTransTarget" class="input">
            ${t.groups.map(g => `<option value="${g.id}" ${s.groupId === g.id ? 'selected' : ''}>${E.escHtml(g.name)} (${g.monthlyFee} ج.م/شهر)</option>`).join('')}
          </select>
        </div>
        ${isOwner() ? `
          <div class="field">
            <label>سعر اشتراك خاص بعد النقل (اختياري — اتركه فارغاً لسعر المجموعة الجديدة)</label>
            <input id="fTransFee" type="number" min="0" class="input" placeholder="سعر المجموعة الجديدة تلقائياً — أو 0 للإعفاء" value="${s.customMonthlyFee !== '' && s.customMonthlyFee !== null && s.customMonthlyFee !== undefined ? E.escHtml(s.customMonthlyFee) : ''}" />
          </div>
        ` : ''}
        <div style="font-size:12px; color:var(--success); font-weight:700;">✓ يتم الاحتفاظ بكامل سجل الحضور والامتحانات والإيصالات السابقة (بأسعارها القديمة) دون أي فقد.</div>
        <button type="submit" class="btn btn-primary" style="width:100%;">تأكيد النقل الآن</button>
      </form>
    `);
    document.getElementById('transferStuForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const gid = document.getElementById('fTransTarget').value;
      const g = E.getGroupById(t, gid);
      s.groupId = gid;
      if (isOwner()) {
        const feeEl = document.getElementById('fTransFee');
        const fv = feeEl ? feeEl.value.trim() : '';
        s.customMonthlyFee = fv === '' ? null : Math.max(0, Number(fv) || 0);
      }
      saveState(); closeModal(); showToast(`تم نقل ${s.name} إلى ${g ? g.name : 'المجموعة الجديدة'} ✓`); renderApp();
    });
  }

  function openQuickFeeModal(sid) {
    if (!isOwner()) { showToast('تعديل الأسعار من صلاحية المدرس فقط'); return; }
    const t = getTeacher();
    const s = t.students.find(x => x.id === sid);
    if (!s) return;
    const grp = E.getGroupById(t, s.groupId);
    openModal(`سعر الاشتراك الخاص — ${s.name}`, `
      <form id="qFeeForm" style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:13px; color:var(--text-muted);">سعر المجموعة الافتراضي: <strong>${grp ? grp.monthlyFee : 0} ج.م</strong></div>
        <div class="field">
          <label>السعر الخاص لهذا الطالب (ج.م)</label>
          <input id="fQFee" type="number" min="0" class="input" placeholder="اتركه فارغاً للعودة لسعر المجموعة — أو 0 للإعفاء" value="${s.customMonthlyFee !== '' && s.customMonthlyFee !== null && s.customMonthlyFee !== undefined ? E.escHtml(s.customMonthlyFee) : ''}" />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">حفظ السعر</button>
      </form>
    `);
    document.getElementById('fQFee')?.focus();
    document.getElementById('qFeeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = document.getElementById('fQFee').value.trim();
      s.customMonthlyFee = v === '' ? null : Math.max(0, Number(v) || 0);
      saveState(); closeModal(); showToast('تم تحديث سعر الطالب ✓'); renderApp();
    });
  }

  function openBulkImportModal() {
    if (!can('stu')) return showToast('إضافة واستيراد الطلاب مش من صلاحياتك');
    const t = getTeacher();
    if (!t.groups.length) {
      showToast('أضف أول مجموعة قبل استيراد الطلاب');
      openGroupFormModal(null);
      return;
    }
    const defaultGid = (ui.activeSessionGroupId && t.groups.some(g => g.id === ui.activeSessionGroupId))
      ? ui.activeSessionGroupId : t.groups[0].id;
    let parsedRows = [];

    openModal('إضافة واستيراد الطلاب بسرعة (Excel / Google Sheets)', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="display:grid; grid-template-columns:1.3fr 1fr; gap:8px;">
          <div class="field">
            <label>المجموعة *</label>
            <select id="bulkGroupSel" class="input">
              ${t.groups.map(g => `<option value="${g.id}" ${g.id === defaultGid ? 'selected' : ''}>${E.escHtml(g.name)} (${g.monthlyFee} ج.م)</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>بداية الاشتراك (شهر) *</label>
            <input type="month" id="bulkJoinMonth" class="input" value="${E.escHtml((E.getGroupById(t, defaultGid)?.defaultJoinedMonth) || THIS_MONTH)}" />
          </div>
        </div>

        <div class="chips-row" id="bulkModeTabs">
          <button type="button" class="chip active" data-bm="file">📁 رفع ملف Excel / CSV</button>
          <button type="button" class="chip" data-bm="paste">📋 لصق من Sheets / واتساب</button>
          <button type="button" class="chip" data-bm="rapid">⚡ إضافة سريعة متتالية</button>
        </div>

        <div id="bmFileBox" style="display:flex; flex-direction:column; gap:8px;">
          <input type="file" id="bulkFileInp" accept=".xlsx,.xls,.csv,.txt" class="input" style="padding:10px;" />
          <div style="font-size:12px; color:var(--text-muted); line-height:1.5;">
            ارفع ملف <strong>Excel (.xlsx)</strong> أو <strong>CSV</strong> من Google Sheets (ملف ← تنزيل ← CSV أو Excel). الأعمدة يتم التعرف عليها تلقائياً (الاسم، رقم ولي الأمر، الكود، السعر الخاص).
          </div>
        </div>

        <div id="bmPasteBox" style="display:none; flex-direction:column; gap:8px;">
          <textarea id="bulkPasteArea" class="input" rows="5" placeholder="انسخ الصفوف من Google Sheets أو Excel والصقها هنا مباشرة، أو اكتب كل طالب في سطر:&#10;أحمد محمود علي - 01012345678&#10;مريم خالد - 01122334455"></textarea>
          <button type="button" class="btn btn-outline btn-sm" id="btnParsePaste" style="align-self:flex-start;">معاينة الأسماء</button>
        </div>

        <div id="bmRapidBox" style="display:none; flex-direction:column; gap:8px;">
          <div style="display:grid; grid-template-columns:1.2fr 1fr; gap:8px;">
            <input id="rapName" class="input" placeholder="اسم الطالب *" />
            <input id="rapPhone" class="input" inputmode="tel" placeholder="رقم ولي الأمر *" />
          </div>
          <div id="rapMsg" class="phone-alert"></div>
          <button type="button" class="btn btn-primary" id="btnRapidSave" style="width:100%;">+ إضافة وحفظ والانتقال للطالب التالي</button>
          <div id="rapCount" style="font-size:12px; color:var(--success); font-weight:800; text-align:center;"></div>
        </div>

        <div id="bulkPreviewBox" style="display:none; flex-direction:column; gap:8px; border-top:1px solid var(--border); padding-top:10px;">
          <div id="bulkPreviewStats" style="font-size:13px; font-weight:800;"></div>
          <div id="bulkPreviewList" style="max-height:190px; overflow-y:auto; display:flex; flex-direction:column; gap:6px;"></div>
          <button type="button" class="btn btn-primary" id="btnCommitBulk" style="width:100%;">تأكيد استيراد كل الطلاب الآن</button>
        </div>
      </div>
    `);

    document.getElementById('bulkGroupSel')?.addEventListener('change', (ev) => {
      const gSel = E.getGroupById(t, ev.target.value);
      const bjm = document.getElementById('bulkJoinMonth');
      if (gSel && gSel.defaultJoinedMonth && bjm) bjm.value = gSel.defaultJoinedMonth;
    });
    const previewBox = document.getElementById('bulkPreviewBox');
    const previewStats = document.getElementById('bulkPreviewStats');
    const previewList = document.getElementById('bulkPreviewList');
    const renderPreview = () => {
      if (!parsedRows.length) { previewBox.style.display = 'none'; return; }
      previewBox.style.display = 'flex';
      const validPhones = parsedRows.filter(r => E.validateEgyptPhone(r.parentPhone).valid).length;
      const missingPhones = parsedRows.length - validPhones;
      previewStats.innerHTML = `تم قراءة <strong>${parsedRows.length}</strong> طالب (${validPhones} برقم صحيح${missingPhones ? ` · <span style="color:var(--warning);">${missingPhones} بدون رقم/غير مكتمل</span>` : ''})`;
      previewList.innerHTML = parsedRows.slice(0, 80).map((r, i) => {
        const ok = E.validateEgyptPhone(r.parentPhone).valid;
        return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:6px 10px; border-radius:10px; background:var(--surface-2); font-size:13px;">
          <span style="font-weight:800;">${i + 1}. ${E.escHtml(r.name)}${r.customMonthlyFee !== null ? ` <span style="color:var(--accent); font-size:11px;">(${r.customMonthlyFee} ج.م)</span>` : ''}</span>
          <span style="color:${ok ? 'var(--success)' : 'var(--warning)'}; font-weight:700;"><bdi>${E.escHtml(r.parentPhone || 'بدون رقم')}</bdi></span>
        </div>`;
      }).join('') + (parsedRows.length > 80 ? `<div style="font-size:12px; color:var(--text-muted); text-align:center;">+ ${parsedRows.length - 80} طالب إضافي...</div>` : '');
    };

    document.querySelectorAll('#bulkModeTabs [data-bm]').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#bulkModeTabs [data-bm]').forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      const m = btn.getAttribute('data-bm');
      document.getElementById('bmFileBox').style.display = m === 'file' ? 'flex' : 'none';
      document.getElementById('bmPasteBox').style.display = m === 'paste' ? 'flex' : 'none';
      document.getElementById('bmRapidBox').style.display = m === 'rapid' ? 'flex' : 'none';
      if (m === 'rapid') previewBox.style.display = 'none';
      else if (parsedRows.length) previewBox.style.display = 'flex';
    }));

    document.getElementById('bulkFileInp').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      try {
        if (ext === 'xlsx' || ext === 'xls') {
          if (typeof window.XLSX === 'undefined') {
            showToast('افتح الإنترنت لقراءة Excel مباشرة — أو احفظ الملف كـ CSV أو انسخه في تبويب «لصق»');
            return;
          }
          const buf = await file.arrayBuffer();
          const wb = window.XLSX.read(buf, { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const matrix = window.XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
          parsedRows = E.parseBulkStudentMatrix(matrix);
        } else {
          const text = await file.text();
          parsedRows = E.parseBulkStudentText(text);
        }
        renderPreview();
        if (!parsedRows.length) showToast('لم يتم العثور على صفوف طلاب صالحة في الملف');
      } catch (err) {
        showToast('تعذّر قراءة الملف — جرّب حفظه كـ CSV أو نسخ الصفوف ولصقها');
      }
    });

    document.getElementById('btnParsePaste').addEventListener('click', () => {
      parsedRows = E.parseBulkStudentText(document.getElementById('bulkPasteArea').value);
      renderPreview();
      if (!parsedRows.length) showToast('الصق الأسماء والأرقام أولاً');
    });
    document.getElementById('bulkPasteArea').addEventListener('paste', () => {
      setTimeout(() => {
        parsedRows = E.parseBulkStudentText(document.getElementById('bulkPasteArea').value);
        renderPreview();
      }, 60);
    });

    document.getElementById('btnCommitBulk').addEventListener('click', () => {
      if (!can('stu')) return showToast('استيراد الطلاب مش من صلاحياتك');
      const gid = document.getElementById('bulkGroupSel').value;
      if (!gid || !parsedRows.length) return;
      let added = 0;
      const now = Date.now();
      const batchId = 'imp_' + now;
      const grp = E.getGroupById(t, gid);
      parsedRows.forEach((r, idx) => {
        const code = r.code || E.generateNextCode(t);
        const stu = {
          id: 'stu_' + (now + idx),
          name: r.name,
          phone: r.phone || '',
          parentPhone: r.parentPhone || '',
          parentVerified: E.validateEgyptPhone(r.parentPhone).valid,
          code,
          joinedMonth: (document.getElementById('bulkJoinMonth')?.value || THIS_MONTH),
          groupId: gid,
          customMonthlyFee: r.customMonthlyFee,
          note: r.note || '',
          importBatchId: batchId
        };
        t.students.push(stu);
        added++;
      });
      t.lastImportBatch = { id: batchId, count: added, groupName: grp ? grp.name : '', at: TODAY, by: currentActorName() };
      ui.activeSessionGroupId = gid;
      saveState(); closeModal(); E.playChime('success', state.muted);
      showToast(`تم استيراد ${added} طالب بنجاح ✓`, () => {
        const cur = getTeacher();
        cur.students = cur.students.filter(x => x.importBatchId !== batchId);
        if (cur.lastImportBatch && cur.lastImportBatch.id === batchId) cur.lastImportBatch = null;
        saveState(); renderApp(); showToast('تم التراجع عن الاستيراد وحذف الدفعة ↩');
      });
      renderApp();
    });

    let rapAdded = 0;
    const doRapidAdd = () => {
      const nameEl = document.getElementById('rapName');
      const phoneEl = document.getElementById('rapPhone');
      const msgEl = document.getElementById('rapMsg');
      const nm = nameEl.value.trim();
      const ph = phoneEl.value.trim();
      if (!nm) { msgEl.className = 'phone-alert error'; msgEl.textContent = 'اكتب اسم الطالب'; nameEl.focus(); return; }
      const guard = E.checkParentPhoneGuard(t, '', ph, null);
      if (!guard.ok) { msgEl.className = 'phone-alert error'; msgEl.textContent = guard.error; phoneEl.focus(); return; }
      msgEl.className = guard.warning ? 'phone-alert warn' : 'phone-alert';
      msgEl.textContent = guard.warning || '';
      const gid = document.getElementById('bulkGroupSel').value;
      if (can('stu')) t.students.push({
        id: 'stu_' + Date.now() + '_' + rapAdded,
        name: nm, phone: '', parentPhone: ph, parentVerified: true,
        code: E.generateNextCode(t), joinedMonth: (document.getElementById('bulkJoinMonth')?.value || THIS_MONTH), groupId: gid,
        customMonthlyFee: null, note: ''
      });
      rapAdded++;
      saveState(); E.playChime('success', state.muted);
      document.getElementById('rapCount').textContent = `تمت إضافة ${rapAdded} طالب في هذه الجلسة ✓`;
      nameEl.value = ''; phoneEl.value = ''; nameEl.focus();
      renderApp();
    };
    document.getElementById('btnRapidSave').addEventListener('click', doRapidAdd);
    document.getElementById('rapPhone').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doRapidAdd(); } });
  }

  function openStudentFormModal(sid) {
    if (!can('stu')) return showToast('الطلاب مش من صلاحياتك');
    const t = getTeacher();
    if (!sid && !t.groups.length) {
      showToast('أضف أول مجموعة أولاً قبل إضافة الطلاب');
      openGroupFormModal(null);
      return;
    }
    const ed = sid ? t.students.find(s => s.id === sid) : null;
    openModal(ed ? 'تعديل بيانات الطالب' : 'إضافة طالب جديد', `
      <form id="stuForm" style="display:flex; flex-direction:column; gap:10px;">
        <div class="field"><label>اسم الطالب *</label><input id="fSName" class="input" required value="${E.escHtml(ed ? ed.name : '')}" /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>رقم ولي الأمر (واتساب) *</label><input id="fPPhone" class="input" required inputmode="tel" placeholder="010..." value="${E.escHtml(ed ? ed.parentPhone : '')}" /></div>
          <div class="field"><label>رقم الطالب الشخصي</label><input id="fSPhone" class="input" inputmode="tel" placeholder="010..." value="${E.escHtml(ed ? ed.phone : '')}" /></div>
        </div>
        <div id="phoneGuardMsg" class="phone-alert"></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>الكود *</label><input id="fSCode" class="input" required value="${E.escHtml(ed ? ed.code : E.generateNextCode(t))}" /></div>
          <div class="field"><label>بداية الاشتراك (شهر)</label><input id="fJMonth" type="month" class="input" value="${E.escHtml(ed ? (ed.joinedMonth || THIS_MONTH) : ((E.getGroupById(t, ui.activeSessionGroupId)?.defaultJoinedMonth) || (t.groups[0]?.defaultJoinedMonth) || THIS_MONTH))}" /></div>
        </div>
        <div class="field"><label>المجموعة *</label><select id="fGId" class="input">${t.groups.map(g => `<option value="${g.id}" ${(ed ? ed.groupId === g.id : (g.id === ui.activeSessionGroupId || (!E.getGroupById(t, ui.activeSessionGroupId) && g === t.groups[0]))) ? 'selected' : ''}>${E.escHtml(g.name)} (${g.monthlyFee} ج.م)</option>`).join('')}</select></div>
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:700; cursor:pointer;">
          <input type="checkbox" id="fPVer" ${ed && ed.parentVerified ? 'checked' : ''} style="width:18px; height:18px;" />
          <span>رقم ولي الأمر موثّق ✓ (تأكدنا منه فعلياً)</span>
        </label>
        <div class="field">
          <label>سعر اشتراك خاص للطالب — ج.م (اختياري ${!isOwner() ? '— يُعدّله المدرس فقط' : ''})</label>
          <input id="fSCustomFee" type="number" min="0" class="input" placeholder="اتركه فارغاً لاستخدام سعر المجموعة — أو 0 للإعفاء" value="${ed && ed.customMonthlyFee !== '' && ed.customMonthlyFee !== null && ed.customMonthlyFee !== undefined ? E.escHtml(ed.customMonthlyFee) : ''}" ${!isOwner() ? 'readonly style="opacity:0.65;"' : ''} />
        </div>
        <div class="field"><label>ملاحظة (اختياري)</label><input id="fSNote" class="input" value="${E.escHtml(ed ? ed.note : '')}" /></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">${ed ? 'حفظ التعديل' : 'إضافة الطالب'}</button>
      </form>
    `);

    const pInp = document.getElementById('fPPhone');
    const sInp = document.getElementById('fSPhone');
    const alertBox = document.getElementById('phoneGuardMsg');
    const runGuard = () => {
      const res = E.checkParentPhoneGuard(t, sInp.value, pInp.value, ed ? ed.id : null);
      if (!res.ok) { alertBox.className = 'phone-alert error'; alertBox.textContent = res.error; return false; }
      if (res.warning) { alertBox.className = 'phone-alert warn'; alertBox.textContent = res.warning; return true; }
      alertBox.className = 'phone-alert'; alertBox.textContent = ''; return true;
    };
    pInp.addEventListener('blur', runGuard);
    if (!ed) {
      document.getElementById('fGId')?.addEventListener('change', (ev) => {
        const gSel = E.getGroupById(t, ev.target.value);
        const jmEl = document.getElementById('fJMonth');
        if (gSel && gSel.defaultJoinedMonth && jmEl) jmEl.value = gSel.defaultJoinedMonth;
      });
    }
    sInp.addEventListener('blur', runGuard);

    document.getElementById('stuForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!runGuard()) { E.playChime('error', state.muted); return; }
      const obj = {
        id: ed ? ed.id : 'stu_' + Date.now(),
        name: document.getElementById('fSName').value.trim(),
        phone: sInp.value.trim(),
        parentPhone: pInp.value.trim(),
        parentVerified: document.getElementById('fPVer').checked,
        code: document.getElementById('fSCode').value.trim(),
        joinedMonth: document.getElementById('fJMonth').value || THIS_MONTH,
        groupId: document.getElementById('fGId').value,
        customMonthlyFee: (() => {
          const el = document.getElementById('fSCustomFee');
          const v = el ? el.value.trim() : '';
          return v === '' ? null : Math.max(0, Number(v) || 0);
        })(),
        note: document.getElementById('fSNote').value.trim()
      };
      if (ed) Object.assign(ed, obj); else if (can('stu')) t.students.push(obj);
      ui.selectedStudentId = obj.id; ui.activeStudentId = obj.id;
      saveState(); closeModal(); showToast(ed ? 'تم تحديث بيانات الطالب ✓' : 'تمت إضافة الطالب ✓'); renderApp();
    });
  }

  function openExamFormModal() {
    const t = getTeacher();
    openModal('إنشاء امتحان شامل / دوري جديد', `
      <form id="examForm" style="display:flex; flex-direction:column; gap:10px;">
        <div class="field"><label>اسم الامتحان *</label><input id="fExT" class="input" required placeholder="مثال: امتحان الفصل الأول (شامل)" /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>التاريخ</label><input id="fExD" type="date" class="input" value="${TODAY}" /></div>
          <div class="field"><label>الدرجة العظمى *</label><input id="fExM" type="number" class="input" required value="50" min="1" /></div>
        </div>
        <div class="field"><label>المجموعة المستهدفة</label>
          <select id="fExG" class="input">
            <option value="all">كل المجموعات</option>
            ${t.groups.map(g => `<option value="${g.id}">${E.escHtml(g.name)}</option>`).join('')}
          </select>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">إنشاء الامتحان وبدء الرصد</button>
      </form>
    `);
    document.getElementById('examForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const ex = {
        id: 'ex_' + Date.now(),
        title: document.getElementById('fExT').value.trim(),
        date: document.getElementById('fExD').value || TODAY,
        maxScore: Number(document.getElementById('fExM').value) || 50,
        groupId: document.getElementById('fExG').value,
        scores: {}
      };
      t.exams.push(ex);
      ui.selectedExamId = ex.id;
      ui.tab = 'exams';
      saveState(); closeModal(); showToast('تم إنشاء الامتحان ✓'); renderApp();
    });
  }

  function openGroupFormModal(gid) {
    if (!gid && !isOwner()) return showToast('إضافة مجموعة جديدة للمدرس فقط');
    if (!can('stu') && !isOwner()) return showToast('إدارة المجموعات مش من صلاحياتك');
    const t = getTeacher();
    const ed = gid ? E.getGroupById(t, gid) : null;
    openModal(ed ? 'تعديل المجموعة' : 'إضافة مجموعة جديدة', `
      <form id="grpForm" style="display:flex; flex-direction:column; gap:10px;">
        <div class="field"><label>اسم المجموعة ومواعيدها *</label><input id="fGN" class="input" required value="${E.escHtml(ed ? ed.name : '')}" /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>الصف الدراسي</label><input id="fGG" class="input" value="${E.escHtml(ed ? ed.grade : '')}" placeholder="مثال: أولى ثانوي" /></div>
          <div class="field"><label>شهر بداية المجموعة</label><input id="fGStart" type="month" class="input" value="${E.escHtml((ed && ed.defaultJoinedMonth) || THIS_MONTH)}" /></div>
        </div>
        <div class="field"><label>الاشتراك الشهري (ج.م) ${!isOwner() && ed ? '(يُعدّله المدرس فقط)' : '*'}</label><input id="fGF" type="number" class="input" required value="${ed ? ed.monthlyFee : ''}" placeholder="أدخل قيمة الاشتراك (أو 0)" min="0" ${!isOwner() && ed ? 'readonly style="opacity:0.65;"' : ''} /></div>
        ${ed && isOwner() ? `<label style="display:flex; align-items:center; gap:8px; font-size:12px; color:var(--text-muted); cursor:pointer;"><input type="checkbox" id="fGApplyStart" /><span>تطبيق شهر البداية على طلاب المجموعة الحاليين (الذين بدايتهم أحدث)</span></label>` : ''}
        <button type="submit" class="btn btn-primary" style="width:100%;">حفظ</button>
      </form>
    `);
    document.getElementById('grpForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const startMo = document.getElementById('fGStart').value || THIS_MONTH;
      const obj = { name: document.getElementById('fGN').value.trim(), grade: document.getElementById('fGG').value.trim(), monthlyFee: Number(document.getElementById('fGF').value) || 0, defaultJoinedMonth: startMo };
      if (ed) {
        Object.assign(ed, obj);
        if (document.getElementById('fGApplyStart')?.checked) {
          t.students.filter(s => s.groupId === ed.id).forEach(s => { if (!s.joinedMonth || s.joinedMonth > startMo) s.joinedMonth = startMo; });
        }
      } else {
        const ng = { id: 'grp_' + Date.now(), ...obj };
        t.groups.push(ng); ui.activeSessionGroupId = ng.id;
      }
      saveState(); closeModal(); showToast('تم الحفظ ✓'); renderApp();
    });
  }

  function openAssistantsModal() {
    const t = getTeacher();
    openModal('إدارة السكرتارية والمساعدين', `
      <div class="list-stack" style="margin-bottom:14px;">
        ${(t.assistants || []).map(a => `
          <div class="item-row">
            <div class="item-info"><div class="item-name">${E.escHtml(a.name)}</div><div class="item-meta"><span>PIN: ${E.escHtml(a.pin)}</span><span>${E.escHtml(a.email)}</span></div>${[['pay','تحصيل'],['stu','طلاب'],['rev','إيرادات']].map(([k,l]) => `<label><input type="checkbox" data-perm="${k}" data-a="${a.id}" ${(a.perms?.[k] ?? k !== 'rev') ? 'checked' : ''}/> ${l}</label> `).join('')}</div>
            <button type="button" class="btn btn-danger-outline btn-sm" data-del-asst="${a.id}">إزالة</button>
          </div>
        `).join('') || `<div class="empty-state" style="padding:14px;">لا يوجد مساعدون بعد.</div>`}
      </div>
      <form id="asstForm" style="display:flex; flex-direction:column; gap:10px; border-top:1px solid var(--border); padding-top:12px;">
        <div class="field"><label>اسم السكرتير / المساعد</label><input id="fAN" class="input" required /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>الإيميل (لمزامنة Firebase)</label><input id="fAE" type="email" class="input" required /></div>
          <div class="field"><label>رمز PIN (4 أرقام)</label><input id="fAP" class="input" maxlength="4" inputmode="numeric" required placeholder="2222" /></div>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">إضافة سكرتير</button>
      </form>
    `);
    document.querySelectorAll('[data-perm]').forEach(c => c.addEventListener('change', () => { const a = t.assistants.find(x => x.id === c.dataset.a); a.perms = { pay: true, stu: true, rev: false, ...a.perms, [c.dataset.perm]: c.checked }; saveState(); }));
    document.getElementById('asstForm').insertAdjacentHTML('beforebegin', `<p>معرّف المساحة: <b>${E.escHtml(t.workspaceId)}</b></p>`);
    document.querySelectorAll('[data-del-asst]').forEach(b => b.addEventListener('click', () => {
      t.assistants = t.assistants.filter(x => x.id !== b.getAttribute('data-del-asst'));
      saveState(); openAssistantsModal();
    }));
    document.getElementById('asstForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const np = document.getElementById('fAP').value.trim();
      if (!/^\d{4}$/.test(np) || matchPinAccount(np)) return showToast('اختار PIN من 4 أرقام ومش مستخدم');
      t.assistants.push({ id: 'asst_' + Date.now(), name: document.getElementById('fAN').value.trim(), email: document.getElementById('fAE').value.trim().toLowerCase(), pin: document.getElementById('fAP').value.replace(/\D/g, '').slice(0, 4) || '2222', active: true });
      saveState(); showToast('تمت إضافة المساعد ✓'); openAssistantsModal();
    });
  }

  const DEFAULT_FB_CONFIG = "{\"apiKey\": \"AIzaSyD_5XbI4X27cArxfl2nzQC3-XnDPeuHT0w\", \"authDomain\": \"mutabaat-center.firebaseapp.com\", \"projectId\": \"mutabaat-center\", \"storageBucket\": \"mutabaat-center.firebasestorage.app\", \"messagingSenderId\": \"533113375879\", \"appId\": \"1:533113375879:web:f321027d00088d82ba3c22\"}";
  function openFirebaseModal() {
    const t = getTeacher();
    const cfgVal = (state.firebaseConfigText && state.firebaseConfigText.trim()) ? state.firebaseConfigText : DEFAULT_FB_CONFIG;
    openModal('المزامنة السحابية الموحّدة (Firebase)', `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:12px; color:var(--text-muted);">إعدادات مشروعك <strong>mutabaat-center</strong> جاهزة تلقائياً. فقط اكتب الإيميل والباسورد واضغط اتصال!</div>
        <div class="field"><label>معرّف المساحة المشترك (Workspace ID)</label><input id="fFbWid" class="input" value="${E.escHtml(t.workspaceId || state.cloudWorkspaceId || t.id)}" placeholder="istishari_center" /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>البريد الإلكتروني</label><input id="fFbE" type="email" class="input" placeholder="abdullah@center.app" /></div>
          <div class="field"><label>كلمة المرور</label><input id="fFbP" type="password" class="input" placeholder="••••••" /></div>
        </div>
        <details>
          <summary style="font-size:12px; color:var(--text-muted); cursor:pointer;">إعدادات المشروع (مُجهزة تلقائياً — افتح فقط للتعديل)</summary>
          <textarea id="fFbJ" class="input" rows="3" style="margin-top:6px; font-size:11px; direction:ltr;">${E.escHtml(cfgVal)}</textarea>
        </details>
        <div id="fbErrBox" class="phone-alert"></div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-primary" id="btnFbGo" style="flex:1;">اتصال ومزامنة</button>
          ${state.cloudConnected ? `<button type="button" class="btn btn-danger-outline" id="btnFbOff">قطع</button>` : ''}
        </div>
      </div>
    `);
    document.getElementById('btnFbGo').addEventListener('click', async () => {
      const errBox = document.getElementById('fbErrBox');
      errBox.className = 'phone-alert'; errBox.textContent = '';
      try {
        const wid = document.getElementById('fFbWid').value.trim() || t.id;
        const rawJson = (document.getElementById('fFbJ').value || DEFAULT_FB_CONFIG).trim();
        const cfg = JSON.parse(rawJson);
        state.firebaseConfigText = rawJson;
        t.workspaceId = wid;
        state.cloudWorkspaceId = wid;
        const email = document.getElementById('fFbE').value.trim();
        const pass = document.getElementById('fFbP').value;
        if (!email || !pass) throw new Error('يرجى كتابة البريد الإلكتروني وكلمة المرور أولاً');
        errBox.className = 'phone-alert warn'; errBox.textContent = 'جاري الاتصال بالسحابة...';
        await Cloud.initAndSignIn(cfg, email, pass);
        state.cloudConnected = true;
        const remote = await Cloud.fetchWorkspaceData(wid);
        if (!remote) {
          await Cloud.pushWorkspaceData(wid, t);
        } else {
          const merged = mergeTeacher(t, remote);
          merged.id = t.id; merged.workspaceId = wid;
          state.teachers[t.id] = merged; takeSnap(merged);
        }
        listenCloud(t.id, wid);
        saveState(true); closeModal(); showToast('تم تفعيل المزامنة السحابية بأمان 🟢'); renderApp();
      } catch (err) {
        errBox.className = 'phone-alert error';
        errBox.textContent = 'فشل الاتصال: ' + (err.message || 'تأكد من الإيميل وكلمة المرور وتوفر الإنترنت');
      }
    });
    document.getElementById('btnFbOff')?.addEventListener('click', async () => {
      await Cloud.signOutCloud(); state.cloudConnected = false; saveState(); closeModal(); renderApp();
    });
  }

  function openConfirmModal(title, msg, onYes) {
    openModal(title, `
      <div style="font-size:14px; color:var(--text-muted); margin-bottom:16px;">${E.escHtml(msg)}</div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn btn-danger-outline" id="cYes" style="flex:1;">نعم، تأكيد</button>
        <button type="button" class="btn btn-outline" id="cNo" style="flex:1;">إلغاء</button>
      </div>
    `);
    document.getElementById('cYes').addEventListener('click', () => { closeModal(); onYes(); });
    document.getElementById('cNo').addEventListener('click', closeModal);
  }

  function exportCsvReport() {
    if (!can('rev')) return showToast('التقرير المالي من صلاحية المدرس فقط');
    const t = getTeacher();
    const m = ui.paymentsMonth;
    const rows = [['القسم', 'الكود', 'الاسم', 'المجموعة / البيان', 'ولي الأمر', 'الحالة / التاريخ', 'المبلغ (ج.م)', 'المُحصِّل']];
    t.students.forEach(s => {
      const g = E.getGroupById(t, s.groupId);
      const paidAmt = E.getPaidAmount(t, s.id, m);
      const pay = E.getStudentPaymentForMonth(t, s.id, m);
      const st = s.archived ? 'مؤرشف' : (pay ? 'مدفوع' : (paidAmt > 0 ? 'دفع جزئي' : 'متأخر'));
      rows.push(['اشتراك شهري', s.code, s.name, g ? g.name : '', s.parentPhone || '', st, paidAmt, pay ? (pay.recordedBy || '') : '']);
    });
    (t.bookletPayments || []).filter(bp => (bp.month || (bp.paidAt || '').slice(0, 7)) === m).forEach(bp => {
      const s = t.students.find(x => x.id === bp.studentId);
      const bk = t.booklets.find(x => x.id === bp.bookletId);
      rows.push(['مذكرات', s ? s.code : '—', s ? s.name : 'طالب', bk ? bk.title : 'مذكرة', s ? (s.parentPhone || '') : '', bp.paidAt || '', bp.amount || 0, bp.recordedBy || '']);
    });
    (t.revisionPayments || []).filter(rp => (rp.paidAt || '').startsWith(m)).forEach(rp => {
      const s = t.students.find(x => x.id === rp.studentId);
      const rv = t.revisions.find(x => x.id === rp.revisionId);
      rows.push([rp.isGuest ? 'مراجعة (ضيف)' : 'مراجعة', s ? s.code : 'ضيف', rp.guestName || (s ? s.name : 'طالب'), rv ? rv.title : 'مراجعة', s ? (s.parentPhone || '') : '', rp.paidAt || '', rp.amount || 0, rp.recordedBy || '']);
    });
    (t.extraPayments || []).filter(ep => (ep.date || '').startsWith(m)).forEach(ep => {
      const s = t.students.find(x => x.id === ep.studentId);
      rows.push(['حصة إضافية', s ? s.code : '—', s ? s.name : 'طالب', ep.title || 'إضافية', s ? (s.parentPhone || '') : '', ep.date || '', ep.amount || 0, ep.recordedBy || '']);
    });
    const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadBlob(csv, `تقرير_السنتر_الشامل_${m}.csv`, 'text/csv;charset=utf-8;');
    showToast('تم تصدير التقرير المالي الشامل ✓');
  }

  function exportJsonBackup() {
    if (!isOwner()) return showToast('النسخ الاحتياطي من صلاحية المدرس فقط');
    try { localStorage.setItem('mutabaat_last_backup_at', String(Date.now())); } catch (e) {}
    downloadBlob(JSON.stringify(state, null, 2), `نسخة_احتياطية_${TODAY}.json`, 'application/json');
    showToast('تم حفظ النسخة الاحتياطية ✓');
    renderApp();
  }

  function shouldShowWeeklyBackupReminder(t) {
    if (!isOwner() || !t || !t.students || !t.students.length) return false;
    try {
      const now = Date.now();
      const snooze = Number(localStorage.getItem('mutabaat_backup_snooze_until') || 0);
      if (snooze > now) return false;
      let last = Number(localStorage.getItem('mutabaat_last_backup_at') || 0);
      if (!last) {
        let first = Number(localStorage.getItem('mutabaat_first_seen_at') || 0);
        if (!first) { localStorage.setItem('mutabaat_first_seen_at', String(now)); return false; }
        last = first;
      }
      return (now - last) >= 7 * 24 * 60 * 60 * 1000;
    } catch (e) { return false; }
  }

  async function downloadBlob(content, filename, mime) {
    const P = window.Capacitor?.Plugins;
    if (P?.Filesystem && P?.Share) {
      const f = await P.Filesystem.writeFile({ path: filename, data: content, directory: 'CACHE', encoding: 'utf8' });
      try {
        return await P.Share.share({ title: filename, files: [f.uri], dialogTitle: filename });
      } catch (e) {
        return P.Share.share({ title: filename, url: f.uri, dialogTitle: filename }).catch(() => {});
      }
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function savePngDataUrl(dataUrl, filename) {
    const P = window.Capacitor?.Plugins;
    if (P?.Filesystem && P?.Share) {
      try {
        const base64 = String(dataUrl || '').replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
        const f = await P.Filesystem.writeFile({ path: filename, data: base64, directory: 'CACHE' });
        try {
          await P.Share.share({ title: filename, files: [f.uri], dialogTitle: 'حفظ أو مشاركة الصورة' });
        } catch (e) {
          await P.Share.share({ title: filename, url: f.uri, dialogTitle: 'حفظ أو مشاركة الصورة' });
        }
        showToast('تم تجهيز الصورة للمشاركة أو الحفظ ✓');
        return;
      } catch (err) {
        showToast('تعذّر حفظ الصورة على الجهاز');
        return;
      }
    }
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: filename });
        return;
      }
    } catch (e) {}
    const a = document.createElement('a'); a.href = dataUrl; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    showToast('تم حفظ الصورة PNG ✓');
  }

  async function printOrExportHtmlDoc(title, bodyHtml, filename, printClass, targetElId) {
    const P = window.Capacitor?.Plugins;
    const isNativeApk = Boolean(P?.Filesystem && P?.Share && (window.Capacitor?.isNativePlatform ? window.Capacitor.isNativePlatform() : true));
    if (isNativeApk) {
      const isThermal = printClass === 'print-thermal-58' || printClass === 'print-thermal-80';
      const pageW = printClass === 'print-thermal-58' ? '58mm' : (printClass === 'print-thermal-80' ? '80mm' : 'A4');
      const fullHtml = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${E.escHtml(title)}</title>
<style>
  @page { size: ${isThermal ? pageW + ' auto' : 'A4 portrait'}; margin: ${isThermal ? '2mm' : '8mm'}; }
  * { box-sizing: border-box; font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif; }
  body { margin: 0; padding: 12px; background: #f8fafc; color: #0f172a; direction: rtl; }
  .apk-print-bar { display: flex; gap: 8px; justify-content: center; margin-bottom: 14px; padding: 10px; background: #1e3a5f; color: #fff; border-radius: 12px; }
  .apk-print-bar button { background: #10b981; color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 800; font-size: 14px; cursor: pointer; }
  .batch-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8mm; }
  .batch-card-cell { break-inside: avoid; page-break-inside: avoid; }
  .id-card { border: 1.5px solid #cbd5e1; border-radius: 14px; overflow: hidden; background: #fff; }
  .dual-id-head { background: #1e3a5f; color: #fff; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; }
  .dual-id-code { background: rgba(255,255,255,0.2); padding: 3px 8px; border-radius: 8px; font-weight: 900; font-size: 13px; }
  .dual-id-body { display: flex; gap: 10px; padding: 10px 12px; align-items: center; }
  .qr-box { width: 72px; height: 72px; flex-shrink: 0; }
  .qr-box svg { width: 100%; height: 100%; display: block; }
  .barcode-box { margin-top: 6px; }
  .barcode-box svg { width: 100%; height: 34px; display: block; }
  .parent-rep-card { max-width: 560px; margin: 0 auto; border-radius: 16px; overflow: hidden; border: 1.5px solid #cbd5e1; background: #fff; }
  .parent-rep-head { display: flex; align-items: center; gap: 10px; padding: 14px 16px; background: #1e3a5f; color: #fff; }
  .parent-rep-body { padding: 14px 16px; }
  .parent-rep-stu { margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px dashed #cbd5e1; }
  .parent-rep-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
  .pr-kpi { background: #f1f5f9; border-radius: 10px; padding: 8px; text-align: center; }
  .pr-kpi span { display: block; font-size: 11px; color: #475569; }
  .pr-kpi strong { display: block; font-size: 15px; font-weight: 900; }
  .pr-sec { margin-top: 10px; padding-top: 8px; border-top: 1px solid #e2e8f0; }
  .pr-sec-title { font-size: 12px; font-weight: 900; color: #1e3a5f; margin-bottom: 6px; }
  .pr-row { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0; }
  .thermal-preview { max-width: ${isThermal ? pageW : '380px'}; margin: 0 auto; border: 1.5px solid #cbd5e1; border-radius: 14px; overflow: hidden; background: #fff; }
  .receipt-banner { background: #1e3a5f; color: #fff; padding: 14px; text-align: center; }
  .receipt-logo-wrap { width: 48px; height: 48px; margin: 0 auto 6px; border-radius: 12px; overflow: hidden; background: #fff; }
  .receipt-amount-hero { padding: 12px; text-align: center; background: #ecfdf5; border-bottom: 1px dashed #cbd5e1; }
  .receipt-amount-val { font-size: 26px; font-weight: 900; color: #059669; }
  .receipt-rows { padding: 12px 14px; }
  .receipt-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
  .receipt-foot-note { text-align: center; font-size: 11px; color: #64748b; padding: 8px; }
  @media print { .apk-print-bar { display: none !important; } body { background: #fff; padding: 0; } }
</style>
</head>
<body>
  <div class="apk-print-bar">
    <button type="button" onclick="window.print()">🖨 طباعة / حفظ PDF</button>
  </div>
  ${bodyHtml}
</body>
</html>`;
      try {
        const f = await P.Filesystem.writeFile({ path: filename, data: fullHtml, directory: 'CACHE', encoding: 'utf8' });
        try {
          await P.Share.share({ title, files: [f.uri], dialogTitle: 'افتح بالمتصفح للطباعة أو الحفظ PDF' });
        } catch (e) {
          await P.Share.share({ title, url: f.uri, dialogTitle: 'افتح بالمتصفح للطباعة أو الحفظ PDF' });
        }
        showToast('تم تجهيز ملف الطباعة — اختر Chrome أو الطابعة ✓');
        return;
      } catch (err) {
        showToast('تعذّر تجهيز ملف الطباعة على الجهاز');
        return;
      }
    }
    if (targetElId) {
      const el = document.getElementById(targetElId);
      if (el) el.innerHTML = bodyHtml;
    }
    if (printClass) document.body.classList.add(printClass);
    setTimeout(() => {
      window.print();
      if (printClass) document.body.classList.remove(printClass);
    }, 180);
  }

  function openRevisionFormModal(revId) {
    if (!isOwner()) { showToast('إدارة المراجعات وأسعارها من صلاحية المدرس فقط'); return; }
    const t = getTeacher();
    const ed = revId ? t.revisions.find(r => r.id === revId) : null;
    const grades = E.getGradesList(t);
    openModal(ed ? 'تعديل حصة المراجعة' : 'إنشاء حصة مراجعة جديدة (بسعر مستقل)', `
      <form id="revForm" style="display:flex; flex-direction:column; gap:10px;">
        <div class="field"><label>اسم المراجعة *</label><input id="fRevT" class="input" required placeholder="مثال: مراجعة الفصل الأول / ليلة الامتحان" value="${E.escHtml(ed ? ed.title : '')}" /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>سعر المراجعة (ج.م — مستقل عن الدرس) *</label><input id="fRevF" type="number" min="0" class="input" required placeholder="مثال: 80 (أو 0 لمجانية)" value="${ed ? ed.fee : ''}" /></div>
          <div class="field"><label>التاريخ</label><input id="fRevD" type="date" class="input" value="${E.escHtml(ed ? ed.date : TODAY)}" /></div>
        </div>
        <div class="field">
          <label>الصف المستهدف</label>
          <select id="fRevG" class="input">
            <option value="all" ${!ed || !ed.grade || ed.grade === 'all' ? 'selected' : ''}>كل الصفوف</option>
            ${grades.map(gr => `<option value="${E.escHtml(gr)}" ${ed && ed.grade === gr ? 'selected' : ''}>${E.escHtml(gr)}</option>`).join('')}
          </select>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">${ed ? 'حفظ تعديل المراجعة' : 'إنشاء المراجعة'}</button>
      </form>
    `);
    document.getElementById('revForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const obj = {
        title: document.getElementById('fRevT').value.trim(),
        fee: Math.max(0, Number(document.getElementById('fRevF').value) || 0),
        date: document.getElementById('fRevD').value || TODAY,
        grade: document.getElementById('fRevG').value || 'all'
      };
      if (ed) Object.assign(ed, obj);
      else {
        const nr = { id: 'rev_' + Date.now(), ...obj };
        t.revisions.push(nr);
        ui.activeRevisionId = nr.id;
      }
      ui.activeSessionGroupId = 'revision';
      saveState(); closeModal(); showToast('تم حفظ حصة المراجعة ✓'); renderApp();
    });
  }

  function openStudentMonthsLedgerModal(sid) {
    const t = getTeacher();
    const s = t.students.find(x => x.id === sid);
    if (!s) return;
    const months = E.enumerateMonths(s.joinedMonth || THIS_MONTH, THIS_MONTH);
    openModal(`سجل شهور الطالب — ${s.name}`, `
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${isOwner() ? `
          <div style="display:flex; align-items:flex-end; gap:8px; padding-bottom:10px; border-bottom:1px solid var(--border);">
            <div class="field" style="flex:1;">
              <label>بداية حساب الاشتراك لهذا الطالب (شهر)</label>
              <input type="month" id="ledgerJoinMonth" class="input" value="${E.escHtml(s.joinedMonth || THIS_MONTH)}" />
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="btnSaveLedgerJoin" style="min-height:42px;">تحديث البداية</button>
          </div>
        ` : ''}
        <div style="font-size:12px; color:var(--text-muted);">اضغط أمام أي شهر سابق لتسجيل سداده أو إلغائه؛ وباقي الشهور غير المدفوعة ستظهر تلقائياً في المتأخرين.</div>
        <div class="list-stack" style="max-height:280px; overflow-y:auto;">
          ${months.map(ym => {
            const p = E.getStudentPaymentForMonth(t, s.id, ym);
            const fee = E.getStudentMonthlyFee(t, s, ym);
            return `
              <div class="item-row">
                <div class="item-info">
                  <div class="item-name">${E.formatMonthAr(ym)}</div>
                  <div class="item-meta"><span>${p ? `مدفوع ${p.amount} ج.م (${E.formatDateAr(p.paidAt)})` : `غير مدفوع — ${fee} ج.م`}</span></div>
                </div>
                <div style="display:flex; gap:6px;">
                  ${p ? `
                    <button type="button" class="btn btn-outline btn-sm" data-lg-rec="${ym}">إيصال</button>
                    ${isOwner() ? `<button type="button" class="btn btn-danger-outline btn-sm" data-lg-unpay="${ym}">إلغاء</button>` : ''}
                  ` : `
                    <button type="button" class="btn btn-primary btn-sm" data-lg-pay="${ym}">تسجيل دفع (${fee})</button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `);
    document.getElementById('btnSaveLedgerJoin')?.addEventListener('click', () => {
      const nv = document.getElementById('ledgerJoinMonth').value;
      if (!nv) return;
      s.joinedMonth = nv;
      saveState(); showToast('تم تحديث شهر البداية ✓'); renderApp(); openStudentMonthsLedgerModal(sid);
    });
    document.querySelectorAll('[data-lg-pay]').forEach(b => b.addEventListener('click', () => {
      if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
      const ym = b.getAttribute('data-lg-pay');
      const fee = E.getStudentMonthlyFee(t, s, ym);
      recordMonthlyPayment(s.id, ym, fee);
      E.playChime('success', state.muted); renderApp(); openStudentMonthsLedgerModal(sid);
    }));
    document.querySelectorAll('[data-lg-unpay]').forEach(b => b.addEventListener('click', () => {
      if (!isOwner()) return;
      const ym = b.getAttribute('data-lg-unpay');
      t.payments = t.payments.filter(p => !(p.studentId === s.id && p.month === ym));
      saveState(); showToast('تم إلغاء سداد الشهر'); renderApp(); openStudentMonthsLedgerModal(sid);
    }));
    document.querySelectorAll('[data-lg-rec]').forEach(b => b.addEventListener('click', () => {
      const ym = b.getAttribute('data-lg-rec');
      const p = E.getStudentPaymentForMonth(t, s.id, ym);
      if (p) openReceiptModal(p, s, `اشتراك شهر ${E.formatMonthAr(ym)}`);
    }));
  }

  function openBookletFormModal(bookletId) {
    if (!isOwner()) { showToast('إضافة وتعديل المذكرات من صلاحية المدرس فقط'); return; }
    const t = getTeacher();
    const ed = bookletId ? t.booklets.find(b => b.id === bookletId) : null;
    const grades = E.getGradesList(t);
    const activeGrp = E.getGroupById(t, ui.activeSessionGroupId);
    const defGrade = ed ? (ed.grade || '') : (activeGrp && activeGrp.grade ? activeGrp.grade : '');
    const defMonth = (ed && ed.month) || ui.paymentsMonth || THIS_MONTH;
    openModal(ed ? 'تعديل أو حذف المذكرة' : 'إضافة مذكرة جديدة (للشرح أو المراجعة)', `
      <form id="bkForm" style="display:flex; flex-direction:column; gap:10px;">
        <div class="field"><label>اسم المذكرة *</label><input id="fBkT" class="input" required placeholder="مثال: مذكرة المراجعة النهائية — فلسفة" value="${E.escHtml(ed ? ed.title : '')}" /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="field"><label>السعر (ج.م — 0 لو مجاني)</label><input id="fBkP" type="number" class="input" value="${ed ? ed.price : ''}" min="0" placeholder="مثال: 45" /></div>
          <div class="field"><label>الشهر المالي (تُحسب حصيلتها فيه)</label><input id="fBkM" type="month" class="input" value="${E.escHtml(defMonth)}" /></div>
        </div>
        <div class="field">
          <label>الصف الدراسي المستهدف</label>
          <select id="fBkG" class="input">
            <option value="" ${!defGrade ? 'selected' : ''}>كل الصفوف</option>
            ${grades.map(g => `<option value="${E.escHtml(g)}" ${defGrade === g ? 'selected' : ''}>${E.escHtml(g)}</option>`).join('')}
            ${defGrade && !grades.includes(defGrade) ? `<option value="${E.escHtml(defGrade)}" selected>${E.escHtml(defGrade)}</option>` : ''}
          </select>
        </div>
        <div style="font-size:12px; color:var(--text-muted);">✓ ستظهر المذكرة تلقائياً فقط لطلاب الصف المحدد، وتُضاف حصيلتها لإيراد الشهر المالي المختار (مثلاً ديسمبر).</div>
        <button type="submit" class="btn btn-primary" style="width:100%;">${ed ? 'حفظ التعديلات' : 'إضافة المذكرة'}</button>
        ${ed ? `<button type="button" class="btn btn-danger-outline btn-sm" id="btnDelBooklet" style="width:100%;">🗑 حذف المذكرة نهائياً</button>` : ''}
      </form>
    `);
    document.getElementById('bkForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const obj = {
        title: document.getElementById('fBkT').value.trim(),
        price: Math.max(0, Number(document.getElementById('fBkP').value) || 0),
        grade: document.getElementById('fBkG').value.trim(),
        month: document.getElementById('fBkM').value || THIS_MONTH
      };
      if (ed) {
        Object.assign(ed, obj);
        (t.bookletPayments || []).forEach(bp => { if (bp.bookletId === ed.id) bp.month = obj.month; });
        showToast('تم تعديل المذكرة ✓');
      } else {
        const bk = { id: 'bk_' + Date.now(), ...obj };
        t.booklets.push(bk);
        ui.activeBookletId = bk.id;
        showToast('تمت إضافة المذكرة ✓');
      }
      saveState(); closeModal(); renderApp();
    });
    if (ed) {
      let delArmed = false;
      document.getElementById('btnDelBooklet')?.addEventListener('click', (e) => {
        if (!delArmed) {
          delArmed = true;
          e.currentTarget.textContent = '⚠ اضغط مرة أخرى لتأكيد حذف المذكرة وسجلاتها';
          e.currentTarget.style.background = 'var(--danger)'; e.currentTarget.style.color = '#fff';
          return;
        }
        t.booklets = t.booklets.filter(b => b.id !== ed.id);
        t.bookletPayments = (t.bookletPayments || []).filter(bp => bp.bookletId !== ed.id);
        ui.activeBookletId = t.booklets[0] ? t.booklets[0].id : '';
        saveState(); closeModal(); showToast('تم حذف المذكرة ✓'); renderApp();
      });
    }
  }

  /* ==========================================================================
     ROLE-SPECIFIC INTERACTIVE COACH-MARK TOUR (تعليمات تفاعلية على الأيقونات)
     ========================================================================== */
  function getTourSteps() {
    if (isOwner()) {
      return [
        { sel: '#tourSessionBar', title: 'تقسيم الصفوف والمجموعات', body: 'من هنا تختار الصف والمجموعة الشغالة الآن، أو تنشئ مجموعة جديدة بضغطة واحدة، أو تفتح حصة مراجعة إضافية.' },
        { sel: '#tourModeSwitch', title: 'وضع ساعة الذروة ⇄ بطاقة QR', body: 'اختر «كشف ساعة الذروة» لو 30 طالب دخلوا سوا أو الكاميرا علّقت، أو «بطاقة الطالب» للعمل مع QR والقارئ الخارجي.' },
        { sel: '#tourRushSheet', title: 'كشف المجموعة والمذكرات', body: 'شبه شيت الإكسيل تماماً: تحضير + اشتراك الشهر + استلام ودفع المذكرة بلمسة واحدة، وتقدر تضيف مذكرات جديدة بأسعارها من زر «+ مذكرة».' },
        { sel: '[data-nav="exams"]', title: 'الامتحانات الشاملة والدورية', body: 'قسم مخصص لامتحانات كل أسبوعين أو الشهر: رصد الدرجات، ترتيب الأوائل، وإرسال النتيجة لولي الأمر على واتساب.' },
        { sel: '[data-nav="settings"]', title: 'إدارة السكرتير والمزامنة السحابية', body: 'من الإعدادات تغيّر اسمك ورمز PIN، وتضيف سكرتير بصلاحيات آمنة، وتفعّل مزامنة Firebase بـ Workspace ID مشترك.' },
        { sel: '#btnLockApp', title: 'قفل الشاشة وتبديل المستخدم', body: 'اضغط هنا لقفل الشاشة أو الدخول برمز السكرتير (2222) أو حساب زميلك (3333) بخصوصية كاملة.' }
      ];
    }
    return [
      { sel: '#tourSessionBar', title: '1) اختيار المجموعة أو إضافتها', body: 'أول ما تبدأ الحصة اختار الصف والمجموعة من هنا؛ ومن صلاحيتك أيضاً إضافة مجموعة جديدة أو تعديل مواعيدها لزميلك المدرس.' },
      { sel: '#tourRushSheet', title: '2) كشف ساعة الذروة (بديل الإكسيل)', body: 'لو الطلاب دخلوا مع بعض أو الكاميرا علّقت: اضغط ضغطة واحدة قدام اسم الطالب لتسجيل الحضور، تحصيل الشهر، أو تسليم المذكرة.' },
      { sel: '#btnCmdQr', title: '3) مسح QR وحضور التعويض', body: 'امسح كارنيه الطالب بالكاميرا أو القارئ الخارجي؛ لو الطالب من مجموعة تانية هيتسجل تلقائياً «حضور تعويض».' },
      { sel: '#btnRushAddStu', title: '4) إضافة طالب جديد وحارس الأرقام', body: 'من صلاحيتك تسجيل أي طالب جديد؛ السيستم بيمنع تلقائياً إن الطالب يكتب رقمه الشخصي مكان رقم ولي أمره.' },
      { sel: '.b-queue', title: '5) طابور غياب المجموعة فقط', body: 'بيظهر هنا الغائبون من المجموعة المفتوحة بس، وحالة «تم الإرسال ✓» بتتحفظ وتتزامن مع المدرس لحظياً.' },
      { sel: '#btnLockApp', title: '6) قفل الشاشة بعد انتهاء الحصة', body: 'اضغط على القفل لقفل الشاشة أو تسليم الجهاز للمدرس للدخول برمز PIN الخاص به.' }
    ];
  }

  function startGuidedTour() {
    if (ui.tab !== 'home') { ui.tab = 'home'; renderApp(); }
    ui.tourActive = true;
    ui.tourStep = 0;
    renderTourOverlay();
  }

  function stopGuidedTour() {
    ui.tourActive = false;
    document.getElementById('tourLayer')?.remove();
  }

  function renderTourOverlay() {
    document.getElementById('tourLayer')?.remove();
    if (!ui.tourActive) return;
    const steps = getTourSteps();
    const step = steps[ui.tourStep];
    if (!step) { stopGuidedTour(); return; }

    let target = document.querySelector(step.sel);
    if (!target || target.offsetParent === null) target = document.querySelector('.top-shell');
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const rect = target.getBoundingClientRect();
    const pad = 6;
    const layer = document.createElement('div');
    layer.id = 'tourLayer';
    const roleLabel = isOwner() ? 'تعليمات المدرس' : 'تعليمات السكرتير';

    const popW = Math.min(340, window.innerWidth - 28);
    let topPos = rect.bottom + 14;
    if (topPos + 210 > window.innerHeight) topPos = Math.max(16, rect.top - 210);
    let leftPos = Math.min(Math.max(14, rect.left + (rect.width / 2) - (popW / 2)), window.innerWidth - popW - 14);

    layer.innerHTML = `
      <div class="tour-highlight" style="top:${Math.max(4, rect.top - pad)}px; left:${Math.max(4, rect.left - pad)}px; width:${rect.width + pad * 2}px; height:${rect.height + pad * 2}px;"></div>
      <div class="tour-popover" style="top:${topPos}px; left:${leftPos}px;">
        <span class="tour-role-tag">${roleLabel} • ${ui.tourStep + 1} من ${steps.length}</span>
        <h4 class="tour-title">${E.escHtml(step.title)}</h4>
        <p class="tour-body">${E.escHtml(step.body)}</p>
        <div class="tour-foot">
          <button type="button" class="btn btn-outline btn-sm" id="btnTourClose">إنهاء</button>
          <div style="display:flex; gap:6px;">
            ${ui.tourStep > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="btnTourPrev">السابق</button>` : ''}
            <button type="button" class="btn btn-primary btn-sm" id="btnTourNext">${ui.tourStep < steps.length - 1 ? 'التالي ←' : 'فهمت ✓'}</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(layer);
    document.getElementById('btnTourClose').addEventListener('click', stopGuidedTour);
    document.getElementById('btnTourPrev')?.addEventListener('click', () => { ui.tourStep--; renderTourOverlay(); });
    document.getElementById('btnTourNext').addEventListener('click', () => {
      if (ui.tourStep < steps.length - 1) { ui.tourStep++; renderTourOverlay(); }
      else { stopGuidedTour(); showToast('أصبحت جاهزاً للعمل الآن ✓'); }
    });
  }

  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : null;
  }
  function mixHex(hex, targetHex, weight) {
    const a = hexToRgb(hex), b = hexToRgb(targetHex);
    if (!a || !b) return hex;
    const w = Math.max(0, Math.min(1, weight));
    const toH = (v) => Math.round(v).toString(16).padStart(2, '0');
    return '#' + toH(a.r + (b.r - a.r) * w) + toH(a.g + (b.g - a.g) * w) + toH(a.b + (b.b - a.b) * w);
  }
  function applyTheme(t) {
    const themeId = (t && t.theme) || 'navy';
    const modeId = state.mode || 'light';
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    htmlEl.setAttribute('data-theme', themeId);
    htmlEl.setAttribute('data-mode', modeId);
    bodyEl.setAttribute('data-theme', themeId);
    bodyEl.setAttribute('data-mode', modeId);

    const customVars = ['--hero-bg', '--hero-bg-2', '--bg', '--surface-2', '--accent-soft', '--border-accent'];
    if (themeId === 'custom' && t && /^#[0-9a-fA-F]{6}$/.test(t.customThemeColor || '')) {
      const base = t.customThemeColor;
      const lighter = mixHex(base, '#FFFFFF', 0.22);
      const isDark = modeId === 'dark';
      const bg = isDark ? mixHex(base, '#05070B', 0.86) : mixHex(base, '#FFFFFF', 0.89);
      const sf2 = isDark ? mixHex(base, '#0A0E17', 0.68) : mixHex(base, '#FFFFFF', 0.78);
      const soft = isDark ? `rgba(${hexToRgb(base).r},${hexToRgb(base).g},${hexToRgb(base).b},0.28)` : mixHex(base, '#FFFFFF', 0.82);
      htmlEl.style.setProperty('--hero-bg', base);
      htmlEl.style.setProperty('--hero-bg-2', lighter);
      htmlEl.style.setProperty('--bg', bg);
      htmlEl.style.setProperty('--surface-2', sf2);
      htmlEl.style.setProperty('--accent-soft', soft);
      htmlEl.style.setProperty('--border-accent', soft);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', base);
    } else {
      customVars.forEach(v => htmlEl.style.removeProperty(v));
      const colors = { navy: '#141B2D', emerald: '#0A4F3A', plum: '#5E1437', burgundy: '#5E1437', teal: '#0A5261', slate: '#1E3A5F' };
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', colors[themeId] || '#141B2D');
    }
  }
  function renderApp() {
    const t = getTeacher();
    document.title = t.name ? `${t.name} — متابعة السنتر` : 'متابعة السنتر';
    applyTheme(t);
    if (ui.locked) renderLoginGate();
    else renderMainShell();
  }

  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeModal(); });

  // === V9.0: Single Zoom Mechanism (No Pinch Conflict) + Student Quick Sheet + End Session + More Tools ===
  function applyAppZoom(pct, silent) {
    const clamped = Math.max(85, Math.min(145, Math.round(pct / 5) * 5));
    ui.zoomPct = clamped;
    document.documentElement.style.zoom = (clamped / 100);
    try { localStorage.setItem('mutabaat_zoom_pct', String(clamped)); } catch (e) {}
    if (!silent) showToast('حجم العرض: ' + clamped + '%');
  }
  try {
    const savedZ = Number(localStorage.getItem('mutabaat_zoom_pct'));
    if (savedZ >= 85 && savedZ <= 145) applyAppZoom(savedZ, true);
    else ui.zoomPct = 100;
  } catch (e) { ui.zoomPct = 100; }

  function triggerStudentMonthlyPay(sid, targetMonth, afterDone) {
    const curT = getTeacher();
    const s = curT.students.find(x => x.id === sid);
    if (!s) return;
    const month = targetMonth || (ui.activeDate || TODAY).slice(0, 7);
    const unpaid = E.getUnpaidMonthsForStudent(curT, s, month);
    if (!unpaid.length) {
      const pay = E.getStudentPaymentForMonth(curT, s.id, month);
      if (pay) openReceiptModal(pay, s, `اشتراك شهر ${E.formatMonthAr(month)}`);
      else showToast('الطالب معفي من الاشتراك ✓');
    } else if (unpaid.length === 1) {
      if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
      if (ui.expressCollect) {
        const p = recordMonthlyPayment(s.id, unpaid[0].month, unpaid[0].fee);
        E.playChime('success', state.muted); renderApp();
        showToast(`✓ تم تحصيل ${unpaid[0].fee} ج.م (${unpaid[0].label}) من ${s.name}`, p ? () => {
          const c2 = getTeacher();
          c2.payments = (c2.payments || []).filter(x => x.id !== p.id);
          saveState(); renderApp(); showToast('تم التراجع عن التحصيل ↩');
        } : null);
        if (typeof afterDone === 'function') afterDone();
      } else {
        openCollectPaymentModal({
          type: 'monthly', student: s, defaultAmount: unpaid[0].fee, defaultMonth: unpaid[0].month,
          title: `تحصيل اشتراك — ${unpaid[0].label}`, badge: 'اشتراك شهري',
          onConfirm: (amt, chosenMonth, showRec) => {
            const p = recordMonthlyPayment(s.id, chosenMonth, amt);
            E.playChime('success', state.muted); renderApp();
            if (showRec && p) openReceiptModal(p, s, `اشتراك شهر ${E.formatMonthAr(chosenMonth)}`);
            else if (typeof afterDone === 'function') afterDone();
          }
        });
      }
    } else {
      if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
      openChooseMonthPayModal(s, unpaid);
    }
  }

  function openStudentQuickSheet(sid) {
    const t = getTeacher();
    const s = t.students.find(x => x.id === sid);
    if (!s) return;
    const h = E.escHtml;
    const g = E.getGroupById(t, s.groupId);
    const date = ui.activeDate || TODAY;
    const month = ui.tab === 'payments' ? (ui.paymentsMonth || THIS_MONTH) : date.slice(0, 7);
    const sessGid = ensureActiveSessionGroup(t);
    const isRevSess = sessGid === 'revision';
    const sessGrp = (!isRevSess && sessGid !== 'extra') ? E.getGroupById(t, sessGid) : null;
    const revKey = 'rev:' + (ui.activeRevisionId || 'general');
    const effKey = isRevSess ? revKey : sessGid;
    const isMakeup = !isRevSess && E.isMakeupAttendance(s, sessGid);
    const matchAtt = (a) => a.studentId === s.id && a.date === date && (
      isRevSess ? a.sessionGroupId === revKey : !(a.sessionGroupId || '').startsWith('rev:')
    );
    const attToday = t.attendance.find(a => matchAtt(a) && a.status === 'present');
    const visibleBooklets = E.getBookletsForGrade(t, g ? g.grade : '');
    const activeBooklet = (ui.activeBookletId && visibleBooklets.find(b => b.id === ui.activeBookletId)) || visibleBooklets[0] || null;
    const bkPay = activeBooklet ? E.getStudentBookletPayment(t, s.id, activeBooklet.id) : null;
    const latestExam = t.exams.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0] || null;
    const exScore = latestExam && latestExam.scores && latestExam.scores[s.id] != null
      ? `${latestExam.scores[s.id]} / ${latestExam.maxScore} (${latestExam.title})` : 'لا توجد درجة مسجلة';
    const curFee = E.getStudentMonthlyFee(t, s, month);
    const unpaidMonths = E.getUnpaidMonthsForStudent(t, s, month);
    const paidAll = unpaidMonths.length === 0;
    const paidAmt = E.getPaidAmount(t, s.id, month);
    const remAmt = Math.max(0, curFee - paidAmt);
    const payBtnLbl = paidAll
      ? (curFee === 0 ? '✓ معفي من الاشتراك' : `✓ مدفوع (${E.formatMonthAr(month)}) — عرض الإيصال`)
      : (unpaidMonths.length > 1
          ? `💳 تحصيل الاشتراك (متأخر ${unpaidMonths.length} شهور)`
          : (paidAmt > 0 ? `💳 استكمال الاشتراك (متبقي ${remAmt} ج.م)` : `💳 تحصيل اشتراك ${E.formatMonthAr(month)} (${curFee} ج.م)`));

    openModal(`${s.name} (#${s.code})`, `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button type="button" class="rush-pill-btn ${paidAll ? 'done' : (unpaidMonths.length > 1 ? 'late' : 'unpaid')}" id="qsPayBtn" style="width:100%; min-height:46px; font-size:14px; font-weight:900;" ${!paidAll && !can('pay') ? 'disabled style="width:100%; min-height:46px; font-size:14px; font-weight:900; opacity:0.55;"' : ''}>
          ${payBtnLbl}
        </button>
        <button type="button" class="btn ${attToday ? 'btn-outline' : 'btn-primary'} btn-sm" id="qsAttendBtn" style="width:100%; min-height:44px; font-weight:900;">
          ${attToday
            ? `✓ مسجّل حضور اليوم${attToday.isMakeup ? ' (تعويض)' : ''} — اضغط لإلغاء التحضير`
            : (isMakeup
                ? `✓ تسجيل حضور تعويض في ${h(sessGrp ? sessGrp.name : 'الحصة الحالية')}`
                : '✓ تسجيل حضور اليوم')}
        </button>
        ${isMakeup && !attToday ? `<div style="font-size:12px; color:var(--primary); background:var(--bg); padding:7px 10px; border-radius:10px; border:1px dashed var(--primary);">حضور تعويض لحصة واحدة فقط — لن يتغير مجموعته الأصلية ولن يُحسب غائباً في مجموعته.</div>` : ''}
        <div style="padding:10px 12px; border-radius:14px; background:var(--bg); border:1px solid var(--border); font-size:13px;">
          <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <span>المجموعة: <strong>${h(g ? g.name : '—')}</strong></span>
            <span>الاشتراك: <strong>${curFee === 0 ? 'معفي' : curFee + ' ج.م'}</strong></span>
          </div>
          <div style="display:flex; justify-content:space-between; gap:8px; margin-top:6px; flex-wrap:wrap;">
            <span>ولي الأمر: <bdi>${h(s.parentPhone || 'غير مسجل')}</bdi></span>
            <span>آخر امتحان: <strong>${h(exScore)}</strong></span>
          </div>
        </div>

        ${activeBooklet ? `
          <button type="button" class="btn ${bkPay ? 'btn-outline' : 'btn-primary'} btn-sm" id="qsBookletBtn" style="width:100%;" ${!bkPay && !can('pay') ? 'disabled style="width:100%; opacity:0.55;"' : ''}>
            ${bkPay ? `✓ استلم المذكرة: ${h(activeBooklet.title)} (عرض الإيصال)` : `📘 تسليم مذكرة: ${h(activeBooklet.title)}${Number(activeBooklet.price) > 0 ? ` (${activeBooklet.price} ج.م)` : ''}`}
          </button>
        ` : ''}

        <div class="more-tools-grid">
          <button type="button" class="more-tool-btn" id="qsParentRep" style="border-color:var(--primary); color:var(--primary);">📊 تقرير ولي الأمر</button>
          <button type="button" class="more-tool-btn" id="qsWaPresent">💬 واتساب حضور</button>
          <button type="button" class="more-tool-btn" id="qsOpenProfile">🪪 الكارنيه والملف</button>
          ${isOwner() ? `<button type="button" class="more-tool-btn" id="qsQuickFee">🏷 سعر خاص</button>` : ''}
          ${can('stu') ? `<button type="button" class="more-tool-btn" id="qsEditStu">✎ تعديل البيانات</button>` : ''}
        </div>
      </div>
    `);

    document.getElementById('qsPayBtn')?.addEventListener('click', () => {
      closeModal();
      triggerStudentMonthlyPay(s.id, month);
    });
    document.getElementById('qsAttendBtn')?.addEventListener('click', () => {
      const curT = getTeacher();
      const ex = curT.attendance.find(a => matchAtt(a) && a.status === 'present');
      if (ex) {
        closeModal();
        cancelAttendanceWithUndo(s.id, matchAtt, s.name);
      } else {
        recordAttendance(s.id, date, effKey, null, null);
        E.playChime('success', state.muted); closeModal(); renderApp();
        showToast(isMakeup ? `✓ تم تسجيل حضور تعويض لـ ${s.name}` : `✓ تم تسجيل حضور ${s.name}`, () => {
          const c2 = getTeacher();
          c2.attendance = (c2.attendance || []).filter(a => !matchAtt(a));
          saveState(); renderApp(); showToast('تم التراجع عن التحضير ↩');
        });
      }
    });
    document.getElementById('qsParentRep')?.addEventListener('click', () => openParentReportModal(s.id));
    document.getElementById('qsWaPresent')?.addEventListener('click', () => sendPresentWA(s.id));
    document.getElementById('qsOpenProfile')?.addEventListener('click', () => {
      ui.selectedStudentId = s.id; ui.tab = 'students'; ui.studentsSubTab = 'students'; closeModal(); renderApp();
    });
    document.getElementById('qsQuickFee')?.addEventListener('click', () => openQuickFeeModal(s.id));
    document.getElementById('qsEditStu')?.addEventListener('click', () => openStudentFormModal(s.id));
    document.getElementById('qsBookletBtn')?.addEventListener('click', () => {
      if (!activeBooklet) return;
      const curT = getTeacher();
      const ex = E.getStudentBookletPayment(curT, s.id, activeBooklet.id);
      if (ex) { openReceiptModal(ex, s, `مذكرة: ${activeBooklet.title}`); return; }
      if (!can('pay')) return showToast('التحصيل مش من صلاحياتك');
      if (ui.expressCollect) {
        const bp = { id: 'bp_' + Date.now(), serial: E.generateReceiptSerial(curT, TODAY), studentId: s.id, bookletId: activeBooklet.id, amount: Number(activeBooklet.price) || 0, month: activeBooklet.month || ui.paymentsMonth || THIS_MONTH, paidAt: TODAY, recordedBy: currentActorName() };
        curT.bookletPayments.push(bp);
        saveState(); E.playChime('success', state.muted); closeModal(); renderApp();
        showToast(`✓ استلم ${s.name} — ${activeBooklet.title}`, () => {
          const c2 = getTeacher();
          c2.bookletPayments = (c2.bookletPayments || []).filter(x => x.id !== bp.id);
          saveState(); renderApp(); showToast('تم التراجع عن تسليم المذكرة ↩');
        });
      } else {
        openCollectPaymentModal({
          type: 'booklet', student: s, defaultAmount: Number(activeBooklet.price) || 0, defaultMonth: activeBooklet.month || ui.paymentsMonth || THIS_MONTH,
          title: `مذكرة: ${activeBooklet.title}`, badge: Number(activeBooklet.price) > 0 ? 'مذكرة مدفوعة' : 'استلام مجاني',
          onConfirm: (amt, chosenMonth, showRec) => {
            const c2 = getTeacher();
            const bp = { id: 'bp_' + Date.now(), serial: E.generateReceiptSerial(c2, TODAY), studentId: s.id, bookletId: activeBooklet.id, amount: amt, month: chosenMonth, paidAt: TODAY, recordedBy: currentActorName() };
            c2.bookletPayments.push(bp);
            saveState(); E.playChime('success', state.muted); renderApp();
            if (showRec) openReceiptModal(bp, s, `مذكرة: ${activeBooklet.title}`);
          }
        });
      }
    });
  }

  function openEndSessionModal() {
    const t = getTeacher();
    const date = ui.activeDate || TODAY;
    const sessGid = ensureActiveSessionGroup(t);
    const isExtra = sessGid === 'extra';
    const isRevision = sessGid === 'revision';
    const grp = (!isExtra && !isRevision) ? E.getGroupById(t, sessGid) : null;
    const abs = (!isExtra && !isRevision) ? E.getSessionAbsents(t, date, sessGid) : [];
    const unsent = abs.filter(s => !(t.absentNotified && t.absentNotified[`${date}_${s.id}`]));
    const canSeeRev = can('rev');
    const h = E.escHtml;

    openModal('🏁 إنهاء الحصة', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${canSeeRev ? `<button type="button" class="btn btn-primary btn-sm" id="esCashbox" style="flex:1;">💵 تقفيل اليومية (خزينة اليوم)</button>` : ''}
          ${unsent.length ? `<button type="button" class="btn btn-whatsapp btn-sm" id="esNextAbs" style="flex:1;">${ICONS.whatsapp}<span>إرسال للغائب التالي (${unsent.length})</span></button>` : ''}
        </div>
        <div style="font-weight:900; font-size:14px;">
          ${isExtra || isRevision ? 'الحصص الإضافية والمراجعات لا تُسجّل غياباً إجبارياً' : `الغياب اليوم — ${h(grp ? grp.name : '')} (${abs.length} طالب)`}
        </div>
        <div style="display:flex; flex-direction:column; gap:7px; max-height:280px; overflow-y:auto;">
          ${abs.map(s => {
            const sent = Boolean(t.absentNotified && t.absentNotified[`${date}_${s.id}`]);
            return `
              <div class="tx-audit-row">
                <div style="min-width:0; flex:1;">
                  <div style="font-weight:800; font-size:13.5px;">${h(s.name)} <span style="font-size:11.5px; color:var(--text-muted);">#${h(s.code)}</span></div>
                  <div style="font-size:11.5px; color:var(--text-muted);"><bdi>${h(s.parentPhone || 'بدون رقم')}</bdi></div>
                </div>
                <button type="button" class="btn ${sent ? 'btn-outline' : 'btn-whatsapp'} btn-sm" data-es-wa="${s.id}">${sent ? 'تم ✓' : 'واتساب'}</button>
              </div>
            `;
          }).join('') || `<div class="empty-state" style="padding:14px;">ممتاز! لا يوجد غياب في هذه الحصة ✓</div>`}
        </div>
      </div>
    `);

    document.getElementById('esCashbox')?.addEventListener('click', () => openDailyCashboxModal(date));
    document.getElementById('esNextAbs')?.addEventListener('click', () => {
      if (unsent[0]) { sendAbsentWA(unsent[0].id); openEndSessionModal(); }
    });
    document.querySelectorAll('[data-es-wa]').forEach(b => b.addEventListener('click', () => {
      sendAbsentWA(b.getAttribute('data-es-wa'));
      openEndSessionModal();
    }));
  }


  function openAddRevisionGuestModal() {
    const t = getTeacher();
    const rv = (ui.activeRevisionId && (t.revisions || []).find(r => r.id === ui.activeRevisionId)) || (t.revisions || [])[0];
    if (!rv) return showToast('أنشئ حصة مراجعة أولاً');
    const h = E.escHtml;
    openModal(`+ ضيف مراجعة — ${rv.title}`, `
      <form id="modRevGuestForm" class="form-grid">
        <div style="font-size:12.5px; color:var(--text-muted); background:var(--bg); padding:8px 10px; border-radius:10px;">
          يُسجّل كطالب خارجي لحصة المراجعة فقط — خارج المجموعات وبدون اشتراك شهري.
        </div>
        <div class="field">
          <label>اسم الطالب الخارجي *</label>
          <input type="text" id="mrgName" class="input" required placeholder="الاسم ثلاثي..." />
        </div>
        <div class="field">
          <label>رقم ولي الأمر (اختياري)</label>
          <input type="tel" id="mrgPhone" class="input" placeholder="010..." style="direction:ltr; text-align:right;" />
        </div>
        <div class="field">
          <label>رسوم المراجعة (ج.م)</label>
          <input type="number" id="mrgFee" class="input" min="0" value="${Number(rv.fee) || 0}" ${!isOwner() ? 'readonly style="opacity:0.7;"' : ''} />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">⚡ تسجيل حضور ودفع الضيف ✓</button>
      </form>
    `);
    document.getElementById('modRevGuestForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const curT = getTeacher();
      const name = (document.getElementById('mrgName').value || '').trim();
      const phone = (document.getElementById('mrgPhone').value || '').trim();
      const fee = Math.max(0, Number(document.getElementById('mrgFee').value) || 0);
      if (!name) return;
      if (fee > 0 && !can('pay')) return showToast('التحصيل مش من صلاحياتك');
      const gid = 'rg_' + Date.now() + '_' + Math.floor(Math.random() * 999);
      const guest = { id: gid, revisionId: rv.id, name, phone, amount: fee, paidAt: TODAY, recordedBy: currentActorName() };
      curT.revisionGuests = curT.revisionGuests || [];
      curT.revisionGuests.push(guest);
      saveState(); E.playChime('success', state.muted); closeModal(); renderApp();
      showToast(`✓ تم تسجيل الضيف ${name} (${fee} ج.م)`, () => {
        const c2 = getTeacher();
        c2.revisionGuests = (c2.revisionGuests || []).filter(x => x.id !== gid);
        saveState(); renderApp(); showToast('تم التراجع عن تسجيل الضيف ↩');
      });
    });
  }

  function openStartTermModal() {
    if (!isOwner()) return showToast('إدارة الترم من صلاحية المدرس فقط');
    const t = getTeacher();
    const h = E.escHtml;
    const activeStudents = (t.students || []).filter(s => !s.archived);
    const nextTermLabel = t.currentTerm === 'term2' ? 'ترم جديد' : 'الترم الثاني';
    const defMonth = (() => {
      const [y, m] = THIS_MONTH.split('-').map(Number);
      const ny = m === 12 ? y + 1 : y;
      const nm = m === 12 ? 1 : m + 1;
      return `${ny}-${String(nm).padStart(2, '0')}`;
    })();

    openModal(`🎓 بدء ${nextTermLabel}`, `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="font-size:12.5px; color:var(--text-muted); background:var(--bg); padding:10px 12px; border-radius:12px; line-height:1.7;">
          • الطلاب المحددون بالصح <b>يكملون معك</b> بنفس الكارنيهات والأكواد.<br/>
          • أي طالب <b>تشيل الصح من قدامه</b> يتأرشف تلقائياً (تتوقف متأخراته الجديدة مع حفظ سجله القديم).<br/>
          • تُحفظ امتحانات ومذكرات ومراجعات الترم الحالي في <b>الأرشيف</b> ليبدأ ${nextTermLabel} نضيفاً.
        </div>

        <div class="field" style="margin:0;">
          <label>شهر بداية ${nextTermLabel} (للطلاب الجدد والمجموعات):</label>
          <input type="month" id="inTermStartMonth" class="input" value="${h(defMonth)}" />
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:13px;">الطلاب المكمّلون (${activeStudents.length} طالب):</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" id="btnTermSelAll" style="min-height:30px; font-size:11.5px;">تحديد الكل</button>
            <button type="button" class="btn btn-outline btn-sm" id="btnTermSelNone" style="min-height:30px; font-size:11.5px;">إلغاء الكل</button>
          </div>
        </div>

        <div style="max-height:210px; overflow-y:auto; display:flex; flex-direction:column; gap:6px; padding:6px; border:1px solid var(--border); border-radius:12px; background:var(--bg);">
          ${activeStudents.length ? activeStudents.map(s => {
            const g = E.getGroupById(t, s.groupId);
            return `
              <label style="display:flex; align-items:center; gap:8px; padding:6px 8px; border-radius:10px; background:var(--surface); cursor:pointer; font-size:13px;">
                <input type="checkbox" class="chk-term-keep" value="${h(s.id)}" checked style="width:18px; height:18px;" />
                <span style="flex:1; font-weight:800;">${h(s.name)} <span style="font-size:11px; color:var(--text-muted);">(#${h(s.code)} • ${h(g ? g.name : '')})</span></span>
              </label>
            `;
          }).join('') : `<div style="text-align:center; padding:12px; color:var(--text-muted); font-size:12.5px;">لا يوجد طلاب نشطون حالياً</div>`}
        </div>

        <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; font-weight:700; cursor:pointer;">
          <input type="checkbox" id="chkTermAutoBackup" checked style="width:18px; height:18px;" />
          <span>حفظ نسخة احتياطية JSON تلقائياً قبل بدء ${nextTermLabel}</span>
        </label>

        <button type="button" class="btn btn-primary" id="btnConfirmStartTerm" style="width:100%;">🎓 تأكيد وبدء ${nextTermLabel} الآن</button>
      </div>
    `);

    document.getElementById('btnTermSelAll')?.addEventListener('click', () => {
      document.querySelectorAll('.chk-term-keep').forEach(c => { c.checked = true; });
    });
    document.getElementById('btnTermSelNone')?.addEventListener('click', () => {
      document.querySelectorAll('.chk-term-keep').forEach(c => { c.checked = false; });
    });
    document.getElementById('btnConfirmStartTerm')?.addEventListener('click', () => {
      const startM = document.getElementById('inTermStartMonth').value || defMonth;
      const keepIds = new Set(Array.from(document.querySelectorAll('.chk-term-keep:checked')).map(c => c.value));
      const doBackup = Boolean(document.getElementById('chkTermAutoBackup')?.checked);
      if (doBackup) exportJsonBackup();

      const curT = getTeacher();
      const prevLabel = curT.currentTerm === 'term2' ? 'ترم سابق' : 'الترم الأول';
      const archiveEntry = {
        id: 'arch_' + Date.now(),
        label: prevLabel,
        archivedAt: TODAY,
        termStartMonth: curT.termStartMonth || '',
        examsCount: (curT.exams || []).length,
        bookletsCount: (curT.booklets || []).length,
        revisionsCount: (curT.revisions || []).length,
        exams: (curT.exams || []).slice(),
        booklets: (curT.booklets || []).slice(),
        revisions: (curT.revisions || []).slice(),
        revisionGuestsCount: (curT.revisionGuests || []).length
      };
      curT.termArchives = curT.termArchives || [];
      curT.termArchives.unshift(archiveEntry);

      let archivedCount = 0;
      (curT.students || []).forEach(s => {
        if (!s.archived && !keepIds.has(s.id)) {
          s.archived = true;
          s.archivedMonth = THIS_MONTH;
          archivedCount++;
        }
      });

      (curT.groups || []).forEach(g => { g.defaultJoinedMonth = startM; });
      curT.exams = [];
      curT.booklets = [];
      curT.revisions = [];
      curT.revisionGuests = [];
      curT.currentTerm = 'term2';
      curT.termStartMonth = startM;
      ui.activeBookletId = '';
      ui.activeRevisionId = '';
      saveState(); closeModal(); renderApp();
      showToast(`🎓 تم بدء ${nextTermLabel} (من ${E.formatMonthAr(startM)})${archivedCount ? ` وأرشفة ${archivedCount} طالب` : ''} ✓`);
    });
  }

  function openTermArchiveModal() {
    if (!isOwner()) return showToast('أرشيف الترم من صلاحية المدرس فقط');
    const t = getTeacher();
    const h = E.escHtml;
    const list = t.termArchives || [];
    openModal('📂 أرشيف الترم السابق', `
      <div style="display:flex; flex-direction:column; gap:10px; max-height:65vh; overflow-y:auto;">
        ${list.length ? list.map(a => `
          <div style="padding:12px; border-radius:14px; background:var(--bg); border:1px solid var(--border);">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:14px;">${h(a.label || 'الترم الأول')}</strong>
              <span style="font-size:11.5px; color:var(--text-muted);">أُرشِف في ${h(E.formatDateAr(a.archivedAt || TODAY))}</span>
            </div>
            <div style="font-size:12.5px; color:var(--text-muted); margin-top:6px;">
              📝 امتحانات: <b>${a.examsCount || 0}</b> • 📘 مذكرات: <b>${a.bookletsCount || 0}</b> • ★ مراجعات: <b>${a.revisionsCount || 0}</b> • ضيوف مراجعة: <b>${a.revisionGuestsCount || 0}</b>
            </div>
            ${(a.exams && a.exams.length) ? `
              <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border); font-size:12px;">
                <strong>امتحانات الترم المؤرشف:</strong>
                ${a.exams.slice(0, 8).map(ex => `<div style="margin-top:3px;">• ${h(ex.title)} (${h(ex.date || '')}) — من ${ex.maxScore}</div>`).join('')}
              </div>
            ` : ''}
          </div>
        `).join('') : `<div class="empty-state">لا توجد بيانات مؤرشفة بعد.</div>`}
      </div>
    `);
  }

  function openMoreToolsModal() {
    const t = getTeacher();
    const h = E.escHtml;
    const sessGid = ensureActiveSessionGroup(t);
    const grp = E.getGroupById(t, sessGid);
    const visibleBooklets = E.getBookletsForGrade(t, grp ? grp.grade : '');
    const activeBooklet = (ui.activeBookletId && visibleBooklets.find(b => b.id === ui.activeBookletId)) || visibleBooklets[0] || null;
    const canSeeRev = can('rev');

    openModal('⋯ أدوات إضافية', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="more-tools-grid">
          ${can('stu') ? `<button type="button" class="more-tool-btn" id="mtBulkImport">📥 استيراد Excel / لصق</button>` : ''}
          ${isOwner() ? `<button type="button" class="more-tool-btn" id="mtAddGroup">➕ مجموعة جديدة</button>` : ''}
          <button type="button" class="more-tool-btn" id="mtBatchA4">🖨 كارنيهات A4</button>
          ${canSeeRev ? `<button type="button" class="more-tool-btn" id="mtExcel">📊 كشف Excel المالي</button>` : ''}
          ${isOwner() ? `<button type="button" class="more-tool-btn" id="mtToggleExpress">⚡ تحصيل بلمسة: ${ui.expressCollect ? 'مفعّل' : 'موقوف'}</button>` : ''}
          <button type="button" class="more-tool-btn" id="mtTour">❓ جولة التعليمات</button>
        </div>

        <div style="padding:10px 12px; border-radius:14px; background:var(--bg); border:1px solid var(--border);">
          <div style="font-size:12.5px; font-weight:800; margin-bottom:6px;">📘 المذكرات النشطة</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${visibleBooklets.length ? `
              <select id="mtSelBooklet" class="input" style="flex:1; min-height:38px; font-size:13px;">
                ${visibleBooklets.map(b => `<option value="${b.id}" ${activeBooklet && activeBooklet.id === b.id ? 'selected' : ''}>${h(b.title)}${Number(b.price) > 0 ? ` (${b.price} ج.م)` : ' (مجاني)'}</option>`).join('')}
              </select>
            ` : `<span style="font-size:12px; color:var(--text-muted); flex:1;">لا توجد مذكرات مضافة</span>`}
            ${isOwner() && activeBooklet ? `<button type="button" class="btn btn-outline btn-sm" id="mtEditBooklet">✎</button>` : ''}
            ${isOwner() ? `<button type="button" class="btn btn-primary btn-sm" id="mtAddBooklet">+ مذكرة</button>` : ''}
          </div>
        </div>

        <div style="padding:10px 12px; border-radius:14px; background:var(--bg); border:1px solid var(--border);">
          <div style="font-size:12.5px; font-weight:800; margin-bottom:6px;">🔍 حجم العرض (${ui.zoomPct || 100}%)</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${[85, 100, 115, 130, 145].map(z => `<button type="button" class="btn ${(ui.zoomPct || 100) === z ? 'btn-primary' : 'btn-outline'} btn-sm" data-set-zoom="${z}" style="flex:1; min-width:52px;">${z}%</button>`).join('')}
          </div>
        </div>
      </div>
    `);

    document.getElementById('mtBulkImport')?.addEventListener('click', () => openBulkImportModal());
    document.getElementById('mtAddGroup')?.addEventListener('click', () => openGroupFormModal(null));
    document.getElementById('mtBatchA4')?.addEventListener('click', () => openBatchPrintModal());
    document.getElementById('mtExcel')?.addEventListener('click', () => { closeModal(); exportCsvReport(); });
    document.getElementById('mtTour')?.addEventListener('click', () => { closeModal(); startTour(); });
    document.getElementById('mtToggleExpress')?.addEventListener('click', () => {
      if (!isOwner()) return showToast('تبديل التحصيل بلمسة للمدرس فقط');
      ui.expressCollect = !ui.expressCollect;
      try { localStorage.setItem('mutabaat_express_collect', ui.expressCollect ? '1' : '0'); } catch (e) {}
      showToast(ui.expressCollect ? '⚡ تم تفعيل التحصيل الفوري بلمسة واحدة' : 'تم التحويل للتحصيل بنافذة تأكيد');
      openMoreToolsModal();
    });
    document.getElementById('mtSelBooklet')?.addEventListener('change', (e) => { ui.activeBookletId = e.target.value; renderApp(); });
    document.getElementById('mtEditBooklet')?.addEventListener('click', () => openBookletFormModal(ui.activeBookletId));
    document.getElementById('mtAddBooklet')?.addEventListener('click', () => openBookletFormModal(null));
    document.querySelectorAll('[data-set-zoom]').forEach(b => b.addEventListener('click', () => {
      applyAppZoom(Number(b.getAttribute('data-set-zoom')) || 100, false);
      openMoreToolsModal();
    }));
  }

  document.addEventListener('click', (e) => {
    const qBtn = e.target.closest('[data-open-quick]');
    if (qBtn) { openStudentQuickSheet(qBtn.getAttribute('data-open-quick')); return; }
    if (e.target.closest('#btnEndSession')) { openEndSessionModal(); return; }
    if (e.target.closest('#btnMoreTools')) { openMoreToolsModal(); return; }
    if (e.target.closest('#btnRushAddGuest')) { openAddRevisionGuestModal(); return; }
    if (e.target.closest('#btnWeeklyBackupNow')) { exportJsonBackup(); return; }
    if (e.target.closest('#btnWeeklyBackupSnooze')) {
      try { localStorage.setItem('mutabaat_backup_snooze_until', String(Date.now() + 24 * 60 * 60 * 1000)); } catch (err) {}
      renderApp();
      showToast('سنذكّرك غداً بالنسخة الاحتياطية');
      return;
    }
  });

  renderApp();

  window.addEventListener('online', () => { if (state.cloudConnected && !Cloud.isReady()) location.reload(); else renderApp(); });
  window.addEventListener('offline', () => renderApp());
  function showLate(filterGid, filterQ) {
    const t = getTeacher(), h = E.escHtml, m = ui.paymentsMonth || THIS_MONTH;
    const fGid = filterGid || 'all';
    const fQ = (filterQ || '').trim().toLowerCase();
    const canSeeRev = can('rev');
    const allRows = t.students
      .map(s => ({ s, g: E.getGroupById(t, s.groupId), u: E.getUnpaidMonthsForStudent(t, s, THIS_MONTH).filter(x => x.fee > 0) }))
      .filter(r => r.u.length > 0);
    const rows = allRows.filter(r => {
      if (fGid !== 'all' && r.s.groupId !== fGid) return false;
      if (!fQ) return true;
      return (r.s.name || '').toLowerCase().includes(fQ) || (r.s.code || '').toLowerCase().includes(fQ) || (r.s.parentPhone || '').includes(fQ);
    });
    const totalDue = rows.reduce((sum, r) => sum + r.u.reduce((a, x) => a + x.fee, 0), 0);

    openModal('دفتر المتأخرين والمتبقيات', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="late-kpi-grid">
          <div class="late-kpi-card">
            <span class="late-kpi-label">عدد المتأخرين</span>
            <strong class="late-kpi-val" style="color:var(--danger);">${rows.length} طالب</strong>
          </div>
          <div class="late-kpi-card">
            <span class="late-kpi-label">${canSeeRev ? 'إجمالي المتأخرات' : 'نطاق الفحص'}</span>
            <strong class="late-kpi-val">${canSeeRev ? `${totalDue} ج.م` : `حتى ${E.formatMonthAr(THIS_MONTH).split(' ')[0]}`}</strong>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1.2fr 1fr; gap:8px;">
          <input type="text" id="inLateQ" class="input" placeholder="بحث بالاسم أو الكود..." value="${h(filterQ || '')}" style="min-height:40px; font-size:13px;" />
          <select id="selLateGrp" class="input" style="min-height:40px; font-size:13px;">
            <option value="all" ${fGid === 'all' ? 'selected' : ''}>كل المجموعات (${allRows.length})</option>
            ${t.groups.map(g => `<option value="${g.id}" ${fGid === g.id ? 'selected' : ''}>${h(g.name)}</option>`).join('')}
          </select>
        </div>

        ${isOwner() ? `
          <details class="late-tools-box">
            <summary style="font-size:13px; font-weight:800; cursor:pointer; color:var(--accent);">⚙ أدوات ضبط شهور البداية والأسعار الخاصة</summary>
            <div style="display:flex; flex-direction:column; gap:10px; margin-top:10px;">
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <input type="month" id="inLateRetroMo" class="input" value="${E.escHtml((() => { const [y, mo] = THIS_MONTH.split('-').map(Number); return mo === 1 ? `${y-1}-12` : `${y}-${String(mo-1).padStart(2,'0')}`; })())}" style="flex:1; min-width:130px; min-height:38px;" />
                <button type="button" class="btn btn-outline btn-sm" id="btnLateApplyRetro" style="min-height:38px;">تطبيق كبداية لـ ${fGid === 'all' ? 'كل الطلاب' : 'المجموعة المحددة'}</button>
              </div>
              ${t.groups.length ? `
                <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; border-top:1px dashed var(--border); padding-top:8px;">
                  <select id="selLatePriceGrp" class="input" style="flex:1.2; min-width:120px; min-height:38px; font-size:12px;">
                    ${t.groups.map(g => `<option value="${g.id}">${h(g.name)}</option>`).join('')}
                  </select>
                  <input type="number" id="inLatePriceVal" class="input" min="0" placeholder="سعر ${h(E.formatMonthAr(m).split(' ')[0])}" style="width:100px; min-height:38px; font-size:12px;" />
                  <button type="button" class="btn btn-outline btn-sm" id="btnLateSetPrice" style="min-height:38px;">حفظ السعر</button>
                </div>
              ` : ''}
            </div>
          </details>
        ` : ''}

        <div class="late-cards-list">
          ${rows.map(({ s, g, u }) => {
            const stuTotal = u.reduce((a, x) => a + x.fee, 0);
            return `
              <div class="late-stu-card">
                <div class="late-stu-head">
                  <div>
                    <div style="font-weight:900; font-size:14px;">${h(s.name)} <span class="code-tag"><bdi>#${h(s.code)}</bdi></span></div>
                    <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${h(g ? g.name : 'بدون مجموعة')}</div>
                  </div>
                  <span class="late-total-pill">${stuTotal} ج.م</span>
                </div>
                <div class="late-months-row">
                  ${u.map(x => `<span class="late-month-pill">${h(x.label)}: ${x.fee} ج.م</span>`).join('')}
                </div>
                <div class="late-stu-actions">
                  ${can('pay') ? `<button type="button" class="btn btn-primary btn-sm" data-late-pay="${s.id}" style="flex:1; min-height:34px; font-size:12px;">💰 تحصيل ${h(u[0].label.split(' ')[0])}</button>` : ''}
                  <button type="button" class="btn btn-outline btn-sm" data-late-ledger="${s.id}" style="min-height:34px; font-size:12px;">📅 سجل الشهور</button>
                  <button type="button" class="btn btn-whatsapp btn-sm" data-late-wa="${s.id}" style="min-height:34px; font-size:12px;">واتساب</button>
                </div>
              </div>
            `;
          }).join('') || `<div class="empty-state" style="padding:24px;">🎉 لا يوجد أي طلاب متأخرين في هذا النطاق!</div>`}
        </div>
      </div>
    `);

    document.getElementById('selLateGrp')?.addEventListener('change', (e) => showLate(e.target.value, document.getElementById('inLateQ')?.value || ''));
    document.getElementById('inLateQ')?.addEventListener('input', (e) => {
      const val = e.target.value;
      const curG = document.getElementById('selLateGrp')?.value || 'all';
      showLate(curG, val);
      const inp = document.getElementById('inLateQ');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    });
    document.getElementById('btnLateApplyRetro')?.addEventListener('click', () => {
      const v = document.getElementById('inLateRetroMo')?.value || '';
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) return;
      t.students.filter(s => fGid === 'all' || s.groupId === fGid).forEach(s => { if (!s.joinedMonth || s.joinedMonth > v) s.joinedMonth = v; });
      saveState(); renderApp(); showToast(`تم ضبط البداية من ${E.formatMonthAr(v)} ✓`); showLate(fGid, filterQ);
    });
    document.getElementById('btnLateSetPrice')?.addEventListener('click', () => {
      const gid = document.getElementById('selLatePriceGrp')?.value;
      const raw = (document.getElementById('inLatePriceVal')?.value || '').trim();
      if (!gid) return;
      t.monthPrices = { ...t.monthPrices, [gid + '|' + m]: raw === '' ? '' : Math.max(0, Number(raw) || 0) };
      saveState(); renderApp(); showToast('تم حفظ السعر الخاص لهذا الشهر ✓'); showLate(fGid, filterQ);
    });
    document.querySelectorAll('[data-late-pay]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-late-pay'));
      if (!s) return;
      const u = E.getUnpaidMonthsForStudent(t, s, THIS_MONTH).filter(x => x.fee > 0);
      if (!u.length) return;
      openCollectPaymentModal({
        type: 'monthly', student: s, defaultAmount: u[0].fee, defaultMonth: u[0].month,
        title: `تحصيل متأخرات — ${u[0].label}`, badge: `متأخر (${u.length} شهر)`,
        onConfirm: (amt, chosenMonth, showRec) => {
          const p = recordMonthlyPayment(s.id, chosenMonth, amt);
          E.playChime('success', state.muted); renderApp();
          if (showRec && p) openReceiptModal(p, s, `اشتراك شهر ${E.formatMonthAr(chosenMonth)}`);
          else showLate(fGid, filterQ);
        }
      });
    }));
    document.querySelectorAll('[data-late-ledger]').forEach(b => b.addEventListener('click', () => openStudentMonthsLedgerModal(b.getAttribute('data-late-ledger'))));
    document.querySelectorAll('[data-late-wa]').forEach(b => b.addEventListener('click', () => {
      const s = t.students.find(x => x.id === b.getAttribute('data-late-wa'));
      if (!s) return;
      const u = E.getUnpaidMonthsForStudent(t, s, THIS_MONTH).filter(x => x.fee > 0);
      openWA(s.parentPhone, `السلام عليكم ولي أمر الطالب/ ${s.name} المحترم، تذكير ودي بالمتبقي من الاشتراكات: ${u.map(x => `${x.label} (${x.fee} ج.م)`).join('، ')}. — ${t.name}`);
    }));
  }
  function openEditTxModal(kind, txId, onDone) {
    if (!isOwner()) return showToast('تعديل المبالغ من صلاحية المدرس فقط');
    const t = getTeacher();
    const arr = t[kind] || [];
    const tx = arr.find(x => x.id === txId);
    if (!tx) return showToast('الحركة غير موجودة');
    openModal('تعديل مبلغ التحصيل', `
      <form id="editTxForm" class="form-grid">
        <div class="field">
          <label>المبلغ الصحيح (ج.م)</label>
          <input type="number" min="0" id="inEditTxAmt" class="input" required value="${Number(tx.amount) || 0}" style="font-size:18px; font-weight:900; text-align:center;" />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">حفظ التعديل ✓</button>
      </form>
    `);
    document.getElementById('editTxForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = Math.max(0, Number(document.getElementById('inEditTxAmt').value) || 0);
      tx.amount = val;
      tx.editedBy = currentActorName();
      tx.editedAt = TODAY;
      saveState(); closeModal(); renderApp();
      showToast('تم تعديل المبلغ بنجاح ✓');
      if (typeof onDone === 'function') onDone();
    });
  }

  function voidTxRecord(kind, txId, label, onDone) {
    if (!isOwner()) return showToast('إلغاء الإيصالات من صلاحية المدرس فقط');
    openConfirmModal('إلغاء حركة تحصيل؟', `سيتم حذف "${label}" والتراجع عن المبلغ من الخزينة نهائياً.`, () => {
      const t = getTeacher();
      const arr = t[kind] || [];
      const found = arr.find(x => x.id === txId);
      t[kind] = arr.filter(x => x.id !== txId);
      if (found) (t.voided = t.voided || []).push({ ...found, id: 'void_' + txId, voidedBy: currentActorName(), voidedAt: TODAY });
      saveState(); renderApp();
      showToast('تم إلغاء الحركة والتراجع عن المبلغ ✓');
      if (typeof onDone === 'function') onDone();
    });
  }

  function undoLastBulkImport() {
    const t = getTeacher();
    const b = t.lastImportBatch;
    if (!b || !b.id) return showToast('لا توجد دفعة استيراد حديثة');
    const canUndoBatch = isOwner() || (can('stu') && b.by === currentActorName() && b.at === TODAY);
    if (!canUndoBatch) return showToast('التراجع عن الاستيراد من صلاحية المدرس فقط');
    const targets = t.students.filter(x => x.importBatchId === b.id);
    if (!targets.length) { t.lastImportBatch = null; saveState(); renderApp(); return showToast('الدفعة محذوفة بالفعل'); }
    openConfirmModal(
      `التراجع عن استيراد ${targets.length} طالب؟`,
      `سيتم حذف جميع الطلاب المضافين في دفعة "${b.groupName || ''}" (بواسطة ${b.by || ''}) بالكامل بضغطة واحدة.`,
      () => {
        const cur = getTeacher();
        const ids = new Set(cur.students.filter(x => x.importBatchId === b.id).map(x => x.id));
        cur.students = cur.students.filter(x => !ids.has(x.id));
        cur.attendance = (cur.attendance || []).filter(a => !ids.has(a.studentId));
        cur.payments = (cur.payments || []).filter(p => !ids.has(p.studentId));
        cur.bookletPayments = (cur.bookletPayments || []).filter(p => !ids.has(p.studentId));
        cur.revisionPayments = (cur.revisionPayments || []).filter(p => !ids.has(p.studentId));
        cur.extraPayments = (cur.extraPayments || []).filter(p => !ids.has(p.studentId));
        cur.lastImportBatch = null;
        saveState(); renderApp();
        showToast(`تم التراجع وحذف ${ids.size} طالب من آخر استيراد ✓`);
      }
    );
  }

  function openDailyCashboxModal(targetDate) {
    if (!can('rev')) return showToast('الإيرادات وتقفيل اليومية من صلاحية المدرس فقط');
    const t = getTeacher();
    const d = targetDate || ui.activeDate || TODAY;
    const cb = E.computeDailyCashbox(t, d);
    const h = E.escHtml;
    openModal('تقفيل اليومية وسجل الحركات', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <span style="font-size:13px; color:var(--text-muted); font-weight:700;">اختر التاريخ لمراجعة الخزينة:</span>
          <input type="date" id="cbDatePick" class="input" value="${h(d)}" style="width:auto; min-height:38px;" />
        </div>
        <div class="cashbox-hero">
          <div style="font-size:12px; opacity:0.88;">إجمالي المحصّل يوم ${h(E.formatDateAr(d))} (${cb.count} عملية)</div>
          <div style="font-size:28px; font-weight:900; margin-top:2px;">${cb.grandTotal} <span style="font-size:15px;">ج.م</span></div>
          <div class="cashbox-pills">
            <span>اشتراكات: ${cb.monthly}</span>
            <span>مذكرات: ${cb.booklets}</span>
            <span>مراجعات: ${cb.revisions}</span>
            <span>إضافي: ${cb.extra}</span>
          </div>
        </div>
        <div style="font-weight:900; font-size:14px;">تفصيل العهدة حسب المُحصِّل (تسليم الخزينة):</div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${cb.collectors.map(c => `
            <div class="collector-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong style="font-size:14px;">👤 ${h(c.name)}</strong>
                <strong style="font-size:16px; color:var(--success);">${c.total} ج.م</strong>
              </div>
              <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">
                ${c.count} إيصال • اشتراكات ${c.monthly} • مذكرات ${c.booklets} • مراجعات ${c.revisions} • إضافي ${c.extra}
              </div>
            </div>
          `).join('') || `<div class="empty-state" style="padding:14px;">لا توجد أي تحصيلات مسجلة في هذا اليوم.</div>`}
        </div>
        ${cb.entries.length ? `
          <div style="font-weight:900; font-size:14px; margin-top:4px;">سجل حركات اليوم (${cb.entries.length}) ${isOwner() ? '— تعديل أو إلغاء أي خطأ' : ''}:</div>
          <div style="display:flex; flex-direction:column; gap:7px; max-height:240px; overflow-y:auto;">
            ${cb.entries.map(en => `
              <div class="tx-audit-row">
                <div style="min-width:0; flex:1;">
                  <div style="font-weight:800; font-size:13px;">${h(en.studentName)}</div>
                  <div style="font-size:11.5px; color:var(--text-muted);">${h(en.label)} • بواسطة: ${h(en.recordedBy)}</div>
                </div>
                <strong style="font-size:14px; color:var(--success); white-space:nowrap;">${en.amount} ج.م</strong>
                ${isOwner() ? `
                  <div style="display:flex; gap:4px;">
                    <button type="button" class="btn btn-outline btn-sm" data-tx-edit="${h(en.kind)}|${h(en.id)}" style="min-height:30px; padding:2px 8px; font-size:11.5px;">✎</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-tx-del="${h(en.kind)}|${h(en.id)}|${h(en.studentName + ' - ' + en.label)}" style="min-height:30px; padding:2px 8px; font-size:11.5px;">✕</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `);
    document.getElementById('cbDatePick')?.addEventListener('change', (e) => openDailyCashboxModal(e.target.value || TODAY));
    document.querySelectorAll('[data-tx-edit]').forEach(b => b.addEventListener('click', () => {
      const [kind, id] = b.getAttribute('data-tx-edit').split('|');
      openEditTxModal(kind, id, () => openDailyCashboxModal(d));
    }));
    document.querySelectorAll('[data-tx-del]').forEach(b => b.addEventListener('click', () => {
      const parts = b.getAttribute('data-tx-del').split('|');
      voidTxRecord(parts[0], parts[1], parts.slice(2).join('|'), () => openDailyCashboxModal(d));
    }));
  }

  function openParentReportModal(studentId, targetMonth) {
    const t = getTeacher();
    const m = targetMonth || ui.paymentsMonth || THIS_MONTH;
    const rep = E.computeStudentParentReport(t, studentId, m);
    if (!rep) return showToast('تعذّر تحميل تقرير الطالب');
    const h = E.escHtml;
    const s = rep.student;
    const mLabel = E.formatMonthAr(m);

    const buildWaText = (noteTxt) => {
      const lines = [
        `📊 *تقرير متابعة الطالب — ${t.name}*`,
        `المادة: ${t.subject}`,
        `الشهر: ${mLabel}`,
        `━━━━━━━━━━━━━━`,
        `👤 *الطالب:* ${s.name} (كود #${s.code})`,
        rep.group ? `📚 *المجموعة:* ${rep.group.name}` : '',
        ``,
        `✅ *الحضور والانضباط (${mLabel}):*`,
        rep.totalAtt
          ? `• حضر ${rep.presentCount} حصة | غاب ${rep.absentCount} حصة (نسبة الالتزام ${rep.attRate}%)`
          : `• لم تُسجّل حصص حضور لهذا الشهر بعد`,
        ``,
        `📝 *الامتحانات والدرجات:*`,
        rep.examRows.length
          ? rep.examRows.slice(0, 5).map(r => `• ${r.title}: ${r.score} / ${r.maxScore} (${r.pct}%)`).join('\n') + (rep.avgExamPct !== null ? `\n• المتوسط العام: ${rep.avgExamPct}%` : '')
          : `• لا توجد درجات امتحانات مسجلة حالياً`,
        ``,
        `💳 *الموقف المالي (${mLabel}):*`,
        rep.monthFee === 0
          ? `• معفي من الاشتراك`
          : (rep.remThisMonth === 0
              ? `• اشتراك ${mLabel}: مدفوع بالكامل ✓`
              : (rep.paidThisMonth > 0
                  ? `• اشتراك ${mLabel}: مدفوع ${rep.paidThisMonth} ج.م — متبقي ${rep.remThisMonth} ج.م`
                  : `• اشتراك ${mLabel}: لم يُسدّد بعد (${rep.monthFee} ج.م)`)),
        rep.unpaidMonths.length > 1 ? `• عدد الشهور غير المسددة: ${rep.unpaidMonths.length} شهور` : '',
        rep.bookletsBought.length ? `• المذكرات المستلمة: ${rep.bookletsBought.map(b => b.title).join('، ')}` : '',
        noteTxt ? `\n💬 *ملاحظة الأستاذ:* ${noteTxt}` : '',
        `\nمع أطيب التمنيات بالتفوق الدائم 🌟`
      ];
      return lines.filter(x => x !== '').join('\n');
    };

    const payStatusHtml = rep.monthFee === 0
      ? `<span class="pill pill-info">معفي</span>`
      : (rep.remThisMonth === 0
          ? `<span class="pill pill-ok">مدفوع بالكامل ✓</span>`
          : (rep.paidThisMonth > 0
              ? `<span class="pill pill-warn">مدفوع ${rep.paidThisMonth} • متبقي ${rep.remThisMonth} ج.م</span>`
              : `<span class="pill pill-danger">غير مدفوع (${rep.monthFee} ج.م)</span>`));

    openModal('تقرير الطالب الشامل لولي الأمر', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <span style="font-size:13px; color:var(--text-muted); font-weight:700;">شهر التقرير:</span>
          <input type="month" id="inRepMonth" class="input" value="${h(m)}" style="width:auto; min-height:38px;" />
        </div>

        <div id="parentReportCard" class="parent-rep-card">
          <div class="parent-rep-head">
            <div class="receipt-logo-wrap" style="width:42px; height:42px; margin:0;">${renderLogoMarkup(t)}</div>
            <div style="flex:1;">
              <div style="font-weight:900; font-size:15px;">${h(t.name)}</div>
              <div style="font-size:12px; opacity:0.88;">تقرير متابعة ولي الأمر — ${h(mLabel)}</div>
            </div>
          </div>
          <div class="parent-rep-body">
            <div class="parent-rep-stu">
              <strong>${h(s.name)}</strong>
              <span>كود #${h(s.code)}${rep.group ? ` • ${h(rep.group.name)}` : ''}</span>
            </div>
            <div class="parent-rep-kpis">
              <div class="pr-kpi"><span>الحضور</span><strong>${rep.presentCount} حصة</strong></div>
              <div class="pr-kpi"><span>الغياب</span><strong style="color:${rep.absentCount ? 'var(--danger)' : 'var(--success)'};">${rep.absentCount} حصة</strong></div>
              <div class="pr-kpi"><span>متوسط الامتحانات</span><strong>${rep.avgExamPct !== null ? rep.avgExamPct + '%' : '—'}</strong></div>
            </div>
            ${rep.examRows.length ? `
              <div class="pr-sec">
                <div class="pr-sec-title">درجات الامتحانات</div>
                ${rep.examRows.slice(0, 6).map(r => `
                  <div class="pr-row"><span>${h(r.title)}</span><strong>${r.score} / ${r.maxScore} (${r.pct}%)</strong></div>
                `).join('')}
              </div>
            ` : ''}
            <div class="pr-sec">
              <div class="pr-sec-title">الموقف المالي والمذكرات</div>
              <div class="pr-row"><span>اشتراك ${h(mLabel)}</span>${payStatusHtml}</div>
              ${rep.unpaidMonths.length > 1 ? `<div class="pr-row"><span>إجمالي الشهور غير المسددة</span><strong style="color:var(--danger);">${rep.unpaidMonths.length} شهور</strong></div>` : ''}
              ${rep.bookletsBought.length ? `<div class="pr-row"><span>المذكرات المستلمة</span><strong>${rep.bookletsBought.length} مذكرة</strong></div>` : ''}
            </div>
            <div id="prNotePreview" style="display:${s.note ? 'block' : 'none'}; margin-top:8px; padding:8px 10px; border-radius:10px; background:var(--warning-bg); color:var(--warning); font-size:12.5px; font-weight:700;">ملاحظة الأستاذ: ${h(s.note || '')}</div>
          </div>
        </div>

        <div class="field" style="margin:0;">
          <label style="font-size:12px;">ملاحظة إضافية لولي الأمر (اختياري):</label>
          <input type="text" id="inRepNote" class="input" value="${h(s.note || '')}" placeholder="مثال: مستوى ممتاز هذا الشهر، نرجو الاستمرار" style="min-height:40px;" />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button type="button" class="btn btn-whatsapp btn-sm" id="btnRepWa">${ICONS.whatsapp}<span>إرسال واتساب</span></button>
          <button type="button" class="btn btn-outline btn-sm" id="btnRepCopy">📋 نسخ التقرير</button>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnRepPrint" style="width:100%;">${ICONS.printer}<span>طباعة التقرير / حفظ PDF</span></button>
      </div>
    `);

    document.getElementById('inRepMonth')?.addEventListener('change', (e) => openParentReportModal(studentId, e.target.value || THIS_MONTH));
    const noteEl = document.getElementById('inRepNote');
    const notePrev = document.getElementById('prNotePreview');
    noteEl?.addEventListener('input', () => {
      const v = noteEl.value.trim();
      if (notePrev) {
        notePrev.style.display = v ? 'block' : 'none';
        notePrev.textContent = v ? 'ملاحظة الأستاذ: ' + v : '';
      }
    });
    document.getElementById('btnRepWa')?.addEventListener('click', () => {
      openWA(s.parentPhone, buildWaText(noteEl ? noteEl.value.trim() : ''));
    });
    document.getElementById('btnRepCopy')?.addEventListener('click', async () => {
      const txt = buildWaText(noteEl ? noteEl.value.trim() : '');
      try { await navigator.clipboard.writeText(txt); showToast('تم نسخ تقرير ولي الأمر ✓'); }
      catch (e) { showToast('انسخ التقرير من واتساب مباشرة'); }
    });
    document.getElementById('btnRepPrint')?.addEventListener('click', () => {
      const card = document.getElementById('parentReportCard');
      if (!card) return;
      printOrExportHtmlDoc(`تقرير_${s.name}_${m}`, `<div style="max-width:540px; margin:16px auto; direction:rtl;">${card.outerHTML}</div>`, `تقرير_${s.code || s.id}_${m}.html`, 'print-a4', 'printArea');
    });
  }

  function openDailyAbsentsModal() {
    const t = getTeacher();
    const date = ui.activeDate;
    const gid = ui.activeSessionGroupId;
    const grp = E.getGroupById(t, gid);
    const abs = E.getSessionAbsents(t, date, gid).filter(s => !s.archived);
    const h = E.escHtml;
    openModal(`كشف غياب اليوم — ${grp ? grp.name : ''}`, `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:13px; color:var(--text-muted);">عدد الغائبين يوم ${h(E.formatDateAr(date))}: <strong style="color:var(--danger);">${abs.length} طالب</strong></div>
        <div class="list-stack" style="max-height:52vh; overflow-y:auto;">
          ${abs.map(s => {
            const sent = !!(t.absentNotified && t.absentNotified[`${date}_${s.id}`]);
            return `
              <div class="item-row">
                <div class="item-info">
                  <div class="item-name"><span class="code-tag" style="margin-inline-end:6px;"><bdi>#${h(s.code)}</bdi></span>${h(s.name)}</div>
                  <div class="item-meta"><span><bdi>${h(s.parentPhone || 'بدون رقم')}</bdi></span>${sent ? '<span style="color:var(--success); font-weight:800;">✓ تم إرسال رسالة</span>' : ''}</div>
                </div>
                <button type="button" class="btn ${sent ? 'btn-outline' : 'btn-whatsapp'} btn-sm" data-modal-abs-wa="${s.id}">
                  ${sent ? 'إعادة إرسال' : 'إرسال غياب'}
                </button>
              </div>
            `;
          }).join('') || `<div class="empty-state" style="padding:20px;">🎉 لا يوجد غياب في هذه الحصة!</div>`}
        </div>
      </div>
    `);
    document.querySelectorAll('[data-modal-abs-wa]').forEach(b => b.addEventListener('click', () => {
      sendAbsentWA(b.getAttribute('data-modal-abs-wa'));
      openDailyAbsentsModal();
    }));
  }

  function openMonthPricesModal(targetMonth) {
    if (!isOwner()) { showToast('تعديل أسعار الشهور من صلاحية المدرس فقط'); return; }
    const t = getTeacher();
    const m = targetMonth || ui.paymentsMonth || THIS_MONTH;
    const h = E.escHtml;
    const mp = t.monthPrices || {};
    openModal('تسعير شهور المراجعة والشهور الخاصة', `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="font-size:13px; color:var(--text-muted); line-height:1.6;">
          اختر أي شهر (مثلاً شهر مراجعة) وحدد له سعراً مخفّضاً أو خاصاً لكل مجموعة دون تغيير السعر العادي لباقي شهور السنة.
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; align-items:end;">
          <div class="field">
            <label>الشهر المستهدف</label>
            <input type="month" id="mpMonthPick" class="input" value="${h(m)}" />
          </div>
          <div class="field">
            <label>تطبيق سعر موحّد للكل (اختياري)</label>
            <div style="display:flex; gap:6px;">
              <input type="number" id="mpAllVal" class="input" min="0" placeholder="مثلاً 120" style="min-width:0;" />
              <button type="button" class="btn btn-outline btn-sm" id="btnMpApplyAll" style="white-space:nowrap;">تطبيق</button>
            </div>
          </div>
        </div>
        <form id="mpForm" style="display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; flex-direction:column; gap:8px; max-height:42vh; overflow-y:auto;">
            ${t.groups.map(g => {
              const cur = mp[g.id + '|' + m];
              const hasCur = cur !== undefined && cur !== '' && cur !== null;
              return `
                <div class="mp-row">
                  <div>
                    <div style="font-weight:800; font-size:14px;">${h(g.name)}</div>
                    <div style="font-size:12px; color:var(--text-muted);">السعر العادي: <strong>${g.monthlyFee} ج.م</strong></div>
                  </div>
                  <input type="number" min="0" class="input mp-grp-inp" data-mp-gid="${g.id}" value="${hasCur ? cur : ''}" placeholder="${g.monthlyFee} (عادي)" style="width:118px; text-align:center; font-weight:800;" />
                </div>
              `;
            }).join('') || `<div class="empty-state" style="padding:16px;">أضف مجموعة أولاً لتحديد أسعارها.</div>`}
          </div>
          ${t.groups.length ? `<button type="submit" class="btn btn-primary" style="width:100%; margin-top:4px;">✓ حفظ أسعار ${h(E.formatMonthAr(m))}</button>` : ''}
        </form>
      </div>
    `);
    document.getElementById('mpMonthPick')?.addEventListener('change', (e) => openMonthPricesModal(e.target.value || THIS_MONTH));
    document.getElementById('btnMpApplyAll')?.addEventListener('click', () => {
      const v = document.getElementById('mpAllVal')?.value;
      document.querySelectorAll('.mp-grp-inp').forEach(inp => { inp.value = v; });
    });
    document.getElementById('mpForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const next = { ...(t.monthPrices || {}) };
      document.querySelectorAll('.mp-grp-inp').forEach(inp => {
        const gid = inp.getAttribute('data-mp-gid');
        const raw = inp.value.trim();
        next[gid + '|' + m] = raw === '' ? '' : Math.max(0, Number(raw) || 0);
      });
      t.monthPrices = next;
      saveState(); closeModal(); showToast(`تم حفظ أسعار شهر ${E.formatMonthAr(m)} ✓`); renderApp();
    });
  }

  document.addEventListener('click', e => {
    if (e.target.closest('#btnLate')) showLate();
    if (e.target.closest('#btnMonthPrices')) openMonthPricesModal(ui.paymentsMonth || THIS_MONTH);
    if (e.target.closest('#btnDailyCashbox')) openDailyCashboxModal(ui.activeDate || TODAY);
    if (e.target.closest('#btnRushAbsents')) openDailyAbsentsModal();
    if (e.target.closest('#btnUndoLastImport')) undoLastBulkImport();
    const prBtn = e.target.closest('[data-parent-report]');
    if (prBtn) openParentReportModal(prBtn.getAttribute('data-parent-report'));
  });

  function openJoinWorkspaceModal() {
    openModal('ربط جهاز السكرتير بمساحة المدرس', `
      <form id="joinWsForm" style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:12px; color:var(--text-muted); line-height:1.6;">
          اطلب من المدرس إضافة إيميلك في «السكرتارية والمساعدون» ثم أدخل معرّف مساحته وإيميلك وكلمة سرك هنا:
        </div>
        <div class="field"><label>معرّف مساحة المدرس (Workspace ID) *</label><input id="fJWid" class="input" required placeholder="مثال: istishari_center" style="direction:ltr; text-align:left;" /></div>
        <div class="field"><label>بريدك الإلكتروني *</label><input id="fJEmail" type="email" class="input" required placeholder="secretary@center.app" style="direction:ltr; text-align:left;" /></div>
        <div class="field"><label>كلمة المرور *</label><input id="fJPass" type="password" class="input" required placeholder="••••••" /></div>
        <div id="joinErrBox" class="phone-alert"></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">🔗 ربط المساحة الآن</button>
      </form>
    `);
    document.getElementById('joinWsForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const errBox = document.getElementById('joinErrBox');
      errBox.className = 'phone-alert warn'; errBox.textContent = 'جاري الاتصال والتحقق من الصلاحية...';
      try {
        const wid = document.getElementById('fJWid').value.trim().toLowerCase();
        const email = document.getElementById('fJEmail').value.trim();
        const pass = document.getElementById('fJPass').value;
        await Cloud.initAndSignIn(JSON.parse(state.firebaseConfigText?.trim() || DEFAULT_FB_CONFIG), email, pass);
        const rem = await Cloud.fetchWorkspaceData(wid);
        if (!rem) throw new Error('المساحة غير موجودة أو غير مصرح لإيميلك بدخولها');
        const tid = Object.keys(state.teachers).find(k => state.teachers[k].workspaceId === wid) || 'ws_' + wid;
        const m = state.teachers[tid] ? mergeTeacher(state.teachers[tid], rem) : rem;
        m.id = tid; m.workspaceId = wid; state.teachers[tid] = m; takeSnap(m);
        state.cloudConnected = true; state.activeSession.teacherId = tid; saveState(true);
        listenCloud(tid, wid); closeModal();
        showToast('تم الربط بنجاح ✓ اكتب رمز الـ PIN الخاص بك الآن');
        renderApp();
      } catch (err) {
        errBox.className = 'phone-alert error';
        errBox.textContent = 'تعذر الربط: ' + (err.message || 'تأكد من البيانات والإنترنت');
      }
    });
  }
  document.addEventListener('click', e => { if (e.target.closest('#btnJoin')) openJoinWorkspaceModal(); });

  // Auto-reconnect Firebase silently if already signed in on this device
  if (state.cloudConnected && Cloud && typeof Cloud.restoreSession === 'function') {
    (async () => {
      try {
        const cfg = JSON.parse((state.firebaseConfigText && state.firebaseConfigText.trim()) || DEFAULT_FB_CONFIG);
        const user = await Cloud.restoreSession(cfg);
        if (user) {
          const t = getTeacher();
          const wid = t.workspaceId || state.cloudWorkspaceId || t.id;
          listenCloud(t.id, wid);
        }
      } catch (e) {}
    })();
  }
})();

document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-ex-score]')) { const a = [...document.querySelectorAll('[data-ex-score]')]; a[a.indexOf(e.target) + 1]?.focus(); } });
document.addEventListener('input', e => { const el = e.target; if (/tel|numeric|decimal/.test(el.inputMode) && /[٠-٩]/.test(el.value)) el.value = el.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }, true);
