/* Tutor matching profile. Each tutor fills this in once from their own portal.
   The match engine (api/_tutor-rules.js scoreMatchV2) reads it. Saves straight to the tutors row. */
const TMP_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TMP_BLOCKS = [['Morning', '08:00', '12:00'], ['Afternoon', '12:00', '17:00'], ['Evening', '17:00', '22:00']];
const TMP_STYLES = ['bubbly', 'high energy', 'calm', 'direct', 'structured', 'patient', 'funny'];
const TMP_GOODWITH = ['anxious', 'unmotivated', 'high achieving', 'behind', 'fast paced'];
const TMP_ZONES = [['America/Los_Angeles', 'Pacific'], ['America/Denver', 'Mountain'], ['America/Chicago', 'Central'], ['America/New_York', 'Eastern'], ['Other', 'Other']];
const _tmpE = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function tmpBanner() {
  if (!currentTutor || currentTutor.profile_completed_at) return '';
  return '<div class="anim-up" style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:12px;padding:.9rem 1.1rem;margin-bottom:1rem;display:flex;gap:1rem;align-items:center;flex-wrap:wrap">' +
    '<div style="flex:1;min-width:220px"><div style="font-weight:800;color:#92400e">Finish your tutor profile (3 minutes)</div>' +
    '<div style="font-size:.85rem;color:#78350f;margin-top:.2rem">Your availability, how many hours you can take, and your style. We use it to match you with the right students, so you get students that fit your schedule.</div></div>' +
    '<button class="t-btn" onclick="openTutorMatchProfile()" style="white-space:nowrap">Fill it in</button></div>';
}
function tmpProfileButton() {
  return '<button class="t-btn t-btn-ghost t-btn-sm" onclick="openTutorMatchProfile()" style="margin-top:.6rem">' + (currentTutor && currentTutor.profile_completed_at ? 'Edit my matching profile' : 'Fill in my matching profile') + '</button>';
}
function _tmpBlockOn(sched, day, from, to) {
  return (sched || []).some(function (s) { return s.day === day && s.from < to && s.to > from; });
}
function openTutorMatchProfile() {
  var t = currentTutor || {}, sched = t.availability_schedule || [];
  var o = document.createElement('div'); o.id = 'tmpOv';
  o.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,45,.6);z-index:9999;overflow:auto;padding:1rem';
  var chk = function (name, list, sel) { return list.map(function (x) { return '<label style="display:inline-flex;gap:.3rem;align-items:center;margin:.15rem .7rem .15rem 0;font-size:.85rem"><input type="checkbox" name="' + name + '" value="' + _tmpE(x) + '"' + ((sel || []).indexOf(x) >= 0 ? ' checked' : '') + '> ' + _tmpE(x) + '</label>'; }).join(''); };
  var lbl = 'display:block;font-size:.78rem;font-weight:700;color:#334155;margin:.8rem 0 .25rem';
  var inp = 'width:100%;padding:.5rem .6rem;border:1.5px solid #cbd5e1;border-radius:8px;font-size:.9rem;box-sizing:border-box';
  var subjects = Array.from(new Set([].concat(t.subjects_can_teach || [], (t.ap_scores || []).map(function (a) { return a.course; })))).filter(Boolean);
  var comfort = t.subject_comfort || {};
  var grid = '<table style="border-collapse:collapse;font-size:.82rem"><tr><th></th>' + TMP_BLOCKS.map(function (b) { return '<th style="padding:.25rem .5rem;color:#475569">' + b[0] + '<div style="font-weight:400;font-size:.68rem">' + b[1] + ' to ' + b[2] + '</div></th>'; }).join('') + '</tr>' +
    TMP_DAYS.map(function (d) { return '<tr><td style="padding:.2rem .5rem .2rem 0;font-weight:600">' + d.slice(0, 3) + '</td>' + TMP_BLOCKS.map(function (b) { return '<td style="text-align:center"><input type="checkbox" name="tmp-av" value="' + d + '|' + b[1] + '|' + b[2] + '"' + (_tmpBlockOn(sched, d, b[1], b[2]) ? ' checked' : '') + '></td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  o.innerHTML = '<div style="max-width:720px;margin:0 auto;background:#fff;border-radius:16px;padding:1.3rem 1.4rem">' +
    '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:1.2rem;font-weight:800;color:#0f2044">My matching profile</div><button onclick="closeTutorMatchProfile()" style="background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:.35rem .8rem;font-weight:700;cursor:pointer">Close</button></div>' +
    '<div style="font-size:.85rem;color:#64748b;margin-top:.3rem">Takes about 3 minutes. We use this to match you with students whose schedule and needs fit you. You can edit it any time.</div>' +
    '<label style="' + lbl + '">Gender</label><select id="tmp-gender" style="' + inp + '"><option value="">Select</option>' + ['female', 'male', 'other'].map(function (g) { return '<option value="' + g + '"' + (t.gender === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select>' +
    '<label style="' + lbl + '">City and state</label><input id="tmp-city" style="' + inp + '" value="' + _tmpE(t.city) + '" placeholder="e.g. Dublin, CA">' +
    '<label style="' + lbl + '">Time zone</label><select id="tmp-tz" style="' + inp + '">' + TMP_ZONES.map(function (z) { return '<option value="' + z[0] + '"' + (t.timezone === z[0] ? ' selected' : '') + '>' + z[1] + '</option>'; }).join('') + '</select>' +
    '<label style="' + lbl + '">Do you have an iPad with a stylus for writing?</label><select id="tmp-ipad" style="' + inp + '"><option value="">Select</option><option value="yes"' + (t.has_ipad === true ? ' selected' : '') + '>Yes</option><option value="no"' + (t.has_ipad === false ? ' selected' : '') + '>No</option></select>' +
    '<label style="' + lbl + '">When are you free? Check every block you could tutor in, any week, for the next 4 to 6 months (your own time zone)</label>' + grid +
    '<label style="' + lbl + '">Hours per week you can tutor (include lesson planning and grading, about 5 hours per student)</label><input id="tmp-hours" type="number" min="1" max="40" style="' + inp + '" value="' + _tmpE(t.weekly_hours) + '">' +
    '<label style="' + lbl + '">How many students do you want at once? (1 to 5)</label><input id="tmp-max" type="number" min="1" max="5" style="' + inp + '" value="' + _tmpE(t.max_students) + '">' +
    '<label style="' + lbl + '">Can you commit through the AP exams in May? Pick the last date you can keep tutoring</label><input id="tmp-thru" type="date" style="' + inp + '" value="' + _tmpE(t.committed_through) + '">' +
    '<label style="' + lbl + '">Dates you are away (finals, travel, breaks)</label><input id="tmp-away" style="' + inp + '" value="' + _tmpE(t.away_dates) + '" placeholder="e.g. Dec 20 to Jan 2, finals week May 5 to 12">' +
    '<label style="' + lbl + '">Your subjects and how comfortable you are with each</label>' +
    (subjects.length ? subjects.map(function (s, i) { return '<div style="display:flex;gap:.6rem;align-items:center;margin:.2rem 0"><div style="flex:1;font-size:.88rem">' + _tmpE(s) + '</div><select data-tmp-subj="' + _tmpE(s) + '" style="padding:.35rem;border:1.5px solid #cbd5e1;border-radius:7px">' + [['strong', 'Strong'], ['solid', 'Solid'], ['can do', 'Can do']].map(function (c) { return '<option value="' + c[0] + '"' + ((comfort[s] || 'solid') === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></div>'; }).join('') : '<div style="font-size:.82rem;color:#64748b">No subjects on file yet. Add them below.</div>') +
    '<input id="tmp-newsubj" style="' + inp + ';margin-top:.4rem" placeholder="Add more subjects, comma separated (e.g. AP Chemistry, AP Biology)">' +
    '<label style="' + lbl + '">Pick 3 words that describe your tutoring style</label><div>' + chk('tmp-vibe', TMP_STYLES, t.vibe_tags) + '</div>' +
    '<label style="' + lbl + '">Which students do you work best with?</label><div>' + chk('tmp-good', TMP_GOODWITH, t.good_with) + '</div>' +
    '<label style="' + lbl + '">Languages you speak</label><input id="tmp-lang" style="' + inp + '" value="' + _tmpE((t.languages || []).join(', ')) + '" placeholder="e.g. English, Spanish, Hindi">' +
    '<label style="' + lbl + '">Background or culture you would like us to know about (optional, only used when a family asks)</label><input id="tmp-bg" style="' + inp + '" value="' + _tmpE(t.background) + '">' +
    '<label style="' + lbl + '">A short note about you that we can share with families (optional)</label><textarea id="tmp-about" rows="3" style="' + inp + '">' + _tmpE(t.about) + '</textarea>' +
    '<div id="tmp-err" style="color:#b91c1c;font-size:.85rem;margin-top:.7rem"></div>' +
    '<button id="tmp-save" class="t-btn" onclick="saveTutorMatchProfile()" style="margin-top:.9rem;width:100%">Save my profile</button></div>';
  o.onclick = function (e) { if (e.target === o) closeTutorMatchProfile(); };
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
}
function closeTutorMatchProfile() { var o = document.getElementById('tmpOv'); if (o) o.remove(); document.body.style.overflow = ''; }

async function saveTutorMatchProfile() {
  var v = function (id) { return (document.getElementById(id) || {}).value || ''; };
  var checked = function (n) { return Array.prototype.map.call(document.querySelectorAll('input[name="' + n + '"]:checked'), function (x) { return x.value; }); };
  var err = function (m) { document.getElementById('tmp-err').textContent = m; };
  var vibe = checked('tmp-vibe'), hours = Number(v('tmp-hours')), max = Number(v('tmp-max'));
  if (!v('tmp-gender')) return err('Please pick your gender.');
  if (!v('tmp-ipad')) return err('Please say whether you have an iPad.');
  if (!(hours >= 1)) return err('Please enter how many hours a week you can tutor.');
  if (!(max >= 1 && max <= 5)) return err('Please enter 1 to 5 students.');
  if (!v('tmp-thru')) return err('Please pick the date you can commit through.');
  if (vibe.length < 1 || vibe.length > 3) return err('Pick up to 3 style words.');
  var blocks = checked('tmp-av').map(function (x) { var p = x.split('|'); return { day: p[0], from: p[1], to: p[2] }; });
  if (!blocks.length) return err('Check at least one time block you are free.');
  // Merge touching blocks on the same day into one window.
  var sched = [];
  TMP_DAYS.forEach(function (d) {
    var bs = blocks.filter(function (b) { return b.day === d; }).sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    bs.forEach(function (b) { var last = sched[sched.length - 1]; if (last && last.day === d && last.to === b.from) last.to = b.to; else sched.push({ day: d, from: b.from, to: b.to }); });
  });
  var comfort = {}; Array.prototype.forEach.call(document.querySelectorAll('[data-tmp-subj]'), function (el) { comfort[el.getAttribute('data-tmp-subj')] = el.value; });
  var newSubj = v('tmp-newsubj').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  newSubj.forEach(function (s) { comfort[s] = 'solid'; });
  var subj = Array.from(new Set([].concat(currentTutor.subjects_can_teach || [], newSubj)));
  var row = {
    gender: v('tmp-gender'), city: v('tmp-city').trim() || null, timezone: v('tmp-tz'), has_ipad: v('tmp-ipad') === 'yes',
    availability_schedule: sched, availability_days: Array.from(new Set(sched.map(function (s) { return s.day; }))),
    weekly_hours: hours, max_students: max, committed_through: v('tmp-thru'), away_dates: v('tmp-away').trim() || null,
    subjects_can_teach: subj, subject_comfort: comfort, vibe_tags: vibe, good_with: checked('tmp-good'),
    languages: v('tmp-lang').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
    background: v('tmp-bg').trim() || null, about: v('tmp-about').trim() || null, profile_completed_at: new Date().toISOString(),
  };
  var btn = document.getElementById('tmp-save'); btn.disabled = true; btn.textContent = 'Saving...';
  var res = await db.from('tutors').update(row).eq('id', currentTutor.id).select('*').maybeSingle();
  if (res.error || !res.data) { btn.disabled = false; btn.textContent = 'Save my profile'; return err('Could not save: ' + ((res.error && res.error.message) || 'try again')); }
  currentTutor = res.data; closeTutorMatchProfile();
  if (typeof showToast === 'function') showToast('Profile saved. Thank you!', 'success');
  if (typeof renderTutorDashboard === 'function') renderTutorDashboard();
}
