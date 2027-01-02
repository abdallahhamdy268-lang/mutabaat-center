/* ==========================================================================
   نظام متابعة السنتر (V4) — المحرك المنطقي الصافي (engine.js)
   مجموعات شهرية + تعويض غياب + حصص إضافية + امتحانات شاملة + حارس أرقام
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DarsEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MONTHS_AR = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  function getLocalToday(now) {
    const d = now instanceof Date ? now : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getLocalMonth(now) {
    return getLocalToday(now).slice(0, 7);
  }

  function formatMonthAr(ym) {
    if (!ym || typeof ym !== 'string' || !ym.includes('-')) return ym || '';
    const [y, m] = ym.split('-');
    const idx = parseInt(m, 10) - 1;
    if (idx < 0 || idx > 11) return ym;
    return `${MONTHS_AR[idx]} ${y}`;
  }

  function formatDateAr(ymd) {
    if (!ymd || typeof ymd !== 'string') return '';
    const parts = ymd.split('-');
    if (parts.length !== 3) return ymd;
    const [y, m, d] = parts;
    const idx = parseInt(m, 10) - 1;
    if (idx < 0 || idx > 11) return ymd;
    return `${parseInt(d, 10)} ${MONTHS_AR[idx]} ${y}`;
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeEgyptPhone(raw) {
    if (!raw) return '';
    let digits = toAsciiDigits(raw).replace(/[^\d]/g, '');
    if (!digits) return '';
    if (digits.startsWith('0020')) digits = digits.slice(2);
    if (digits.startsWith('20') && digits.length === 12) return digits;
    if (digits.startsWith('0') && digits.length === 11) return '2' + digits;
    if (digits.length === 10 && digits.startsWith('1')) return '20' + digits;
    return digits;
  }

  function validateEgyptPhone(raw) {
    const clean = toAsciiDigits(raw).replace(/[^\d]/g, '');
    if (!clean) return { valid: false, normalized: '', error: 'يرجى إدخال رقم الموبايل' };
    const norm = normalizeEgyptPhone(clean);
    if (/^20(10|11|12|15)\d{8}$/.test(norm)) {
      return { valid: true, normalized: norm, error: '' };
    }
    return { valid: false, normalized: norm, error: 'رقم الموبايل يجب أن يكون 11 رقماً مصرياً (يبدأ بـ 010 أو 011 أو 012 أو 015)' };
  }

  function checkParentPhoneGuard(teacher, studentPhone, parentPhone, excludeStudentId) {
    const pv = validateEgyptPhone(parentPhone);
    if (!pv.valid) return { ok: false, error: 'رقم ولي الأمر غير صحيح: ' + pv.error, warning: '' };

    const svNorm = studentPhone ? normalizeEgyptPhone(studentPhone) : '';
    if (svNorm && svNorm === pv.normalized) {
      return { ok: false, error: 'لا يمكن تسجيل رقم الطالب الشخصي مكان رقم ولي الأمر!', warning: '' };
    }

    const dup = (teacher && teacher.students || []).find(s =>
      s.id !== excludeStudentId && normalizeEgyptPhone(s.parentPhone) === pv.normalized
    );
    const warning = dup ? `تنبيه: هذا الرقم مسجّل أيضاً لولي أمر الطالب (${dup.name}) — مقبول في حالة الإخوات.` : '';
    return { ok: true, error: '', warning, normalized: pv.normalized };
  }

  function buildWhatsAppUrl(phone, message) {
    const normalized = normalizeEgyptPhone(phone);
    if (!normalized) return '';
    return `https://wa.me/${normalized}?text=${encodeURIComponent(message || '')}`;
  }

  function renderTemplate(tpl, vars) {
    return String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? String(vars[k]) : ''));
  }

  function getGroupById(teacher, gid) {
    return (teacher && teacher.groups || []).find(g => g.id === gid) || null;
  }

  function getPaidAmount(teacher, studentId, month) {
    return (teacher && teacher.payments || []).filter(p => p.studentId === studentId && p.month === month).reduce((a, p) => a + (Number(p.amount) || 0), 0);
  }
  function getStudentPaymentForMonth(teacher, studentId, month) {
    const l = (teacher && teacher.payments || []).filter(p => p.studentId === studentId && p.month === month);
    if (!l.length) return null;
    const last = l[l.length - 1];
    const st = teacher.students.find(x => x.id === studentId);
    const special = st && (teacher.monthPrices || {})[st.groupId + '|' + month];
    const need = last.due == null ? null : (special != null ? getStudentMonthlyFee(teacher, st, month) : last.due);
    return need == null || getPaidAmount(teacher, studentId, month) >= need ? last : null;
  }

  function enumerateMonths(startYm, endYm) {
    if (!startYm || !endYm || startYm > endYm) return endYm ? [endYm] : [];
    const res = [];
    let [y, m] = startYm.split('-').map(Number);
    const [ey, em] = endYm.split('-').map(Number);
    let guard = 0;
    while ((y < ey || (y === ey && m <= em)) && guard < 24) {
      res.push(`${y}-${String(m).padStart(2, '0')}`);
      m += 1;
      if (m > 12) { m = 1; y += 1; }
      guard += 1;
    }
    return res;
  }

  function getStudentMonthlyFee(teacher, student, month) {
    const grp = student ? getGroupById(teacher, student.groupId) : null;
    const rawSpecial = grp && month && (teacher.monthPrices || {})[grp.id + '|' + month];
    const hasSpecial = rawSpecial !== undefined && rawSpecial !== null && rawSpecial !== '' && rawSpecial !== false;
    const specialFee = hasSpecial ? Math.max(0, Number(rawSpecial) || 0) : null;
    if (student && student.customMonthlyFee !== '' && student.customMonthlyFee !== null && student.customMonthlyFee !== undefined && !Number.isNaN(Number(student.customMonthlyFee))) {
      const customFee = Math.max(0, Number(student.customMonthlyFee));
      if (customFee === 0) return 0;
      return specialFee !== null ? Math.min(customFee, specialFee) : customFee;
    }
    if (specialFee !== null) return specialFee;
    return grp ? Math.max(0, Number(grp.monthlyFee) || 0) : 0;
  }

  function getUnpaidMonthsForStudent(teacher, student, upToMonth) {
    if (!teacher || !student || !upToMonth) return [];
    const start = student.joinedMonth || upToMonth;
    let end = upToMonth;
    if (student.archived) {
      if (!student.archivedMonth) return [];
      if (student.archivedMonth < end) end = student.archivedMonth;
      if (end < start) return [];
    }
    const months = enumerateMonths(start, end);
    return months
      .filter(m => !getStudentPaymentForMonth(teacher, student.id, m))
      .map(m => ({ month: m, label: formatMonthAr(m), fee: Math.max(0, getStudentMonthlyFee(teacher, student, m) - getPaidAmount(teacher, student.id, m)) }));
  }

  function getGradesList(teacher) {
    const set = new Set();
    (teacher && teacher.groups || []).forEach(g => { if (g.grade) set.add(g.grade.trim()); });
    return Array.from(set);
  }

  function getStudentRevisionPayment(teacher, studentId, revisionId) {
    return (teacher && teacher.revisionPayments || []).find(p => p.studentId === studentId && p.revisionId === revisionId) || null;
  }

  function getStudentExtraPayment(teacher, studentId, date) {
    return (teacher && teacher.extraPayments || []).find(p => p.studentId === studentId && p.date === date) || null;
  }

  function getStudentBookletPayment(teacher, studentId, bookletId) {
    return (teacher && teacher.bookletPayments || []).find(bp => bp.studentId === studentId && bp.bookletId === bookletId) || null;
  }

  function getBookletsForGrade(teacher, grade) {
    const all = (teacher && teacher.booklets) || [];
    if (!grade || grade === 'all') return all;
    const gNorm = String(grade).trim();
    return all.filter(b => !b.grade || b.grade === 'all' || String(b.grade).trim() === gNorm);
  }

  function computeMonthlySummary(teacher, month, groupFilter) {
    const students = (teacher && teacher.students || []).filter(s => {
      if (groupFilter && groupFilter !== 'all' && s.groupId !== groupFilter) return false;
      const hasPaid = !!getStudentPaymentForMonth(teacher, s.id, month);
      if (s.archived && !hasPaid && (!s.archivedMonth || month > s.archivedMonth)) return false;
      return !s.joinedMonth || s.joinedMonth <= month || hasPaid;
    });
    let expected = 0;
    let collected = 0;
    let paidCount = 0;
    students.forEach(s => {
      const grp = getGroupById(teacher, s.groupId);
      const fee = getStudentMonthlyFee(teacher, s, month);
      const got = getPaidAmount(teacher, s.id, month);
      const pay = getStudentPaymentForMonth(teacher, s.id, month);
      if (pay) {
        collected += got;
        expected += got;
        paidCount += 1;
      } else {
        collected += got;
        expected += Math.max(fee, got);
      }
    });
    if (!groupFilter || groupFilter === 'all') (teacher.payments || []).forEach(p => { if (p.month === month && !teacher.students.some(s => s.id === p.studentId)) collected += Number(p.amount) || 0; });
    const extraCollected = (teacher && teacher.extraPayments || [])
      .filter(ep => ep.date && ep.date.slice(0, 7) === month)
      .reduce((sum, ep) => sum + (Number(ep.amount) || 0), 0);

    const bookletsCollected = (teacher && teacher.bookletPayments || [])
      .filter(bp => {
        const bm = bp.month || (bp.paidAt ? bp.paidAt.slice(0, 7) : '');
        return bm === month;
      })
      .reduce((sum, bp) => sum + (Number(bp.amount) || 0), 0);

    const revisionCollected = (teacher && teacher.revisionPayments || [])
      .filter(rp => rp.paidAt && rp.paidAt.slice(0, 7) === month)
      .reduce((sum, rp) => sum + (Number(rp.amount) || 0), 0);

    const unpaidCount = students.length - paidCount;
    const rate = students.length ? Math.round((paidCount / students.length) * 100) : 0;
    return {
      totalStudents: students.length,
      paidCount,
      unpaidCount,
      expected,
      collected,
      extraCollected,
      bookletsCollected,
      revisionCollected,
      totalCollected: collected + extraCollected + bookletsCollected + revisionCollected,
      rate
    };
  }

  function daysBetween(ymdA, ymdB) {
    const a = new Date(ymdA + 'T00:00:00');
    const b = new Date(ymdB + 'T00:00:00');
    return Math.abs(Math.round((a - b) / 86400000));
  }


  function computeDailyCashbox(teacher, date) {
    const d = date || getLocalToday();
    const byCollector = {};
    const entries = [];
    const stuName = (sid) => {
      const s = (teacher && teacher.students || []).find(x => x.id === sid);
      return s ? s.name : 'طالب محذوف';
    };
    const addEntry = (cat, amount, actor, meta) => {
      const val = Number(amount) || 0;
      const name = (actor && String(actor).trim()) || 'المدرس';
      if (!byCollector[name]) byCollector[name] = { name, total: 0, count: 0, monthly: 0, booklets: 0, revisions: 0, extra: 0 };
      byCollector[name][cat] += val;
      byCollector[name].total += val;
      byCollector[name].count += 1;
      entries.push({ cat, amount: val, recordedBy: name, ...meta });
    };
    let monthly = 0, booklets = 0, revisions = 0, extra = 0, count = 0;
    (teacher && teacher.payments || []).filter(p => p.paidAt === d).forEach(p => {
      const v = Number(p.amount) || 0; monthly += v; count++;
      addEntry('monthly', v, p.recordedBy, {
        kind: 'payments', id: p.id, studentId: p.studentId,
        studentName: stuName(p.studentId),
        label: 'اشتراك ' + formatMonthAr(p.month || d.slice(0, 7))
      });
    });
    (teacher && teacher.bookletPayments || []).filter(p => p.paidAt === d).forEach(p => {
      const v = Number(p.amount) || 0; booklets += v; count++;
      const bk = (teacher.booklets || []).find(b => b.id === p.bookletId);
      addEntry('booklets', v, p.recordedBy, {
        kind: 'bookletPayments', id: p.id, studentId: p.studentId,
        studentName: stuName(p.studentId),
        label: 'مذكرة: ' + (bk ? bk.title : (p.title || 'مذكرة'))
      });
    });
    (teacher && teacher.revisionPayments || []).filter(p => p.paidAt === d).forEach(p => {
      const v = Number(p.amount) || 0; revisions += v; count++;
      const rv = (teacher.revisions || []).find(r => r.id === p.revisionId);
      addEntry('revisions', v, p.recordedBy, {
        kind: 'revisionPayments', id: p.id, studentId: p.studentId,
        studentName: stuName(p.studentId),
        label: 'مراجعة: ' + (rv ? rv.title : 'مراجعة')
      });
    });
    (teacher && teacher.revisionGuests || []).filter(g => (g.paidAt || '').slice(0, 10) === d).forEach(g => {
      const v = Number(g.amount) || 0; revisions += v; count++;
      const rv = (teacher.revisions || []).find(r => r.id === g.revisionId);
      addEntry('revisions', v, g.recordedBy, {
        kind: 'revisionGuests', id: g.id, studentId: null,
        studentName: (g.name || 'ضيف مراجعة') + ' (ضيف)',
        label: 'مراجعة خارجي: ' + (rv ? rv.title : 'مراجعة')
      });
    });
    (teacher && teacher.extraPayments || []).filter(p => (p.paidAt || p.date) === d).forEach(p => {
      const v = Number(p.amount) || 0; extra += v; count++;
      addEntry('extra', v, p.recordedBy, {
        kind: 'extraPayments', id: p.id, studentId: p.studentId,
        studentName: stuName(p.studentId),
        label: 'حصة إضافية: ' + (p.title || 'حصة إضافية')
      });
    });
    return {
      date: d, monthly, booklets, revisions, extra,
      grandTotal: monthly + booklets + revisions + extra,
      count,
      collectors: Object.values(byCollector).sort((a, b) => b.total - a.total),
      entries
    };
  }

  function computeStudentParentReport(teacher, studentId, targetMonth) {
    const s = (teacher && teacher.students || []).find(x => x.id === studentId);
    if (!s) return null;
    const g = getGroupById(teacher, s.groupId);
    const m = targetMonth || getLocalMonth();
    const attAll = (teacher.attendance || []).filter(a => a.studentId === s.id);
    const attMonth = attAll.filter(a => (a.date || '').slice(0, 7) === m);
    const presentCount = attMonth.filter(a => a.status === 'present').length;
    const absentCount = attMonth.filter(a => a.status === 'absent').length;
    const totalAtt = presentCount + absentCount;
    const attRate = totalAtt ? Math.round((presentCount / totalAtt) * 100) : null;
    const recentAtt = attAll.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 6);

    const examRows = [];
    (teacher.exams || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).forEach(ex => {
      const raw = ex.scores ? ex.scores[s.id] : undefined;
      if (raw !== undefined && raw !== null && raw !== '') {
        const sc = Number(raw);
        const mx = Number(ex.maxScore) || 1;
        examRows.push({
          title: ex.title,
          date: ex.date || '',
          score: sc,
          maxScore: mx,
          pct: Math.round((sc / mx) * 100)
        });
      }
    });
    const avgExamPct = examRows.length ? Math.round(examRows.reduce((a, r) => a + r.pct, 0) / examRows.length) : null;

    const monthFee = getStudentMonthlyFee(teacher, s, m);
    const paidThisMonth = getPaidAmount(teacher, s.id, m);
    const remThisMonth = Math.max(0, monthFee - paidThisMonth);
    const unpaidMonths = getUnpaidMonthsForStudent(teacher, s, m).filter(u => u.fee > 0);
    const bookletsBought = (teacher.bookletPayments || [])
      .filter(bp => bp.studentId === s.id)
      .map(bp => {
        const bk = (teacher.booklets || []).find(b => b.id === bp.bookletId);
        return { title: bk ? bk.title : 'مذكرة', amount: Number(bp.amount) || 0, paidAt: bp.paidAt || '' };
      });

    return {
      student: s,
      group: g,
      month: m,
      presentCount,
      absentCount,
      totalAtt,
      attRate,
      recentAtt,
      examRows,
      avgExamPct,
      monthFee,
      paidThisMonth,
      remThisMonth,
      unpaidMonths,
      bookletsBought
    };
  }

  function isMakeupAttendance(student, sessionGroupId) {
    return Boolean(student && sessionGroupId && sessionGroupId !== 'extra' && student.groupId && student.groupId !== sessionGroupId);
  }

  function getSessionAbsents(teacher, date, sessionGroupId) {
    if (!teacher || !sessionGroupId || sessionGroupId === 'extra') return [];
    const groupStudents = (teacher.students || []).filter(s => s.groupId === sessionGroupId && !s.archived);
    const att = teacher.attendance || [];
    return groupStudents.filter(s => {
      const attendedToday = att.some(a => a.studentId === s.id && a.date === date && a.status === 'present');
      if (attendedToday) return false;
      const attendedMakeupNearby = att.some(a =>
        a.studentId === s.id &&
        a.status === 'present' &&
        a.isMakeup &&
        daysBetween(a.date, date) <= 3
      );
      return !attendedMakeupNearby;
    });
  }

  function getExamStats(teacher, examId) {
    const exam = (teacher && teacher.exams || []).find(e => e.id === examId);
    if (!exam) return { gradedCount: 0, avg: 0, topStudents: [] };
    const scores = exam.scores || {};
    const entries = Object.keys(scores)
      .filter(sid => scores[sid] !== '' && scores[sid] != null && !isNaN(Number(scores[sid])))
      .map(sid => {
        const s = (teacher.students || []).find(x => x.id === sid);
        const val = Number(scores[sid]);
        const pct = exam.maxScore > 0 ? Math.round((val / exam.maxScore) * 100) : 0;
        return { studentId: sid, name: s ? s.name : 'طالب', code: s ? s.code : '', score: val, pct };
      })
      .sort((a, b) => b.score - a.score);
    const avg = entries.length ? Math.round((entries.reduce((s, x) => s + x.score, 0) / entries.length) * 10) / 10 : 0;
    return { gradedCount: entries.length, avg, topStudents: entries.slice(0, 3), allRanked: entries };
  }

  function getPreviousExamScore(teacher, studentId, currentExamId) {
    const exams = (teacher && teacher.exams || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const curIdx = exams.findIndex(e => e.id === currentExamId);
    for (let i = curIdx + 1; i < exams.length; i++) {
      const sc = exams[i].scores && exams[i].scores[studentId];
      if (sc !== '' && sc != null && !isNaN(Number(sc))) {
        return { title: exams[i].title, score: Number(sc), maxScore: exams[i].maxScore };
      }
    }
    return null;
  }

  function generateNextCode(teacher) {
    const students = (teacher && teacher.students) || [];
    const nums = students.map(s => parseInt(String(s.code || '').replace(/\D/g, ''), 10)).filter(n => !isNaN(n));
    return String(nums.length ? Math.max(...nums) + 1 : 101);
  }

  function generateReceiptSerial(teacher, dateYmd) {
    const cleanDate = (dateYmd || getLocalToday()).replace(/-/g, '').slice(2);
    const count = ((teacher && teacher.payments ? teacher.payments.length : 0) + (teacher && teacher.extraPayments ? teacher.extraPayments.length : 0)) + 1;
    return `RCP-${cleanDate}-${String(count).padStart(3, '0')}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  }

  /* Pure-math Code-128B SVG Barcode Encoder */
  const CODE128_PATTERNS = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  function encodeCode128B(text) {
    const clean = String(text || '000').replace(/[^\x20-\x7E]/g, '');
    const codes = [104];
    let checksum = 104;
    for (let i = 0; i < clean.length; i++) {
      const val = clean.charCodeAt(i) - 32;
      codes.push(val);
      checksum += val * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106);
    return codes.map(c => CODE128_PATTERNS[c]).join('');
  }

  function buildBarcodeSvg(text, height) {
    const h = height || 42;
    const pattern = encodeCode128B(text);
    let x = 8;
    let rects = '';
    for (let i = 0; i < pattern.length; i++) {
      const w = parseInt(pattern[i], 10);
      if (i % 2 === 0) rects += `<rect x="${x}" y="0" width="${w}" height="${h}" fill="#0F172A"/>`;
      x += w;
    }
    const totalW = x + 8;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${h}" width="100%" height="${h}" preserveAspectRatio="none" role="img" aria-label="باركود ${escHtml(text)}"><rect width="${totalW}" height="${h}" fill="#FFFFFF"/>${rects}</svg>`;
  }

  function buildQrSvg(text) {
    if (typeof qrcode === 'function') {
      try {
        const qr = qrcode(0, 'M');
        qr.addData(String(text || ''));
        qr.make();
        return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      } catch (e) {}
    }
    return `<svg viewBox="0 0 80 80" width="80" height="80" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="80" fill="#fff"/><text x="40" y="45" text-anchor="middle" font-size="12" fill="#0f172a">${escHtml(text)}</text></svg>`;
  }

  function playChime(type, muted) {
    if (muted || typeof window === 'undefined') return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      const now = ctx.currentTime;
      if (type === 'error') {
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.setValueAtTime(190, now + 0.09);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.22);
      } else {
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.22);
      }
      setTimeout(() => { try { ctx.close(); } catch (e) {} }, 400);
    } catch (e) {}
  }

  function generateReceiptPngDataUrl(receipt) {
    if (typeof document === 'undefined') return '';
    const canvas = document.createElement('canvas');
    const W = 720, H = 960;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(36, 36, W - 72, H - 72, 28); ctx.fill();
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 3; ctx.stroke();

    ctx.fillStyle = receipt.accentColor || '#1E3A5F';
    ctx.beginPath(); ctx.roundRect(36, 36, W - 72, 185, [28, 28, 0, 0]); ctx.fill();

    ctx.direction = 'rtl'; ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 34px Cairo, Tajawal, sans-serif';
    ctx.fillText(receipt.teacherName || 'إيصال سداد رسمي', W / 2, 108);
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.font = '600 22px Cairo, Tajawal, sans-serif';
    ctx.fillText(receipt.subject || '', W / 2, 152);
    ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 20px monospace';
    ctx.fillText(`إيصال رقم: ${receipt.serial || ''}`, W / 2, 194);

    ctx.fillStyle = '#ECFDF5';
    ctx.beginPath(); ctx.roundRect(190, 248, W - 380, 62, 31); ctx.fill();
    ctx.fillStyle = '#047857'; ctx.font = 'bold 26px Cairo, Tajawal, sans-serif';
    ctx.fillText('✓ تم السداد بنجاح', W / 2, 288);

    const rows = [
      ['اسم الطالب', receipt.studentName || ''],
      ['كود الطالب', '#' + (receipt.studentCode || '')],
      ['المجموعة', receipt.groupName || ''],
      ['البيان', receipt.periodLabel || ''],
      ['المبلغ المدفوع', `${receipt.amount || 0} ج.م`],
      ['تاريخ التحصيل الفعلي', receipt.paidAtLabel || ''],
      ['المُحصِّل', receipt.recordedBy || '']
    ];
    let y = 365;
    rows.forEach((r, idx) => {
      if (idx % 2 === 0) {
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath(); ctx.roundRect(68, y - 34, W - 136, 56, 12); ctx.fill();
      }
      ctx.textAlign = 'right'; ctx.fillStyle = '#64748B'; ctx.font = '600 22px Cairo, Tajawal, sans-serif';
      ctx.fillText(r[0], W - 88, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = idx === 4 ? '#047857' : '#0F172A';
      ctx.font = idx === 4 ? 'bold 26px Cairo, Tajawal, sans-serif' : 'bold 22px Cairo, Tajawal, sans-serif';
      ctx.fillText(String(r[1]), 88, y);
      y += 66;
    });

    ctx.strokeStyle = '#CBD5E1'; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(72, 835); ctx.lineTo(W - 72, 835); ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = 'center'; ctx.fillStyle = '#64748B'; ctx.font = '600 19px Cairo, Tajawal, sans-serif';
    ctx.fillText('إيصال إلكتروني معتمد — نظام متابعة السنتر', W / 2, 882);
    return canvas.toDataURL('image/png');
  }

  function toAsciiDigits(str) {
    return String(str || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  }

  function splitCsvLine(line, delim) {
    const out = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === delim && !inQ) {
        out.push(cur.trim()); cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function isHeaderRow(cells) {
    const joined = cells.join(' ').toLowerCase();
    return /(اسم|الطالب|طالب|name|student|موبايل|هاتف|رقم|phone|ولي|كود|code)/.test(joined) && !/01[0125]\d{8}/.test(toAsciiDigits(joined).replace(/\D/g, ''));
  }

  function detectColumnMap(headerCells) {
    const map = { name: -1, parentPhone: -1, phone: -1, code: -1, customFee: -1, note: -1 };
    headerCells.forEach((raw, idx) => {
      const h = String(raw || '').trim().toLowerCase();
      if (map.code === -1 && /(كود|code|id|مسلسل)/.test(h)) map.code = idx;
      else if (map.parentPhone === -1 && /(ولي|الأمر|الاب|الأب|الام|الأم|واتس|parent|guardian|whatsapp)/.test(h)) map.parentPhone = idx;
      else if (map.phone === -1 && /(رقم الطالب|موبايل الطالب|هاتف الطالب|student.?phone)/.test(h)) map.phone = idx;
      else if (map.parentPhone === -1 && /(موبايل|هاتف|تليفون|رقم|phone|tel|mobile)/.test(h)) map.parentPhone = idx;
      else if (map.customFee === -1 && /(سعر|اشتراك|خصم|مبلغ|fee|price)/.test(h)) map.customFee = idx;
      else if (map.note === -1 && /(ملاحظ|note|تعليق)/.test(h)) map.note = idx;
      else if (map.name === -1 && /(اسم|الطالب|طالب|name|student)/.test(h)) map.name = idx;
    });
    return map;
  }

  function extractPhoneFromText(txt) {
    const clean = toAsciiDigits(txt).replace(/[^\d]/g, '');
    const m = clean.match(/(?:20)?(1[0125]\d{8})/);
    return m ? ('0' + m[1]) : '';
  }

  function parseBulkStudentMatrix(matrix) {
    const rows = (matrix || [])
      .map(r => (Array.isArray(r) ? r.map(c => String(c == null ? '' : c).trim()) : []))
      .filter(r => r.some(Boolean));
    if (!rows.length) return [];

    let map = null;
    let startIdx = 0;
    if (rows.length >= 1 && isHeaderRow(rows[0])) {
      map = detectColumnMap(rows[0]);
      startIdx = 1;
    }

    const results = [];
    for (let i = startIdx; i < rows.length; i++) {
      const cells = rows[i];
      if (!cells.some(Boolean)) continue;

      let name = '', parentPhone = '', phone = '', code = '', customMonthlyFee = null, note = '';
      if (map && (map.name !== -1 || map.parentPhone !== -1)) {
        name = map.name !== -1 ? (cells[map.name] || '') : '';
        parentPhone = map.parentPhone !== -1 ? toAsciiDigits(cells[map.parentPhone] || '').replace(/\s+/g, '') : '';
        phone = map.phone !== -1 ? toAsciiDigits(cells[map.phone] || '').replace(/\s+/g, '') : '';
        code = map.code !== -1 ? toAsciiDigits(cells[map.code] || '') : '';
        const feeRaw = map.customFee !== -1 ? toAsciiDigits(cells[map.customFee] || '').trim() : '';
        if (feeRaw !== '' && !Number.isNaN(Number(feeRaw))) customMonthlyFee = Math.max(0, Number(feeRaw));
        note = map.note !== -1 ? (cells[map.note] || '') : '';
      } else {
        // Smart heuristic for headerless rows: Name + Phone(s)
        const phonesFound = [];
        const textParts = [];
        cells.forEach(c => {
          const p = extractPhoneFromText(c);
          if (p) phonesFound.push(p);
          else if (c) textParts.push(c);
        });
        parentPhone = phonesFound[0] || '';
        phone = phonesFound[1] || '';
        // If first textPart is just a small number, treat as code
        if (textParts.length >= 2 && /^\d{1,5}$/.test(toAsciiDigits(textParts[0]))) {
          code = toAsciiDigits(textParts.shift());
        }
        name = textParts[0] || '';
        note = textParts.slice(1).join(' — ');
      }

      if (parentPhone && !parentPhone.startsWith('0') && /^1[0125]\d{8}$/.test(parentPhone)) {
        parentPhone = '0' + parentPhone;
      }
      if (!name) continue;
      results.push({ name: name.trim(), parentPhone: parentPhone.trim(), phone: phone.trim(), code: code.trim(), customMonthlyFee, note: note.trim() });
    }
    return results;
  }

  function parseBulkStudentText(text) {
    const raw = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!raw) return [];
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
    const hasTabs = lines.some(l => l.includes('\t'));
    const hasCommas = !hasTabs && lines.some(l => (l.match(/,/g) || []).length >= 1);
    const hasSemicolons = !hasTabs && !hasCommas && lines.some(l => l.includes(';'));

    const matrix = lines.map(line => {
      if (hasTabs) return line.split('\t').map(c => c.trim());
      if (hasCommas) return splitCsvLine(line, ',');
      if (hasSemicolons) return splitCsvLine(line, ';');
      // WhatsApp / plain line like "أحمد علي - 01012345678" or "أحمد علي 01012345678"
      const parts = line.split(/\s*[-–—|]\s*/).map(c => c.trim()).filter(Boolean);
      if (parts.length >= 2) return parts;
      const p = extractPhoneFromText(line);
      if (p) {
        const cleanName = toAsciiDigits(line).replace(/(?:\+?20|0)?1[0125]\d{8}/, '').replace(/[-–—|/,:]+/g, ' ').trim();
        return [cleanName, p];
      }
      return [line];
    });
    return parseBulkStudentMatrix(matrix);
  }


  return {
    MONTHS_AR, getLocalToday, getLocalMonth, formatMonthAr, formatDateAr, escHtml,
    normalizeEgyptPhone, validateEgyptPhone, checkParentPhoneGuard, buildWhatsAppUrl,
    renderTemplate, getGroupById, getStudentPaymentForMonth, enumerateMonths,
    getGradesList, getStudentBookletPayment, getBookletsForGrade, getStudentRevisionPayment, getStudentExtraPayment, getStudentMonthlyFee, getPaidAmount, getUnpaidMonthsForStudent, parseBulkStudentMatrix, parseBulkStudentText, computeMonthlySummary, computeDailyCashbox, computeStudentParentReport, isMakeupAttendance,
    getSessionAbsents, getExamStats, getPreviousExamScore, generateNextCode,
    generateReceiptSerial, encodeCode128B, buildBarcodeSvg, buildQrSvg,
    playChime, generateReceiptPngDataUrl
  };
});
