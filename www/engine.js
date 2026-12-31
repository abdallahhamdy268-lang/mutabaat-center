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
    let digits = String(raw).replace(/[^\d]/g, '');
    if (!digits) return '';
    if (digits.startsWith('0020')) digits = digits.slice(2);
    if (digits.startsWith('20') && digits.length === 12) return digits;
    if (digits.startsWith('0') && digits.length === 11) return '2' + digits;
    if (digits.length === 10 && digits.startsWith('1')) return '20' + digits;
    return digits;
  }

  function validateEgyptPhone(raw) {
    const clean = String(raw || '').replace(/[^\d]/g, '');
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

  function getStudentPaymentForMonth(teacher, studentId, month) {
    return (teacher && teacher.payments || []).find(p => p.studentId === studentId && p.month === month) || null;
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

  function getUnpaidMonthsForStudent(teacher, student, upToMonth) {
    if (!teacher || !student || !upToMonth) return [];
    const start = student.joinedMonth || upToMonth;
    const months = enumerateMonths(start, upToMonth);
    const grp = getGroupById(teacher, student.groupId);
    const fee = grp ? Number(grp.monthlyFee) || 0 : 0;
    return months
      .filter(m => !getStudentPaymentForMonth(teacher, student.id, m))
      .map(m => ({ month: m, label: formatMonthAr(m), fee }));
  }

  function getGradesList(teacher) {
    const set = new Set();
    (teacher && teacher.groups || []).forEach(g => { if (g.grade) set.add(g.grade.trim()); });
    return Array.from(set);
  }

  function getStudentBookletPayment(teacher, studentId, bookletId) {
    return (teacher && teacher.bookletPayments || []).find(bp => bp.studentId === studentId && bp.bookletId === bookletId) || null;
  }

  function computeMonthlySummary(teacher, month, groupFilter) {
    const students = (teacher && teacher.students || []).filter(s =>
      !groupFilter || groupFilter === 'all' || s.groupId === groupFilter
    );
    let expected = 0;
    let collected = 0;
    let paidCount = 0;
    students.forEach(s => {
      const grp = getGroupById(teacher, s.groupId);
      const fee = grp ? Number(grp.monthlyFee) || 0 : 0;
      const pay = getStudentPaymentForMonth(teacher, s.id, month);
      if (pay) {
        const amt = Number(pay.amount) || 0;
        collected += amt;
        expected += amt;
        paidCount += 1;
      } else {
        expected += fee;
      }
    });
    const extraCollected = (teacher && teacher.extraPayments || [])
      .filter(ep => ep.date && ep.date.slice(0, 7) === month)
      .reduce((sum, ep) => sum + (Number(ep.amount) || 0), 0);

    const bookletsCollected = (teacher && teacher.bookletPayments || [])
      .filter(bp => bp.paidAt && bp.paidAt.slice(0, 7) === month)
      .reduce((sum, bp) => sum + (Number(bp.amount) || 0), 0);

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
      totalCollected: collected + extraCollected + bookletsCollected,
      rate
    };
  }

  function daysBetween(ymdA, ymdB) {
    const a = new Date(ymdA + 'T00:00:00');
    const b = new Date(ymdB + 'T00:00:00');
    return Math.abs(Math.round((a - b) / 86400000));
  }

  function isMakeupAttendance(student, sessionGroupId) {
    return Boolean(student && sessionGroupId && sessionGroupId !== 'extra' && student.groupId && student.groupId !== sessionGroupId);
  }

  function getSessionAbsents(teacher, date, sessionGroupId) {
    if (!teacher || !sessionGroupId || sessionGroupId === 'extra') return [];
    const groupStudents = (teacher.students || []).filter(s => s.groupId === sessionGroupId);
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
    return `RCP-${cleanDate}-${String(count).padStart(3, '0')}`;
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

  return {
    MONTHS_AR, getLocalToday, getLocalMonth, formatMonthAr, formatDateAr, escHtml,
    normalizeEgyptPhone, validateEgyptPhone, checkParentPhoneGuard, buildWhatsAppUrl,
    renderTemplate, getGroupById, getStudentPaymentForMonth, enumerateMonths,
    getGradesList, getStudentBookletPayment, getUnpaidMonthsForStudent, computeMonthlySummary, isMakeupAttendance,
    getSessionAbsents, getExamStats, getPreviousExamScore, generateNextCode,
    generateReceiptSerial, encodeCode128B, buildBarcodeSvg, buildQrSvg,
    playChime, generateReceiptPngDataUrl
  };
});
