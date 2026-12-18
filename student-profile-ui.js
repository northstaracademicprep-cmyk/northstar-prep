/* Full student profile card. Opens as a full-screen panel from the Students lists (admin and CSM). */
function _spE(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function _spApi(body) {
  return fetch('/api/onboarding?r=tutor-admin', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-code': window.TA_CODE || sessionStorage.getItem('portalCode') || '' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Request failed'); return j; }); });
}
function closeStudentProfile() { var o = document.getElementById('spOv'); if (o) o.remove(); document.body.style.overflow = ''; }
function openStudentProfile(id) {
  closeStudentProfile();
  var o = document.createElement('div'); o.id = 'spOv';
  o.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,45,.6);z-index:9999;overflow:auto;padding:1rem';
  o.innerHTML = '<div style="max-width:880px;margin:0 auto;background:#f8fafc;border-radius:16px;padding:1.2rem 1.3rem;min-height:200px"><div style="color:#64748b">Loading profile...</div></div>';
  o.onclick = function (e) { if (e.target === o) closeStudentProfile(); };
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  _spApi({ action: 'student_profile', id: id }).then(function (p) { o.firstChild.innerHTML = _spRender(p); })
    .catch(function (e) { o.firstChild.innerHTML = '<div style="color:#b91c1c">' + _spE(e.message) + '</div><button onclick="closeStudentProfile()" style="margin-top:.8rem">Close</button>'; });
}
var _spCard = 'background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:.9rem 1rem;margin-top:.8rem';
var _spH = 'font-size:.72rem;font-weight:800;letter-spacing:.08em;color:#64748b;text-transform:uppercase;margin-bottom:.5rem';
function _spRow(k, v) { return v ? '<div style="display:flex;gap:.6rem;font-size:.85rem;padding:.2rem 0"><div style="min-width:120px;color:#64748b">' + _spE(k) + '</div><div style="flex:1;color:#0f172a">' + v + '</div></div>' : ''; }
function _spChip(t, bg, fg) { return '<span style="display:inline-block;background:' + bg + ';color:' + fg + ';border-radius:99px;padding:.15rem .6rem;font-size:.72rem;font-weight:700;margin:.15rem .25rem .15rem 0">' + _spE(t) + '</span>'; }
function _spRender(p) {
  var st = { good: ['On track', '#dcfce7', '#166534'], watch: ['Watch', '#fef3c7', '#92400e'], attention: ['Needs attention', '#fee2e2', '#991b1b'] }[p.health.status];
  var fl = { red: ['#fee2e2', '#991b1b'], yellow: ['#fef3c7', '#92400e'], green: ['#dcfce7', '#166534'] };
  var ini = (p.name || '?').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
  var h = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:.8rem">' +
    '<div style="display:flex;gap:.8rem;align-items:center"><div style="width:54px;height:54px;border-radius:50%;background:#0f2044;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">' + _spE(ini) + '</div>' +
    '<div><div style="font-size:1.25rem;font-weight:800;color:#0f2044">' + _spE(p.name) + '</div><div style="font-size:.82rem;color:#64748b">' + _spE([(p.subjects || []).join(', '), p.grade ? 'Grade ' + p.grade : '', p.school].filter(Boolean).join(' · ')) + '</div></div></div>' +
    '<button onclick="closeStudentProfile()" style="background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:.4rem .8rem;font-weight:700;cursor:pointer">Close</button></div>';
  h += '<div style="margin-top:.6rem">' + _spChip(st[0], st[1], st[2]) + (p.tutor ? '<span onclick="openTutorProfile(\'' + p.tutor.id + '\')" style="cursor:pointer" title="Open tutor profile">' + _spChip('Tutor: ' + p.tutor.name + ' (view)', '#eff6ff', '#1e40af') + '</span>' : _spChip('No tutor', '#fee2e2', '#991b1b')) +
    (p.status && p.status !== 'active' ? _spChip(p.status, '#f1f5f9', '#475569') : '') + (p.timezone ? _spChip(p.timezone, '#f1f5f9', '#475569') : '') + (p.code ? _spChip('Code ' + p.code, '#f1f5f9', '#475569') : '') + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">At a glance</div><div style="font-size:.92rem;line-height:1.55;color:#0f172a">' + _spE(p.summary) + '</div><div style="margin-top:.6rem">' +
    p.health.flags.map(function (f) { return _spChip(f.text, fl[f.level][0], fl[f.level][1]); }).join('') + '</div></div>';
  var hr = p.hours, bar = hr.pct == null ? 0 : Math.min(100, hr.pct);
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.8rem">';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Hours and pace</div><div style="display:flex;justify-content:space-between;font-size:.85rem;font-weight:700"><span>' + hr.used + ' of ' + hr.total + ' hrs used</span><span>' + hr.left + ' left</span></div>' +
    '<div style="background:#e2e8f0;border-radius:99px;height:8px;margin:.4rem 0;overflow:hidden"><div style="height:100%;width:' + bar + '%;background:#c9a227"></div></div>' +
    _spRow('Pace', hr.per_week ? hr.per_week + ' hrs a week' : '') + _spRow('Hours last for', hr.weeks_left ? 'about ' + hr.weeks_left + ' more weeks' : '') +
    _spRow('Sessions', p.activity.total_sessions + ' total, ' + p.activity.last14 + ' in last 14 days') + _spRow('Last session', p.activity.last_session ? _spE(p.activity.last_session) + (p.activity.days_since != null ? ' (' + p.activity.days_since + ' days ago)' : '') : 'None yet') + _spRow('Started', _spE(p.started)) + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Homework</div>' + _spRow('Assigned', p.homework.assigned) + _spRow('Submitted', p.homework.submitted) + _spRow('Graded', p.homework.graded) +
    _spRow('Average score', p.homework.avg_score != null ? p.homework.avg_score + '%' : '') + _spRow('Overdue', p.homework.overdue ? '<b style="color:#b91c1c">' + p.homework.overdue + '</b>' : '0') + '</div></div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Goals and situation</div>' + _spRow('Current grade', _spE(p.goals.current_grade)) + _spRow('Target', _spE(p.goals.target_grade)) +
    _spRow('Next test', p.goals.next_test ? _spE(p.goals.next_test) + (p.goals.test_days != null && p.goals.test_days >= 0 ? ' (' + p.goals.test_days + ' days)' : '') : '') + _spRow('Teacher', _spE(p.goals.teacher)) +
    _spRow('Struggles', _spE(p.goals.struggles)) + _spRow('Heard about us', _spE(p.goals.heard_about)) + (p.onboarding_done ? '' : '<div style="color:#92400e;font-size:.82rem">Onboarding form not submitted yet.</div>') + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.8rem">';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Family and contact</div>' + (p.contact.parents.map(function (q, i) { return _spRow('Parent ' + (i + 1), _spE([q.name, q.email, q.phone].filter(Boolean).join(' · '))); }).join('') || '<div style="color:#92400e;font-size:.82rem">No parent info on file.</div>') +
    _spRow('Student email', _spE(p.contact.student_email)) + _spRow('Student phone', _spE(p.contact.student_phone)) + _spRow('Prefers', _spE(p.contact.preferred)) + _spRow('Contact notes', _spE(p.contact.notes)) + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Schedule</div>' + _spRow('Days', _spE(p.schedule.days)) + _spRow('Times', _spE(p.schedule.times)) + _spRow('Time zone', _spE(p.timezone)) + _spRow('Notes', _spE(p.schedule.notes)) + _spRow('Availability', _spE(p.schedule.availability)) + '</div></div>';
  if (p.plan.weaknesses.length || p.plan.units.length) {
    h += '<div style="' + _spCard + '"><div style="' + _spH + '">Game plan</div>' + _spRow('Start to target', _spE((p.plan.start != null ? p.plan.start : '') + ' to ' + (p.plan.target || ''))) +
      (p.plan.weaknesses.length ? '<div style="font-weight:700;font-size:.82rem;margin:.5rem 0 .2rem">Weak spots</div>' + p.plan.weaknesses.map(function (w) { return '<div style="font-size:.82rem;padding:.2rem 0"><b>' + _spE(w.area) + '</b>' + (w.score != null ? ' (' + _spE(w.score) + ')' : '') + ': ' + _spE(w.issue) + '</div>'; }).join('') : '') +
      (p.plan.phases.length ? '<div style="font-weight:700;font-size:.82rem;margin:.5rem 0 .2rem">Phases</div>' + p.plan.phases.map(function (ph) { return '<div style="font-size:.82rem;padding:.15rem 0">' + _spChip(ph.status || '', ph.status === 'active' ? '#fef3c7' : '#f1f5f9', ph.status === 'active' ? '#92400e' : '#475569') + _spE((ph.num || '') + '. ' + (ph.name || '') + (ph.weeks ? ' (' + ph.weeks + ')' : '')) + '</div>'; }).join('') : '') + '</div>';
  }
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Recent sessions</div>' + (p.sessions.map(function (x) { return '<div style="font-size:.82rem;padding:.35rem 0;border-top:1px solid #f1f5f9"><b>' + _spE(x.date) + '</b> · ' + _spE(x.hours) + 'h' + (x.topic ? ' · ' + _spE(x.topic) : '') + (x.approved ? '' : ' ' + _spChip('not approved', '#fef3c7', '#92400e')) + (x.notes ? '<div style="color:#475569;margin-top:.15rem">' + _spE(String(x.notes).slice(0, 400)) + '</div>' : '') + '</div>'; }).join('') || '<div style="color:#64748b;font-size:.85rem">No sessions yet.</div>') + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Assignments</div>' + (p.assignments.map(function (a) { return '<div style="font-size:.82rem;padding:.3rem 0;border-top:1px solid #f1f5f9;display:flex;gap:.5rem;justify-content:space-between"><span><b>' + _spE(a.title) + '</b>' + (a.due ? ' · due ' + _spE(a.due) : '') + '</span><span>' + (a.score != null ? _spE(a.score + '/' + a.max) : _spChip(a.status || '', '#f1f5f9', '#475569')) + '</span></div>'; }).join('') || '<div style="color:#64748b;font-size:.85rem">None yet.</div>') + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Check-ins</div>' + (p.checkins.map(function (c) { return '<div style="font-size:.82rem;padding:.3rem 0;border-top:1px solid #f1f5f9"><b>' + _spE(new Date(c.at).toLocaleDateString()) + '</b> · ' + _spE(c.kind) + (c.meet_hours ? ' at ' + c.meet_hours + ' hrs' : '') + ' · ' + (c.ok === false ? 'not good' : 'good') + (c.confidence ? ' · ' + c.confidence + '/5' : '') + (c.by ? ' · ' + _spE(c.by) : '') + (c.notes ? '<div style="color:#475569">' + _spE(c.notes) + '</div>' : '') + '</div>'; }).join('') || '<div style="color:#64748b;font-size:.85rem">No check-ins logged.</div>') + '</div>';
  if (p.notes) h += '<div style="' + _spCard + '"><div style="' + _spH + '">Notes</div><div style="font-size:.85rem;white-space:pre-wrap">' + _spE(p.notes) + '</div></div>';
  if (p.billing) h += '<div style="' + _spCard + '"><div style="' + _spH + '">Payment (admin only)</div>' + _spRow('Status', _spE(p.billing.status)) + _spRow('Amount', p.billing.amount != null ? '$' + _spE(p.billing.amount) : '') + _spRow('Date', _spE(p.billing.date)) + _spRow('Invoice', _spE(p.billing.invoice)) + '</div>';
  return h;
}
