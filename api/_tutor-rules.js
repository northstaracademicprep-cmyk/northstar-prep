// Shared rules for the tutor hiring funnel. Underscore prefix: not a Vercel route.

export const MIN_COMMIT_MONTHS = 4;
export const MIN_WEEKLY_HOURS = 4;
export const MAX_PAY = 30;
export const MIN_AP_SCORE = 4;
export const OK_START = ['asap', '1_week', '2_weeks'];   // 3 weeks or more is an instant DQ
export const HOURS_PER_STUDENT = 4;   // 2 sessions/week + a complimentary exam-week session + prep

export const AP_COURSES = [
  'AP Calculus AB', 'AP Calculus BC', 'AP Precalculus', 'AP Statistics',
  'AP Physics 1', 'AP Physics 2', 'AP Physics C: Mechanics', 'AP Physics C: E&M',
  'AP Chemistry', 'AP Biology', 'AP Environmental Science', 'AP Computer Science A', 'AP Computer Science Principles',
  'AP English Language', 'AP English Literature', 'AP US History', 'AP World History', 'AP European History',
  'AP US Government', 'AP Comparative Government', 'AP Macroeconomics', 'AP Microeconomics', 'AP Psychology',
  'AP Human Geography', 'AP Spanish Language', 'AP Art History',
];

// Teaching ladder: a 4 or 5 on the AP course covers everything listed under it.
const MATH_LOW = ['Honors Precalculus', 'Precalculus', 'Honors Algebra 2', 'Algebra 2', 'Trigonometry', 'Honors Geometry', 'Geometry', 'Algebra 1', 'Pre-Algebra'];
export const LADDER = {
  'AP Calculus BC': ['AP Calculus AB', 'AP Precalculus', ...MATH_LOW],
  'AP Calculus AB': ['AP Precalculus', ...MATH_LOW],
  'AP Precalculus': MATH_LOW,
  'AP Statistics': ['Statistics', 'Honors Statistics', 'Probability'],
  'AP Physics C: Mechanics': ['AP Physics 1', 'Honors Physics', 'Physics'],
  'AP Physics C: E&M': ['AP Physics 2', 'Honors Physics', 'Physics'],
  'AP Physics 2': ['AP Physics 1', 'Honors Physics', 'Physics'],
  'AP Physics 1': ['Honors Physics', 'Physics'],
  'AP Chemistry': ['Honors Chemistry', 'Chemistry'],
  'AP Biology': ['Honors Biology', 'Biology'],
  'AP Environmental Science': ['Honors Environmental Science', 'Environmental Science'],
  'AP Computer Science A': ['AP Computer Science Principles', 'Computer Science', 'Intro to Programming'],
  'AP Computer Science Principles': ['Computer Science', 'Intro to Programming'],
  'AP English Language': ['AP English Literature', 'Honors English', 'English', 'Writing'],
  'AP English Literature': ['AP English Language', 'Honors English', 'English', 'Writing'],
  'AP US History': ['Honors US History', 'US History'],
  'AP World History': ['Honors World History', 'World History'],
  'AP European History': ['Honors European History', 'European History', 'Honors World History', 'World History'],
  'AP US Government': ['Honors Government', 'Government', 'Civics'],
  'AP Comparative Government': ['Honors Government', 'Government', 'Civics'],
  'AP Macroeconomics': ['AP Microeconomics', 'Economics', 'Honors Economics'],
  'AP Microeconomics': ['AP Macroeconomics', 'Economics', 'Honors Economics'],
  'AP Psychology': ['Honors Psychology', 'Psychology'],
  'AP Human Geography': ['Honors Human Geography', 'Human Geography', 'Geography'],
  'AP Spanish Language': ['Spanish 1', 'Spanish 2', 'Spanish 3', 'Spanish 4'],
  'AP Art History': ['Art History'],
};
// Everything a tutor can pick as "wanted": the AP courses first, then each lower course once.
export const WANTED_COURSES = [...AP_COURSES, ...[...new Set(Object.values(LADDER).flat())].filter(c => !AP_COURSES.includes(c))];

export const STEM_RE = /(calc|precalc|statistic|physics|chem|bio|environmental|computer|algebra|geometry|trig|math)/i;

export const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// Does a tutor course name cover a student subject? "AP Calculus BC" covers "Calculus BC",
// and a BC tutor can also cover AB. Loose on purpose; the admin makes the final call.
export function subjectCovers(course, studentSubject) {
  const c = norm(course).replace(/^ap /, ''), s = norm(studentSubject).replace(/^(ap|honors|ib) /, '');
  if (!c || !s) return false;
  const lower = (LADDER[course] || []).map(x => norm(x).replace(/^(ap|honors) /, ''));
  if (lower.some(x => x === s || (s.length > 3 && x.includes(s)))) return true;
  if (c === s || c.includes(s) || s.includes(c)) return true;
  if (/calculus bc/.test(c) && /calculus( ab)?$|calc( ab)?$/.test(s)) return true;
  if (/calculus/.test(c) && /precalc/.test(s) === false && /calc/.test(s) && !/(ab|bc)/.test(s)) return true;
  if (/precalc/.test(c) && /algebra 2|algebra ii|trig/.test(s)) return true;
  if (/calculus/.test(c) && /precalc|algebra|geometry/.test(s)) return true;
  if (/statistic/.test(c) && /stat/.test(s)) return true;
  return false;
}

const num = v => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));
const yn = v => (v === true || v === 'yes' || v === 'true' ? true : (v === false || v === 'no' || v === 'false' ? false : null));

// A wanted course qualifies when they scored 4+ on that AP, or on a harder one that covers it
// (a BC 5 covers AB; an AB 5 does not cover BC).
export function qualifiedSubjects(wanted, taken) {
  return (wanted || []).filter(c => (taken || []).some(t =>
    Number(t.score) >= MIN_AP_SCORE && (norm(t.course) === norm(c) || (LADDER[t.course] || []).some(x => norm(x) === norm(c)))));
}

// Auto-DQ. Returns { reasons: string[], qualified: string[] }.
export function evaluate(a) {
  const reasons = [];
  if (a.commit_months == null || a.commit_months < MIN_COMMIT_MONTHS) reasons.push('Cannot commit at least 4 months');
  if (a.has_ipad !== true) reasons.push('No iPad');
  if (a.weekly_hours == null || a.weekly_hours < MIN_WEEKLY_HOURS) reasons.push('Under 4 hours per week');
  if (a.pay_expectation == null || a.pay_expectation > MAX_PAY) reasons.push('Pay expectation above $30/hr');
  if (!OK_START.includes(a.start_timing)) reasons.push('Cannot start within 2 weeks');
  const taken = Array.isArray(a.ap_taken) ? a.ap_taken : [];
  const qualified = qualifiedSubjects(a.ap_can_tutor, taken);
  if (!qualified.length) reasons.push('No AP score of 4 or 5 in a subject they want to tutor');
  return { reasons, qualified };
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_RE = /^\d{2}:\d{2}$/;

// Normalizes the public form body into a DB row. Returns { row } or { error }.
export function parseApplication(b) {
  const t = (k, max) => (typeof b[k] === 'string' ? b[k].trim().slice(0, max) : '') || null;
  const row = {
    name: t('name', 120), email: t('email', 160), phone: t('phone', 40), gender: t('gender', 20),
    school: t('school', 160), major: t('major', 160), grad_year: t('grad_year', 20), timezone: t('timezone', 60),
    other_subjects: t('other_subjects', 500), next_semester_classes: t('next_semester_classes', 800),
    referral: t('referral', 200), start_timing: t('start_timing', 20), source: t('source', 40) || 'referral', pay_text: t('pay_text', 80),
  };
  if (!row.name) return { error: 'Please add your name.' };
  if (!row.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return { error: 'Please add a valid email.' };
  if (!['asap', '1_week', '2_weeks', '3_4_weeks', 'later'].includes(row.start_timing)) return { error: 'Please tell us how soon you can start.' };
  if (!['female', 'male', 'other'].includes(row.gender)) return { error: 'Please select your gender.' };
  if (!row.phone || row.phone.replace(/\D/g, '').length < 10) return { error: 'Please add a phone number.' };
  row.ap_taken = (Array.isArray(b.ap_taken) ? b.ap_taken : [])
    .map(x => ({ course: String(x?.course || '').slice(0, 80), score: Number(x?.score) }))
    .filter(x => x.course && x.score >= 1 && x.score <= 5).slice(0, 30);
  row.ap_can_tutor = (Array.isArray(b.ap_can_tutor) ? b.ap_can_tutor : []).map(s => String(s).slice(0, 80)).slice(0, 30);
  row.availability_schedule = (Array.isArray(b.availability_schedule) ? b.availability_schedule : [])
    .filter(s => DAYS.includes(s?.day) && TIME_RE.test(s?.from || '') && TIME_RE.test(s?.to || ''))
    .map(s => ({ day: s.day, from: s.from, to: s.to })).slice(0, 21);
  row.weekly_hours = num(b.weekly_hours);
  row.commit_months = num(b.commit_months);
  row.pay_expectation = num(b.pay_expectation);
  row.has_ipad = yn(b.has_ipad);
  row.has_stylus = yn(b.has_stylus);
  row.can_screenshare = yn(b.can_screenshare);
  row.whiteboard_ok = yn(b.whiteboard_ok);
  row.understands_program = yn(b.understands_program);
  for (const k of ['weekly_hours', 'commit_months', 'pay_expectation', 'has_ipad']) {
    if (row[k] == null) return { error: 'Please answer every required question.' };
  }
  return { row };
}

// ---- Rubric ----
export const RUBRIC = [
  ['charisma', 'Charisma and presence'],
  ['energy', 'Energy (upbeat, high energy)'],
  ['clarity', 'Clarity (it makes sense)'],
  ['analogies', 'Good analogies and examples'],
  ['absorbability', 'Easy to absorb for a high schooler'],
  ['confidence', 'Confident, not shaky'],
  ['expertise', 'Expertise and accuracy'],
];
export const RUBRIC_PASS_AVG = 4.0;   // average of 7 criteria
export const RUBRIC_MIN_EACH = 3;

export function rubricSummary(r) {
  if (!r) return null;
  const vals = RUBRIC.map(([k]) => Number(r[k]) || 0);
  if (vals.some(v => v < 1)) return null;
  const total = vals.reduce((a, b) => a + b, 0);
  const avg = total / vals.length;
  return { total, max: vals.length * 5, avg: Math.round(avg * 100) / 100, pass: avg >= RUBRIC_PASS_AVG && vals.every(v => v >= RUBRIC_MIN_EACH) };
}

// ---- Match scoring (new tutors only carry a cap; legacy tutors have max_students null) ----
export function slotsLeft(tutor, activeCount) {
  if (tutor.max_students == null) return null;       // legacy: no cap tracked
  return Math.max(0, tutor.max_students - activeCount);
}

export function scoreMatch({ student, prefDays, tutor, activeCount }) {
  const reasons = [];
  let score = 0;
  const subjects = student.subjects || [];
  // Subject expertise (0-50)
  let best = 0, bestWhy = '';
  const aps = Array.isArray(tutor.ap_scores) ? tutor.ap_scores : [];
  for (const s of subjects) {
    for (const a of aps) {
      if (subjectCovers(a.course, s)) {
        const sc = Number(a.score) >= 5 ? 50 : Number(a.score) === 4 ? 40 : 15;
        if (sc > best) { best = sc; bestWhy = `${a.course} score ${a.score}`; }
      }
    }
    if (!best && (tutor.subjects_can_teach || []).some(c => subjectCovers(c, s))) { best = 25; bestWhy = 'lists the subject'; }
  }
  if (best) {
    const stemBonus = subjects.some(s => STEM_RE.test(s)) && STEM_RE.test(`${tutor.major || ''}`) ? 5 : 0;
    score += best + stemBonus;
    reasons.push(`Subject: ${bestWhy}${stemBonus ? ', STEM major' : ''}`);
  } else reasons.push('No subject match');
  // Availability overlap on days (0-30)
  const tDays = new Set([...(tutor.availability_days || []), ...((tutor.availability_schedule || []).map(s => s.day))]);
  const shared = (prefDays || []).filter(d => tDays.has(d));
  if (shared.length) { score += Math.min(30, shared.length * 10); reasons.push(`Shared days: ${shared.map(d => d.slice(0, 3)).join(', ')}`); }
  else if (prefDays?.length && tDays.size) reasons.push('No shared days');
  else reasons.push('Days unknown');
  // Slots (0-15)
  const left = slotsLeft(tutor, activeCount);
  if (left === 0) { score -= 100; reasons.push('Full (0 slots left)'); }
  else if (left != null) { score += Math.min(15, left * 5); reasons.push(`${left} slot${left === 1 ? '' : 's'} left`); }
  else reasons.push(`Legacy tutor, ${activeCount} student${activeCount === 1 ? '' : 's'} now`);
  // Gender: soft bonus only
  if (student.gender && tutor.gender && norm(student.gender) === norm(tutor.gender)) {
    score += 5; reasons.push('Same gender (soft bonus)');
  }
  return { score, reasons, covered: !!best, slotsLeft: left };
}

// ---- Match engine v2: hard filters first, then soft scoring. Pure, no I/O. ----
// A student's pace defaults to 3 hrs/week. A tutor really spends about 5 hrs/week on that student
// (lesson planning, grading, messages), so capacity is counted with that buffer.
export const PACE_HOURS_PER_WEEK = 3;
export const PREP_BUFFER = 5 / 3;
export const HOURS_COST_PER_STUDENT = Math.round(PACE_HOURS_PER_WEEK * PREP_BUFFER * 10) / 10;   // 5
export const STYLE_TAGS = ['bubbly', 'high energy', 'calm', 'direct', 'structured', 'patient', 'funny'];
export const GOOD_WITH_TAGS = ['anxious', 'unmotivated', 'high achieving', 'behind', 'fast paced'];

const DAY_MS = 86400000;
export function estimateEnd(student, today = new Date()) {
  const left = Math.max(0, Number(student.hours_total || 0) - Number(student.hours_used || 0));
  const weeks = Math.ceil(left / PACE_HOURS_PER_WEEK) || 0;
  return new Date(today.getTime() + weeks * 7 * DAY_MS);
}
// Rough UTC offset (standard time) from either an IANA name or the form's "Central (CT)" wording.
export function tzOffset(tz) {
  const s = String(tz || '').toLowerCase();
  if (!s) return null;
  if (/los_angeles|pacific|\bpt\b|vancouver/.test(s)) return -8;
  if (/denver|mountain|\bmt\b|phoenix/.test(s)) return -7;
  if (/chicago|central|\bct\b/.test(s)) return -6;
  if (/new_york|eastern|\bet\b|toronto/.test(s)) return -5;
  return null;
}
const lc = a => (Array.isArray(a) ? a : (a ? [a] : [])).map(x => norm(x)).filter(Boolean);
const overlap = (a, b) => lc(a).filter(x => lc(b).some(y => y === x || y.includes(x) || x.includes(y)));

export function scoreMatchV2({ student, form, tutor, activeCount, today = new Date() }) {
  const reasons = [], warnings = [], blocked = [];
  let score = 0;
  const subjects = student.subjects || [];
  const prefs = student.match_prefs || {};
  const prefDays = (form && form.preferred_days) || [];

  // 1. Subject (hard), 0-55
  let best = 0, bestWhy = '';
  for (const s of subjects) {
    for (const a of (Array.isArray(tutor.ap_scores) ? tutor.ap_scores : [])) {
      if (subjectCovers(a.course, s)) {
        const sc = Number(a.score) >= 5 ? 50 : Number(a.score) === 4 ? 40 : 15;
        if (sc > best) { best = sc; bestWhy = `${a.course} score ${a.score}`; }
      }
    }
    if (!best && (tutor.subjects_can_teach || []).some(c => subjectCovers(c, s))) { best = 25; bestWhy = 'lists the subject'; }
  }
  if (best) {
    const comfort = tutor.subject_comfort && Object.entries(tutor.subject_comfort).find(([k, v]) => v === 'strong' && subjects.some(s => subjectCovers(k, s)));
    const bonus = (subjects.some(s => STEM_RE.test(s)) && STEM_RE.test(`${tutor.major || ''}`) ? 5 : 0) + (comfort ? 5 : 0);
    score += best + bonus; reasons.push(`Subject: ${bestWhy}${comfort ? ', strong' : ''}`);
  } else blocked.push('Does not cover the subject');

  // 2. Girl students get a female tutor (hard). Boys: tiny soft bonus for the same gender.
  const sg = norm(student.gender), tg = norm(tutor.gender);
  if (sg === 'female') {
    if (tg === 'female') { score += 10; reasons.push('Female tutor for a female student'); }
    else if (!tg) warnings.push('Tutor gender not set');
    else blocked.push('Female student needs a female tutor');
  } else if (sg && tg && sg === tg) { score += 3; reasons.push('Same gender'); }
  else if (!sg) warnings.push('Student gender not set');

  // 3. Availability (hard when both sides are known), 0-30
  const sched = Array.isArray(tutor.availability_schedule) ? tutor.availability_schedule : [];
  const tDays = new Set([...(tutor.availability_days || []), ...sched.map(s => s.day)]);
  if (prefDays.length && tDays.size) {
    const shared = prefDays.filter(d => tDays.has(d));
    if (!shared.length) blocked.push('No shared days');
    else {
      score += Math.min(30, shared.length * 10);
      const win = shared.slice(0, 2).map(d => { const w = sched.find(s => s.day === d); return w ? `${d.slice(0, 3)} ${w.from} to ${w.to}` : d.slice(0, 3); });
      reasons.push(`Free: ${win.join(', ')}${shared.length > 2 ? ` +${shared.length - 2} more` : ''}`);
    }
  } else if (!tDays.size) warnings.push('Tutor has no availability on file');
  else warnings.push('Family has not said which days');

  // 4. Capacity (hard), 0-15. Counts the 5 hrs/week real cost per student.
  let capLeft = null;
  if (tutor.weekly_hours != null && tutor.weekly_hours !== '') {
    capLeft = Number(tutor.weekly_hours) - (activeCount || 0) * HOURS_COST_PER_STUDENT;
    if (capLeft < HOURS_COST_PER_STUDENT) blocked.push(`No capacity (${Math.max(0, Math.round(capLeft * 10) / 10)} of ${HOURS_COST_PER_STUDENT} hrs/week free)`);
    else { score += Math.min(15, Math.floor(capLeft / HOURS_COST_PER_STUDENT) * 5); reasons.push(`${Math.round(capLeft * 10) / 10} hrs/week free`); }
  } else if (tutor.max_students != null) {
    const left = Math.max(0, tutor.max_students - (activeCount || 0));
    capLeft = left * HOURS_COST_PER_STUDENT;
    if (!left) blocked.push('Full (0 slots left)'); else { score += Math.min(15, left * 5); reasons.push(`${left} slot${left === 1 ? '' : 's'} left`); }
  } else warnings.push(`Capacity unknown (${activeCount || 0} student${activeCount === 1 ? '' : 's'} now)`);

  // 5. Commitment: can they stay for every hour? (hard when known)
  const end = estimateEnd(student, today);
  if (tutor.committed_through) {
    if (new Date(tutor.committed_through) < end) blocked.push(`Committed only through ${tutor.committed_through}, program runs to about ${end.toISOString().slice(0, 10)}`);
    else { score += 10; reasons.push(`Committed through ${tutor.committed_through}`); }
  } else warnings.push('No commitment date on file');

  // 6. Fit (soft): style the family asked for, language, region or school, what the student needs, culture preference
  const style = overlap(prefs.style, tutor.vibe_tags);
  if (style.length) { score += Math.min(20, style.length * 10); reasons.push(`Style: ${style.join(', ')}`); }
  else if ((prefs.style || []).length && (tutor.vibe_tags || []).length) warnings.push(`Wanted ${(prefs.style || []).join(', ')} style`);
  if (prefs.language) {
    if (overlap(prefs.language, tutor.languages).length) { score += 10; reasons.push(`Speaks ${prefs.language}`); } else warnings.push(`Wanted ${prefs.language}`);
  }
  if (prefs.region) {
    const hay = norm([tutor.city, tutor.school, tutor.about, tutor.background].filter(Boolean).join(' '));
    const hit = norm(prefs.region).split(' ').filter(w => w.length > 2 && hay.includes(w));
    if (hit.length) { score += 10; reasons.push(`Region or school fit: ${prefs.region}`); } else warnings.push(`Wanted ${prefs.region}`);
  }
  if (prefs.background) {
    const hay = norm([tutor.background, (tutor.languages || []).join(' ')].filter(Boolean).join(' '));
    const hit = norm(prefs.background).split(' ').filter(w => w.length > 2 && hay.includes(w));
    if (hit.length) { score += 10; reasons.push('Family preference: background fit'); }
  }
  const needs = overlap(prefs.needs, tutor.good_with);
  if (needs.length) { score += Math.min(10, needs.length * 5); reasons.push(`Good with ${needs.join(', ')} students`); }

  // 7. Time zone (soft)
  const so = tzOffset(student.timezone || (form && form.timezone)), to = tzOffset(tutor.timezone);
  if (so != null && to != null) {
    const d = Math.abs(so - to);
    if (d === 0) { score += 5; reasons.push('Same time zone'); } else if (d >= 3) { score -= 5; warnings.push(`${d} hr time zone gap`); }
  }
  if (tutor.has_ipad === false) warnings.push('No iPad');
  return { score, reasons, warnings, blocked, covered: !!best, capacityLeft: capLeft, ok: blocked.length === 0 };
}
