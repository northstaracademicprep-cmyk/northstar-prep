/* Full tutor profile card. Reuses helpers from student-profile-ui.js. */
function openTutorProfile(id) {
  closeStudentProfile();
  var o = document.createElement('div'); o.id = 'spOv';
  o.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,45,.6);z-index:9999;overflow:auto;padding:1rem';
  o.innerHTML = '<div style="max-width:880px;margin:0 auto;background:#f8fafc;border-radius:16px;padding:1.2rem 1.3rem;min-height:200px"><div style="color:#64748b">Loading profile...</div></div>';
  o.onclick = function (e) { if (e.target === o) closeStudentProfile(); };
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  _spApi({ action: 'tutor_profile', id: id }).then(function (p) { o.firstChild.innerHTML = _tpRender(p); })
    .catch(function (e) { o.firstChild.innerHTML = '<div style="color:#b91c1c">' + _spE(e.message) + '</div><button onclick="closeStudentProfile()" style="margin-top:.8rem">Close</button>'; });
}
function _tpRender(p) {
  var st = { good: ['On track', '#dcfce7', '#166534'], watch: ['Watch', '#fef3c7', '#92400e'], attention: ['Needs attention', '#fee2e2', '#991b1b'] }[p.health.status];
  var fl = { red: ['#fee2e2', '#991b1b'], yellow: ['#fef3c7', '#92400e'], green: ['#dcfce7', '#166534'] };
  var ini = (p.name || '?').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
  var a = p.activity, r = p.reliability, pr = p.profile;
  var h = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:.8rem">' +
    '<div style="display:flex;gap:.8rem;align-items:center"><div style="width:54px;height:54px;border-radius:50%;background:#1a3260;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">' + _spE(ini) + '</div>' +
    '<div><div style="font-size:1.25rem;font-weight:800;color:#0f2044">' + _spE(p.name) + '</div><div style="font-size:.82rem;color:#64748b">' + _spE([p.school, p.major, (pr.subjects || []).join(', ')].filter(Boolean).join(' · ')) + '</div></div></div>' +
    '<button onclick="closeStudentProfile()" style="background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:.4rem .8rem;font-weight:700;cursor:pointer">Close</button></div>';
  h += '<div style="margin-top:.6rem">' + _spChip(st[0], st[1], st[2]) + _spChip(p.roster.length + (pr.max_students ? ' of ' + pr.max_students : '') + ' students', '#eff6ff', '#1e40af') +
    (p.timezone ? _spChip(p.timezone, '#f1f5f9', '#475569') : '') + (p.code ? _spChip('Code ' + p.code, '#f1f5f9', '#475569') : '') + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">At a glance</div><div style="font-size:.92rem;line-height:1.55;color:#0f172a">' + _spE(p.summary) + '</div><div style="margin-top:.6rem">' +
    p.health.flags.map(function (f) { return _spChip(f.text, fl[f.level][0], fl[f.level][1]); }).join('') + '</div></div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Students</div>' + (p.roster.map(function (s) {
    var c = fl[s.level];
    return '<div style="display:flex;justify-content:space-between;gap:.6rem;align-items:center;font-size:.85rem;padding:.4rem 0;border-top:1px solid #f1f5f9"><div><b>' + _spE(s.name) + '</b><div style="color:#64748b;font-size:.78rem">' + _spE((s.subjects || []).join(', ')) + ' · ' + s.hours_left + ' of ' + s.hours_total + ' hrs left' + (s.last_session ? ' · last ' + _spE(s.last_session) : '') + '</div></div><div style="display:flex;gap:.4rem;align-items:center">' + _spChip(s.note, c[0], c[1]) +
      '<button onclick="openStudentProfile(\'' + s.id + '\')" style="background:#fff;border:1.5px solid #0f2044;color:#0f2044;border-radius:7px;padding:.2rem .6rem;font-size:.72rem;font-weight:700;cursor:pointer">Profile</button></div></div>';
  }).join('') || '<div style="color:#64748b;font-size:.85rem">No students assigned.</div>') + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.8rem">';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Teaching activity</div>' + _spRow('Total taught', a.total_hours + ' hrs over ' + a.total_sessions + ' sessions') + _spRow('Last 30 days', a.hours_30d + ' hrs (' + a.sessions_30d + ' sessions)') + _spRow('Last 7 days', a.hours_7d + ' hrs') +
    _spRow('Last session', a.last_session ? _spE(a.last_session) + (a.days_since != null ? ' (' + a.days_since + ' days ago)' : '') : 'None yet') + _spRow('First session', _spE(a.first_session)) + _spRow('Awaiting approval', a.unapproved ? '<b style="color:#92400e">' + a.unapproved + '</b>' : '0') + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Reliability</div>' + _spRow('Logs sessions', r.avg_log_lag_days != null ? 'avg ' + r.avg_log_lag_days + ' days after' : 'Not enough data') + _spRow('Logged 3+ days late', r.sampled ? r.late_logged + ' of last ' + r.sampled : '') +
    _spRow('Grades homework', r.avg_grade_days != null ? 'avg ' + r.avg_grade_days + ' days' : 'Not enough data') + _spRow('Ungraded 3+ days', r.ungraded_waiting ? '<b style="color:#b91c1c">' + r.ungraded_waiting + '</b>' : '0') + _spRow('Homework', r.graded + ' graded of ' + r.assigned + ' assigned') + '</div></div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Background</div>' + _spRow('Bio', _spE(pr.bio)) + _spRow('Experience', _spE(pr.experience)) + _spRow('AP scores', _spE(pr.ap_scores && typeof pr.ap_scores === 'object' ? JSON.stringify(pr.ap_scores) : pr.ap_scores)) + _spRow('AP courses', _spE(Array.isArray(pr.ap_courses) ? pr.ap_courses.join(', ') : pr.ap_courses)) + _spRow('SAT', _spE(pr.sat)) + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.8rem">';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Availability and capacity</div>' + _spRow('Availability', _spE(typeof pr.availability === 'object' ? JSON.stringify(pr.availability) : pr.availability)) + _spRow('Weekly hours', _spE(pr.weekly_hours)) + _spRow('Max students', _spE(pr.max_students)) + _spRow('Time zone', _spE(p.timezone)) + '</div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Contact</div>' + _spRow('Email', _spE(p.email)) + _spRow('Login code', _spE(p.code)) + _spRow('Gender', _spE(p.gender)) + '</div></div>';
  h += '<div style="' + _spCard + '"><div style="' + _spH + '">Recent sessions</div>' + (p.sessions.map(function (x) { return '<div style="font-size:.82rem;padding:.3rem 0;border-top:1px solid #f1f5f9"><b>' + _spE(x.date) + '</b> · ' + _spE(x.hours) + 'h · ' + _spE(x.student) + (x.topic ? ' · ' + _spE(x.topic) : '') + (x.approved ? '' : ' ' + _spChip('not approved', '#fef3c7', '#92400e')) + '</div>'; }).join('') || '<div style="color:#64748b;font-size:.85rem">No sessions yet.</div>') + '</div>';
  if (p.pay) h += '<div style="' + _spCard + '"><div style="' + _spH + '">Pay (admin only)</div>' + _spRow('Hourly rate', p.pay.rate ? '$' + p.pay.rate : 'Not set') + _spRow('Last 30 days', p.pay.hours_30d + ' hrs' + (p.pay.est_30d != null ? ' = about $' + p.pay.est_30d : '')) + _spRow('All time', p.pay.hours_total + ' hrs' + (p.pay.est_total != null ? ' = about $' + p.pay.est_total : '')) + '</div>';
  return h;
}
