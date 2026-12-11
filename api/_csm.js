// CSM workspace logic (pure functions, no I/O). Underscore prefix: not a Vercel route.
// Hours are an hour bank. Pay, billing and tutor rates are never read here.
export const DAY = 86400000;
export const FAMILY_EVERY_DAYS = 14;
export const TUTOR_EVERY_DAYS = 7;
export const LOW_HOURS = 10;       // under this: mention hours at every check-in
export const RENEWAL_HOURS = 5;    // at or under this: renewal check-in
export const MILESTONES = [25, 50, 75, 100];

// Onboarding steps in order. auto = computed from data, manual = CSM checks it off.
export const STEPS = [
  { key: 'welcome_sent',       label: 'Welcome email delivered',                 manual: true,  store: 'checklist' },
  { key: 'form_in',            label: 'Onboarding form submitted',               manual: false },
  { key: 'tutor_matched',      label: 'Tutor matched',                           manual: false },
  { key: 'tutor_confirmed',    label: 'Tutor confirmed the full commitment',     manual: true },
  { key: 'trimmed_form_sent',  label: 'Trimmed form sent to tutor',              manual: true,  store: 'checklist' },
  { key: 'group_chat',         label: 'Group chat created and intro sent',       manual: true,  store: 'checklist' },
  { key: 'intro_video',        label: 'Tutor intro video received',              manual: true },
  { key: 'first_session_set',  label: 'First session scheduled',                 manual: true,  autoIf: d => d.sessions >= 1 },
  { key: 'diag_assigned',      label: 'Diagnostic assigned',                     manual: false },
  { key: 's1_checkin',         label: 'Check-in after session 1',                manual: true,  survey: true, needsSessions: 1 },
  { key: 'diag_done',          label: 'Diagnostic completed',                    manual: false },
  { key: 'diag_voice',         label: 'Tutor sent diagnostic voice message',     manual: true },
  { key: 'game_plan',          label: 'Game plan updated after diagnostic',      manual: true },
  { key: 's3_checkin',         label: 'Session 3 check-in (guarantee decision)', manual: true,  survey: true, needsSessions: 3 },
];

export function hoursUsed(student, approvedHours) {
  return Math.max(Number(student.hours_used) || 0, Number(approvedHours) || 0);
}

// data: { students, tutors, sessions, onboarding, homework, checklist, steps, checkins }
export function computeCsm(data, now = new Date(), cutoff = '2026-11-24') {
  const t0 = now.getTime();
  const tn = Object.fromEntries(data.tutors.map(t => [t.id, t.name]));
  const by = (rows, k) => { const m = {}; for (const r of rows) (m[r[k]] ||= []).push(r); return m; };
  const sessBy = by(data.sessions.filter(s => s.approved !== false), 'student_id');
  const stepBy = by(data.steps, 'student_id');
  const chkBy = by(data.checkins.filter(c => c.student_id), 'student_id');
  const tchkBy = by(data.checkins.filter(c => c.kind === 'tutor' && c.tutor_id), 'tutor_id');
  const hwBy = by(data.homework, 'student_id');
  const ckBy = Object.fromEntries(data.checklist.map(c => [c.student_id, c]));
  const obIds = new Set(data.onboarding.map(o => o.student_id).filter(Boolean));
  const obNames = new Set(data.onboarding.map(o => (o.student_name || '').toLowerCase()));
  const due = [];
  const students = [];

  const roster = data.students.filter(s => s.status !== 'inactive' && s.payment_status === 'paid' && Number(s.hours_total) > 0);
  for (const s of roster) {
    const sess = sessBy[s.id] || [];
    const approvedHours = sess.reduce((a, x) => a + (Number(x.duration_hours) || 0), 0);
    const used = hoursUsed(s, approvedHours);
    const total = Number(s.hours_total);
    const remaining = Math.max(0, total - used);
    const pct = total ? Math.round((used / total) * 100) : 0;
    const dated = sess.filter(x => x.session_date).map(x => new Date(x.session_date + 'T12:00:00').getTime()).sort((a, b) => a - b);
    const firstSession = dated[0] || null;
    const myStep = Object.fromEntries((stepBy[s.id] || []).map(x => [x.step_key, x]));
    const ck = ckBy[s.id] || {};
    const diag = (hwBy[s.id] || []).filter(h => /diagnostic/i.test(h.title || ''));
    const isNew = s.payment_date && s.payment_date >= cutoff;
    const enrolled = s.payment_date ? new Date(s.payment_date + 'T12:00:00').getTime() : (s.created_at ? new Date(s.created_at).getTime() : t0);

    const auto = {
      form_in: obIds.has(s.id) || obNames.has((s.name || '').toLowerCase()),
      tutor_matched: !!s.tutor_id,
      diag_assigned: diag.length > 0,
      diag_done: diag.some(h => h.status && h.status !== 'pending'),
    };
    const doneOf = st => {
      if (!st.manual) return !!auto[st.key];
      if (st.store === 'checklist') return !!ck[st.key];
      if (st.autoIf && st.autoIf({ sessions: sess.length })) return true;
      return !!myStep[st.key];
    };
    const stepRows = STEPS.map(st => ({ key: st.key, label: st.label, manual: st.manual, survey: !!st.survey,
      done: doneOf(st), ready: !st.needsSessions || sess.length >= st.needsSessions, record: myStep[st.key] || null }));

    const add = (type, label, dueMs, extra = {}) => due.push({ student_id: s.id, name: s.name, tutor: tn[s.tutor_id] || null, type, label,
      due: new Date(dueMs).toISOString().slice(0, 10), overdue_days: Math.max(0, Math.floor((t0 - dueMs) / DAY)), ...extra });

    if (isNew) {
      // Onboarding: show only the next open step, plus any session check-in that is ready (those are time critical).
      const open = stepRows.filter(r => !r.done && r.ready && (r.key !== 'diag_done' || sess.length >= 1));
      const next = open.find(r => !r.survey);
      for (const r of open) {
        if (!r.survey && r !== next) continue;
        const need = STEPS.find(x => x.key === r.key).needsSessions;
        const base = r.survey ? (dated[need - 1] || t0) : enrolled;
        add('onboarding', r.label, base, { step: r.key, survey: r.survey, left: open.filter(x => !x.survey).length });
      }
    }

    // Family check-in every 14 days. First one is due 14 days after the first session.
    const fam = (chkBy[s.id] || []).filter(c => c.kind === 'family').map(c => new Date(c.created_at).getTime()).sort((a, b) => b - a)[0];
    if (s.tutor_id && (firstSession || !isNew)) {
      const dueAt = fam ? fam + FAMILY_EVERY_DAYS * DAY : (isNew && firstSession ? firstSession + FAMILY_EVERY_DAYS * DAY : t0 - DAY);
      if (dueAt <= t0 + DAY) add('family', 'Bi-weekly family check-in', dueAt, { last: fam ? new Date(fam).toISOString().slice(0, 10) : null, remaining, low: remaining < LOW_HOURS });
    }
    // Milestone reviews at 25/50/75/100% of hours.
    const got = new Set((chkBy[s.id] || []).filter(c => c.kind === 'milestone').map(c => String(c.milestone)));
    const hit = MILESTONES.filter(m => pct >= m).pop();
    if (hit && !got.has(String(hit))) add('milestone', `${hit}% milestone review (testimonial if happy)`, t0, { milestone: hit });
    // Renewal check-in at 5 hours or less, repeating every 14 days until logged as a new purchase.
    if (remaining <= RENEWAL_HOURS) {
      const ren = (chkBy[s.id] || []).filter(c => c.kind === 'renewal').map(c => new Date(c.created_at).getTime()).sort((a, b) => b - a)[0];
      if (!ren || ren + 14 * DAY <= t0) add('renewal', `Renewal check-in (${remaining} hrs left)`, ren ? ren + 14 * DAY : t0, { remaining });
    }
    students.push({ id: s.id, name: s.name, tutor: tn[s.tutor_id] || null, tutor_id: s.tutor_id, subjects: s.subjects, track: isNew ? 'new' : 'established',
      hours: { total, used, remaining, pct }, sessions: sess.length, steps: stepRows, last_family: fam ? new Date(fam).toISOString().slice(0, 10) : null });
  }

  // Weekly tutor check-ins: every tutor with at least one active student.
  const activeBy = {};
  for (const s of students) if (s.tutor_id) (activeBy[s.tutor_id] ||= []).push(s.name);
  const tutorsDue = [];
  for (const [tid, names] of Object.entries(activeBy)) {
    const last = (tchkBy[tid] || []).map(c => new Date(c.created_at).getTime()).sort((a, b) => b - a)[0];
    const dueAt = last ? last + TUTOR_EVERY_DAYS * DAY : t0 - DAY;
    if (dueAt <= t0 + DAY) tutorsDue.push({ tutor_id: tid, name: tn[tid] || 'Tutor', students: names, last: last ? new Date(last).toISOString().slice(0, 10) : null,
      due: new Date(dueAt).toISOString().slice(0, 10), overdue_days: Math.max(0, Math.floor((t0 - dueAt) / DAY)) });
  }
  const rank = { onboarding: 0, renewal: 1, milestone: 2, family: 3 };
  due.sort((a, b) => b.overdue_days - a.overdue_days || rank[a.type] - rank[b.type]);
  tutorsDue.sort((a, b) => b.overdue_days - a.overdue_days);
  return { due, tutorsDue, students, cutoff };
}
