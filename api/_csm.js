// CSM workspace logic (pure, no I/O). Underscore prefix: not a Vercel route.
// A short to-do list per client and per tutor candidate. Hours are an hour bank. Pay is never read here.
export const DAY = 86400000;
export const RENEWAL_HOURS = 5;
export const LOW_HOURS = 10;

// ready(ctx) says when a step becomes available. auto(ctx) says the portal already knows it is done.
export const CLIENT_STEPS = [
  { key: 'form_in',         label: 'Onboarding form is in. Read availability, schedule and subject.', auto: c => c.formIn },
  { key: 'tutor_matched',   label: 'Match a tutor: good fit, matches their availability, comfortable in the subject.', auto: c => c.tutorMatched },
  { key: 'tutor_confirmed', label: 'Call the tutor: confirm the student and that they can commit to all the hours.' },
  { key: 'group_chat',      label: 'Create the WhatsApp group chat and send the intro text.' },
  { key: 'intro_video',     label: 'Tutor sent their intro video in the chat.' },
  { key: 'first_session_set', label: 'First session scheduled.', auto: c => c.sessions >= 1 },
  { key: 'syllabus',        label: 'Get the class calendar and syllabus from the student (if needed).', canSkip: true },
  { key: 'diagnostic',      label: 'Diagnostic: tell the student to take it (only if the timing makes sense, skip near finals).', canSkip: true },
  { key: 'first_session_done', label: 'First session happened.', auto: c => c.sessions >= 1 },
  { key: 'call_s1',         label: 'Call the student and the tutor after session 1: was everything good, any changes?', survey: true, ready: (c, done) => done.first_session_done },
  { key: 'call_s3',         label: 'Call after session 3: tutor fit guarantee. Are we good to stick with this tutor? Check student and tutor.', survey: true, ready: (c, done) => c.linked ? c.sessions >= 3 : done.call_s1 },
  { key: 'testimonial',     label: 'End of program: ask for a testimonial.', ready: c => c.remaining != null && c.remaining <= RENEWAL_HOURS, canSkip: true },
  { key: 'upsell',          label: 'End of program: talk about more hours or another subject (tag Sahib to close).', ready: c => c.remaining != null && c.remaining <= RENEWAL_HOURS, canSkip: true },
];
export const CANDIDATE_STEPS = [
  { key: 'screen',      label: 'Intro call, or send the audition assignment so they record their video.' },
  { key: 'pass',        label: 'Passed? Energy, charisma, qualified, well spoken, carries themselves well.', survey: true },
  { key: 'sop_sent',    label: 'Send the tutor SOP so they see what tutoring at Northstar looks like.' },
  { key: 'commitment',  label: 'Commitment confirmed: comfortable with finals and their own studies, no drop off.' },
  { key: 'onboarding_call', label: 'Onboarding call on Google Meet: expectations, scheduling, being proactive.' },
  { key: 'contract',    label: 'Contract signed.' },
  { key: 'in_system',   label: 'Added to the portal (tutor profile and login code).', auto: c => !!c.portalTutor },
  { key: 'intro_video', label: 'General intro video on file (name, school, major, excited, tutored the subject before).' },
  { key: 'first_student', label: 'First student assigned. Start with 1 to 2 students, add more later.' },
];

// Bigger Google Meet review points. 30 hours or less: every 10 hours. Longer: every 25 percent.
export function meetPoints(total) {
  total = Number(total) || 0;
  if (!total) return [];
  const step = total <= 30 ? 10 : Math.round((total / 4) * 2) / 2;
  const pts = [];
  for (let h = step; h < total + 0.001; h += step) pts.push(Math.round(h * 2) / 2);
  if (!pts.includes(total) && total - (pts[pts.length - 1] || 0) > step / 2) pts.push(total);
  return pts;
}
const ago = (ms, now) => Math.max(0, Math.floor((now - ms) / DAY));
const iso = ms => new Date(ms).toISOString().slice(0, 10);

// data: { clients, candidates, tasks, logs, students, sessions, onboarding, tutors }
export function computeCsm(data, now = new Date()) {
  const t0 = now.getTime();
  const tn = Object.fromEntries(data.tutors.map(t => [t.id, t.name]));
  const stu = Object.fromEntries(data.students.map(s => [s.id, s]));
  const group = (rows, kind) => { const m = {}; for (const r of rows) if (r.owner_kind === kind) (m[r.owner_id] ||= []).push(r); return m; };
  const tasksBy = { client: group(data.tasks, 'client'), candidate: group(data.tasks, 'candidate') };
  const logsBy = { client: group(data.logs, 'client'), tutor: group(data.logs, 'tutor') };
  const obIds = new Set(data.onboarding.map(o => o.student_id).filter(Boolean));
  const sessBy = {};
  for (const s of data.sessions) if (s.approved !== false) (sessBy[s.student_id] ||= []).push(s);
  const todo = [];
  const clients = [];
  const activeTutors = {};

  for (const c of data.clients.filter(x => !x.archived)) {
    const st = c.portal_student_id ? stu[c.portal_student_id] : null;
    const sess = st ? (sessBy[st.id] || []) : [];
    const approvedHours = sess.reduce((a, x) => a + (Number(x.duration_hours) || 0), 0);
    const total = Number(st?.hours_total ?? c.hours_total) || null;
    const used = st ? Math.max(Number(st.hours_used) || 0, approvedHours) : null;
    const remaining = total != null && used != null ? Math.max(0, +(total - used).toFixed(1)) : null;
    const tutorId = c.tutor_id || st?.tutor_id || null;
    const ctx = { linked: !!st, formIn: st ? obIds.has(st.id) : false, tutorMatched: !!tutorId, sessions: sess.length, remaining };
    const rec = Object.fromEntries((tasksBy.client[c.id] || []).map(t => [t.task_key, t]));
    const done = {};
    const rows = CLIENT_STEPS.map(s => {
      const r = rec[s.key];
      const isDone = !!(s.auto && s.auto(ctx)) || !!(r && !r.skipped);
      const skipped = !!(r && r.skipped);
      done[s.key] = isDone;
      return { key: s.key, label: s.label, survey: !!s.survey, canSkip: !!s.canSkip, auto: !!(s.auto && s.auto(ctx)), done: isDone, skipped, record: r || null, ready: true };
    });
    for (const r of rows) { const s = CLIENT_STEPS.find(x => x.key === r.key); r.ready = s.ready ? !!s.ready(ctx, done) : true; }
    const created = new Date(c.created_at).getTime();
    const open = rows.filter(r => !r.done && !r.skipped && r.ready);
    const next = open.find(r => !r.survey && !['testimonial', 'upsell'].includes(r.key));
    const add = (label, key, extra = {}) => todo.push({ owner_kind: 'client', owner_id: c.id, name: c.name, label, key, ...extra });
    if (next) add(next.label, next.key, { type: 'step', overdue_days: ago(created, t0), left: rows.filter(r => !r.done && !r.skipped && !r.survey && !['testimonial', 'upsell'].includes(r.key)).length });
    for (const r of open) if (r.survey || ['testimonial', 'upsell'].includes(r.key)) add(r.label, r.key, { type: 'step', survey: r.survey, overdue_days: 0 });

    // Recurring: bi-weekly family check-in, Google Meet reviews, renewal.
    const logs = (logsBy.client[c.id] || []).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const lastOf = k => logs.find(l => l.kind === k);
    const started = done.first_session_done;
    const lastFam = lastOf('family_biweekly');
    let famDue = null;
    if (started) {
      const first = sess.map(x => new Date(x.session_date + 'T12:00:00').getTime()).filter(Boolean).sort((a, b) => a - b)[0] || created;
      famDue = (lastFam ? new Date(lastFam.created_at).getTime() : first) + 14 * DAY;
      if (famDue <= t0 + DAY) add('Bi-weekly check-in with the parent and student', 'family_biweekly', { type: 'recurring', survey: true, overdue_days: ago(famDue, t0), remaining });
    }
    const pts = meetPoints(total);
    const gotMeet = logs.filter(l => l.kind === 'meet').map(l => Number(l.meet_hours));
    let meetDue = null;
    if (used != null) {
      const reached = pts.filter(p => used >= p - 0.001);
      meetDue = reached.filter(p => !gotMeet.some(g => Math.abs(g - p) < 0.01)).pop() ?? null;
      if (meetDue != null) add(`Google Meet review at ${meetDue} hours (progress, tutor fit, changes)`, 'meet', { type: 'recurring', survey: true, meet_hours: meetDue, overdue_days: 0 });
    }
    const lastRen = lastOf('renewal');
    if (remaining != null && remaining <= RENEWAL_HOURS && (!lastRen || new Date(lastRen.created_at).getTime() + 14 * DAY <= t0))
      add(`Renewal check-in: ${remaining} hours left. Time to re-up (tag Sahib to close).`, 'renewal', { type: 'recurring', survey: true, overdue_days: 0, remaining });
    if (tutorId) (activeTutors[tutorId] ||= { created, names: [] }).names.push(c.name), activeTutors[tutorId].created = Math.min(activeTutors[tutorId].created, created);
    clients.push({ id: c.id, name: c.name, parent_name: c.parent_name, contact: c.contact, subject: c.subject || (st?.subjects || []).join(', '), timezone: c.timezone || st?.timezone || null,
      availability: c.availability, notes: c.notes, linked: !!st, tutor_id: tutorId, tutor: tn[tutorId] || null, hours: { total, used, remaining, low: remaining != null && remaining < LOW_HOURS },
      sessions: sess.length, steps: rows, meet_points: pts, meets_done: gotMeet, last_family: lastFam ? iso(new Date(lastFam.created_at).getTime()) : null,
      history: logs.slice(0, 20).map(l => ({ kind: l.kind, meet_hours: l.meet_hours, ok: l.ok, confidence: l.confidence, notes: l.notes, by: l.done_by, at: l.created_at })) });
  }

  // Weekly tutor check-ins, only for tutors who have one of her clients.
  const tutorsDue = [];
  for (const [tid, v] of Object.entries(activeTutors)) {
    const last = (logsBy.tutor[tid] || []).map(l => new Date(l.created_at).getTime()).sort((a, b) => b - a)[0];
    const dueAt = (last || v.created) + 7 * DAY;
    if (dueAt <= t0 + DAY) todo.push({ owner_kind: 'tutor', owner_id: tid, name: tn[tid] || 'Tutor', label: `Weekly tutor check-in (${v.names.join(', ')})`, key: 'tutor_weekly', type: 'recurring', survey: true, overdue_days: ago(dueAt, t0) });
  }

  const candidates = [];
  for (const k of data.candidates.filter(x => !x.archived)) {
    const rec = Object.fromEntries((tasksBy.candidate[k.id] || []).map(t => [t.task_key, t]));
    const ctx = { portalTutor: k.portal_tutor_id };
    const rows = CANDIDATE_STEPS.map(s => {
      const r = rec[s.key]; const auto = !!(s.auto && s.auto(ctx));
      return { key: s.key, label: s.label, survey: !!s.survey, auto, done: auto || !!(r && !r.skipped), record: r || null, ready: true };
    });
    const next = rows.find(r => !r.done);
    if (next) todo.push({ owner_kind: 'candidate', owner_id: k.id, name: k.name + ' (tutor candidate)', label: next.label, key: next.key, type: 'step', survey: next.survey, overdue_days: ago(new Date(k.created_at).getTime(), t0) });
    candidates.push({ id: k.id, name: k.name, email: k.email, phone: k.phone, source: k.source, notes: k.notes, steps: rows, left: rows.filter(r => !r.done).length });
  }
  todo.sort((a, b) => (b.overdue_days || 0) - (a.overdue_days || 0));
  return { todo, clients, candidates, tutorsDue };
}
