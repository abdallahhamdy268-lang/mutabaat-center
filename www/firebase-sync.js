/* ==========================================================================
   نظام متابعة السنتر (V6.4) — المزامنة السحابية الآمنة بـ workspaceId
   يمنع الكتابة الفارغة فوق بيانات السحابة + يعيد الاتصال تلقائياً عند فتح التطبيق
   ========================================================================== */
(function (root) {
  'use strict';
  let fbApp = null, fbAuth = null, fbDb = null, unsub = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('تعذر تحميل مكتبة Firebase — تأكد من الاتصال بالإنترنت'));
      document.head.appendChild(s);
    });
  }

  async function ensureSdkLoaded() {
    if (root.firebase && root.firebase.auth && root.firebase.firestore) return;
    await loadScript('./lib/firebase-app-compat.js');
    await loadScript('./lib/firebase-auth-compat.js');
    await loadScript('./lib/firebase-firestore-compat.js');
  }

  async function ensureInitialized(config) {
    if (!config || !config.apiKey || !config.projectId) throw new Error('إعدادات Firebase غير مكتملة');
    await ensureSdkLoaded();
    if (!root.firebase.apps.length) fbApp = root.firebase.initializeApp(config);
    else fbApp = root.firebase.app();
    fbAuth = root.firebase.auth();
    fbDb = root.firebase.firestore();
    try { await fbDb.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
  }

  async function initAndSignIn(config, email, password) {
    await ensureInitialized(config);
    const cred = await fbAuth.signInWithEmailAndPassword(email, password);
    return cred.user;
  }

  async function restoreSession(config) {
    await ensureInitialized(config);
    return new Promise((resolve) => {
      const stop = fbAuth.onAuthStateChanged((user) => {
        stop();
        resolve(user || null);
      });
    });
  }

  function sanitizeWorkspaceId(raw) {
    const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return clean || 'default_workspace';
  }

  async function fetchWorkspaceData(workspaceId) {
    if (!fbDb || !workspaceId) return null;
    const wid = sanitizeWorkspaceId(workspaceId);
    const snap = await fbDb.collection('workspaces').doc(wid).get();
    return snap.exists ? snap.data() : null;
  }

  function subscribeWorkspace(workspaceId, onRemoteUpdate, onError) {
    if (!fbDb || !workspaceId) return;
    if (unsub) { unsub(); unsub = null; }
    const wid = sanitizeWorkspaceId(workspaceId);
    const ref = fbDb.collection('workspaces').doc(wid);
    unsub = ref.onSnapshot((snap) => {
      if (snap.exists && typeof onRemoteUpdate === 'function') onRemoteUpdate(snap.data());
    }, (err) => { if (typeof onError === 'function') onError(err); });
  }

  async function pushWorkspaceData(workspaceId, payload) {
    if (!fbDb || !workspaceId || !fbAuth || !fbAuth.currentUser) return;
    const wid = sanitizeWorkspaceId(workspaceId);
    const ref = fbDb.collection('workspaces').doc(wid);
    const uid = fbAuth.currentUser.uid;
    const d = { ...payload, updatedAt: Date.now() };
    const isOwnerPush = !d.ownerUid || d.ownerUid === uid;
    if (isOwnerPush) {
      d.ownerUid = uid;
      d.memberEmails = (d.assistants || [])
        .filter(a => a && a.active !== false && a.email)
        .map(a => String(a.email).trim().toLowerCase());
    } else {
      // السكرتير يرفع التعديلات المسموحة فقط دون لمس حقول المالك المحمية في Firestore Rules
      delete d.ownerUid;
      delete d.memberEmails;
      delete d.ownerPin;
      delete d.assistants;
      delete d.monthPrices;
    }
    await ref.set(d, { merge: true });
  }

  async function signOutCloud() {
    if (unsub) { unsub(); unsub = null; }
    if (fbAuth) { try { await fbAuth.signOut(); } catch (e) {} }
  }

  root.DarsFirebaseSync = {
    initAndSignIn, restoreSession, fetchWorkspaceData, subscribeWorkspace, pushWorkspaceData, signOutCloud,
    isReady: () => Boolean(fbDb && fbAuth && fbAuth.currentUser),
    getActiveUid: () => (fbAuth && fbAuth.currentUser ? fbAuth.currentUser.uid : '')
  };
})(typeof self !== 'undefined' ? self : this);
