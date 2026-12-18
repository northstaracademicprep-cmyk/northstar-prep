// Full student and tutor profile cards. Underscore prefix: not a Vercel route.
// Called from api/_h-tutor-admin.js (actions student_profile, tutor_profile).
// Money fields (payment amount, hourly rate) are only included when isAdmin is true.
import { sb } from './_sb.js';

const DAY = 86400000;
const day = d => (d ? new Date(d).toISOString().slice(0, 10) : null);
const daysSince = (d, now) => (d ? Math.floor((now.getTime() - new Date(d).getTime()) / DAY) : null);
const round1 = n => Math.round(n * 10) / 10;
const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
const first = n => String(n || '').split(' ')[0] || 'The student';
const list = a => (a || []).filter(Boolean).join(', ');

export function buildStudentProfile(d, now = new Date(), isAdmin = false) {
  const s = d.student, tutor = d.tutor, ob = d.onboarding, cl = d.client;
  const sessions = (d.sessions || []).slice().sort((a, b) => String(b.session_date).localeCompare(String(a.session_date)));
  const approved = sessions.filter(x => x.approved !== false);
  const hw = d.homework || [];
  const logs = (d.logs || []).slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const pc = s.progress_config || {};

  const total = Number(s.hours_total) || 0;
  const used = Number(s.hours_used) || 0;
  const left = round1(total - used);
  const lastSess = approved[0] || null;
  const firstSess = approved[approved.length - 1] || null;
  const sinceLast = lastSess ? daysSince(lastSess.session_date, now) : null;
  const weeksActive = firstSess ? Math.max(1, (now.getTime() - new Date(firstSess.session_date).getTime()) / (7 * DAY)) : 0;
  const perWeek = weeksActive ? round1(used / weeksActive) : null;
  const weeksLeft = perWeek && perWeek > 0 ? Math.ceil(left / perWeek) : null;
  const recent14 = approved.filter(x => daysSince(x.session_date, now) <= 14);

  const graded = hw.filter(h => h.score != null && h.max_score);
  const avgScore = graded.length ? Math.round(graded.reduce((a, h) => a + (h.score / h.max_score) * 100, 0) / graded.length) : null;
  const submitted = hw.filter(h => h.submitted_at || h.submission_text || h.submission_url || ['submitted', 'graded'].includes(h.status));
  const overdue = hw.filter(h => h.status === 'pending' && h.due_date && new Date(h.due_date) < now);
  const pendingNow = hw.filter(h => h.status === 'pending');

  const famLogs = logs.filter(l => l.owner_kind === 'client');
  const lastCheck = famLogs[0] || null;
  const sinceCheck = lastCheck ? daysSince(lastCheck.created_at, now) : null;

  const nextTest = ob?.next_test_date || s.exam_date || null;
  const testDays = nextTest && !isNaN(new Date(nextTest)) ? Math.ceil((new Date(nextTest).getTime() - now.getTime()) / DAY) : null;

  // flags: red = needs attention, yellow = watch, green = good news
  const flags = [];
  const red = t => flags.push({ level: 'red', text: t });
  const yellow = t => flags.push({ level: 'yellow', text: t });
  const green = t => flags.push({ level: 'green', text: t });
  if (!s.tutor_id) red('No tutor assigned');
  if (s.tutor_id && sinceLast != null && sinceLast >= 14) red(`No session in ${sinceLast} days`);
  else if (s.tutor_id && sinceLast != null && sinceLast >= 8) yellow(`Last session was ${sinceLast} days ago`);
  if (s.tutor_id && !lastSess && total > 0) yellow('No sessions logged yet');
  if (total > 0 && left <= 0) red('Out of hours');
  else if (total > 0 && left <= 5) red(`Renewal check-in: ${left} hrs left`);
  else if (total > 0 && left < 10) yellow(`Check-in: ${left} hrs left`);
  if (overdue.length >= 3) red(`${overdue.length} homework items overdue`);
  else if (overdue.length) yellow(`${overdue.length} homework item${overdue.length === 1 ? '' : 's'} overdue`);
  if (lastCheck && lastCheck.ok === false) red('Last check-in was not good');
  else if (lastCheck && lastCheck.confidence != null && lastCheck.confidence <= 2) red(`Low confidence on last check-in (${lastCheck.confidence}/5)`);
  if (!lastCheck && total > 0 && s.tutor_id) yellow('No check-in logged yet');
  else if (sinceCheck != null && sinceCheck > 16) yellow(`Last check-in was ${sinceCheck} days ago`);
  if (!ob) yellow('Onboarding form not submitted');
  if (!s.parent_email) yellow('No parent email on file (weekly reports will not send)');
  if (testDays != null && testDays >= 0 && testDays <= 10) yellow(`Test in ${testDays} day${testDays === 1 ? '' : 's'}${recent14.length < 2 ? ' with few recent sessions' : ''}`);
  const unapproved = sessions.filter(x => x.approved === false).length;
  if (unapproved) yellow(`${unapproved} session${unapproved === 1 ? '' : 's'} waiting for approval`);
  if (avgScore != null && avgScore >= 85 && graded.length >= 3) green(`Homework average ${avgScore}%`);
  if (lastCheck && lastCheck.ok === true && lastCheck.confidence >= 4) green(`Last check-in good (${lastCheck.confidence}/5)`);
  const startG = pc.startingGrade, curG = pc.currentGrade;
  if (startG != null && curG != null && curG > startG) green(`Grade trending up (${startG} to ${curG})`);
  if (!flags.some(f => f.level === 'red') && !flags.some(f => f.level === 'yellow') && !flags.length) green('No issues found');

  const status = flags.some(f => f.level === 'red') ? 'attention' : flags.some(f => f.level === 'yellow') ? 'watch' : 'good';

  // written summary
  const nm = first(s.name), course = list(s.subjects) || pc.subject || 'tutoring';
  const p = [];
  p.push(`${nm}${s.grade ? ` is in grade ${s.grade}` : ''}${s.school ? ` at ${s.school}` : ''}, working on ${course}${tutor ? ` with ${tutor.name}` : ' (no tutor assigned yet)'}.`);
  if (total) p.push(`${round1(used)} of ${total} hours used (${pct(used, total)}%), ${left} left${perWeek ? `, averaging ${perWeek} hrs a week${weeksLeft ? `, about ${weeksLeft} weeks of hours remaining at this pace` : ''}` : ''}.`);
  if (lastSess) p.push(`Last session was ${sinceLast === 0 ? 'today' : sinceLast === 1 ? 'yesterday' : sinceLast + ' days ago'}${lastSess.topic ? ` on ${lastSess.topic}` : ''}; ${recent14.length} session${recent14.length === 1 ? '' : 's'} in the last 14 days.`);
  if (hw.length) p.push(`Homework: ${hw.length} assigned, ${submitted.length} submitted${graded.length ? `, ${graded.length} graded with an average of ${avgScore}%` : ''}${overdue.length ? `, ${overdue.length} overdue` : ''}.`);
  const cg = ob?.current_grade || (curG != null ? pc.startingGradeLabel : null), tg = ob?.target_grade || pc.targetGrade;
  if (cg || tg) p.push(`Grade: ${cg ? 'currently ' + cg : ''}${cg && tg ? ', ' : ''}${tg ? 'target ' + tg : ''}.`);
  if (ob?.struggles) p.push(`Family says the struggle is: "${String(ob.struggles).slice(0, 220)}".`);
  if (nextTest) p.push(`Next test: ${nextTest}${testDays != null && testDays >= 0 ? ` (${testDays} days)` : ''}.`);
  if (lastCheck) p.push(`Last check-in ${sinceCheck} days ago by ${lastCheck.done_by || 'the team'}: ${lastCheck.ok === false ? 'not good' : 'good'}${lastCheck.confidence ? `, confidence ${lastCheck.confidence}/5` : ''}.`);
  else p.push('No family check-in has been logged yet.');

  const weak = (pc.weaknesses || []).map(w => ({ area: w.area, issue: w.issue, score: w.score }));
  const units = (pc.units || []).map(u => ({ name: u.name, score: u.score }));
  const phases = (pc.phases || []).map(ph => ({ num: ph.num, name: ph.name, weeks: ph.weeks, status: ph.status, description: ph.description }));

  const parents = [];
  if (ob?.parent1_name || ob?.parent1_email || ob?.parent1_phone) parents.push({ name: ob.parent1_name, email: ob.parent1_email, phone: ob.parent1_phone });
  if (ob?.parent2_name || ob?.parent2_email || ob?.parent2_phone) parents.push({ name: ob.parent2_name, email: ob.parent2_email, phone: ob.parent2_phone });
  if (!parents.length && (cl?.parent_name || cl?.contact)) parents.push({ name: cl.parent_name, email: s.parent_email, phone: cl.contact });
  if (!parents.length && s.parent_email) parents.push({ name: null, email: s.parent_email, phone: null });

  const out = {
    id: s.id, name: s.name, code: s.code, grade: s.grade, school: s.school, gender: s.gender, status: s.status,
    subjects: s.subjects || [], program_type: s.program_type, timezone: s.timezone || ob?.timezone || cl?.timezone || null,
    started: day(firstSess?.session_date || s.created_at), enrolled: day(s.created_at),
    health: { status, flags },
    summary: p.join(' '),
    tutor: tutor ? { id: tutor.id, name: tutor.name, email: tutor.email, school: tutor.school, major: tutor.major } : null,
    hours: { total, used: round1(used), left, pct: pct(used, total), per_week: perWeek, weeks_left: weeksLeft },
    activity: { last_session: day(lastSess?.session_date), days_since: sinceLast, last14: recent14.length, total_sessions: approved.length },
    homework: { assigned: hw.length, submitted: submitted.length, graded: graded.length, avg_score: avgScore, overdue: overdue.length, pending: pendingNow.length },
    goals: { current_grade: ob?.current_grade || null, target_grade: ob?.target_grade || pc.targetGrade || null, next_test: nextTest, test_days: testDays, struggles: ob?.struggles || null, teacher: ob?.teacher_name || null, heard_about: ob?.heard_about || null },
    schedule: { days: ob?.preferred_days || null, times: ob?.preferred_times || null, notes: ob?.scheduling_notes || null, availability: cl?.availability || null },
    contact: { parents, student_email: s.email || ob?.student_email || null, student_phone: ob?.student_phone || null, preferred: ob?.preferred_contact || null, notes: ob?.contact_notes || null, parent_email_on_file: s.parent_email || null },
    plan: { start: pc.startingGradeLabel || pc.startingGrade || null, target: pc.targetGrade || null, phase: pc.currentPhase || null, weaknesses: weak, units, phases },
    sessions: sessions.slice(0, 25).map(x => ({ date: day(x.session_date), hours: x.duration_hours, topic: x.topic, notes: x.notes, approved: x.approved !== false })),
    assignments: hw.slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 25).map(h => ({ title: h.title, due: h.due_date, status: h.status, score: h.score, max: h.max_score, feedback: h.feedback })),
    checkins: famLogs.slice(0, 12).map(l => ({ at: l.created_at, kind: l.kind, ok: l.ok, confidence: l.confidence, by: l.done_by, notes: l.notes, meet_hours: l.meet_hours })),
    notes: cl?.notes || null,
    onboarding_done: !!ob,
  };
  if (isAdmin) out.billing = { status: s.payment_status, amount: s.payment_amount, date: day(s.payment_date), invoice: s.invoice_number };
  return out;
}

export async function loadStudentProfile(env, id, isAdmin, now = new Date()) {
  const enc = encodeURIComponent;
  const rows = await sb(env, 'GET', `students?id=eq.${enc(id)}&select=*`);
  const student = rows?.[0];
  if (!student) throw new Error('Student not found');
  const [sessions, homework, onboard, clients, tutors] = await Promise.all([
    sb(env, 'GET', `sessions?student_id=eq.${enc(id)}&select=*&order=session_date.desc&limit=500`),
    sb(env, 'GET', `homework?student_id=eq.${enc(id)}&select=id,title,due_date,status,score,max_score,feedback,submitted_at,submission_text,submission_url,created_at&order=created_at.desc&limit=200`),
    sb(env, 'GET', `onboarding_responses?student_id=eq.${enc(id)}&select=*&order=created_at.desc&limit=1`),
    sb(env, 'GET', `csm_clients?portal_student_id=eq.${enc(id)}&select=*&limit=1`),
    student.tutor_id ? sb(env, 'GET', `tutors?id=eq.${enc(student.tutor_id)}&select=id,name,email,school,major`) : Promise.resolve([]),
  ]);
  let ob = onboard?.[0] || null;
  if (!ob) { const byName = await sb(env, 'GET', `onboarding_responses?student_name=ilike.${enc(student.name)}&select=*&order=created_at.desc&limit=1`); ob = byName?.[0] || null; }
  const client = clients?.[0] || null;
  const logs = client ? await sb(env, 'GET', `csm_log?owner_kind=eq.client&owner_id=eq.${enc(client.id)}&select=*&order=created_at.desc&limit=40`) : [];
  return buildStudentProfile({ student, tutor: tutors?.[0] || null, onboarding: ob, client, sessions, homework, logs }, now, isAdmin);
}

/* ---------------- TUTOR PROFILE ---------------- */
export function buildTutorProfile(d, now = new Date(), isAdmin = false) {
  const t = d.tutor;
  const students = d.students || [];
  const sessions = (d.sessions || []).slice().sort((a, b) => String(b.session_date).localeCompare(String(a.session_date)));
  const hw = d.homework || [];
  const names = d.names || {};
  const approved = sessions.filter(x => x.approved !== false);
  const unapproved = sessions.filter(x => x.approved === false);
  const hrs = a => round1(a.reduce((n, x) => n + (Number(x.duration_hours) || 0), 0));
  const last30 = approved.filter(x => daysSince(x.session_date, now) <= 30);
  const last7 = approved.filter(x => daysSince(x.session_date, now) <= 7);
  const lastSess = approved[0] || null;
  const sinceLast = lastSess ? daysSince(lastSess.session_date, now) : null;
  const firstSess = approved[approved.length - 1] || null;

  // logging reliability: days between the session and when the tutor logged it
  const lags = sessions.slice(0, 30).map(x => x.created_at ? Math.max(0, (new Date(x.created_at).getTime() - new Date(x.session_date).getTime()) / DAY) : null).filter(v => v != null);
  const avgLag = lags.length ? round1(lags.reduce((a, b) => a + b, 0) / lags.length) : null;
  const lateLogged = lags.filter(v => v >= 3).length;

  // grading speed
  const submitted = hw.filter(h => h.submitted_at);
  const waiting = submitted.filter(h => !h.graded_at && h.status !== 'graded' && daysSince(h.submitted_at, now) >= 3);
  const gradedFast = submitted.filter(h => h.graded_at).map(h => (new Date(h.graded_at).getTime() - new Date(h.submitted_at).getTime()) / DAY);
  const avgGrade = gradedFast.length ? round1(gradedFast.reduce((a, b) => a + b, 0) / gradedFast.length) : null;

  const roster = students.map(s => {
    const mine = approved.filter(x => x.student_id === s.id);
    const since = mine[0] ? daysSince(mine[0].session_date, now) : null;
    const left = round1((Number(s.hours_total) || 0) - (Number(s.hours_used) || 0));
    let level = 'green', note = 'On track';
    if (!mine.length && (Number(s.hours_total) || 0) > 0) { level = 'yellow'; note = 'No sessions yet'; }
    else if (since != null && since >= 14) { level = 'red'; note = `No session in ${since} days`; }
    else if (since != null && since >= 8) { level = 'yellow'; note = `Last session ${since} days ago`; }
    else if ((Number(s.hours_total) || 0) > 0 && left <= 5) { level = 'yellow'; note = `${left} hrs left`; }
    return { id: s.id, name: s.name, subjects: s.subjects || [], grade: s.grade, hours_left: left, hours_total: Number(s.hours_total) || 0, last_session: mine[0] ? day(mine[0].session_date) : null, days_since: since, sessions: mine.length, level, note };
  });
  const redN = roster.filter(r => r.level === 'red').length;

  const flags = [];
  const red = x => flags.push({ level: 'red', text: x });
  const yellow = x => flags.push({ level: 'yellow', text: x });
  const green = x => flags.push({ level: 'green', text: x });
  const max = Number(t.max_students) || null;
  if (max && roster.length > max) red(`Over capacity (${roster.length} of ${max} students)`);
  else if (max && roster.length === max) yellow(`At capacity (${roster.length} of ${max})`);
  else if (max && roster.length < max) green(`Room for ${max - roster.length} more student${max - roster.length === 1 ? '' : 's'}`);
  if (redN) red(`${redN} student${redN === 1 ? '' : 's'} with no session in 14+ days`);
  if (roster.length && !lastSess) yellow('Has students but no sessions logged yet');
  if (unapproved.length) yellow(`${unapproved.length} session${unapproved.length === 1 ? '' : 's'} waiting for approval`);
  if (avgLag != null && avgLag > 2) yellow(`Logs sessions late (avg ${avgLag} days after)`);
  else if (avgLag != null && lags.length >= 5) green(`Logs sessions on time (avg ${avgLag} days)`);
  if (waiting.length) yellow(`${waiting.length} submission${waiting.length === 1 ? '' : 's'} ungraded for 3+ days`);
  else if (avgGrade != null && avgGrade <= 2) green(`Grades fast (avg ${avgGrade} days)`);
  if (!t.bio) yellow('No bio on profile');
  if (!(t.subjects_can_teach || []).length) yellow('No subjects listed');
  if (!t.availability_schedule && !t.availability_days) yellow('No availability on file');
  if (!roster.length && !sessions.length) green('Available for a first student');
  if (roster.length && !redN && !waiting.length && !unapproved.length) green('All students on track');
  const status = flags.some(f => f.level === 'red') ? 'attention' : flags.some(f => f.level === 'yellow') ? 'watch' : 'good';

  // written summary
  const parts = [];
  const subj = list(t.subjects_can_teach);
  parts.push(`${t.name}${t.school ? ` studies at ${t.school}` : ''}${t.major ? ` (${t.major})` : ''}${subj ? ` and teaches ${subj}` : ''}.`);
  if (!roster.length) parts.push('No students assigned right now.');
  else parts.push(`Currently has ${roster.length} student${roster.length === 1 ? '' : 's'}${max ? ` of ${max} max` : ''}${redN ? `, ${redN} of them overdue for a session` : ', all active'}.`);
  if (approved.length) parts.push(`Has taught ${hrs(approved)} hours over ${approved.length} sessions${firstSess ? ` since ${day(firstSess.session_date)}` : ''}; ${hrs(last30)} hours in the last 30 days. Last session ${sinceLast === 0 ? 'was today' : sinceLast + ' days ago'}.`);
  else parts.push('No approved sessions yet.');
  if (avgLag != null) parts.push(`Logs sessions about ${avgLag} day${avgLag === 1 ? '' : 's'} after they happen${lateLogged ? ` (${lateLogged} of the last ${lags.length} were 3+ days late)` : ''}.`);
  if (avgGrade != null) parts.push(`Grades homework in about ${avgGrade} days.`);

  const out = {
    id: t.id, name: t.name, code: t.code, email: t.email, school: t.school, major: t.major, gender: t.gender, timezone: t.timezone,
    health: { status, flags }, summary: parts.join(' '),
    profile: { bio: t.bio, experience: t.previous_experience || t.experience_notes, ap_scores: t.ap_scores, ap_courses: t.ap_courses_taken, sat: t.sat_score, subjects: t.subjects_can_teach || [], availability: t.availability_schedule || t.availability_days, weekly_hours: t.weekly_hours, max_students: max },
    activity: { total_sessions: approved.length, total_hours: hrs(approved), hours_30d: hrs(last30), sessions_30d: last30.length, hours_7d: hrs(last7), last_session: lastSess ? day(lastSess.session_date) : null, days_since: sinceLast, first_session: firstSess ? day(firstSess.session_date) : null, unapproved: unapproved.length },
    reliability: { avg_log_lag_days: avgLag, late_logged: lateLogged, sampled: lags.length, avg_grade_days: avgGrade, ungraded_waiting: waiting.length, graded: hw.filter(h => h.status === 'graded' || h.graded_at).length, assigned: hw.length },
    roster,
    sessions: sessions.slice(0, 25).map(x => ({ date: day(x.session_date), hours: Number(x.duration_hours) || 0, student: names[x.student_id] || 'Student', topic: x.topic, approved: x.approved !== false, logged_at: x.created_at })),
  };
  if (isAdmin) {
    const rate = Number(t.hourly_rate) || null;
    out.pay = { rate, hours_30d: hrs(last30), est_30d: rate ? Math.round(hrs(last30) * rate) : null, hours_total: hrs(approved), est_total: rate ? Math.round(hrs(approved) * rate) : null };
  }
  return out;
}

export async function loadTutorProfile(env, id, isAdmin, now = new Date()) {
  const enc = encodeURIComponent;
  const rows = await sb(env, 'GET', `tutors?id=eq.${enc(id)}&select=*`);
  const tutor = rows?.[0];
  if (!tutor) throw new Error('Tutor not found');
  const [students, sessions, homework] = await Promise.all([
    sb(env, 'GET', `students?tutor_id=eq.${enc(id)}&select=id,name,grade,subjects,hours_total,hours_used,status&order=name`),
    sb(env, 'GET', `sessions?tutor_id=eq.${enc(id)}&select=id,student_id,session_date,duration_hours,topic,approved,created_at&order=session_date.desc&limit=1000`),
    sb(env, 'GET', `homework?tutor_id=eq.${enc(id)}&select=id,student_id,status,submitted_at,graded_at,score,max_score&order=created_at.desc&limit=500`),
  ]);
  const active = (students || []).filter(s => !s.status || s.status === 'active');
  const names = Object.fromEntries((students || []).map(s => [s.id, s.name]));
  const missing = [...new Set((sessions || []).slice(0, 25).map(x => x.student_id))].filter(i => i && !names[i]);
  if (missing.length) {
    const more = await sb(env, 'GET', `students?id=in.(${missing.map(enc).join(',')})&select=id,name`);
    (more || []).forEach(s => { names[s.id] = s.name; });
  }
  return buildTutorProfile({ tutor, students: active, sessions: sessions || [], homework: homework || [], names }, now, isAdmin);
}
