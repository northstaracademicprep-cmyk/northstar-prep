// CSM workspace logic (pure, no I/O). Underscore prefix: not a Vercel route.
// A full checklist per client and per tutor candidate. Every box opens a form and every answer is recorded.
// Hours are an hour bank. Pay is never read here.
export const DAY = 86400000;
export const RENEWAL_HOURS = 5;
export const LOW_HOURS = 10;

const T = (k, label, req = true) => ({ k, label, type: 'textarea', req });
const S = (k, label, options, req = true) => ({ k, label, type: 'select', options, req });
const L = (k, label, req = true) => ({ k, label, type: 'text', req });
const SAID = (who) => T(who + '_said', `What the ${who} said (word for word as best you can)`);

export const CLIENT_STEPS = [
  { key: 'form_in', label: 'Onboarding form is in. Read availability, schedule and subject.', hint: c => c.formIn ? 'Portal shows the family submitted it' : '',
    fields: [T('summary', 'Key info from the form: availability, schedule, subject, goals, anything notable')] },
  { key: 'tutor_matched', label: 'Match a tutor: good fit, matches their availability, comfortable in the subject.', hint: c => c.tutorMatched ? 'Portal already has a tutor assigned' : '',
    fields: [{ k: 'tutor', label: 'Tutor assigned', type: 'tutor', req: true }, T('why', 'Why this tutor is a good fit (availability, subject, personality)')] },
  { key: 'tutor_confirmed', label: 'Call the tutor: confirm the student and that they can commit to all the hours.',
    fields: [SAID('tutor'), S('committed', 'Committed to the full hours?', ['Yes', 'No'])] },
  { key: 'group_chat', label: 'Create the WhatsApp group chat and send the intro text.',
    fields: [S('platform', 'Platform', ['WhatsApp', 'iMessage', 'Other']), L('members', 'Who is in the chat'), T('intro_text', 'The intro text you sent')] },
  { key: 'intro_video', label: 'Tutor sent their intro video in the chat.', fields: [T('notes', 'Notes on the video (received, how it looked, link if any)')] },
  { key: 'first_session_set', label: 'First session scheduled.', fields: [L('when', 'Date and time (with time zone)'), T('notes', 'Notes', false)] },
  { key: 'syllabus', label: 'Get the class calendar and syllabus from the student (if needed).', canSkip: true, fields: [T('notes', 'What you received, or why it was not needed')] },
  { key: 'diagnostic', label: 'Diagnostic: tell the student to take it (only if the timing makes sense, skip near finals).', canSkip: true, fields: [T('notes', 'Told the student to take it, or why you are holding off')] },
  { key: 'first_session_done', label: 'First session happened.', fields: [T('notes', 'Session date and anything notable')] },
  { key: 'call_s1', label: 'Call the student and the tutor after session 1: was everything good, any changes?', survey: 'Did the first session go well?',
    ready: (c, done) => done.first_session_done || c.sessions >= 1,
    fields: [SAID('student'), SAID('tutor'), T('changes', 'Any changes needed?')] },
  { key: 'call_s3', label: 'Call after session 3: tutor fit guarantee. Are we good to stick with this tutor? Check student and tutor.', survey: 'Are we good to stick with this tutor?',
    ready: (c, done) => c.linked ? c.sessions >= 3 : done.call_s1,
    fields: [SAID('student'), SAID('tutor'), S('decision', 'Decision', ['Keep this tutor', 'Switch tutors']), T('notes', 'Anything else', false)] },
  { key: 'testimonial', label: 'End of program: ask for a testimonial.', canSkip: true, ready: c => c.remaining != null && c.remaining <= RENEWAL_HOURS,
    fields: [T('notes', 'What happened: asked, what they said, where it is saved')] },
  { key: 'upsell', label: 'End of program: talk about more hours or another subject (tag Sahib to close).', canSkip: true, ready: c => c.remaining != null && c.remaining <= RENEWAL_HOURS,
    fields: [T('notes', 'What you discussed and how the family responded')] },
];
export const CANDIDATE_STEPS = [
  { key: 'screen', label: 'Intro call, or send the audition assignment so they record their video.',
    fields: [S('which', 'What did you do?', ['Intro call', 'Audition assignment sent']), T('notes', 'Notes or what they said')] },
  { key: 'pass', label: 'Passed? Energy, charisma, qualified, well spoken, carries themselves well.', survey: 'Did they pass?',
    fields: [T('notes', 'Your notes on energy, charisma, qualifications, how well spoken, how they carry themselves')] },
  { key: 'sop_sent', label: 'Send the tutor SOP so they see what tutoring at Northstar looks like.', fields: [T('notes', 'How and when you sent it')] },
  { key: 'commitment', label: 'Commitment confirmed: comfortable with finals and their own studies, no drop off.', fields: [T('notes', 'What they said about finals, their own studies and committing (word for word)')] },
  { key: 'onboarding_call', label: 'Onboarding call on Google Meet: expectations, scheduling, being proactive.', fields: [L('when', 'Date and time'), T('notes', 'What you covered and what they said')] },
  { key: 'contract', label: 'Contract signed.', fields: [T('notes', 'Date signed and how')] },
  { key: 'in_system', label: 'Added to the portal (tutor profile and login code).', hint: c => c.portalTutor ? 'Portal has this tutor' : '', fields: [L('code', 'Tutor login code'), T('notes', 'Notes', false)] },
  { key: 'intro_video', label: 'General intro video on file (name, school, major, excited, tutored the subject before).', fields: [T('notes', 'Where it is saved, notes')] },
  { key: 'first_student', label: 'First student assigned. Start with 1 to 2 students, add more later.', fields: [L('student', 'Which student(s) were assigned'), T('notes', 'Notes', false)] },
];
export const LOG_KINDS = {
  family_biweekly: { label: 'Bi-weekly check-in with the parent and student', ask: 'Did it all go well?', fields: [SAID('parent'), SAID('student'), SAID('tutor'), T('actions', 'Action items', false)] },
  meet: { label: 'Google Meet review', ask: 'Did it all go well?', fields: [T('progress', 'Progress: what has improved, what is still hard, grades'), SAID('parent'), SAID('student'), SAID('tutor'), T('changes', 'Changes to make')] },
  renewal: { label: 'Renewal check-in', ask: 'Did it go well?', fields: [T('response', 'What the family said about re-upping (word for word)'), T('next', 'Next step (tag Sahib to close)', false)] },
  tutor_weekly: { label: 'Weekly tutor check-in', ask: 'Did it all go well?', fields: [T('students', 'How each student is doing (what the tutor said)'), T('issues', 'Scheduling or other issues'), T('capacity', 'Capacity for more students?', false)] },
};
export const stepDef = (kind, key) => (kind === 'candidate' ? CANDIDATE_STEPS : CLIENT_STEPS).find(s => s.key === key);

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
  const logTodo = (c, kind, extra) => todo.push({ owner_kind: kind === 'tutor_weekly' ? 'tutor' : 'client', key: kind, type: 'recurring', fields: LOG_KINDS[kind].fields, ask: LOG_KINDS[kind].ask, survey: true, ...c, ...extra });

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
    for (const s of CLIENT_STEPS) done[s.key] = !!(rec[s.key] && !rec[s.key].skipped);
    const rows = CLIENT_STEPS.map(s => {
      const r = rec[s.key];
      return { key: s.key, label: s.label, survey: !!s.survey, ask: s.survey || null, canSkip: !!s.canSkip, fields: s.fields, hint: s.hint ? s.hint(ctx) : '',
        done: done[s.key], skipped: !!(r && r.skipped), record: r ? { details: r.details || {}, ok: r.ok, confidence: r.confidence, by: r.done_by, at: r.done_at, notes: r.notes } : null,
        ready: s.ready ? !!s.ready(ctx, done) : true };
    });
    const created = new Date(c.created_at).getTime();
    const END = ['testimonial', 'upsell'];
    const open = rows.filter(r => !r.done && !r.skipped && r.ready);
    const plain = rows.filter(r => !r.done && !r.skipped && !r.survey && !END.includes(r.key));
    const next = open.find(r => !r.survey && !END.includes(r.key));
    const mk = r => ({ owner_id: c.id, name: c.name, label: r.label, key: r.key, type: 'step', survey: r.survey, ask: r.ask, fields: r.fields, canSkip: r.canSkip });
    if (next) todo.push({ ...mk(next), owner_kind: 'client', overdue_days: ago(created, t0), left: plain.length });
    for (const r of open) if (r.survey || END.includes(r.key)) todo.push({ ...mk(r), owner_kind: 'client', overdue_days: 0 });

    // Recurring: bi-weekly family check-in, Google Meet reviews, renewal.
    const logs = (logsBy.client[c.id] || []).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const lastOf = k => logs.find(l => l.kind === k);
    const started = done.first_session_done || sess.length >= 1;
    const lastFam = lastOf('family_biweekly');
    if (started) {
      const first = sess.map(x => new Date(x.session_date + 'T12:00:00').getTime()).filter(Boolean).sort((a, b) => a - b)[0] || created;
      const famDue = (lastFam ? new Date(lastFam.created_at).getTime() : first) + 14 * DAY;
      if (famDue <= t0 + DAY) logTodo({ owner_id: c.id, name: c.name, label: LOG_KINDS.family_biweekly.label }, 'family_biweekly', { overdue_days: ago(famDue, t0), remaining });
    }
    const pts = meetPoints(total);
    const gotMeet = logs.filter(l => l.kind === 'meet').map(l => Number(l.meet_hours));
    if (used != null) {
      const due = pts.filter(p => used >= p - 0.001 && !gotMeet.some(g => Math.abs(g - p) < 0.01)).pop();
      if (due != null) logTodo({ owner_id: c.id, name: c.name, label: `Google Meet review at ${due} hours (progress, tutor fit, changes)` }, 'meet', { meet_hours: due, overdue_days: 0 });
    }
    const lastRen = lastOf('renewal');
    if (remaining != null && remaining <= RENEWAL_HOURS && (!lastRen || new Date(lastRen.created_at).getTime() + 14 * DAY <= t0))
      logTodo({ owner_id: c.id, name: c.name, label: `Renewal check-in: ${remaining} hours left. Time to re-up (tag Sahib to close).` }, 'renewal', { overdue_days: 0, remaining });
    if (tutorId) { const v = (activeTutors[tutorId] ||= { created, names: [] }); v.names.push(c.name); v.created = Math.min(v.created, created); }
    clients.push({ id: c.id, portal_student_id: c.portal_student_id || null, name: c.name, parent_name: c.parent_name, contact: c.contact, subject: c.subject || (st?.subjects || []).join(', '), timezone: c.timezone || st?.timezone || null,
      availability: c.availability, notes: c.notes, linked: !!st, tutor_id: tutorId, tutor: tn[tutorId] || null, hours: { total, used, remaining, low: remaining != null && remaining < LOW_HOURS },
      sessions: sess.length, steps: rows, left: plain.length + open.filter(r => r.survey).length, meet_points: pts, meets_done: gotMeet, last_family: lastFam ? iso(new Date(lastFam.created_at).getTime()) : null,
      history: logs.slice(0, 30).map(l => ({ kind: l.kind, label: LOG_KINDS[l.kind]?.label, meet_hours: l.meet_hours, ok: l.ok, confidence: l.confidence, details: l.details || {}, fields: LOG_KINDS[l.kind]?.fields || [], by: l.done_by, at: l.created_at })) });
  }

  // Weekly tutor check-ins, only for tutors who have one of her clients.
  for (const [tid, v] of Object.entries(activeTutors)) {
    const last = (logsBy.tutor[tid] || []).map(l => new Date(l.created_at).getTime()).sort((a, b) => b - a)[0];
    const dueAt = (last || v.created) + 7 * DAY;
    if (dueAt <= t0 + DAY) logTodo({ owner_id: tid, name: tn[tid] || 'Tutor', label: `Weekly tutor check-in (${v.names.join(', ')})` }, 'tutor_weekly', { overdue_days: ago(dueAt, t0) });
  }

  const candidates = [];
  for (const k of data.candidates.filter(x => !x.archived)) {
    const rec = Object.fromEntries((tasksBy.candidate[k.id] || []).map(t => [t.task_key, t]));
    const ctx = { portalTutor: k.portal_tutor_id };
    const rows = CANDIDATE_STEPS.map(s => { const r = rec[s.key];
      return { key: s.key, label: s.label, survey: !!s.survey, ask: s.survey || null, canSkip: false, fields: s.fields, hint: s.hint ? s.hint(ctx) : '', done: !!r, skipped: false,
        record: r ? { details: r.details || {}, ok: r.ok, confidence: r.confidence, by: r.done_by, at: r.done_at, notes: r.notes } : null, ready: true }; });
    const next = rows.find(r => !r.done);
    if (next) todo.push({ owner_kind: 'candidate', owner_id: k.id, name: k.name + ' (tutor candidate)', label: next.label, key: next.key, type: 'step', survey: next.survey, ask: next.ask, fields: next.fields, overdue_days: ago(new Date(k.created_at).getTime(), t0) });
    candidates.push({ id: k.id, name: k.name, email: k.email, phone: k.phone, source: k.source, notes: k.notes, steps: rows, left: rows.filter(r => !r.done).length });
  }
  todo.sort((a, b) => (b.overdue_days || 0) - (a.overdue_days || 0));
  return { todo, clients, candidates };
}
