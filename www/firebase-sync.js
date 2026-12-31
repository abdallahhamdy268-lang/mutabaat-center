/* ==========================================================================
   نظام متابعة السنتر (V4) — المزامنة السحابية الموحّدة بـ workspaceId
   يسمح للمدرس ومساعديه بالكتابة والقراءة في نفس مساحة العمل لحظياً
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
      s.onerror = () => reject(new Error('تعذر تحميل مكتبة Firebase'));
      document.head.appendChild(s);
    });
  }

  async function ensureSdkLoaded() {
    if (root.firebase && root.firebase.auth && root.firebase.firestore) return;
    await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
  }

  async function initAndSignIn(config, email, password) {
    if (!config || !config.apiKey || !config.projectId) throw new Error('إعدادات Firebase غير مكتملة');
    await ensureSdkLoaded();
    if (!root.firebase.apps.length) fbApp = root.firebase.initializeApp(config);
    else fbApp = root.firebase.app();
    fbAuth = root.firebase.auth();
    fbDb = root.firebase.firestore();
    try { await fbDb.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
    const cred = await fbAuth.signInWithEmailAndPassword(email, password);
    return cred.user;
  }

  function sanitizeWorkspaceId(raw) {
    const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return clean || 'default_workspace';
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
    if (!fbDb || !workspaceId) return;
    const wid = sanitizeWorkspaceId(workspaceId);
    const ref = fbDb.collection('workspaces').doc(wid);
    await ref.set({ ...payload, updatedAt: Date.now() }, { merge: true });
  }

  async function signOutCloud() {
    if (unsub) { unsub(); unsub = null; }
    if (fbAuth) { try { await fbAuth.signOut(); } catch (e) {} }
  }

  root.DarsFirebaseSync = {
    initAndSignIn, subscribeWorkspace, pushWorkspaceData, signOutCloud,
    isReady: () => Boolean(fbDb && fbAuth && fbAuth.currentUser),
    getActiveUid: () => (fbAuth && fbAuth.currentUser ? fbAuth.currentUser.uid : '')
  };
})(typeof self !== 'undefined' ? self : this);
