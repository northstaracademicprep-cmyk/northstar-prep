/* CSM Playbook UI. Renders CSM_PLAYBOOK (csm-playbook-data.js) inside the portal admin body. */
var _pb = { view: 'home', mod: null, flow: null, node: null, trail: [], q: '', drill: 0, reveal: false, tree: false };
function _pbE(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function _pbT(s) { return _pbE(s).replace(/\[([^\]]{1,40})\]/g, '<span style="background:#fef3c7;color:#92400e;border-radius:4px;padding:0 .25rem;font-weight:600">[$1]</span>'); }
var _pbNavy = '#0f2044', _pbGold = '#c9a227';
var _pbBtn = 'background:#0f2044;color:#fff;border:0;border-radius:8px;padding:.6rem 1rem;font-weight:600;cursor:pointer;font-size:.9rem';
var _pbGhost = 'background:#fff;color:#0f2044;border:1.5px solid #cbd5e1;border-radius:8px;padding:.5rem .9rem;font-weight:600;cursor:pointer;font-size:.85rem';
var _pbOpt = 'display:block;width:100%;text-align:left;background:#fff;color:#0f2044;border:1.5px solid #0f2044;border-radius:10px;padding:.8rem 1rem;font-weight:600;cursor:pointer;font-size:.95rem;margin-top:.5rem';

function buildCsmPlaybook() {
  var body = document.getElementById('admBody');
  if (!body) return;
  if (typeof CSM_PLAYBOOK === 'undefined') { body.innerHTML = '<div class="adm-error">Playbook failed to load. Refresh the page.</div>'; return; }
  _pbRender();
}
function pbGo(view, extra) { _pb.view = view; Object.assign(_pb, extra || {}); _pbRender(); window.scrollTo && window.scrollTo(0, 0); }
function pbSearch(v) { _pb.q = v; _pbRender(true); }

function _pbRender(keepFocus) {
  var body = document.getElementById('admBody'), P = CSM_PLAYBOOK, h = '';
  var top = '<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem">' +
    '<button style="' + _pbGhost + '" onclick="pbGo(\'home\',{q:\'\'})">Home</button>' +
    '<button style="' + _pbGhost + '" onclick="pbGo(\'rules\')">Golden rules</button>' +
    '<button style="' + _pbGhost + '" onclick="pbGo(\'rescue\')">If you freeze</button>' +
    '<button style="' + _pbGhost + '" onclick="pbGo(\'drill\',{drill:0,reveal:false})">Practice drills</button></div>';
  if (_pb.view === 'home') h = top + _pbHome();
  else if (_pb.view === 'module') h = top + _pbModule();
  else if (_pb.view === 'flow') h = top + _pbFlow();
  else if (_pb.view === 'rules') h = top + _pbRules();
  else if (_pb.view === 'rescue') h = top + _pbRescue();
  else if (_pb.view === 'drill') h = top + _pbDrill();
  body.innerHTML = '<div style="max-width:760px">' + h + '</div>';
  if (keepFocus) { var el = document.getElementById('pbq'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
}

function _pbHome() {
  var P = CSM_PLAYBOOK, q = _pb.q.trim().toLowerCase(), h = '';
  h += '<div style="font-size:1.3rem;font-weight:800;color:' + _pbNavy + '">CSM Playbook</div><div style="color:#64748b;margin:.2rem 0 .8rem">Pick the situation. Follow the steps. Say the words in the cards. You never have to make it up.</div>';
  h += '<input id="pbq" value="' + _pbE(_pb.q) + '" oninput="pbSearch(this.value)" placeholder="Search a situation: refund, angry parent, grades, schedule..." style="width:100%;box-sizing:border-box;padding:.7rem .9rem;border:1.5px solid #cbd5e1;border-radius:10px;font-size:1rem;margin-bottom:1rem">';
  if (q) {
    var hits = Object.keys(P.flows).filter(function (id) { var f = P.flows[id]; return (f.title + ' ' + f.when + ' ' + f.keywords).toLowerCase().indexOf(q) >= 0; });
    h += hits.map(_pbFlowCard).join('') || '<div style="color:#64748b">Nothing matched. Try a simpler word like "refund", "tutor" or "grades".</div>';
    return h;
  }
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.8rem">' + P.modules.map(function (m) {
    return '<div ' + (m.soon ? '' : 'onclick="pbGo(\'module\',{mod:\'' + m.id + '\'})"') + ' style="background:#fff;border:1.5px solid ' + (m.soon ? '#e2e8f0' : '#cbd5e1') + ';border-radius:12px;padding:1rem;' + (m.soon ? 'opacity:.6' : 'cursor:pointer') + '"><div style="font-size:1.6rem">' + m.icon + '</div><div style="font-weight:700;color:' + _pbNavy + ';margin:.2rem 0">' + _pbE(m.title) + (m.soon ? ' (soon)' : '') + '</div><div style="color:#64748b;font-size:.85rem">' + _pbE(m.blurb) + '</div></div>';
  }).join('') + '</div>';
  return h;
}
function _pbFlowCard(id) {
  var f = CSM_PLAYBOOK.flows[id];
  return '<div onclick="pbOpen(\'' + id + '\')" style="background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;padding:.9rem 1rem;margin-bottom:.6rem;cursor:pointer"><div style="font-weight:700;color:' + _pbNavy + '">' + _pbE(f.title) + '</div><div style="color:#64748b;font-size:.85rem;margin-top:.2rem">' + _pbE(f.when) + '</div></div>';
}
function _pbModule() {
  var m = CSM_PLAYBOOK.modules.filter(function (x) { return x.id === _pb.mod; })[0];
  return '<div style="font-size:1.2rem;font-weight:800;color:' + _pbNavy + ';margin-bottom:.8rem">' + m.icon + ' ' + _pbE(m.title) + '</div>' + m.flows.map(_pbFlowCard).join('');
}
function pbOpen(id) { var f = CSM_PLAYBOOK.flows[id]; pbGo('flow', { flow: id, node: f.start, trail: [], tree: false }); }
function pbTree(on) { _pb.tree = !!on; _pbRender(); window.scrollTo && window.scrollTo(0, 0); }
function pbJump(nodeId) { _pb.tree = false; _pb.trail = []; _pb.node = nodeId; _pbRender(); window.scrollTo && window.scrollTo(0, 0); }
function pbStep(nodeId) { _pb.trail.push(_pb.node); _pb.node = nodeId; _pbRender(); window.scrollTo && window.scrollTo(0, 0); }
function pbBack() { if (_pb.trail.length) { _pb.node = _pb.trail.pop(); _pbRender(); } }
function pbRestart() { pbOpen(_pb.flow); }

var _pbKinds = { say: ['SAY', '#065f46', '#ecfdf5'], ask: ['ASK', '#1e40af', '#eff6ff'], 'do': ['DO', '#92400e', '#fffbeb'], end: ['DONE', '#334155', '#f1f5f9'], link: ['GO TO', '#6b21a8', '#faf5ff'] };
function _pbTreeBox(id, nd, seen) {
  var k = _pbKinds[nd.t] || _pbKinds['do'], txt = String(nd.s || ''), cut = txt.length > 110 ? txt.slice(0, 107) + '...' : txt;
  if (nd.t === 'link') cut = 'Open playbook: ' + (CSM_PLAYBOOK.flows[nd.flow] ? CSM_PLAYBOOK.flows[nd.flow].title : nd.flow);
  var h = '<div onclick="' + (nd.t === 'link' ? 'pbOpen(\'' + nd.flow + '\')' : 'pbJump(\'' + id + '\')') + '" style="cursor:pointer;background:' + k[2] + ';border:1.5px solid ' + k[1] + ';border-radius:' + (nd.t === 'ask' ? '999px' : '10px') + ';padding:.5rem .8rem;max-width:520px">';
  h += '<span style="font-size:.65rem;font-weight:800;letter-spacing:.08em;color:' + k[1] + '">' + k[0] + (seen ? ' (see above)' : '') + '</span>';
  if (!seen) h += '<div style="font-size:.85rem;line-height:1.4;color:#0f172a;margin-top:.15rem">' + _pbT(cut) + '</div>';
  return h + '</div>';
}
function _pbTreeRec(f, id, seen, depth) {
  var nd = f.nodes[id];
  if (!nd) return '';
  var again = !!seen[id];
  seen[id] = true;
  var h = _pbTreeBox(id, nd, again);
  var go = again ? [] : (nd.go || []);
  if (nd.t === 'link') go = [];
  if (go.length && depth < 40) {
    h += '<div style="margin-left:1rem;padding-left:.9rem;border-left:2px solid ' + _pbGold + '">';
    go.forEach(function (g) {
      h += '<div style="margin:.55rem 0 .2rem"><span style="display:inline-block;background:#fff;border:1.5px solid ' + _pbGold + ';color:#7a5c00;border-radius:6px;padding:.1rem .5rem;font-size:.75rem;font-weight:700;margin-bottom:.3rem">' + _pbE(g[0]) + '</span>' + _pbTreeRec(f, g[1], seen, depth + 1) + '</div>';
    });
    h += '</div>';
  }
  return h;
}
function _pbTreeView() {
  var f = CSM_PLAYBOOK.flows[_pb.flow];
  var h = '<div style="color:#64748b;font-size:.8rem;margin-bottom:.3rem">' + _pbE(f.title) + ' &middot; full tree</div>';
  h += '<div style="color:#475569;font-size:.85rem;margin-bottom:.8rem">Every path in this playbook. Gold tags are the answers that lead to the next box. Tap a box to open that step with the full script.</div>';
  h += '<div style="overflow-x:auto;padding-bottom:.5rem">' + _pbTreeRec(f, f.start, {}, 0) + '</div>';
  h += '<div style="display:flex;gap:.5rem;margin-top:1rem"><button style="' + _pbBtn + '" onclick="pbTree(false)">Back to step by step</button></div>';
  return h;
}
function _pbFlow() {
  if (_pb.tree) return _pbTreeView();
  var f = CSM_PLAYBOOK.flows[_pb.flow], nd = f.nodes[_pb.node], h = '';
  var kinds = { say: ['SAY THIS', '#065f46', '#ecfdf5'], ask: ['ASK', '#1e40af', '#eff6ff'], 'do': ['DO THIS', '#92400e', '#fffbeb'], end: ['DONE', '#334155', '#f1f5f9'], link: ['GO TO', '#6b21a8', '#faf5ff'] };
  var k = kinds[nd.t] || kinds['do'];
  h += '<div style="color:#64748b;font-size:.8rem;margin-bottom:.3rem">' + _pbE(f.title) + ' &middot; step ' + (_pb.trail.length + 1) + '</div>';
  h += '<div style="background:' + k[2] + ';border:1.5px solid ' + k[1] + ';border-radius:14px;padding:1.1rem 1.2rem"><div style="font-size:.72rem;font-weight:800;letter-spacing:.08em;color:' + k[1] + ';margin-bottom:.4rem">' + k[0] + '</div><div style="font-size:1.05rem;line-height:1.55;color:#0f172a">' + _pbT(nd.s) + '</div></div>';
  if (nd.warn) h += '<div style="background:#fef2f2;border:1.5px solid #dc2626;color:#991b1b;border-radius:10px;padding:.7rem .9rem;margin-top:.6rem;font-size:.9rem"><b>Careful:</b> ' + _pbT(nd.warn) + '</div>';
  if (nd.tip) h += '<div style="background:#fff;border:1.5px dashed ' + _pbGold + ';border-radius:10px;padding:.7rem .9rem;margin-top:.6rem;font-size:.9rem;color:#334155"><b>Coach tip:</b> ' + _pbT(nd.tip) + '</div>';
  if (nd.t === 'link') h += '<button style="' + _pbBtn + ';margin-top:.8rem" onclick="pbOpen(\'' + nd.flow + '\')">Open this playbook</button>';
  if (nd.t === 'end') {
    if (nd.log) h += '<div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:10px;padding:.8rem .9rem;margin-top:.6rem;font-size:.9rem"><b>Write this down:</b> ' + _pbT(nd.log) + '</div>';
    h += '<button style="' + _pbBtn + ';margin-top:.8rem" onclick="pbGo(\'home\',{q:\'\'})">Back to home</button>';
  }
  (nd.go || []).forEach(function (g) { h += '<button style="' + _pbOpt + '" onclick="pbStep(\'' + g[1] + '\')">' + _pbE(g[0]) + '</button>'; });
  h += '<div style="display:flex;gap:.5rem;margin-top:1rem"><button style="' + _pbGhost + '" onclick="pbBack()"' + (_pb.trail.length ? '' : ' disabled') + '>Back</button><button style="' + _pbGhost + '" onclick="pbRestart()">Start over</button><button style="' + _pbGhost + '" onclick="pbTree(true)">Tree view</button></div>';
  return h;
}

function _pbList(arr, color) { return '<ul style="margin:.3rem 0 0 1.1rem;padding:0;color:' + color + '">' + arr.map(function (x) { return '<li style="margin:.25rem 0">' + _pbT(x) + '</li>'; }).join('') + '</ul>'; }
function _pbRules() {
  var R = CSM_PLAYBOOK.rules, h = '<div style="font-size:1.2rem;font-weight:800;color:' + _pbNavy + '">Golden rules</div>';
  h += '<div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;padding:1rem;margin:.7rem 0">' + _pbList(R.golden, '#0f172a') + '</div>';
  h += '<div style="font-weight:800;color:#991b1b;margin-top:1rem">Never do</div><div style="background:#fef2f2;border:1.5px solid #dc2626;border-radius:12px;padding:1rem;margin:.4rem 0">' + _pbList(R.never, '#991b1b') + '</div>';
  h += '<div style="font-weight:800;color:' + _pbNavy + ';margin-top:1rem">Policies, in plain words</div>' + R.policy.map(function (p) { return '<div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:10px;padding:.7rem .9rem;margin-top:.5rem"><b>' + _pbE(p[0]) + '</b><div style="margin-top:.2rem">' + _pbT(p[1]) + '</div></div>'; }).join('');
  h += '<div style="font-weight:800;color:' + _pbNavy + ';margin-top:1rem">Who decides</div>' + R.escalate.map(function (p) { return '<div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:10px;padding:.7rem .9rem;margin-top:.5rem"><b>' + _pbE(p[0]) + '</b><div style="margin-top:.2rem">' + _pbT(p[1]) + '</div></div>'; }).join('');
  return h;
}
function _pbRescue() {
  var R = CSM_PLAYBOOK.rules;
  return '<div style="font-size:1.2rem;font-weight:800;color:' + _pbNavy + '">If you freeze</div><div style="color:#64748b;margin:.2rem 0 .8rem">Say one of these. It buys you time and sounds professional.</div>' + R.rescue.map(function (r) { return '<div style="background:#ecfdf5;border:1.5px solid #065f46;border-radius:12px;padding:.8rem 1rem;margin-bottom:.6rem"><div style="font-size:.8rem;font-weight:800;color:#065f46">' + _pbE(r[0]).toUpperCase() + '</div><div style="font-size:1.02rem;margin-top:.2rem">' + _pbT(r[1]) + '</div></div>'; }).join('');
}
function _pbDrill() {
  var D = CSM_PLAYBOOK.drills, d = D[_pb.drill], h = '<div style="font-size:1.2rem;font-weight:800;color:' + _pbNavy + '">Practice drill ' + (_pb.drill + 1) + ' of ' + D.length + '</div>';
  h += '<div style="color:#64748b;margin:.2rem 0 .8rem">Read the situation, say your answer out loud, then check yourself. Do each one until it feels easy.</div>';
  h += '<div style="background:#eff6ff;border:1.5px solid #1e40af;border-radius:14px;padding:1rem 1.2rem"><div style="font-size:.72rem;font-weight:800;letter-spacing:.08em;color:#1e40af">THE SITUATION</div><div style="font-weight:700;margin:.2rem 0">' + _pbE(d.title) + '</div><div style="font-size:1.05rem">' + _pbT(d.prompt) + '</div></div>';
  if (!_pb.reveal) h += '<button style="' + _pbBtn + ';margin-top:.8rem" onclick="_pb.reveal=true;_pbRender()">I said my answer. Show the checklist</button>';
  else {
    h += '<div style="background:#fff;border:1.5px solid #065f46;border-radius:12px;padding:.9rem 1rem;margin-top:.8rem"><b style="color:#065f46">You must:</b>' + _pbList(d.must, '#0f172a') + '</div>';
    h += '<div style="background:#fef2f2;border:1.5px solid #dc2626;border-radius:12px;padding:.9rem 1rem;margin-top:.6rem"><b style="color:#991b1b">Avoid:</b>' + _pbList(d.avoid, '#991b1b') + '</div>';
    h += '<div style="background:#ecfdf5;border:1.5px solid #065f46;border-radius:12px;padding:.9rem 1rem;margin-top:.6rem"><b style="color:#065f46">Model answer:</b><div style="margin-top:.3rem">' + _pbT(d.model) + '</div></div>';
    h += '<button style="' + _pbGhost + ';margin-top:.6rem" onclick="pbOpen(\'' + d.flow + '\')">Open the full playbook for this</button>';
  }
  h += '<div style="display:flex;gap:.5rem;margin-top:1rem"><button style="' + _pbGhost + '" onclick="_pb.drill=(_pb.drill+D_LEN()-1)%D_LEN();_pb.reveal=false;_pbRender()">Previous</button><button style="' + _pbBtn + '" onclick="_pb.drill=(_pb.drill+1)%D_LEN();_pb.reveal=false;_pbRender()">Next drill</button></div>';
  return h;
}
function D_LEN() { return CSM_PLAYBOOK.drills.length; }
