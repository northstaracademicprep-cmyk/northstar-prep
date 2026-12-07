// ============================================================
// /api/session-rating
// Student-only session rating (1-5 stars + optional comment).
//
// POST { action: 'pending', studentId }
//   -> { ok, session: { id, session_date, topic, tutor_name } | null }
//   Latest approved session in the last 21 days that this student
//   has not rated yet.
//
// POST { action: 'submit', studentId, sessionId, rating, comment? }
//   -> { ok, alerted }
//   Saves the rating. A rating of 3 or below emails the admin right
//   away. Ratings are never shown to tutors or parents.
//
// Writes go through the service role; the table has RLS on with no
// policies. The (studentId, sessionId) pair must match a real row.
// ============================================================

const ADMIN_EMAIL = 'northstaracademicprep@gmail.com';
const PORTAL_URL  = 'https://portal.northstaracademicprep.com';
const RESEND_FROM = 'Northstar Academic Prep <reports@send.northstaracademicprep.com>';
const ALERT_AT_OR_BELOW = 3;
const LOOKBACK_DAYS = 21;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const sbUrl = process.env.SUPABASE_URL;
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!sbUrl || !sbKey) return res.status(500).json({ error: 'Supabase not configured on server' });

  const { action, studentId, sessionId, rating, comment } = req.body || {};
  if (!UUID_RE.test(studentId || '')) return res.status(400).json({ error: 'Invalid studentId' });

  try {
    if (action === 'pending') return res.status(200).json(await getPending(sbUrl, sbKey, studentId));
    if (action === 'submit') {
      if (!UUID_RE.test(sessionId || '')) return res.status(400).json({ error: 'Invalid sessionId' });
      const n = Number(rating);
      if (!Number.isInteger(n) || n < 1 || n > 5) return res.status(400).json({ error: 'rating must be 1 to 5' });
      const text = typeof comment === 'string' ? comment.trim().slice(0, 1000) : '';
      const out = await submit(sbUrl, sbKey, process.env.RESEND_API_KEY, studentId, sessionId, n, text);
      return res.status(out.status || 200).json(out.body);
    }
    return res.status(400).json({ error: 'Unknown action' });
  } catch (err) {
    return res.status(502).json({ error: 'session-rating failed', detail: err.message });
  }
}

async function getPending(sbUrl, sbKey, studentId) {
  const since = new Date(Date.now() - LOOKBACK_DAYS * 86400000).toISOString().slice(0, 10);
  const sessions = await sbGet(sbUrl, sbKey,
    `/rest/v1/sessions?select=id,session_date,topic,tutor_id&student_id=eq.${studentId}&approved=eq.true&session_date=gte.${since}&order=session_date.desc,created_at.desc&limit=10`);
  if (!sessions.length) return { ok: true, session: null };
  const rated = await sbGet(sbUrl, sbKey,
    `/rest/v1/session_ratings?select=session_id&student_id=eq.${studentId}&session_id=in.(${sessions.map(s => s.id).join(',')})`);
  const ratedIds = new Set(rated.map(r => r.session_id));
  const next = sessions.find(s => !ratedIds.has(s.id));
  if (!next) return { ok: true, session: null };
  let tutorName = null;
  if (next.tutor_id) {
    const t = await sbGet(sbUrl, sbKey, `/rest/v1/tutors?select=name&id=eq.${next.tutor_id}`);
    tutorName = t[0]?.name || null;
  }
  return { ok: true, session: { id: next.id, session_date: next.session_date, topic: next.topic, tutor_name: tutorName } };
}

async function submit(sbUrl, sbKey, resendKey, studentId, sessionId, rating, comment) {
  const sess = (await sbGet(sbUrl, sbKey,
    `/rest/v1/sessions?select=id,student_id,tutor_id,session_date,topic&id=eq.${sessionId}`))[0];
  if (!sess || sess.student_id !== studentId) return { status: 404, body: { ok: false, error: 'session not found' } };

  const ins = await fetch(`${sbUrl}/rest/v1/session_ratings`, {
    method: 'POST',
    headers: { ...sbHeaders(sbKey), Prefer: 'return=representation' },
    body: JSON.stringify({ student_id: studentId, session_id: sessionId, tutor_id: sess.tutor_id || null, rating, comment: comment || null }),
  });
  if (ins.status === 409) return { status: 200, body: { ok: true, already: true } };
  if (!ins.ok) throw new Error(`Supabase insert ${ins.status}: ${(await ins.text().catch(() => '')).slice(0, 300)}`);
  const row = (await ins.json())[0];

  let alerted = false;
  if (rating <= ALERT_AT_OR_BELOW && resendKey) {
    try {
      const student = (await sbGet(sbUrl, sbKey, `/rest/v1/students?select=name,code&id=eq.${studentId}`))[0] || {};
      let tutorName = 'Unassigned';
      if (sess.tutor_id) tutorName = (await sbGet(sbUrl, sbKey, `/rest/v1/tutors?select=name&id=eq.${sess.tutor_id}`))[0]?.name || tutorName;
      await sendResend(resendKey, {
        to: ADMIN_EMAIL,
        subject: `Low session rating (${rating}/5): ${student.name || 'Student'} with ${tutorName}`,
        html: alertHtml({ studentName: student.name, tutorName, rating, comment, sessionDate: sess.session_date, topic: sess.topic }),
      });
      await fetch(`${sbUrl}/rest/v1/session_ratings?id=eq.${row.id}`, {
        method: 'PATCH',
        headers: { ...sbHeaders(sbKey), Prefer: 'return=minimal' },
        body: JSON.stringify({ alert_sent_at: new Date().toISOString() }),
      });
      alerted = true;
    } catch (e) {
      console.warn('[session-rating] alert email failed:', e.message);
    }
  }
  return { status: 200, body: { ok: true, alerted } };
}

function alertHtml({ studentName, tutorName, rating, comment, sessionDate, topic }) {
  const NAVY = '#1B2A4A', RED = '#dc2626';
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a">
  <div style="max-width:540px;margin:0 auto;padding:24px 16px"><div style="background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
    <div style="background:${NAVY};padding:20px 24px;color:#fff">
      <div style="font-size:11px;font-weight:700;letter-spacing:.16em;color:#fca5a5;text-transform:uppercase;margin-bottom:6px">Low session rating</div>
      <div style="font-size:17px;font-weight:700;line-height:1.35">${esc(studentName || 'A student')} rated a session with ${esc(tutorName)}</div>
    </div>
    <div style="padding:20px 24px">
      <div style="font-size:28px;color:${RED};letter-spacing:2px">${stars} <span style="font-size:16px;color:#64748b;letter-spacing:0">${rating}/5</span></div>
      <div style="margin-top:10px;font-size:13px;color:#64748b">Session: ${esc(sessionDate || '')}${topic ? ' · ' + esc(topic) : ''}</div>
      <div style="margin-top:14px;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.08em">Feedback</div>
      <div style="margin-top:6px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px;padding:14px 16px;font-size:14px;line-height:1.55">${comment ? esc(comment) : '<span style="color:#94a3b8">No comment left.</span>'}</div>
      <div style="margin-top:20px;text-align:center"><a href="${PORTAL_URL}" style="display:inline-block;background:${NAVY};color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:8px">Open the portal</a></div>
    </div></div></div></body></html>`;
}

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

async function sendResend(resendKey, { to, subject, html }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: RESEND_FROM, to, reply_to: ADMIN_EMAIL, subject, html }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text().catch(() => '')).slice(0, 300)}`);
  return r.json().catch(() => ({}));
}

function sbHeaders(sbKey) {
  return { apikey: sbKey, Authorization: `Bearer ${sbKey}`, 'Content-Type': 'application/json' };
}
async function sbGet(sbUrl, sbKey, path) {
  const r = await fetch(`${sbUrl}${path}`, { headers: sbHeaders(sbKey) });
  if (!r.ok) throw new Error(`Supabase GET ${r.status}: ${(await r.text().catch(() => '')).slice(0, 300)}`);
  return r.json();
}
