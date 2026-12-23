/* ── ADMIN: TUTOR HIRING PIPELINE + MATCH STUDENTS ── */
async function tutorAdminApi(body) {
  const r = await fetch('/api/onboarding?r=tutor-admin', { method:'POST', headers:{'Content-Type':'application/json','x-admin-code': window.TA_CODE || sessionStorage.getItem('portalCode')||''}, body: JSON.stringify(body) });
  const j = await r.json().catch(()=>({}));
  if (!r.ok) throw new Error(j.error || ('Request failed ('+r.status+')'));
  return j;
}
const _tpEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let _tpApps = [], _tpRubric = [], _tpFilter = 'active';
// Manager: hide the Copy link banner's admin wording is fine; pay is never sent by the server.
const TP_LABEL = {audition_pending:'Waiting on video', quiz_pending:'Waiting on quiz', quiz_failed:'Quiz failed', video_review:'Video to review', call_pending:'5 min call', approved:'Approved', rejected:'Rejected', dq:'Auto-DQ', applied:'Applied'};
async function buildAdminTutorPipeline() {
  const body = document.getElementById('admBody');
  try { const j = await tutorAdminApi({action:'list'}); _tpApps = j.apps; _tpRubric = j.rubric; }
  catch (e) { body.innerHTML = `<div class="adm-error">${_tpEsc(e.message)}</div>`; return; }
  renderTutorPipeline();
}
function renderTutorPipeline() {
  const body = document.getElementById('admBody');
  const groups = [['video_review','Videos to review'],['call_pending','Passed quiz: 5 min call, then approve'],['quiz_pending','Approved video, waiting on quiz'],['audition_pending','Waiting on video'],['quiz_failed','Quiz failed'],['approved','Approved'],['dq','Auto-DQ'],['rejected','Rejected']];
  const show = _tpFilter === 'active' ? ['video_review','call_pending','quiz_pending','audition_pending','quiz_failed'] : groups.map(g=>g[0]);
  const link = `${location.origin}/tutor-apply`;
  body.innerHTML = `
    <div class="adm-section-header">Apply link (send to referrals, use in GHL ads): <a href="${link}" target="_blank" style="color:#1a3260;font-weight:700">${link}</a>
      <button onclick="navigator.clipboard.writeText('${link}');this.textContent='Copied'" style="margin-left:.5rem;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:7px;font-size:.72rem;padding:.2rem .6rem;cursor:pointer">Copy</button>
      <button onclick="_tpFilter=_tpFilter==='active'?'all':'active';renderTutorPipeline()" style="margin-left:.5rem;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:7px;font-size:.72rem;padding:.2rem .6rem;cursor:pointer">${_tpFilter==='active'?'Show all (incl. DQ, approved)':'Show active only'}</button></div>
    ${groups.filter(g=>show.includes(g[0])).map(([st,label])=>{
      const rows = _tpApps.filter(a=>a.status===st);
      if (!rows.length) return '';
      return `<div class="adm-section-header" style="margin-top:1.2rem">${label} (${rows.length})</div><div class="adm-list">${rows.map(tpCard).join('')}</div>`;
    }).join('') || '<div style="padding:2rem;color:#64748b">No applicants in progress yet.</div>'}`;
}
function tpCard(a) {
  const aps = (a.ap_taken||[]).map(t=>`<span class="adm-stat-chip" style="background:${t.score>=4?'#ecfdf5;color:#065f46':'#fef2f2;color:#991b1b'}">${_tpEsc(t.course)} · <strong>${t.score}</strong></span>`).join('');
  const sched = (a.availability_schedule||[]).map(s=>`${s.day.slice(0,3)} ${s.from}–${s.to}`).join(' · ') || 'none given';
  const sum = a.rubric_summary;
  const yn = v => v===true?'yes':v===false?'no':'?';
  let actions = '';
  if (a.status === 'video_review' || a.rubric) {
    actions += `<div style="margin-top:.7rem;padding:.7rem;background:#f8fafc;border-radius:8px">
      <div style="font-size:.75rem;font-weight:700;color:#0f2044;margin-bottom:.4rem">Audition rubric (1 to 5)${sum?` &nbsp;·&nbsp; avg ${sum.avg} ${sum.pass?'<span style="color:#065f46">recommend: advance</span>':'<span style="color:#991b1b">recommend: pass</span>'}`:''}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.4rem">
        ${_tpRubric.map(([k,l])=>`<label style="font-size:.74rem;color:#374151">${_tpEsc(l)}<select id="rb-${a.id}-${k}" style="width:100%;padding:.25rem;border:1px solid #e2e8f0;border-radius:6px"><option value="">-</option>${[1,2,3,4,5].map(n=>`<option ${a.rubric&&a.rubric[k]==n?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}
      </div>
      <textarea id="rn-${a.id}" placeholder="Notes" style="width:100%;margin-top:.4rem;padding:.4rem;border:1px solid #e2e8f0;border-radius:6px;font-size:.78rem">${_tpEsc(a.rubric_notes||'')}</textarea>
      <button onclick="tpScore('${a.id}')" class="adm-btn" style="margin-top:.4rem;background:#0f2044;color:#fff;border:none;border-radius:7px;padding:.4rem .9rem;font-size:.75rem;font-weight:700;cursor:pointer">Save score</button>
      ${a.status==='video_review'?`<div style="margin-top:.6rem;display:flex;gap:.5rem;flex-wrap:wrap">
        <button onclick="tpVideo('${a.id}',true)" style="background:#065f46;color:#fff;border:none;border-radius:7px;padding:.45rem 1rem;font-size:.78rem;font-weight:700;cursor:pointer">Approve video (emails them the Hub and quiz)</button>
        <button onclick="if(confirm('Decline this applicant?'))tpVideo('${a.id}',false)" style="background:#fff;color:#991b1b;border:1px solid #fecaca;border-radius:7px;padding:.45rem 1rem;font-size:.78rem;font-weight:700;cursor:pointer">Decline</button></div>`:''}
    </div>`;
  }
  if (a.status === 'call_pending') {
    actions += `<div style="margin-top:.7rem;padding:.7rem;background:#f8fafc;border-radius:8px">
      <div style="font-size:.75rem;font-weight:700;color:#0f2044;margin-bottom:.3rem">5 minute check-in: confirm their answers are true and the energy is still there</div>
      <textarea id="cn-${a.id}" placeholder="Call notes" style="width:100%;padding:.4rem;border:1px solid #e2e8f0;border-radius:6px;font-size:.78rem">${_tpEsc(a.call_notes||'')}</textarea>
      <label style="font-size:.78rem"><input type="checkbox" id="cd-${a.id}" ${a.call_done?'checked':''}> Call done and they check out</label>
      <button onclick="tpCall('${a.id}')" style="margin-left:.5rem;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:7px;padding:.3rem .7rem;font-size:.75rem;cursor:pointer">Save</button>
      <div style="margin-top:.5rem;font-size:.78rem">${window.TA_ROLE==='manager'?'':`Hourly rate $<input id="rate-${a.id}" type="number" step="0.5" max="30" value="${a.pay_expectation||''}" style="width:70px;padding:.25rem;border:1px solid #e2e8f0;border-radius:6px"> `}
      <button onclick="tpApprove('${a.id}')" style="background:#065f46;color:#fff;border:none;border-radius:7px;padding:.4rem .9rem;font-size:.75rem;font-weight:700;cursor:pointer">Approve and create tutor</button></div>
    </div>`;
  }
  if (a.status === 'quiz_failed') actions += `<button onclick="tpStatus('${a.id}','quiz_pending')" style="margin-top:.6rem;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:7px;padding:.3rem .7rem;font-size:.75rem;cursor:pointer">Allow a quiz retake</button>`;
  if (!['approved','rejected','dq'].includes(a.status)) actions += `<button onclick="if(confirm('Reject ${_tpEsc(a.name).replace(/'/g,'')}?'))tpStatus('${a.id}','rejected')" style="margin-top:.6rem;margin-left:.4rem;background:#fff;border:1px solid #fecaca;color:#991b1b;border-radius:7px;padding:.3rem .7rem;font-size:.75rem;cursor:pointer">Reject</button>`;
  const dq = (a.dq_reasons||[]).length ? `<div style="margin-top:.4rem;font-size:.75rem;color:#991b1b">DQ: ${a.dq_reasons.map(_tpEsc).join('; ')}</div>` : '';
  return `<div class="adm-card"><div class="adm-card-top"><div class="adm-card-info"><div class="adm-card-name">${_tpEsc(a.name)} <span style="font-size:.7rem;font-weight:600;color:#64748b">· ${TP_LABEL[a.status]||a.status}</span></div>
      <div class="adm-card-meta">${_tpEsc(a.school||'')} · ${_tpEsc(a.major||'')} · ${_tpEsc(a.email)} ${a.phone?'· 📱 '+_tpEsc(a.phone):''} ${a.referral?'· via '+_tpEsc(a.referral):''}</div></div></div>
    <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.5rem">${aps}</div>
    <div style="font-size:.75rem;color:#374151;margin-top:.4rem"><b>Wants to tutor:</b> ${_tpEsc((a.ap_can_tutor||[]).join(', '))}</div>
    <div style="font-size:.75rem;color:#374151"><b>Hours/week:</b> ${a.weekly_hours} (cap ${Math.floor((a.weekly_hours||0)/4)} students) · <b>Start:</b> ${_tpEsc(({asap:'ASAP','1_week':'within 1 wk','2_weeks':'within 2 wks'})[a.start_timing]||a.start_timing||'?')} · <b>Commit:</b> ${a.commit_months}+ mo · ${a.pay_expectation!=null?`<b>Pay ask:</b> $${a.pay_expectation} · `:''}iPad ${yn(a.has_ipad)} · stylus ${yn(a.has_stylus)} · whiteboard ${yn(a.whiteboard_ok)}</div>
    <div style="font-size:.75rem;color:#374151"><b>Schedule:</b> ${_tpEsc(sched)}</div>
    <div style="font-size:.75rem;color:#374151"><b>Next semester:</b> ${_tpEsc(a.next_semester_classes||'not given')}</div>
    ${a.audition_url?`<div style="font-size:.78rem;margin-top:.3rem"><a href="${_tpEsc(a.audition_url)}" target="_blank" rel="noopener" style="color:#1a3260;font-weight:700">▶ Watch audition video</a></div>`:''}
    ${a.quiz_total?`<div style="font-size:.75rem;color:#374151">Quiz: ${a.quiz_score}/${a.quiz_total} ${a.quiz_passed?'(passed)':'(failed)'}</div>`:''}
    ${dq}${actions}</div>`;
}
async function tpScore(id) {
  const rubric = {};
  for (const [k] of _tpRubric) rubric[k] = document.getElementById(`rb-${id}-${k}`).value;
  try { await tutorAdminApi({action:'score', id, rubric, notes: document.getElementById('rn-'+id).value}); buildAdminTutorPipeline(); }
  catch (e) { alert(e.message); }
}
async function tpVideo(id, approve) {
  try {
    await tpScoreQuiet(id);
    const j = await tutorAdminApi({action:'video_decision', id, approve});
    if (approve) alert(j.emailed ? 'Approved. They were emailed the Hub and quiz link (you are copied).' : 'Approved, but the email did not send. Their quiz link is on their application; text or email it to them.');
    buildAdminTutorPipeline();
  } catch (e) { alert(e.message); }
}
async function tpScoreQuiet(id) {
  const rubric = {}; let all = true;
  for (const [k] of _tpRubric) { const v = document.getElementById(`rb-${id}-${k}`)?.value; if (!v) all = false; rubric[k] = v; }
  if (all) await tutorAdminApi({action:'score', id, rubric, notes: document.getElementById('rn-'+id)?.value || ''});
}
async function tpCall(id) {
  try { await tutorAdminApi({action:'call', id, done: document.getElementById('cd-'+id).checked, notes: document.getElementById('cn-'+id).value}); buildAdminTutorPipeline(); }
  catch (e) { alert(e.message); }
}
async function tpStatus(id, status) {
  try { await tutorAdminApi({action:'set_status', id, status}); buildAdminTutorPipeline(); } catch (e) { alert(e.message); }
}
async function tpApprove(id) {
  const rateEl = document.getElementById('rate-'+id);
  const rate = rateEl ? rateEl.value : undefined;
  try {
    await tpCall(id);
    const j = await tutorAdminApi({action:'approve', id, hourly_rate: rate});
    alert(`Created tutor ${j.tutor.name}. Access key: ${j.tutor.code}. Cap: ${j.tutor.max_students} students. ` + (j.emailed ? 'Welcome email sent (you are copied).' : 'The welcome email did NOT send, so send it yourself.') + ' Next: match them to a student.');
    showAdminSection('match-students');
  } catch (e) { alert(e.message); }
}

const MS_STYLES = ['bubbly','high energy','calm','direct','structured','patient','funny'];
const MS_NEEDS = ['anxious','unmotivated','high achieving','behind','fast paced'];
const _msChip = (t, bg, fg) => `<span style="display:inline-block;background:${bg};color:${fg};border-radius:999px;padding:.12rem .55rem;font-size:.68rem;font-weight:600;margin:.1rem .2rem .1rem 0">${_tpEsc(t)}</span>`;
let _msData = null;

async function buildAdminMatchStudents() {
  const body = document.getElementById('admBody');
  let j;
  try { j = await tutorAdminApi({action:'matches'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_tpEsc(e.message)}</div>`; return; }
  _msData = j;
  const noProfile = j.capacity.filter(c => !c.profile_done);
  const cap = `<div class="adm-section-header">Tutor capacity (a 3 hr/week student counts as ${j.hours_cost} hrs of the tutor's week)</div><div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.6rem">${j.capacity.filter(c=>c.profile_done || c.active).map(c => {
      const free = c.hours_left != null ? c.hours_left + ' hrs free' : (c.left != null ? c.left + ' slots' : c.active + ' students');
      const ok = c.hours_left != null ? c.hours_left >= j.hours_cost : (c.left == null ? true : c.left > 0);
      return `<span class="adm-stat-chip" style="background:${ok?'#ecfdf5;color:#065f46':'#fef2f2;color:#991b1b'}">${_tpEsc(c.name)} · ${c.active} student${c.active===1?'':'s'} · ${_tpEsc(free)}</span>`; }).join('')}</div>`
    + (noProfile.length ? `<div style="font-size:.76rem;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:.45rem .7rem;margin-bottom:1rem"><b>${noProfile.length} tutor${noProfile.length===1?'':'s'} have not filled in their matching profile</b> (availability, capacity, commitment), so they rank lower or are missing: ${noProfile.map(c=>_tpEsc(c.name)).join(', ')}</div>` : '');
  body.innerHTML = cap + `<div class="adm-section-header">${j.students.length} student${j.students.length===1?'':'s'} without a tutor</div><div class="adm-list">${j.students.map(msCard).join('') || '<div style="padding:2rem;color:#64748b">Every active student has a tutor.</div>'}</div>`;
}

function msTutorRow(s, t, good) {
  const warn = (t.warnings||[]).map(w => _msChip(w, '#fffbeb', '#92400e')).join('');
  const blk = (t.blocked||[]).map(w => _msChip(w, '#fee2e2', '#991b1b')).join('');
  return `<div style="display:flex;align-items:center;gap:.6rem;margin-top:.5rem;padding:.5rem .7rem;background:${good?'#f8fafc':'#fafafa'};border-radius:8px;${good?'':'opacity:.85'}">
    <div style="flex:1;font-size:.78rem"><b>${_tpEsc(t.name)}</b> ${good?`<span style="font-size:.65rem;color:#475569">score ${t.score}</span>`:''}${t.profile_done?'':' <span style="font-size:.65rem;color:#b45309">profile not filled in</span>'}
      <div style="margin-top:.2rem">${(t.reasons||[]).map(r => _msChip(r, '#ecfdf5', '#065f46')).join('')}${warn}${blk}</div></div>
    <button onclick="msAssign('${s.id}','${t.tutor_id}','${_tpEsc(s.name).replace(/'/g,'')}','${_tpEsc(t.name).replace(/'/g,'')}',${good?'false':'true'})" style="background:${good?'#0f2044':'#fff'};color:${good?'#fff':'#475569'};border:${good?'none':'1.5px solid #cbd5e1'};border-radius:7px;padding:.35rem .8rem;font-size:.74rem;font-weight:700;cursor:pointer">${good?'Assign':'Override'}</button></div>`;
}
function msCard(s) {
  const p = s.match_prefs || {};
  const has = (p.style||[]).length || (p.needs||[]).length || p.language || p.region || p.background || p.notes;
  const prefLine = has ? `<div style="font-size:.74rem;color:#334155;margin-top:.3rem">Wants: ${[(p.style||[]).join(', '), p.language && ('speaks '+p.language), p.region, p.background, (p.needs||[]).length && ('good with '+p.needs.join(', ')), p.notes].filter(Boolean).map(_tpEsc).join(' · ')}</div>` : '';
  return `<div class="adm-card" id="ms-${s.id}"><div class="adm-card-top"><div class="adm-card-info"><div class="adm-card-name">${_tpEsc(s.name)} ${s.gender?_msChip(s.gender,'#eff6ff','#1e40af'):''}</div>
      <div class="adm-card-meta">${_tpEsc((s.subjects||[]).join(', '))} · ${_tpEsc(s.hours_total)} hrs · ${s.form_in?('Prefers '+_tpEsc((s.pref_days||[]).map(d=>d.slice(0,3)).join(', ')||'days not given')+(s.pref_times?' · '+_tpEsc(s.pref_times):'')):'<span style="color:#b45309">intake form not in yet</span>'}</div>${prefLine}</div>
      <div style="display:flex;gap:.4rem;align-items:center"><select onchange="tpGender('student','${s.id}',this.value)" style="font-size:.72rem;padding:.2rem;border:1px solid #e2e8f0;border-radius:6px"><option value="">gender?</option>${['female','male','other'].map(g=>`<option ${s.gender===g?'selected':''}>${g}</option>`).join('')}</select>
      <button onclick="msTogglePrefs('${s.id}')" style="background:#fff;border:1.5px solid #cbd5e1;border-radius:7px;padding:.25rem .6rem;font-size:.72rem;font-weight:700;cursor:pointer">What they want</button></div></div>
      <div id="msp-${s.id}" style="display:none"></div>
      ${s.suggestions.length ? s.suggestions.map(t => msTutorRow(s, t, true)).join('') : '<div style="margin-top:.5rem;font-size:.78rem;color:#b45309">No tutor passes every check for this student. See the blocked list below, or hire for this subject and time zone.</div>'}
      ${s.others.length ? `<details style="margin-top:.5rem"><summary style="font-size:.74rem;color:#64748b;cursor:pointer">${s.others.length} blocked tutor${s.others.length===1?'':'s'} (why, and override)</summary>${s.others.map(t => msTutorRow(s, t, false)).join('')}</details>` : ''}
    </div>`;
}
function msTogglePrefs(id) {
  const el = document.getElementById('msp-'+id);
  if (el.style.display !== 'none') { el.style.display = 'none'; return; }
  const s = _msData.students.find(x => x.id === id), p = s.match_prefs || {};
  const box = (name, list, sel) => list.map(x => `<label style="font-size:.74rem;margin-right:.6rem;white-space:nowrap"><input type="checkbox" name="${name}-${id}" value="${x}" ${sel.includes(x)?'checked':''}> ${x}</label>`).join('');
  const inp = (k, ph, v) => `<input id="msf-${k}-${id}" value="${_tpEsc(v||'')}" placeholder="${ph}" style="flex:1;min-width:150px;padding:.35rem .5rem;border:1px solid #cbd5e1;border-radius:6px;font-size:.78rem">`;
  el.style.display = 'block';
  el.innerHTML = `<div style="margin-top:.6rem;padding:.7rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
    <div style="font-size:.72rem;font-weight:700;color:#334155;margin-bottom:.25rem">Tutor style they asked for</div><div>${box('style', MS_STYLES, p.style||[])}</div>
    <div style="font-size:.72rem;font-weight:700;color:#334155;margin:.5rem 0 .25rem">What the student is like</div><div>${box('needs', MS_NEEDS, p.needs||[])}</div>
    <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.55rem">${inp('language','Language (e.g. Spanish)',p.language)}${inp('region','Region or school (e.g. Bay Area, Berkeley)',p.region)}${inp('background','Background or culture they asked for',p.background)}</div>
    <div style="margin-top:.4rem">${inp('notes','Anything else from the call',p.notes)}</div>
    <button onclick="msSavePrefs('${s.id}')" style="margin-top:.55rem;background:#0f2044;color:#fff;border:none;border-radius:7px;padding:.4rem .9rem;font-size:.76rem;font-weight:700;cursor:pointer">Save and re-rank</button></div>`;
}
async function msSavePrefs(id) {
  const chk = n => [...document.querySelectorAll(`input[name="${n}-${id}"]:checked`)].map(x => x.value);
  const v = k => (document.getElementById(`msf-${k}-${id}`)||{}).value || '';
  try { await tutorAdminApi({action:'set_match_prefs', student_id:id, style:chk('style'), needs:chk('needs'), language:v('language'), region:v('region'), background:v('background'), notes:v('notes')}); buildAdminMatchStudents(); }
  catch (e) { alert(e.message); }
}
async function tpGender(kind, id, gender) { try { await tutorAdminApi({action:'set_gender', kind, id, gender}); buildAdminMatchStudents(); } catch (e) { alert(e.message); } }
async function msAssign(studentId, tutorId, sName, tName, override) {
  const s = _msData && _msData.students.find(x => x.id === studentId);
  const msg = (override ? `OVERRIDE: ${tName} did not pass every check for ${sName}. Assign anyway?\n\n` : `Assign ${sName} to ${tName}?\n\n`)
    + (s && s.form_in ? `This sets the tutor, moves the homework, and emails ${tName} the trimmed intake form.` : `This sets the tutor and moves the homework. The family has not submitted the intake form yet, so send the trimmed form to the tutor when it arrives.`)
    + `\n\nThen create the WhatsApp group chat.`;
  if (!confirm(msg)) return;
  try {
    await tutorAdminApi({action:'assign', student_id: studentId, tutor_id: tutorId, force: !!override});
    let note = 'Assigned.';
    if (s && s.form_in) { try { const r = await tutorAdminApi({action:'email_tutor_form', student_id: studentId}); note += r.emailed ? ` Trimmed form emailed to ${r.tutor}.` : ' The form email did NOT send, send it yourself.'; } catch (e) { note += ' Form email failed: ' + e.message; } }
    else note += ' Form not in yet, send it to the tutor when it arrives.';
    alert(note + ' Next: create the WhatsApp group chat.'); buildAdminMatchStudents();
  } catch (e) { alert(e.message); }
}
// Kept for any older caller.
async function tpAssign(studentId, tutorId, sName, tName) { return msAssign(studentId, tutorId, sName, tName, false); }


const SB_STEPS = [['portal_ready','Portal ready'],['welcome_sent','Welcome sent'],['form_in','Form in'],['tutor_matched','Tutor matched'],['trimmed_form_sent','Tutor got form'],['group_chat','Group chat'],['diagnostic_done','Diagnostic done'],['first_session','First session']];
const SB_MANUAL = ['welcome_sent','trimmed_form_sent','group_chat'];
async function buildAdminStatusBoard() {
  const body = document.getElementById('admBody');
  let j;
  try { j = await tutorAdminApi({action:'board'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_tpEsc(e.message)}</div>`; return; }
  const open = j.rows.filter(r => Object.values(r.steps).some(v => !v));
  body.innerHTML = `<div class="adm-section-header">${open.length} of ${j.rows.length} paid students still have steps open. Green is done. Tap a dashed step to check it off after you do it.</div>
    <div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:.76rem;width:100%"><thead><tr><th style="text-align:left;padding:.4rem">Student</th><th style="text-align:left;padding:.4rem">Tutor</th>${SB_STEPS.map(s=>`<th style="padding:.4rem;font-weight:600;color:#64748b">${s[1]}</th>`).join('')}</tr></thead><tbody>
    ${j.rows.sort((a,b)=>Object.values(a.steps).filter(v=>!v).length<Object.values(b.steps).filter(v=>!v).length?1:-1).map(r=>`<tr style="border-top:1px solid #e5e7eb"><td style="padding:.4rem;font-weight:700">${_tpEsc(r.name)}</td><td style="padding:.4rem">${_tpEsc(r.tutor||'—')}</td>${SB_STEPS.map(([k])=>{
      const done = r.steps[k], manual = SB_MANUAL.includes(k);
      return `<td style="padding:.3rem;text-align:center"><span ${manual?`onclick="sbToggle('${r.id}','${k}',${!done})"`:''} style="display:inline-block;min-width:26px;padding:.2rem .4rem;border-radius:6px;${done?'background:#d1fae5;color:#065f46':'background:#fff;color:#94a3b8;border:1px '+(manual?'dashed':'solid')+' #cbd5e1'};${manual?'cursor:pointer':''}">${done?'✓':'·'}</span></td>`}).join('')}</tr>`).join('')}
    </tbody></table></div>`;
}
async function sbToggle(id, field, value) { try { await tutorAdminApi({action:'board_set', student_id:id, field, value}); buildAdminStatusBoard(); } catch (e) { alert(e.message); } }


/* ── Staff access (admin only) ── */
async function buildAdminStaffAccess() {
  const body = document.getElementById('admBody');
  let j;
  try { j = await tutorAdminApi({action:'staff_list'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_tpEsc(e.message)}</div>`; return; }
  body.innerHTML = `<div class="adm-section-header">Staff keys. They sign in on the normal portal login. CSM keys get the checklist workspace plus hiring and matching. Neither sees pay or billing.</div>
    <div style="display:flex;gap:.5rem;margin-bottom:1rem"><input id="staffName" placeholder="Name (e.g. Maya, VA)" style="padding:.5rem .8rem;border:1.5px solid #e5e7eb;border-radius:8px;font-size:.82rem;width:240px">
      <select id="staffRole" style="padding:.5rem;border:1.5px solid #e5e7eb;border-radius:8px;font-size:.82rem"><option value="csm">CSM (checklist, check-ins, hiring)</option><option value="manager">Manager (hiring and matching)</option></select>
      <button onclick="staffAdd()" style="background:#0f2044;color:#fff;border:none;border-radius:8px;padding:.5rem 1.1rem;font-size:.8rem;font-weight:700;cursor:pointer">Create access key</button></div>
    <div class="adm-list">${j.staff.map(s=>`<div class="adm-card"><div class="adm-card-top"><div class="adm-card-info"><div class="adm-card-name">${_tpEsc(s.name)} <span style="font-size:.7rem;color:${s.active?'#065f46':'#991b1b'}">${s.active?'active':'disabled'}</span></div>
      <div class="adm-card-meta">Key: <b>${_tpEsc(s.code)}</b> · last login ${s.last_login?new Date(s.last_login).toLocaleString():'never'}</div></div>
      <button onclick="staffToggle('${s.id}',${!s.active})" style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:7px;font-size:.75rem;padding:.3rem .7rem;cursor:pointer">${s.active?'Disable':'Enable'}</button></div></div>`).join('') || '<div style="padding:1rem;color:#64748b">No managers yet.</div>'}</div>`;
}
async function staffAdd() {
  const name = document.getElementById('staffName').value;
  try { const j = await tutorAdminApi({action:'staff_add', name, role: document.getElementById('staffRole').value}); alert('Access key: ' + j.code + '\nThey log in with it on the normal portal login at ' + location.origin); buildAdminStaffAccess(); } catch (e) { alert(e.message); }
}
async function staffToggle(id, active) { try { await tutorAdminApi({action:'staff_set_active', id, active}); buildAdminStaffAccess(); } catch (e) { alert(e.message); } }

/* ── Manager views: students and tutors (no pay, hours, billing or sessions) ── */
function _mgrField(k, v) { return v ? `<div style="font-size:.76rem;color:#374151"><b>${_tpEsc(k)}:</b> ${_tpEsc(Array.isArray(v)?v.join(', '):v)}</div>` : ''; }
async function buildMgrStudents() {
  const body = document.getElementById('admBody');
  let j;
  try { j = await tutorAdminApi({action:'students'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_tpEsc(e.message)}</div>`; return; }
  window._mgrStudents = j.students;
  body.innerHTML = `<input id="mgrSearch" placeholder="Search students" oninput="mgrFilterStudents()" style="padding:.5rem .8rem;border:1.5px solid #e5e7eb;border-radius:8px;font-size:.82rem;width:260px;margin-bottom:1rem"><div class="adm-list" id="mgrStudentList"></div>`;
  mgrFilterStudents();
}
function mgrFilterStudents() {
  const q = (document.getElementById('mgrSearch')?.value || '').toLowerCase();
  document.getElementById('mgrStudentList').innerHTML = window._mgrStudents.filter(s => !q || (s.name||'').toLowerCase().includes(q)).map(s => {
    const o = s.intake;
    return `<div class="adm-card"><div class="adm-card-top"><div class="adm-card-info"><div class="adm-card-name">${_tpEsc(s.name)}</div>
      <div class="adm-card-meta">${_tpEsc(s.grade||'')} ${_tpEsc(s.school||'')} · ${_tpEsc((s.subjects||[]).join(', '))} · Tutor: <b>${_tpEsc(s.tutor||'none yet')}</b></div></div>
      ${s.tutor?`<button onclick="mgrEmailForm('${s.id}')" style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:7px;font-size:.74rem;padding:.3rem .7rem;cursor:pointer">Email tutor the form</button>`:''}</div>
      ${o ? `<details style="margin-top:.5rem"><summary style="cursor:pointer;font-size:.78rem;font-weight:700;color:#1a3260">Intake form</summary><div style="margin-top:.4rem">
        ${_mgrField('Parent 1',[o.parent1_name,o.parent1_email,o.parent1_phone].filter(Boolean).join(' · '))}${_mgrField('Parent 2',[o.parent2_name,o.parent2_email,o.parent2_phone].filter(Boolean).join(' · '))}
        ${_mgrField('Student contact',[o.student_email,o.student_phone].filter(Boolean).join(' · '))}${_mgrField('Preferred contact',o.preferred_contact)}${_mgrField('Contact notes',o.contact_notes)}
        ${_mgrField('Time zone',o.timezone)}${_mgrField('Days',o.preferred_days)}${_mgrField('Times',o.preferred_times)}${_mgrField('Scheduling notes',o.scheduling_notes)}
        ${_mgrField('Subjects',o.subjects)}${_mgrField('Teacher',o.teacher_name)}${_mgrField('Current grade',o.current_grade)}${_mgrField('Target grade',o.target_grade)}${_mgrField('Next test',o.next_test_date)}${_mgrField('Struggles',o.struggles)}</div></details>`
        : '<div style="font-size:.76rem;color:#b45309;margin-top:.4rem">Intake form not in yet</div>'}</div>`;
  }).join('') || '<div style="padding:1.5rem;color:#64748b">No students.</div>';
}
async function mgrEmailForm(id) {
  if (!confirm("Email this student's trimmed form to their tutor? (no parent info is included)")) return;
  try { const j = await tutorAdminApi({action:'email_tutor_form', student_id:id}); alert(j.emailed ? 'Sent to ' + j.tutor + '.' : 'The email did not send. Try again or send it manually.'); } catch (e) { alert(e.message); }
}
async function buildMgrTutors() {
  const body = document.getElementById('admBody');
  let j;
  try { j = await tutorAdminApi({action:'tutors'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_tpEsc(e.message)}</div>`; return; }
  body.innerHTML = `<div class="adm-section-header">${j.tutors.length} tutors</div><div class="adm-list">${j.tutors.map(t=>`
    <div class="adm-card"><div class="adm-card-top"><div class="adm-card-info"><div class="adm-card-name">${_tpEsc(t.name)}</div>
      <div class="adm-card-meta">${_tpEsc([t.school,t.major].filter(Boolean).join(' · '))} ${t.email?'· '+_tpEsc(t.email):''}</div></div>
      <span class="adm-stat-chip" style="background:${t.slots_left===0?'#fef2f2;color:#991b1b':'#ecfdf5;color:#065f46'}">${t.active} student${t.active===1?'':'s'}${t.slots_left==null?'':' · '+t.slots_left+' slot'+(t.slots_left===1?'':'s')+' left'}</span></div>
      <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.4rem">${(t.ap_scores||[]).map(a=>`<span class="adm-stat-chip" style="background:#ecfdf5;color:#065f46">${_tpEsc(a.course)} · <b>${a.score}</b></span>`).join('')}</div>
      ${_mgrField('Can teach',t.subjects_can_teach)}${_mgrField('Available',(t.availability_schedule||[]).length?(t.availability_schedule).map(s=>s.day.slice(0,3)+' '+s.from+'-'+s.to).join(' · '):(t.availability_days||[]))}
      ${_mgrField('Students',t.students)}</div>`).join('')}</div>`;
}


/* ── CSM workspace: full checklists. Every box opens a form and every answer is recorded and emailed to Sahib. ── */
const _csmBtn = 'background:#0f2044;color:#fff;border:none;border-radius:7px;font-size:.76rem;font-weight:700;padding:.45rem 1rem;cursor:pointer';
const _csmGhost = 'background:#f1f5f9;border:1px solid #e2e8f0;border-radius:7px;font-size:.74rem;padding:.3rem .7rem;cursor:pointer';
const _csmIn = 'width:100%;box-sizing:border-box;padding:.45rem .6rem;border:1.5px solid #e5e7eb;border-radius:8px;font-family:inherit;font-size:.8rem;margin-top:.25rem';
const _csmEsc = _tpEsc;
const _chip = (t, bad) => `<span class="adm-stat-chip" style="background:${bad?'#fef2f2;color:#991b1b':'#ecfdf5;color:#065f46'}">${t}</span>`;
let _csmView = 'todo', _csmForms = {}, _csmTutors = [];
function _csmReload() { ({todo:buildCsmTodo, students:buildCsmStudents, tutors:buildCsmTutors}[_csmView] || buildCsmTodo)(); }
async function _csmApi(body, after) { try { const j = await tutorAdminApi(body); if (after) after(j); return j; } catch (e) { alert(e.message); } }
async function _csmLoadTutors() { if (_csmTutors.length) return; try { _csmTutors = (await tutorAdminApi({action:'csm_pick'})).tutors; } catch (e) {} }

/* One form for every step and check-in. spec = {fields, survey(ask text or ''), canSkip} */
function _csmFormHtml(id, spec) {
  const f = spec.fields.map(x => {
    const lab = `<div style="font-size:.78rem;font-weight:700;margin-top:.6rem">${_csmEsc(x.label)}${x.req?' <span style="color:#b91c1c">*</span>':''}</div>`;
    const dom = `id="${id}-${x.k}"`;
    if (x.type === 'textarea') return lab + `<textarea ${dom} rows="3" style="${_csmIn}"></textarea>`;
    if (x.type === 'select') return lab + `<select ${dom} style="${_csmIn}"><option value="">Choose</option>${x.options.map(o=>`<option>${_csmEsc(o)}</option>`).join('')}</select>`;
    if (x.type === 'tutor') return lab + `<select ${dom} style="${_csmIn}"><option value="">Choose a tutor</option>${_csmTutors.map(t=>`<option value="${t.id}">${_csmEsc(t.name)} · ${t.active} student${t.active===1?'':'s'}${(t.subjects||[]).length?' · '+_csmEsc(t.subjects.slice(0,4).join(', ')):''}</option>`).join('')}</select>`;
    return lab + `<input ${dom} style="${_csmIn}">`;
  }).join('');
  const sv = spec.survey ? `<div style="margin-top:.8rem;padding:.7rem;background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px">
    <div style="font-size:.78rem;font-weight:700">${_csmEsc(spec.survey)} <span style="color:#b91c1c">*</span></div>
    <label style="margin-right:1rem;font-size:.8rem"><input type="radio" name="${id}-ok" value="1"> Yes</label><label style="font-size:.8rem"><input type="radio" name="${id}-ok" value="0"> No</label>
    <div style="font-size:.78rem;font-weight:700;margin:.5rem 0 .3rem">How confident do you feel? (1 low, 5 high) <span style="color:#b91c1c">*</span></div>
    ${[1,2,3,4,5].map(n=>`<label style="margin-right:.8rem;font-size:.8rem"><input type="radio" name="${id}-cf" value="${n}"> ${n}</label>`).join('')}</div>` : '';
  return `<div style="margin-top:.5rem;padding:.8rem;background:#fff;border:1.5px solid #c9a03a;border-radius:10px">${f}${sv}
    <div style="margin-top:.8rem;display:flex;gap:.5rem;flex-wrap:wrap"><button style="${_csmBtn}" onclick="csmFormSave('${id}')">Save and check off</button><button style="${_csmGhost}" onclick="csmFormClose('${id}')">Cancel</button>${spec.canSkip?`<button style="${_csmGhost}" onclick="csmFormSkip('${id}')">Skip this step</button>`:''}</div>
    <div style="font-size:.7rem;color:#64748b;margin-top:.4rem">Saving sends everything you wrote to Sahib.</div></div>`;
}
async function csmFormOpen(id, spec, save) {
  _csmForms[id] = { spec, save };
  if (spec.fields.some(x => x.type === 'tutor')) await _csmLoadTutors();
  const box = document.getElementById('f-' + id); if (!box) return;
  box.innerHTML = _csmFormHtml(id, spec);
}
function csmFormClose(id) { const b = document.getElementById('f-' + id); if (b) b.innerHTML = ''; }
function _csmCollect(id) {
  const { spec } = _csmForms[id], details = {};
  for (const x of spec.fields) details[x.k] = (document.getElementById(`${id}-${x.k}`)?.value || '').trim();
  const o = { details };
  if (spec.survey) { const ok = document.querySelector(`input[name="${id}-ok"]:checked`), cf = document.querySelector(`input[name="${id}-cf"]:checked`); o.ok = ok ? ok.value === '1' : undefined; o.confidence = cf ? Number(cf.value) : undefined; }
  return o;
}
function csmFormSave(id) { _csmApi({..._csmForms[id].save, ..._csmCollect(id)}, () => _csmReload()); }
function csmFormSkip(id) { const r = window.prompt('Why are you skipping this step?'); if (r === null) return; _csmApi({..._csmForms[id].save, skipped:true, skip_reason:r}, () => _csmReload()); }
function _csmShow(spec, details) {
  return spec.fields.filter(x => details && details[x.k]).map(x => `<div style="font-size:.76rem;color:#374151;margin-top:.15rem"><b>${_csmEsc(x.label)}:</b> ${_csmEsc(x.type==='tutor'?(details[x.k+'_name']||''):details[x.k])}</div>`).join('');
}

/* To do */
async function buildCsmTodo() {
  _csmView = 'todo';
  const body = document.getElementById('admBody');
  let j; try { j = await tutorAdminApi({action:'csm_list'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_csmEsc(e.message)}</div>`; return; }
  window._csmItems = j.todo;
  body.innerHTML = `<div class="adm-section-header">${j.todo.length ? j.todo.length + ' to do' : 'All caught up'}. Tap a box to fill it in and check it off. Everything you write is saved and sent to Sahib.</div>
    <div class="adm-list">${j.todo.map((d,i)=>`<div class="adm-card"><div style="display:flex;gap:.7rem;align-items:flex-start"><div onclick="csmTodoOpen(${i})" style="width:22px;height:22px;border:2px solid #0f2044;border-radius:5px;flex:none;cursor:pointer;margin-top:.1rem"></div>
      <div style="flex:1;min-width:0"><div class="adm-card-name">${_csmEsc(d.name)} ${d.overdue_days>0?_chip(d.overdue_days+'d late',1):''}</div><div class="adm-card-meta">${_csmEsc(d.label)}${d.left>1?` · ${d.left} steps left`:''}</div><div id="f-i${i}"></div></div></div></div>`).join('') || '<div style="padding:1.5rem;color:#64748b">Nothing due.</div>'}</div>`;
}
function csmTodoOpen(i) {
  const d = window._csmItems[i];
  const recurring = ['family_biweekly','meet','renewal','tutor_weekly'].includes(d.key);
  const save = recurring ? {action:'csm_log', kind:d.key, owner_id:d.owner_id, meet_hours:d.meet_hours} : {action:'csm_task', owner_kind:d.owner_kind, owner_id:d.owner_id, task_key:d.key};
  csmFormOpen('i' + i, {fields:d.fields, survey:d.ask || (d.survey ? 'Did it all go well?' : ''), canSkip:d.canSkip}, save);
}

/* Students */
async function buildCsmStudents() {
  _csmView = 'students';
  const body = document.getElementById('admBody');
  let j, p; try { [j, p] = await Promise.all([tutorAdminApi({action:'csm_list'}), tutorAdminApi({action:'csm_pick'})]); } catch (e) { body.innerHTML = `<div class="adm-error">${_csmEsc(e.message)}</div>`; return; }
  window._csmPick = p; _csmTutors = p.tutors; window._csmCl = {}; j.clients.forEach(c => window._csmCl[c.id] = c);
  const open = window._csmOpenId;
  body.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem"><div class="adm-section-header" style="margin:0">${j.clients.length} student${j.clients.length===1?'':'s'}</div><button style="${_csmBtn}" onclick="csmAddClientForm()">+ Add student</button></div>
    <div id="csmAdd"></div><div class="adm-list">${j.clients.map(c => csmClientCard(c, open === c.id)).join('') || '<div style="padding:1.5rem;color:#64748b">No students yet. Tap Add student when a new family closes.</div>'}</div>`;
}
function _csmStepRow(kind, id, r) {
  const rec = r.record;
  const box = r.done ? '<div style="width:22px;height:22px;border-radius:5px;background:#065f46;color:#fff;text-align:center;line-height:22px;flex:none;font-size:.85rem">✓</div>'
    : r.skipped ? '<div style="width:22px;height:22px;border-radius:5px;background:#94a3b8;color:#fff;text-align:center;line-height:22px;flex:none;font-size:.8rem">–</div>'
    : r.ready ? `<div onclick="csmStepOpen('${kind}','${id}','${r.key}')" style="width:22px;height:22px;border:2px solid #0f2044;border-radius:5px;flex:none;cursor:pointer"></div>`
    : '<div style="width:22px;height:22px;border:2px dashed #cbd5e1;border-radius:5px;flex:none"></div>';
  const meta = r.done ? `<div style="font-size:.7rem;color:#065f46;margin-top:.2rem">Done by ${_csmEsc(rec?.by||'')} on ${rec?.at?new Date(rec.at).toLocaleString():''}${rec&&rec.confidence?` · ${rec.ok===false?'not good':'good'} · confidence ${rec.confidence}/5`:''} <a href="#" style="color:#64748b" onclick="csmUndo('${kind}','${id}','${r.key}');return false">undo</a></div>${_csmShow({fields:r.fields}, rec?.details)}`
    : r.skipped ? `<div style="font-size:.72rem;color:#64748b">Skipped${rec?.details?.skip_reason?': '+_csmEsc(rec.details.skip_reason):''} <a href="#" style="color:#64748b" onclick="csmUndo('${kind}','${id}','${r.key}');return false">undo</a></div>`
    : !r.ready ? '<div style="font-size:.72rem;color:#94a3b8">Not yet</div>' : (r.hint ? `<div style="font-size:.72rem;color:#b45309">${_csmEsc(r.hint)}</div>` : '');
  return `<div style="padding:.6rem 0;border-top:1px solid #eef2f7"><div style="display:flex;gap:.7rem;align-items:flex-start">${box}<div style="flex:1;min-width:0;font-size:.82rem">${_csmEsc(r.label)}${meta}<div id="f-${kind}${id}${r.key}"></div></div></div></div>`;
}
function csmStepOpen(kind, id, key) {
  const src = kind === 'client' ? window._csmCl[id] : window._csmCa[id];
  const r = src.steps.find(x => x.key === key);
  csmFormOpen(kind + id + key, {fields:r.fields, survey:r.ask || '', canSkip:r.canSkip}, {action:'csm_task', owner_kind:kind, owner_id:id, task_key:key});
}
function csmClientCard(c, isOpen) {
  const h = c.hours;
  return `<div class="adm-card"><div class="adm-card-top" style="cursor:pointer" onclick="csmToggle('${c.id}')"><div class="adm-card-info"><div class="adm-card-name">${_csmEsc(c.name)}</div>
      <div class="adm-card-meta">${_csmEsc(c.subject||'')} · Tutor: <b>${_csmEsc(c.tutor||'not matched')}</b>${h.remaining!=null?` · ${h.remaining} of ${h.total} hrs left`:h.total?` · ${h.total} hrs`:''}</div></div>
      ${c.left?_chip(c.left+' steps left'):_chip('all done')}${h.remaining!=null&&h.remaining<=5?_chip('renewal',1):h.low?_chip('under 10 hrs',1):''}</div>
    <div id="csmD-${c.id}" style="display:${isOpen?'block':'none'};margin-top:.6rem">
      ${c.portal_student_id?`<button style="${_csmBtn};margin-bottom:.6rem" onclick="openStudentProfile('${c.portal_student_id}')">Open full profile</button>`:''}
      ${c.parent_name||c.contact?`<div style="font-size:.78rem;color:#374151"><b>Parent:</b> ${_csmEsc([c.parent_name,c.contact].filter(Boolean).join(' · '))}</div>`:''}
      ${c.availability?`<div style="font-size:.78rem;color:#374151"><b>Availability:</b> ${_csmEsc(c.availability)}</div>`:''}${c.timezone?`<div style="font-size:.78rem;color:#374151"><b>Time zone:</b> ${_csmEsc(c.timezone)}</div>`:''}
      ${c.meet_points.length?`<div style="font-size:.78rem;color:#374151;margin-top:.2rem"><b>Google Meet reviews at:</b> ${c.meet_points.map(p=>c.meets_done.some(g=>Math.abs(g-p)<.01)?'✅ '+p:p).join(' · ')} hrs</div>`:''}
      <div style="margin-top:.6rem;font-weight:700;font-size:.82rem">Checklist</div>${c.steps.map(r => _csmStepRow('client', c.id, r)).join('')}
      ${c.history.length?`<div style="margin-top:.8rem;font-weight:700;font-size:.82rem">Check-ins</div>${c.history.map(l=>`<div style="font-size:.76rem;padding:.4rem 0;border-top:1px solid #eef2f7"><b>${_csmEsc(l.label||l.kind)}${l.meet_hours?' at '+l.meet_hours+' hrs':''}</b> · ${new Date(l.at).toLocaleString()} · ${_csmEsc(l.by||'')} · ${l.ok===false?'not good':'good'} · ${l.confidence||'-'}/5${_csmShow({fields:l.fields}, l.details)}</div>`).join('')}`:''}
      <div style="margin-top:.8rem;font-weight:700;font-size:.82rem">Notes</div>
      <textarea id="csmN-${c.id}" rows="3" style="${_csmIn}">${_csmEsc(c.notes||'')}</textarea><button style="${_csmGhost};margin-top:.3rem" onclick="csmSaveNotes('${c.id}')">Save notes</button>
      <div style="margin-top:.8rem"><a href="#" style="font-size:.72rem;color:#991b1b" onclick="csmArchive('client','${c.id}');return false">Remove from my list</a></div>
    </div></div>`;
}
function csmToggle(id) { const el = document.getElementById('csmD-' + id); const show = el.style.display === 'none'; el.style.display = show ? 'block' : 'none'; window._csmOpenId = show ? id : null; }
function csmUndo(kind, id, key) { if (!confirm('Uncheck this step? The recorded answers are removed.')) return; window._csmOpenId = id; _csmApi({action:'csm_task', owner_kind:kind, owner_id:id, task_key:key, undo:true}, _csmReload); }
function csmSaveNotes(id) { _csmApi({action:'csm_update', id, notes:document.getElementById('csmN-' + id).value}, () => alert('Saved')); }
function csmArchive(kind, id) { if (!confirm('Remove this from your list? Nothing is deleted from the portal.')) return; _csmApi({action:'csm_archive', owner_kind:kind, id}, _csmReload); }
function csmAddClientForm() {
  const p = window._csmPick || {students:[], tutors:[]};
  document.getElementById('csmAdd').innerHTML = `<div class="adm-card"><div class="adm-card-name">Add student</div>
    <div style="font-size:.76rem;color:#64748b;margin-top:.2rem">Pick a recent closed student to fill this in, or type it yourself.</div>
    <select id="ac-pick" style="${_csmIn}" onchange="csmPickFill()"><option value="">Choose from the portal (recent first)</option>${p.students.map((s,i)=>`<option value="${i}">${_csmEsc(s.name)} · ${_csmEsc(s.subject)}</option>`).join('')}</select>
    <input id="ac-name" placeholder="Student name" style="${_csmIn}"><input id="ac-parent" placeholder="Parent name" style="${_csmIn}"><input id="ac-contact" placeholder="Parent phone or WhatsApp" style="${_csmIn}">
    <input id="ac-subject" placeholder="Subject" style="${_csmIn}"><input id="ac-hours" type="number" step="0.5" placeholder="Hours purchased" style="${_csmIn}"><input id="ac-tz" placeholder="Time zone" style="${_csmIn}">
    <textarea id="ac-avail" rows="2" placeholder="Availability and schedule" style="${_csmIn}"></textarea>
    <div style="margin-top:.6rem"><button style="${_csmBtn}" onclick="csmAddClient()">Add</button> <button style="${_csmGhost}" onclick="document.getElementById('csmAdd').innerHTML=''">Cancel</button></div></div>`;
}
function csmPickFill() {
  const v = document.getElementById('ac-pick').value; if (v === '') return;
  const s = window._csmPick.students[+v]; window._csmPickId = s.id;
  const set = (id, x) => { document.getElementById(id).value = x || ''; };
  set('ac-name', s.name); set('ac-parent', s.parent_name); set('ac-contact', s.contact); set('ac-subject', s.subject); set('ac-hours', s.hours_total); set('ac-tz', s.timezone); set('ac-avail', s.availability);
}
function csmAddClient() {
  const g = id => document.getElementById(id).value;
  _csmApi({action:'csm_add_client', name:g('ac-name'), parent_name:g('ac-parent'), contact:g('ac-contact'), subject:g('ac-subject'), hours_total:g('ac-hours'), timezone:g('ac-tz'), availability:g('ac-avail'), portal_student_id: g('ac-pick') !== '' ? window._csmPickId : null}, _csmReload);
}

/* Tutor hiring */
async function buildCsmTutors() {
  _csmView = 'tutors';
  const body = document.getElementById('admBody');
  let j; try { j = await tutorAdminApi({action:'csm_list'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_csmEsc(e.message)}</div>`; return; }
  window._csmCa = {}; j.candidates.forEach(k => window._csmCa[k.id] = k);
  const open = window._csmOpenId;
  body.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem"><div class="adm-section-header" style="margin:0">${j.candidates.length} tutor candidate${j.candidates.length===1?'':'s'}</div><button style="${_csmBtn}" onclick="csmAddCandForm()">+ Add tutor</button></div>
    <div style="font-size:.76rem;color:#64748b;margin-bottom:.6rem">New tutors start with 1 to 2 students. Add more once they prove reliable.</div><div id="csmAdd"></div>
    <div class="adm-list">${j.candidates.map(k => `<div class="adm-card"><div class="adm-card-top" style="cursor:pointer" onclick="csmToggle('${k.id}')"><div class="adm-card-info"><div class="adm-card-name">${_csmEsc(k.name)}</div>
        <div class="adm-card-meta">${_csmEsc([k.email,k.phone,k.source].filter(Boolean).join(' · '))}</div></div>${k.left?_chip(k.left+' steps left'):_chip('ready')}</div>
        <div id="csmD-${k.id}" style="display:${open===k.id?'block':'none'};margin-top:.6rem">${k.steps.map(r => _csmStepRow('candidate', k.id, r)).join('')}${k.notes?`<div style="font-size:.76rem;color:#475569;margin-top:.5rem">${_csmEsc(k.notes)}</div>`:''}
        <div style="margin-top:.8rem"><a href="#" style="font-size:.72rem;color:#991b1b" onclick="csmReject('${k.id}');return false">Reject this candidate</a></div></div></div>`).join('') || '<div style="padding:1.5rem;color:#64748b">No candidates yet.</div>'}</div>`;
}
function csmAddCandForm() {
  document.getElementById('csmAdd').innerHTML = `<div class="adm-card"><div class="adm-card-name">Add tutor candidate</div>
    <input id="ak-name" placeholder="Name" style="${_csmIn}"><input id="ak-email" placeholder="Email" style="${_csmIn}"><input id="ak-phone" placeholder="Phone" style="${_csmIn}"><input id="ak-source" placeholder="Where from (ad, referral from who)" style="${_csmIn}">
    <textarea id="ak-notes" rows="2" placeholder="Notes (subjects, school, anything)" style="${_csmIn}"></textarea>
    <div style="margin-top:.6rem"><button style="${_csmBtn}" onclick="csmAddCand()">Add</button> <button style="${_csmGhost}" onclick="document.getElementById('csmAdd').innerHTML=''">Cancel</button></div></div>`;
}
function csmAddCand() { const g = id => document.getElementById(id).value; _csmApi({action:'csm_add_candidate', name:g('ak-name'), email:g('ak-email'), phone:g('ak-phone'), source:g('ak-source'), notes:g('ak-notes')}, _csmReload); }
function csmReject(id) { const reason = window.prompt('Why are you rejecting this candidate? (one line)'); if (reason === null) return; _csmApi({action:'csm_archive', owner_kind:'candidate', id, reason}, _csmReload); }

/* Sahib's feed: everything the CSM recorded, newest first */
async function buildCsmActivity() {
  const body = document.getElementById('admBody');
  let j; try { j = await tutorAdminApi({action:'csm_activity'}); } catch (e) { body.innerHTML = `<div class="adm-error">${_csmEsc(e.message)}</div>`; return; }
  body.innerHTML = `<div class="adm-section-header">Everything the CSM checked off, newest first. The same details are emailed to you.</div><div class="adm-list">${j.feed.map(f => `<div class="adm-card"><div class="adm-card-name">${_csmEsc(f.what)}</div>
    <div class="adm-card-meta">${_csmEsc(f.who)} · ${_csmEsc(f.by||'')} · ${new Date(f.at).toLocaleString()}${f.confidence?` · ${f.ok===false?'<b style="color:#991b1b">not good</b>':'good'} · ${f.confidence}/5`:''}</div>${_csmShow({fields:f.fields}, f.details)}</div>`).join('') || '<div style="padding:1.5rem;color:#64748b">Nothing recorded yet.</div>'}</div>`;
}
