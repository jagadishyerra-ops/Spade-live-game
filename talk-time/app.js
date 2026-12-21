{
/* ======================= basics ======================= */
const $ = s => document.querySelector(s);
let installEvt = null;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const use = n => (window.claude && typeof window.claude.use === 'function') ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
const DAY = 864e5;

const DOMAINS = window.TT_DOMAINS || [];
const DOM = Object.fromEntries(DOMAINS.map(d => [d.id, d]));
const KW = DOMAINS.map(d => [d.id, d.kw.split(',').map(w => w.trim()).filter(Boolean)]);
function classify(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/[^a-z ]/g, ' ') + ' ', hits = {};
  for (const [id, words] of KW) for (const w of words) if (t.includes(' ' + w + ' ') || t.includes(' ' + w + 's ')) hits[id] = (hits[id] || 0) + 1;
  return Object.entries(hits).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
const CARDS = (window.TT_CARDS || []).map(([id, bands, type, text, nudges]) => ({id, bands, type, text, nudges, dom: classify(text)[0] || null}))
  .concat((window.TT_SPARKS || []).map(([id, bands, type, text, dom]) => ({id, bands, type, text, dom, spark:true})));
const TYPES = Object.assign({spark:'Spark', qcheck:'Quest check-in'}, window.TT_TYPES || {});
const CATS = window.TT_CATS || [], DEPTH = window.TT_DEPTH || {}, FOLLOW = window.TT_FOLLOW || {}, FOLLOW_DOM = window.TT_FOLLOW_DOM || {};
function tagsOf(c) {
  const t = new Set(), x = ' ' + String(c.text || '').toLowerCase() + ' ';
  if (['warm','game'].includes(c.type)) t.add('silly');
  if (['imag','story','wond'].includes(c.type)) t.add('imagination');
  if (['spark','teach','find'].includes(c.type)) t.add('discovery');
  if (c.type === 'gold') t.add('values');
  if (c.type === 'askp' || /family|grown-up|\bmom\b|\bdad\b|brother|sister|baby|our house/.test(x)) t.add('family');
  if (/friend|play with|teammate/.test(x)) t.add('friends');
  if (/school|teacher|class\b|classroom/.test(x)) t.add('school');
  if (/fair|brave|kind|proud|thankful|mistake|\brule|help|loved|worried|worry/.test(x)) t.add('values');
  if (c.type === 'refl' || /feel|happy|sad|angry|scared|laugh/.test(x)) t.add('feelings');
  return [...t];
}
CARDS.forEach(c => { c.tags = tagsOf(c); c.depth = DEPTH[c.type] ?? 1; });
const RKIND = {who:'Who am I?', what:'What am I?', classic:'Riddle', turn:'Your turn'};
const RIDDLES = (window.TT_RIDDLES || []).map(([id, bands, kind, dom, clues, answer, fact, talk]) => ({id, bands, type:'riddle', kind, dom, clues, answer, fact, talk, text:clues[0], tags:['riddles'], depth:0}));
if (!CATS.find(c => c.id === 'riddles')) CATS.splice(1, 0, {id:'riddles', name:'Riddles & guessing'});
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function followUps(c) {
  if (c.type === 'riddle') return c.kind === 'turn' && c.talk ? [c.talk] : [];
  const pool = (c.spark && FOLLOW_DOM[c.dom] ? FOLLOW_DOM[c.dom].concat((FOLLOW.spark || FOLLOW.wond || []).slice(0, 2)) : FOLLOW[c.type] || FOLLOW.imag || []).slice();
  let h = hashStr(c.id || c.text); const out = [];
  while (pool.length && out.length < 3) { out.push(pool.splice(h % pool.length, 1)[0]); h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; }
  return out;
}
const NUDGES = Object.assign({spark:['Get curious with them. Don’t lecture.', 'Ask: how could we find out?', 'Watch their face. Did it light up?'], qcheck:['Celebrate the effort, not the result.', 'Ask: what surprised you?']}, window.TT_NUDGES || {});
TYPES.riddle = 'Riddle round'; NUDGES.riddle = ['Let them guess after every clue.', 'Stuck? Give your own extra hint.', 'No wrong answers. Ask: why did you guess that?'];
NUDGES.rturn = ['Guess out loud, even silly guesses.', 'Ask for one more clue if you need it.', 'Tell them what made their clues good.'];
const QUESTS = window.TT_QUESTS || [], SKILLS = window.TT_SKILLS || {}, STAGES = window.TT_STAGES || {};
const STAGECOL = {explore:'#5874a3', try:'#a97c1c', make:'#bf6b58', teach:'#5b8569'};
const TCOL = {warm:'#e88a00',imag:'#3d7bfd',refl:'#e8434a',story:'#159e8f',game:'#e0479b',askp:'#7a4fe0',find:'#2f9a5e',gold:'#b07c00',close:'#6d5a78',teach:'#0e7490',wond:'#4f46e5',wcheck:'#4f46e5',spark:'#d9480f',qcheck:'#2f9a5e',riddle:'#7a4fe0'};
const KCOLS = ['#ff5a5f','#3d7bfd','#2f9a5e','#e88a00','#7a4fe0','#e0479b'];
const MOODS = [['lit','Lit up','#ffc23d'],['happy','Happy','#3fa66b'],['ok','Okay','#9db4c0'],['quiet','Quiet','#7a6a86'],['upset','Upset','#e8434a']];
const TOPICS = ['Friends','School','Family','Feelings','Worries','Dreams','Animals','Nature','Space','Science','Building','Art','Music','Books','Numbers','Sports','Games','Cooking','Funny','Fairness'];
const TOPIC_DOM = window.TT_TOPIC_DOMAIN || {};
const HOW = ['Looked it up','Library book','Experiment','Asked someone','Went to see it','Asked Claude'];
const BANDN = {s:'Ages 3–5', m:'Ages 6–8', l:'Ages 9–11'};
const COLS = ['kids','sessions','notes','memories','priv','wonders','quests','reports'];

const S = {kids:{}, sessions:{}, notes:{}, memories:{}, priv:{}, wonders:{}, quests:{}, reports:{}, settings:{parents:['Dad','Mom']}};
let db = null, uid = null, mode = 'local', tts = null, dict = null, ai = null, reached = false, view = {name:'home'};
let leader = lsGet('tt_leader', 'Dad'), readAloud = lsGet('tt_read', true);

/* ======================= storage ======================= */
function loadLocal() { const st = lsGet('tt_store', null); if (st) { for (const c of COLS) S[c] = st[c] || {}; if (st.settings) S.settings = st.settings; } }
function persistLocal() { if (mode !== 'local') return; const o = {settings:S.settings}; for (const c of COLS) o[c] = S[c]; lsSet('tt_store', o); }
function ref(col, id) {
  if (col === 'priv') return db.collection('data/users/' + uid).doc(id);
  if (col === 'settings') return db.doc('family/settings');
  return db.collection(col).doc(id);
}
async function save(col, id, obj) {
  if (col === 'settings') S.settings = obj; else S[col][id] = obj;
  rerender();
  if (mode === 'sb') return sbSave(col, id, obj);
  if (mode !== 'db') return persistLocal();
  if (col === 'priv' && !uid) return;
  try { await ref(col, id).set(obj); }
  catch (e) { toast(e && e.code === 'quota_exceeded' ? 'Storage is full. Delete some old notes.' : 'Could not save. Check your connection.'); }
}
async function remove(col, id) {
  delete S[col][id]; rerender();
  if (mode === 'sb') { const {error} = await sb.from('items').delete().match({family_id:fam.id, col, id}); if (error) toast('Could not delete. Try again.'); return; }
  if (mode !== 'db') return persistLocal();
  try { await ref(col, id).delete(); } catch (e) { toast('Could not delete. Try again.'); }
}
function subscribe() {
  const timer = setTimeout(() => { if (!reached) setStatus('Can’t reach your saved data yet.'); }, 10000);
  for (const col of COLS.filter(c => c !== 'priv')) {
    db.collection(col).onSnapshot(snap => {
      S[col] = {}; snap.docs.forEach(d => { S[col][d.id] = d.data(); });
      if (!snap.metadata.fromCache && !reached) { reached = true; clearTimeout(timer); }
      rerender();
    }, () => { reached = true; clearTimeout(timer); setStatus('Lost the connection to saved data.'); });
  }
  if (uid) db.collection('data/users/' + uid).onSnapshot(snap => { S.priv = {}; snap.docs.forEach(d => { S.priv[d.id] = d.data(); }); rerender(); }, () => {});
  db.doc('family/settings').onSnapshot(s => { if (s.exists) { S.settings = s.data(); paintLeader(); rerender(); } }, () => {});
}

/* ======================= helpers ======================= */
function ageOf(k) { if (!k || !k.born) return 6; const [y, m] = k.born.split('-').map(Number); const n = new Date(); let a = n.getFullYear() - y; if (n.getMonth() + 1 < m) a--; return Math.max(0, a); }
function autoBand(k) { const a = ageOf(k); return a < 6 ? 's' : a < 9 ? 'm' : 'l'; }
function bandOf(k) { return ['s','m','l'].includes(k && k.band) ? k.band : autoBand(k); }
function bandsFor(k) { const b = bandOf(k); return k && k.mixOlder && b !== 'l' ? [b, b === 's' ? 'm' : 'l'] : [b]; }
function list(col, kidId) { return Object.entries(S[col]).map(([id, v]) => ({...v, id})).filter(v => !kidId || v.kid === kidId); }
function kidSessions(id) { return list('sessions', id).sort((a, b) => b.at - a.at); }
function autoLevel(k) { const base = {s:3, m:2, l:1}[bandOf(k)]; return Math.max(1, base - Math.floor(kidSessions(k.id).length / 20)); }
function levelOf(k) { return [1,2,3].includes(k.sparkle) ? k.sparkle : autoLevel(k); }
function startOfDay(ts) { const d = new Date(ts); d.setHours(0,0,0,0); return d.getTime(); }
function ago(ts) { if (!ts) return 'never yet'; const d = Math.round((startOfDay(Date.now()) - startOfDay(ts)) / DAY); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; }
function dateStr(ts) { return new Date(ts).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'}); }
function monthKey(ts) { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function parents() { const p = (S.settings && S.settings.parents) || ['Dad','Mom']; return [p[0] || 'Dad', p[1] || 'Mom']; }
function visibleNotes(kidId) {
  const shared = list('notes', kidId).map(n => ({...n, col:'notes'}));
  const mine = list('priv', kidId).filter(n => n.kind === 'note' && n.by === leader).map(n => ({...n, col:'priv'}));
  return shared.concat(mine).sort((a, b) => b.at - a.at);
}
function activeQuest(kidId) { return list('quests', kidId).filter(q => q.status === 'active').sort((a, b) => b.at - a.at)[0] || null; }
function openWonders(id) { return list('wonders', id).filter(w => w.status !== 'found').sort((a, b) => b.at - a.at); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => { t.style.display = 'none'; }, 3200); }
function setStatus(msg) { view.status = msg; const s = $('#syncline'); if (s) s.textContent = msg; }
function shuffle(a) { return a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]); }

/* ======================= passion engine ======================= */
// Every signal adds weight to an interest area, fading with a 45-day half-life.
function scores(kidId) {
  const now = Date.now(), out = {};
  DOMAINS.forEach(d => { out[d.id] = {id:d.id, name:d.name, score:0, recent:0, prior:0, tries:0, lit:0, evidence:[]}; });
  const add = (dom, w, at, ev) => { const o = out[dom]; if (!o) return; const age = (now - at) / DAY;
    o.score += w * Math.pow(0.5, age / 45); if (age <= 30) o.recent += w; else if (age <= 60) o.prior += w; if (ev && o.evidence.length < 6) o.evidence.push(ev); };
  kidSessions(kidId).forEach(s => (s.cards || []).forEach(c => {
    if (typeof c !== 'object' || !c.dom) return;
    const sp = c.spark ? 1 : 0.5; out[c.dom] && out[c.dom].tries++;
    if (c.react === 'lit') { add(c.dom, 3 * sp, s.at, 'Lit up at: ' + (c.text || '')); out[c.dom] && out[c.dom].lit++; }
    else if (c.react === 'into') add(c.dom, 1.5 * sp, s.at);
    else if (c.react === 'meh') add(c.dom, -1 * sp, s.at);
    if (c.more) add(c.dom, 0.75 * c.more * sp, s.at, c.more >= 2 ? 'Asked for more about: ' + (c.text || '') : null);
    if (c.secs > 180) add(c.dom, 1, s.at, 'Talked for ' + Math.round(c.secs / 60) + ' min about: ' + (c.text || ''));
  }));
  list('wonders', kidId).forEach(w => (w.doms || classify(w.text)).slice(0, 2).forEach(d => add(d, 2, w.at, 'Wondered: ' + w.text)));
  visibleNotes(kidId).filter(n => n.col === 'notes').forEach(n => {
    const ds = new Set((n.topics || []).map(t => TOPIC_DOM[t]).filter(Boolean).concat(classify((n.topics || []).join(' ') + ' ' + (n.text || '')).slice(0, 2)));
    ds.forEach(d => add(d, 1.5, n.at, n.text ? 'Note: ' + n.text.slice(0, 90) : null));
    (n.seeds || []).forEach(d => add(d, 3, n.at, 'Parent said they already love this'));
  });
  list('memories', kidId).forEach(m => classify(m.prompt + ' ' + m.answer).slice(0, 1).forEach(d => add(d, 1, m.at, 'Memory: ' + m.answer)));
  list('quests', kidId).forEach(q => { add(q.domain, 2, q.at, 'Chose the quest ' + q.title);
    (q.steps || []).forEach(st => { if (st.done) add(q.domain, 1, st.doneAt || q.at); });
    if (q.status === 'done') add(q.domain, 4, q.doneAt || q.at, 'Finished the quest ' + q.title); });
  const arr = Object.values(out).map(o => ({...o, score:Math.max(0, o.score), rising:o.recent - o.prior >= 2 && o.recent >= 3}));
  return arr.sort((a, b) => b.score - a.score);
}
function sparksOf(kidId) {
  const sc = scores(kidId);
  return {all:sc, top:sc.filter(s => s.score >= 3).slice(0, 3), rising:sc.filter(s => s.rising).slice(0, 3), fresh:sc.filter(s => s.tries < 2 && s.score < 1)};
}
function skillCounts(kidId, since) {
  const c = {}; list('quests', kidId).forEach(q => (q.steps || []).forEach(st => { if (st.done && (st.doneAt || 0) >= since) (st.skills || []).forEach(s => { c[s] = (c[s] || 0) + 1; }); })); return c;
}

/* ======================= buddies ======================= */
const BUDDIES = window.TT_BUDDIES || {}, BUDDY_ORDER = window.TT_BUDDY_ORDER || ['bear'];
function buddyOf(k) { if (k && BUDDIES[k.buddy]) return k.buddy; const i = kidsSorted().findIndex(x => k && x.id === k.id); return BUDDY_ORDER[(i < 0 ? 0 : i) % BUDDY_ORDER.length]; }
function buddyName(k) { return (BUDDIES[buddyOf(k)] || {}).name || 'Buddy'; }
function curBuddy() { const k = T ? T.kid : Q ? {...S.kids[Q.kid], id:Q.kid} : null; return k ? buddyOf(k) : 'bear'; }
function pipSVG(level, leaves, mood) { return window.buddySVG ? window.buddySVG(curBuddy(), mood, 'pip b' + level) : ''; }
function avatar(k, size) { const id = buddyOf(k), b = BUDDIES[id] || {};
  return `<div class="av" style="background:${b.tint || '#f6ead9'};border-color:${b.ring || '#e2c9a6'}${size ? `;width:${size}px;height:${size}px` : ''}">${window.buddySVG ? window.buddySVG(id, 'happy', 'avsvg') : ''}</div>`; }
const PAL = window.TT_PAL || {}, TYPE_LOOK = window.TT_TYPE_LOOK || {}, DOM_LOOK = window.TT_DOM_LOOK || {}, ICONS = window.TT_ICONS || {};
function lookOf(c) { const l = (c.spark && DOM_LOOK[c.dom]) || TYPE_LOOK[c.type] || ['powder','star']; return {pal:PAL[l[0]] || PAL.powder || {}, icon:ICONS[l[1]] || ''}; }
function cardVars(c) { const p = lookOf(c).pal; return `--cbg:${p.bg};--cline:${p.line};--cink:${p.ink}`; }
function chip(c, label) { return `<span class="ctype">${lookOf(c).icon}<span>${label}</span></span>`; }

/* ======================= home ======================= */
function paintLeader() {
  { const lg = $('#logo'); if (lg && window.buddySVG && !lg.innerHTML) lg.innerHTML = window.buddySVG('bear'); }
  const [a, b] = parents(); if (![a, b].includes(leader)) leader = a;
  $('#leaderSeg').innerHTML = [a, b].map(p => `<button data-act="leader" data-v="${esc(p)}" aria-pressed="${p === leader}">${esc(p)}</button>`).join('');
}
function rerender() { if (view.name === 'home') renderHome(); else if (view.name === 'profile') renderProfile(view.kid, view.tab); else if (view.name === 'board' && !dlg.open && Q && Q.mode !== 'choose') renderBoard(); }
function syncText() { if (mode === 'sb' && fam) return view.status || `Synced for ${fam.name}. Family code ${fam.invite_code}.`; return view.status || (mode === 'db' ? 'Saved to your shared Talk Time. Share this page with your partner so you both see the same kids, notes and quests.' : 'Not signed in. Saved on this phone only.'); }
function wireKidRow() {
  const r = $('#kidRow'), d = $('#kidDots'); if (!r || !d) return;
  const sync = () => {
    const fits = r.scrollWidth <= r.clientWidth + 2; d.hidden = fits; r.classList.toggle('fits', fits);
    let best = 0, bd = 1e9; [...r.children].forEach((c, i) => { const dist = Math.abs(c.offsetLeft - r.offsetLeft - r.scrollLeft); if (dist < bd) { bd = dist; best = i; } });
    if (r.scrollLeft + r.clientWidth >= r.scrollWidth - 4) best = r.children.length - 1;
    d.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-current', i === best));
  };
  r.addEventListener('scroll', () => requestAnimationFrame(sync), {passive:true}); window.addEventListener('resize', sync); sync();
}
function kidsSorted() { return list('kids').sort((a, b) => (a.created || 0) - (b.created || 0)); }
function renderHome() {
  view = {name:'home', status:view.status};
  const kids = kidsSorted();
  let h = `<p class="status" id="syncline">${esc(syncText())}</p>${mode === 'local' && !window.claude && !view.status ? `<p class="status" style="margin-top:-6px"><button class="linkbtn" data-act="gosignin">Sign in or join your partner</button></p>` : ''}`;
  if (mode === 'sb' && localHasData() && !lsGet('tt_moved', false)) h += `<div class="handoff" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:200px"><strong>This device has Talk Time data saved before you signed in.</strong> Move it into your family so it syncs everywhere?</span><button class="btn" data-act="movelocal">Move it</button><button class="btn ghost sm" data-act="dismissmove">Not now</button></div>`;
  if (!kids.length) {
    h += `<section class="hero"><div><h2>Find what lights them up.</h2><p>Fifteen minutes a day of real talk, built to discover your kid’s passions and grow them into learning.</p>
      <ul><li><strong>Talk time:</strong> one card at a time, read aloud, then the screen dims so you can just talk.</li><li><strong>Passion map:</strong> every card, wonder, note and quest feeds a map of what they love, across 12 areas.</li><li><strong>Spark Quests:</strong> week-long mini-projects with reading, math and making built in. They pick, you guide.</li><li><strong>Wonders:</strong> questions you can’t answer get saved and explored together.</li></ul>
      <button class="btn" data-act="addkid" style="font-size:20px;padding:14px 26px">Add your first kid</button></div><div>${pipSVG(3, 3)}</div></section>`;
  } else {
    const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    const open = lsGet('tt_howopen', false), names = kids.map(k => k.name);
    const who = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' or ' + names[names.length - 1];
    h += `<section class="hero welcome"><div class="wtext"><p class="hi">${greet}, ${esc(leader)}!</p><h2>Who’s talking tonight?</h2>
      <p>Fifteen minutes of real talk with ${esc(who)}. Flip a card, listen, and see what lights them up.</p>
<button class="howlink" data-act="howto" aria-expanded="${open}">How it works <span class="chev" aria-hidden="true">›</span></button></div>
      <div class="wbud">${window.buddySVG ? window.buddySVG('bear', 'happy', 'pip b2') : ''}</div>
      ${open ? `<div class="howgrid">${[['powder','cloud','Talk time','One card at a time, read aloud. Then the screen dims so you can just talk.'],['lavender','question','Riddle round','Three guessing games in the middle of every talk.'],['sage','leaf','Passion map','Reactions, wonders, notes and quests show what each kid loves.'],['butter','flag','Spark Quests','Week-long projects with reading, math and making. They pick, you guide.'],['blush','star','Wonders','Questions nobody can answer get saved and explored together.']].map(([pal, ic, t, d]) => `<div class="ltile" style="--cbg:${PAL[pal].bg};--cline:${PAL[pal].line};--cink:${PAL[pal].ink}"><span class="lico">${ICONS[ic] || ICONS.star || ''}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>` : ''}</section>`;
    const many = kids.length > 1;
    h += `<div class="kids${many ? ' many' : ''}" id="kidRow">` + kids.map(k => {
      const last = kidSessions(k.id)[0], sp = sparksOf(k.id), q = activeQuest(k.id);
      const top = sp.top[0], rise = sp.rising[0];
      const qd = q ? (q.steps || []).filter(s => s.done).length : 0;
      return `<article class="kid" style="--kc:${(BUDDIES[buddyOf(k)] || {}).ring || '#e6dccb'}"><div class="who">${avatar(k)}<div style="flex:1"><h2>${esc(k.name)}</h2><div class="meta">Age ${ageOf(k)} · last talk ${esc(ago(last && last.at))}</div></div></div>
        <div class="kstat"><div><small>Top spark</small><b>${esc(top ? top.name : 'Still exploring')}</b>${rise ? `<small>Rising: ${esc(rise.name)}</small>` : ''}</div><div><small>Quest</small><b>${q ? esc(q.title) : 'None yet'}</b>${q ? `<small>${qd} of ${(q.steps || []).length} steps done</small>` : ''}</div></div>
        <button class="btn go" data-act="start" data-id="${esc(k.id)}">Start talk time</button>
        <div class="row"><button class="btn ghost" data-act="board" data-id="${esc(k.id)}">Quest board</button><button class="btn ghost" data-act="profile" data-id="${esc(k.id)}">Dashboard</button><button class="btn ghost" data-act="kidset" data-id="${esc(k.id)}" aria-label="${esc(k.name)}'s settings">Settings</button></div></article>`;
    }).join('') + `</div>${many ? `<div class="kdots" id="kidDots">${kids.map((k, i) => `<button data-act="kidgo" data-v="${i}" aria-label="Show ${esc(k.name)}" aria-current="${i === 0}"></button>`).join('')}</div>` : ''}<button class="add addsm" data-act="addkid">+ Add a kid</button>`;
  }
  $('#app').innerHTML = h;
  wireKidRow();
}

/* ======================= profile ======================= */
const TABS = [['dash','Overview'],['map','Passions'],['quests','Quests'],['journal','Journal']];
function renderProfile(id, tab) {
  const k0 = S.kids[id]; if (!k0) { renderHome(); return; }
  tab = tab || 'dash'; if (['wonders','notes','memories'].includes(tab)) tab = 'journal';
  view = {name:'profile', kid:id, tab, status:view.status};
  const k = {...k0, id}, sess = kidSessions(id), notes = visibleNotes(id);
  if (tab === 'setup') {
    $('#app').innerHTML = `<div class="prof"><button class="back" data-act="home">‹ All kids</button>
    <div class="ph setph">${avatar(k, 64)}<div><h2>${esc(k.name)}’s settings</h2><div style="color:var(--mute)">Changes save right away.</div></div></div>` + tabSetup(k) + '</div>';
    return;
  }
  const other = notes.find(n => n.by !== leader && n.col === 'notes' && n.at > Date.now() - 7 * DAY);
  let h = `<div class="prof"><button class="back" data-act="home">‹ All kids</button>
  <div class="ph">${avatar(k, 84)}
  <div><h2>${esc(k.name)}</h2><div style="color:var(--mute)">Age ${ageOf(k)} · ${sess.length} talk${sess.length === 1 ? '' : 's'} · last ${esc(ago(sess[0] && sess[0].at))}</div></div></div>`;
  if (other && tab === 'map') h += `<div class="handoff"><strong>From ${esc(other.by)}, ${esc(ago(other.at))}:</strong> ${esc(other.text || (other.topics || []).join(', ') || 'Talked tonight.')}</div>`;
  h += `<nav class="tabs seg4" aria-label="Sections">${TABS.map(([t, l]) => `<button data-act="tab" data-v="${t}" data-id="${esc(id)}" aria-pressed="${t === tab}">${l}</button>`).join('')}</nav>`;
  h += ({dash:tabDash, map:tabMap, quests:tabQuests, journal:tabJournal}[tab] || tabDash)(k);
  $('#app').innerHTML = h + '</div>';
}
function tabJournal(k) {
  return `<div class="jsec">${tabNotes(k)}</div><h3 class="jhead">Wonders</h3><div class="jsec">${tabWonders(k)}</div><div class="jsec">${tabMemories(k)}</div>`;
}
function tabMap(k) {
  const sp = sparksOf(k.id), max = Math.max(1, ...sp.all.map(s => s.score));
  const sk = skillCounts(k.id, Date.now() - 30 * DAY), reps = list('reports', k.id).sort((a, b) => b.at - a.at);
  const explore = typeof k.explore === 'number' ? k.explore : 0.5;
  let h = `<div class="grid2"><section class="panel"><h3>Passion map</h3><p class="empty" style="margin-bottom:10px">How strongly each area is showing up, from reactions, long talks, wonders, notes and quests. Recent signals count most.</p><div class="map">` +
    sp.all.map(s => `<div class="row" title="${esc(s.name)}: score ${s.score.toFixed(1)}, ${s.tries} cards tried, lit up ${s.lit} times"><span>${esc(s.name)}${s.rising ? '<span class="up">rising</span>' : ''}</span>` +
      (s.tries < 1 && s.score < 0.5 ? `<div class="trk none"></div><span class="num">not tried yet</span>` : `<div class="trk"><i style="width:${Math.max(2, Math.round(s.score / max * 100))}%"></i></div><span class="num">${s.tries} card${s.tries === 1 ? '' : 's'}</span>`) + `</div>`).join('') + `</div></section>
    <div style="display:flex;flex-direction:column;gap:20px">
    <section class="panel"><h3>Sparks</h3>${sp.top.length || sp.rising.length ? `<div class="sparks">${sp.top.map(s => `<div class="spark"><small>Strong spark</small><b>${esc(s.name)}</b><small>${esc(s.evidence[0] || '')}</small></div>`).join('')}${sp.rising.filter(r => !sp.top.find(t => t.id === r.id)).map(s => `<div class="spark rise"><small>Rising this month</small><b>${esc(s.name)}</b></div>`).join('')}</div>` : '<p class="empty">Sparks appear after a few talks. Tap “lit up” when a card really lands.</p>'}
      ${sp.fresh.length ? `<p style="margin:14px 0 0"><strong>Not explored yet:</strong> ${sp.fresh.map(s => esc(s.name)).join(', ')}. Talk time will mix these in.</p>` : ''}</section>
    <section class="panel"><h3>Explore or follow?</h3><p style="margin:0 0 8px">How often talk time tries new areas versus going deeper into ${esc(k.name)}’s sparks.</p>
      <div class="slider"><span>Explore new</span><input type="range" min="0" max="100" step="10" value="${Math.round((1 - explore) * 100)}" data-act="explore" data-id="${esc(k.id)}" aria-label="Explore versus follow"><span>Follow sparks</span></div></section>
    <section class="panel"><h3>Learning this month</h3><p class="empty" style="margin-bottom:10px">Skills practiced in finished quest steps, last 30 days.</p>${Object.keys(sk).length ? `<div class="skills">${Object.entries(SKILLS).filter(([s]) => sk[s]).map(([s, l]) => `<div><b>${sk[s]}</b><small>${esc(l)}</small></div>`).join('')}</div>` : '<p class="empty">Start a Spark Quest from the Quest board. Each step practices reading, math or making.</p>'}</section>
    </div></div>
    <section style="margin-top:24px"><div class="ph"><h3 style="font-size:28px">Monthly passion report</h3><div class="acts">${ai ? `<button class="btn" data-act="report" data-id="${esc(k.id)}">${reps.find(r => r.month === monthKey(Date.now())) ? 'Refresh this month’s report' : 'Write this month’s report'}</button>` : ''}</div></div>
    ${reps.length ? reps.slice(0, 6).map(reportHTML).join('') : `<p class="empty">${ai ? 'Claude reads this month’s reactions, notes, wonders and quests (never private notes) and writes a short report for both of you.' : 'Reports need Claude, which isn’t available in this view.'}</p>`}</section>`;
  return h;
}
function reportHTML(r) {
  const d = r.data || {}, li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  return `<article class="report"><div class="nm" style="color:var(--mute);font-weight:800;font-size:14px">${esc(new Date(r.at).toLocaleDateString(undefined, {month:'long', year:'numeric'}))}</div><h3>${esc(d.headline || 'Passion report')}</h3>
  ${(d.sparks || []).length ? `<h4>What’s lighting them up</h4><ul>${(d.sparks || []).map(s => `<li><strong>${esc(s.area)}:</strong> ${esc(s.evidence)}</li>`).join('')}</ul>` : ''}
  ${d.emerging ? `<h4>Emerging</h4><p style="margin:0">${esc(d.emerging)}</p>` : ''}
  ${(d.try_next || []).length ? `<h4>Offer next</h4><ul>${li(d.try_next)}</ul>` : ''}${(d.explore_next || []).length ? `<h4>Worth exploring</h4><ul>${li(d.explore_next)}</ul>` : ''}${(d.conversations || []).length ? `<h4>Questions to ask at talk time</h4><ul>${li(d.conversations)}</ul>` : ''}</article>`;
}
function tabQuests(k) {
  const qs = list('quests', k.id).sort((a, b) => b.at - a.at), act = qs.filter(q => q.status === 'active'), done = qs.filter(q => q.status === 'done');
  let h = `<div class="ph"><p style="margin:0;max-width:60ch">Spark Quests turn an interest into a week of learning: explore it, try it, make something, then teach it back at talk time. ${esc(k.name)} picks the quest on the Quest board.</p><div class="acts"><button class="btn" data-act="board" data-id="${esc(k.id)}">Open Quest board</button></div></div>`;
  h += act.length ? act.map(q => questHTML(q, true)).join('') : `<p class="empty" style="margin-bottom:16px">No active quest.</p>`;
  if (done.length) h += `<h3 style="font-size:26px;margin:20px 0 10px">Finished (${done.length})</h3>` + done.map(q => questHTML(q, false)).join('');
  return h;
}
function questHTML(q, live) {
  const sk = new Set(); (q.steps || []).forEach(s => (s.skills || []).forEach(x => sk.add(x)));
  return `<article class="quest"><h3>${esc(q.title)}</h3><div class="qm">${esc(DOM[q.domain] ? DOM[q.domain].name : '')}${q.focus ? ' · about ' + esc(q.focus) : ''} · ${[...sk].map(s => esc(SKILLS[s] || s)).join(', ')} · started ${esc(ago(q.at))}${q.ai ? ' · made with Claude' : ''}</div>
  ${(q.steps || []).map((s, i) => `<div class="step ${s.done ? 'done' : ''}"><button class="ck" data-act="qstep" data-id="${esc(q.id)}" data-v="${i}" aria-label="${s.done ? 'Mark not done' : 'Mark done'}" ${live ? '' : 'disabled'}>${s.done ? '✓' : ''}</button><div><div class="st">${esc(STAGES[s.stage] || s.stage)} · ${(s.skills || []).map(x => esc(SKILLS[x] || x)).join(', ')}</div><p>${esc(s.kid)}</p><p class="tip">Grown-up tip: ${esc(s.tip || '')}</p>${s.note ? `<p class="tip">Note: ${esc(s.note)}</p>` : ''}</div></div>`).join('')}
  ${live ? `<div class="acts" style="justify-content:flex-start;margin-top:10px"><button class="btn ghost sm" data-act="qdrop" data-id="${esc(q.id)}">Stop this quest</button></div>` : ''}</article>`;
}
function tabWonders(k) {
  const all = list('wonders', k.id), open = all.filter(w => w.status !== 'found').sort((a, b) => b.at - a.at), found = all.filter(w => w.status === 'found').sort((a, b) => (b.foundAt || 0) - (a.foundAt || 0));
  let h = `<div class="ph"><p style="margin:0;max-width:60ch">Questions from talk time to explore together. ${ai ? 'Tap “Find out with Claude” for a kid-level answer, a try-it-yourself activity and a next question.' : 'Look it up, find a book or try an experiment.'}</p><div class="acts"><button class="btn" data-act="wonder" data-id="${esc(k.id)}">+ Add a wonder</button></div></div><div class="grid2"><section class="panel"><h3>Still wondering (${open.length})</h3>`;
  h += open.length ? open.map(w => `<div class="mem"><q>${esc(w.text)}</q><small>Wondered ${esc(ago(w.at))}</small><div class="acts" style="justify-content:flex-start;margin-top:8px">${ai ? `<button class="btn sm" data-act="askai" data-id="${esc(w.id)}">Find out with Claude</button>` : ''}<button class="btn ghost sm" data-act="found" data-id="${esc(w.id)}">We found out!</button><button class="btn ghost sm" data-act="delwonder" data-id="${esc(w.id)}">Remove</button></div></div>`).join('') : '<p class="empty">No open wonders. Tap “Save a wonder” during talk time when a question stumps you both.</p>';
  h += `</section><section class="panel"><h3>What we found out (${found.length})</h3>` + (found.length ? found.map(w => `<div class="note"><div class="nm">${esc(w.how || 'Found out')} · ${esc(dateStr(w.foundAt || w.at))}</div><strong>${esc(w.text)}</strong>${w.found ? `<div>${esc(w.found)}</div>` : ''}</div>`).join('') : '<p class="empty">Answers you discover together collect here.</p>') + `</section></div>`;
  return h;
}
function tabNotes(k) {
  const notes = visibleNotes(k.id), moodMap = Object.fromEntries(MOODS.map(m => [m[0], m]));
  return `<div class="grid2"><section class="panel"><h3>Notes</h3>${notes.length ? notes.slice(0, 40).map(n => `<div class="note"><div class="nm">${esc(dateStr(n.at))} · ${esc(n.by || '')}${moodMap[n.mood] ? ' · ' + esc(moodMap[n.mood][1]) : ''}</div>${n.text ? `<div>${esc(n.text)}</div>` : ''}<div>${n.col === 'priv' ? '<span class="tag priv">Private to you</span>' : ''}${(n.topics || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>`).join('') : '<p class="empty">After each talk you’ll get a one-minute note. They collect here for both of you.</p>'}</section>
  <section class="panel"><h3>Mood after talk time</h3>${notes.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${notes.slice(0, 30).reverse().map(n => { const m = moodMap[n.mood]; return m ? `<b title="${esc(m[1] + ', ' + dateStr(n.at))}" style="width:22px;height:22px;border-radius:50%;background:${m[2]}"></b>` : ''; }).join('')}</div><p class="empty" style="font-size:14px;margin-top:6px">Oldest to newest. ${MOODS.map(m => `<span style="color:${m[2]}">●</span> ${m[1]}`).join(' ')}</p>` : '<p class="empty">No notes yet.</p>'}</section></div>`;
}
function tabMemories(k) {
  const mems = list('memories', k.id).sort((a, b) => b.at - a.at);
  return `<section class="panel"><h3>Memory book</h3>${mems.length ? mems.map(m => `<div class="mem"><small>${esc(m.prompt || '')}</small><q>${esc(m.answer || '')}</q><small>${esc(dateStr(m.at))} · age ${esc(m.age ?? '')}</small></div>`).join('') : '<p class="empty">Tap “Save to memory book” during talk time to keep a great answer.</p>'}</section>`;
}
function tabSetup(k) {
  const lvl = levelOf(k), cur = [1,2,3].includes(k.sparkle) ? k.sparkle : 'auto', band = ['s','m','l'].includes(k.band) ? k.band : 'auto';
  const off = new Set(k.topicsOff || []), depth = typeof k.depth === 'number' ? k.depth : 0.5;
  const seg = (act, items, curV) => `<div class="dial">${items.map(([v, l]) => `<button class="btn ghost sm" data-act="${act}" data-id="${esc(k.id)}" data-v="${v}" aria-pressed="${curV === v}">${l}</button>`).join('')}</div>`;
  return `<div class="grid2">
  <section class="panel"><h3>Card level</h3><p style="margin:0 0 10px">${esc(k.name)} is ${ageOf(k)}, so cards are picked for <strong>${esc(BANDN[autoBand(k)])}</strong> unless you choose a level.</p>
    ${seg('setband', [['auto','Automatic'],['s','Ages 3–5'],['m','Ages 6–8'],['l','Ages 9–11']], band)}
    ${bandOf(k) !== 'l' ? `<label class="chk" style="margin-top:14px"><input type="checkbox" data-act="mixolder" data-id="${esc(k.id)}" ${k.mixOlder ? 'checked' : ''}> Also mix in some older-kid cards</label>` : ''}</section>
  <section class="panel"><h3>Silly or deep?</h3><p style="margin:0 0 6px">How light or thoughtful the questions are.</p>
    <div class="slider"><span>Silly</span><input type="range" min="0" max="100" step="10" value="${Math.round(depth * 100)}" data-act="depth" data-id="${esc(k.id)}" aria-label="Silly to deep"><span>Deep</span></div>
    <p class="empty" style="font-size:14px;margin-top:4px">Silly: more would-you-rathers and games. Deep: more real talk and golden questions.</p></section>
  <section class="panel"><h3>Topics</h3><p style="margin:0 0 10px">Tap to turn a topic off. Turned-off topics won’t come up, except when nothing else fits.</p>
    <div class="chips topics">${CATS.map(c => `<button data-act="topic" data-id="${esc(k.id)}" data-v="${c.id}" aria-pressed="${!off.has(c.id)}">${off.has(c.id) ? '' : '✓ '}${esc(c.name)}</button>`).join('')}</div></section>
  <section class="panel"><h3>Celebrations</h3><p style="margin:0 0 10px">How much fun stuff shows up during a talk: the buddy, sounds and confetti. Lots of it helps a new habit stick. Less of it keeps the focus on talking.</p>
    ${seg('sparkle', [['auto','Automatic'],[3,'Lots'],[2,'Some'],[1,'A little']], cur)}
    <p class="sparknow"><strong>${esc(k.name)} gets: ${['','A little','Some','Lots'][lvl]}.</strong> ${['','Hardly any effects. A little confetti for riddle answers and golden cards.','The buddy and soft sounds. Confetti only for big moments like finishing.','The buddy on every card, chimes, and confetti all the way through.'][lvl]}</p>
    <p class="empty" style="font-size:14px;margin:6px 0 0">${cur === 'auto' ? (() => { const n = kidSessions(k.id).length, left = 20 - (n % 20); return lvl > 1 ? `Automatic starts with more for little kids and less for older kids, then tones down as talk time becomes a habit. It steps down in ${left} more talk${left === 1 ? '' : 's'}.` : 'Automatic starts with more for little kids and less for older kids, then tones down as talk time becomes a habit.'; })() : 'You picked this, so it stays the same. Choose Automatic to let it tone down over time.'}</p></section>
  <section class="panel"><h3>${esc(k.name)}</h3><p style="margin:0 0 12px">Age ${ageOf(k)} · ${esc(BANDN[bandOf(k)])} cards${k.mixOlder ? ' plus some older ones' : ''}.</p><div class="acts" style="justify-content:flex-start"><button class="btn ghost" data-act="editkid" data-id="${esc(k.id)}">Edit</button><button class="btn ghost" data-act="delkid" data-id="${esc(k.id)}">Remove</button></div></section></div>`;
}
function sessMinutes(s) { return (s.cards || []).reduce((t, c) => t + (typeof c === 'object' && c.secs ? Math.min(c.secs, 1800) : 0), 0) / 60; }
function cardTags(c) { if (typeof c !== 'object') { const x = CARDS.find(y => y.id === c); return x ? x.tags : []; } if (c.tags) return c.tags; const x = CARDS.find(y => y.id === c.id); return x ? x.tags : []; }
function tabDash(k) {
  const all = kidSessions(k.id), since = Date.now() - 30 * DAY, month = all.filter(s => s.at >= since);
  const mins = month.reduce((t, s) => t + sessMinutes(s), 0), more = month.reduce((t, s) => t + (s.cards || []).reduce((u, c) => u + (c.more || 0), 0), 0);
  const tile = (v, l) => `<div class="tile2"><b>${v}</b><small>${l}</small></div>`;
  let h = `<div class="tiles2">${tile(month.length, 'talks in the last 30 days')}${tile(Math.round(mins), 'minutes talked')}${tile(month.length ? Math.round(mins / month.length) : 0, 'minutes per talk')}${tile(more, '“Tell me more” follow-ups')}</div>`;
  // calendar: last 5 weeks
  const days = {}; all.forEach(s => { const d = startOfDay(s.at); days[d] = (days[d] || 0) + sessMinutes(s) + 0.01; });
  const today = startOfDay(Date.now()), start = new Date(today); start.setDate(start.getDate() - start.getDay() - 28);
  let cal = '';
  for (let i = 0; i < 35; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const t = d.getTime(), m = days[t], fut = t > today;
    cal += `<span class="cd ${m ? 'on' : ''} ${t === today ? 'today' : ''} ${fut ? 'fut' : ''}" title="${esc(d.toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'}) + (m ? ' · talked ' + Math.max(1, Math.round(m)) + ' min' : ''))}">${d.getDate()}</span>`; }
  h += `<div class="grid2" style="margin-top:20px"><section class="panel"><h3>Talk nights</h3><div class="cal">${['S','M','T','W','T','F','S'].map(x => `<span class="cw">${x}</span>`).join('')}${cal}</div><p class="empty" style="font-size:14px;margin-top:8px">Filled days are nights you talked. No streaks to keep, just a picture of your rhythm.</p></section>`;
  // topic mix
  const mix = {}; month.forEach(s => (s.cards || []).forEach(c => cardTags(c).forEach(t => { mix[t] = (mix[t] || 0) + 1; })));
  const mx = Math.max(1, ...Object.values(mix));
  h += `<section class="panel"><h3>What you talked about</h3>${Object.keys(mix).length ? `<div class="map">${CATS.filter(c => mix[c.id]).sort((x, y) => mix[y.id] - mix[x.id]).map(c => `<div class="row"><span>${esc(c.name)}</span><div class="trk"><i style="width:${Math.round(mix[c.id] / mx * 100)}%"></i></div><span class="num">${mix[c.id]} card${mix[c.id] === 1 ? '' : 's'}</span></div>`).join('')}</div><p class="empty" style="font-size:14px;margin-top:6px">Last 30 days. Change the mix in Settings.</p>` : '<p class="empty">Your topic mix shows up after a few talks.</p>'}</section>`;
  // liked / not for us
  const votes = Object.entries(k.votes || {}), find = id => CARDS.find(c => c.id === id);
  const ups = votes.filter(([, v]) => v === 'up').map(([id]) => find(id)).filter(Boolean), downs = votes.filter(([, v]) => v === 'down').map(([id]) => [id, find(id)]).filter(x => x[1]);
  h += `<section class="panel"><h3>Questions you liked (${ups.length})</h3>${ups.length ? `<ul class="qlist">${ups.slice(-10).reverse().map(c => `<li>${esc(c.text)}</li>`).join('')}</ul><p class="empty" style="font-size:14px">These can come back after a few weeks, and similar ones show up more.</p>` : '<p class="empty">Tap the thumbs up on a question during talk time to see more like it.</p>'}
    ${downs.length ? `<h3 style="margin-top:18px;font-size:20px">Not for us (${downs.length})</h3><ul class="qlist">${downs.slice(-10).reverse().map(([id, c]) => `<li>${esc(c.text)} <button class="btn ghost sm" data-act="unvote" data-id="${esc(id)}" data-k="${esc(k.id)}">Bring back</button></li>`).join('')}</ul>` : ''}</section>`;
  // mood + quest
  const notes = visibleNotes(k.id), moodMap = Object.fromEntries(MOODS.map(m => [m[0], m])), q = activeQuest(k.id);
  h += `<section class="panel"><h3>Mood after talks</h3>${notes.some(n => moodMap[n.mood]) ? `<div class="moods">${notes.slice(0, 20).reverse().map(n => { const m = moodMap[n.mood]; return m ? `<b title="${esc(m[1] + ', ' + dateStr(n.at))}" style="background:${m[2]}"></b>` : ''; }).join('')}</div><p class="empty" style="font-size:14px;margin-top:6px">Oldest to newest. ${MOODS.map(m => `<span style="color:${m[2]}">●</span> ${m[1]}`).join(' ')}</p>` : '<p class="empty">Pick a mood in the note after each talk.</p>'}
    <h3 style="margin-top:18px">Quest</h3>${q ? `<p style="margin:0"><strong>${esc(q.title)}</strong>: ${(q.steps || []).filter(s => s.done).length} of ${(q.steps || []).length} steps done</p>` : '<p class="empty">No quest yet. Open the Quest board to pick one.</p>'}</section>`;
  // recent talks
  h += `<section class="panel"><h3>Recent talks</h3>${all.length ? all.slice(0, 8).map(s => { const n = (s.cards || []).length, mo = (s.cards || []).reduce((u, c) => u + (c.more || 0), 0), lit = (s.cards || []).filter(c => c.react === 'lit').length;
      return `<div class="note"><div class="nm">${esc(dateStr(s.at))} · ${esc(s.by || '')}</div><div>${n} card${n === 1 ? '' : 's'} · ${Math.max(1, Math.round(sessMinutes(s)))} min${mo ? ` · ${mo} follow-up${mo === 1 ? '' : 's'}` : ''}${lit ? ` · ${lit} lit up` : ''}</div></div>`; }).join('') : '<p class="empty">No talks yet. Tap Start talk time.</p>'}</section></div>`;
  return h;
}

/* ======================= dialogs ======================= */
const dlg = $('#dlg');
function openDlg(html) { dlg.innerHTML = `<form class="dlg" method="dialog">${html}</form>`; try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
function closeDlg() { stopMic(); try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); } }
function kidForm(id) {
  const k = id ? {...S.kids[id], id} : {name:'', born:'', buddy:BUDDY_ORDER[Object.keys(S.kids).length % BUDDY_ORDER.length]};
  const cur = id ? buddyOf(k) : k.buddy;
  openDlg(`<h2>${id ? 'Edit ' + esc(k.name) : 'Add a kid'}</h2>
  <label class="f">Name<input type="text" id="kName" value="${esc(k.name)}" maxlength="30"></label>
  <label class="f">Birth month<input type="month" id="kBorn" value="${esc(k.born)}"></label>
  <div class="f" style="font-weight:800">Pick a buddy<div class="buddies">${BUDDY_ORDER.map(b => `<button type="button" data-act="swatch" data-v="${b}" aria-pressed="${b === cur}" style="--bt:${BUDDIES[b].tint};--br:${BUDDIES[b].ring}">${window.buddySVG(b, 'happy', 'avsvg')}<span>${esc(BUDDIES[b].name)}</span></button>`).join('')}</div></div>
  ${id ? '' : `<div class="f" style="font-weight:800">Already know some things they love? (optional)<div class="chips" id="seedC">${DOMAINS.map(d => `<button type="button" data-act="chip" data-v="${d.id}" aria-pressed="false">${esc(d.name)}</button>`).join('')}</div></div>`}
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Cancel</button><button type="button" class="btn" data-act="savekid" data-id="${esc(id || '')}">Save</button></div>`);
  dlg.dataset.color = cur;
}
function settingsForm() {
  const [a, b] = parents();
  const out = mode === 'local' && !!sb;
  openDlg(`<h2>${out ? 'Account' : 'Account &amp; settings'}</h2>
  ${mode === 'sb' && fam ? `<div class="panel" style="background:#f1f7ff;padding:16px"><p style="margin:0 0 6px"><strong>${esc(fam.name)}</strong> · signed in as ${esc(user && user.email || '')}</p><p style="margin:0 0 10px">Family code: <strong style="font-size:22px;letter-spacing:2px">${esc(fam.invite_code)}</strong></p><div class="acts" style="justify-content:flex-start"><button type="button" class="btn sm" data-act="shareinvite">Share invite link</button>${localHasData() ? '<button type="button" class="btn ghost sm" data-act="movelocal">Move this device’s data into the family</button>' : ''}<button type="button" class="btn ghost sm" data-act="signout">Sign out</button></div>
    ${myFams.length > 1 ? `<p style="margin:14px 0 6px;font-weight:700">Your families</p><div class="chips">${myFams.map(f => `<button type="button" data-act="switchfam" data-id="${esc(f.id)}" aria-pressed="${f.id === fam.id}">${esc(f.name)} · ${esc(f.invite_code)}</button>`).join('')}</div>` : ''}
    <p style="margin:14px 0 6px;font-weight:700">Join a family with a code</p><p class="empty" style="font-size:14px;margin:0 0 8px">Got a code from your partner? Enter it to see their kids, notes and quests.</p>
    <div class="joinrow"><input type="text" id="joinCode" maxlength="6" placeholder="ABC123" autocapitalize="characters" aria-label="Family code"><button type="button" class="btn sm" data-act="joinfam2">Join</button></div></div>` : ''}
  ${mode === 'local' && sb ? `<div class="panel" style="background:#f1f7ff;padding:16px"><p style="margin:0 0 10px"><strong>You’re not signed in.</strong> Sign in to save your talks and share them with your partner.</p><button type="button" class="btn sm" data-act="gosignin">Sign in</button></div>` : ''}
  ${out ? '' : `  <label class="f">First grown-up<input type="text" id="p1" value="${esc(a)}" maxlength="20"></label>
  <label class="f">Second grown-up<input type="text" id="p2" value="${esc(b)}" maxlength="20"></label>
  <label class="chk"><input type="checkbox" id="rd" ${readAloud ? 'checked' : ''}> Read cards and answers out loud</label>`}
  ${installHTML()}
  ${out ? '<div class="acts"><button type="button" class="btn ghost" data-act="close">Close</button></div>' : '<div class="acts"><button type="button" class="btn ghost" data-act="close">Cancel</button><button type="button" class="btn" data-act="savesettings">Save</button></div>'}`);
}
function confirmBox(msg, act, id, yes) { openDlg(`<h2>Are you sure?</h2><p>${esc(msg)}</p><div class="acts"><button type="button" class="btn ghost" data-act="close">Keep</button><button type="button" class="btn" data-act="${act}" data-id="${esc(id)}">${esc(yes || 'Remove')}</button></div>`); }
function wonderForm(kidId) {
  const k = S.kids[kidId]; if (!k) return;
  openDlg(`<h2>Save a wonder</h2><p class="empty">A question nobody could answer tonight. You’ll find out together later.</p>
  <label class="f">What is ${esc(k.name)} wondering?<textarea id="wonA" maxlength="300" placeholder="e.g. Why do snails have shells?"></textarea></label>${micHTML('wonA')}
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Cancel</button><button type="button" class="btn" data-act="savewonder" data-id="${esc(kidId)}">Save wonder</button></div>`);
}
function foundForm(wid) {
  const w = S.wonders[wid]; if (!w) return;
  openDlg(`<h2>We found out!</h2><p style="font:700 22px/1.25 var(--fb);margin:0">${esc(w.text)}</p>
  <div class="f" style="font-weight:800">How?<div class="chips" id="howC">${HOW.map(h => `<button type="button" data-act="chip" data-one="1" data-v="${esc(h)}" aria-pressed="false">${esc(h)}</button>`).join('')}</div></div>
  <label class="f">What did you find out?<textarea id="foundT" maxlength="600"></textarea></label>${micHTML('foundT')}
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Cancel</button><button type="button" class="btn" data-act="savefound" data-id="${esc(wid)}">Save</button></div>`);
}
function memoryForm() {
  const c = T.deck[T.i];
  openDlg(`<h2>Save to ${esc(T.kid.name)}’s memory book</h2><p class="empty">${esc(c.text)}</p>
  <label class="f">What did ${esc(T.kid.name)} say?<textarea id="memA" maxlength="600" placeholder="In their words, as close as you can"></textarea></label>${micHTML('memA')}
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Cancel</button><button type="button" class="btn" data-act="savemem">Save</button></div>`);
}
function noteForm(kidId) {
  const k = S.kids[kidId]; if (!k) return;
  const custom = new Set(); visibleNotes(kidId).forEach(n => (n.topics || []).forEach(t => { if (!TOPICS.includes(t)) custom.add(t); }));
  const all = TOPICS.concat([...custom].slice(0, 12));
  openDlg(`<h2>How was talk time with ${esc(k.name)}?</h2>
  <div class="chips" id="moodC">${MOODS.map(m => `<button type="button" data-act="chip" data-one="1" data-v="${m[0]}" aria-pressed="false"><span style="color:${m[2]}">●</span> ${m[1]}</button>`).join('')}</div>
  <div class="f" style="font-weight:800">What came up?<div class="chips" id="topC">${all.map(t => `<button type="button" data-act="chip" data-v="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div></div>
  <label class="f">Add a topic or a name<input type="text" id="topNew" placeholder="e.g. Leo, volcanoes (comma separated)" maxlength="80"></label>
  <label class="f">Anything worth remembering?<textarea id="noteT" maxlength="1200" placeholder="What lit them up, what they kept coming back to, anything that worried them"></textarea></label>${micHTML('noteT')}
  <label class="chk"><input type="checkbox" id="privN"> Keep this between ${esc(k.name)} and me (only ${esc(leader)} sees it, never used in reports)</label>
  <div class="acts"><button type="button" class="btn ghost" data-act="skipnote">Skip</button><button type="button" class="btn" data-act="savenote" data-id="${esc(kidId)}">Save note</button></div>`);
}

/* ======================= voice ======================= */
/* Voice: Claude voices where offered, otherwise the most natural voice this device has */
const CLAUDE_VOICES = [['rounded','Rounded'],['buttery','Buttery'],['airy','Airy'],['glassy','Glassy']];
let voicePref = null, muted = lsGet('tt_muted', false);
function webVoices() { try { return ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : []; } catch (e) { return []; } }
function rankVoice(v) {
  const n = v.name; let s = 0;
  if (/novelty|compact|eloquence|espeak|fred|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/i.test(n)) s -= 200;
  if (/natural|neural/i.test(n)) s += 60; if (/online/i.test(n)) s += 20;
  if (/premium/i.test(n)) s += 55; if (/enhanced/i.test(n)) s += 45; if (/siri/i.test(n)) s += 40;
  if (/google/i.test(n)) s += 30;
  if (/\b(ava|zoe|samantha|allison|susan|evan|nathan|joelle|noelle|jenny|aria|michelle|emma|serena|karen|moira|tessa|libby|sonia)\b/i.test(n)) s += 15;
  if (/en[-_]US/i.test(v.lang)) s += 6; else if (/en[-_](GB|AU|IE|CA)/i.test(v.lang)) s += 3;
  if (v.localService === false) s += 2;
  return s;
}
function rankedVoices() { return webVoices().filter(v => rankVoice(v) > -100).sort((a, b) => rankVoice(b) - rankVoice(a)); }
function pickWebVoice() {
  const vs = rankedVoices();
  if (voicePref && voicePref.kind === 'web') { const v = vs.find(x => x.name === voicePref.name); if (v) return v; }
  return vs[0] || null;
}
function useClaudeVoice() { return !!tts && (!voicePref || voicePref.kind === 'claude'); }
async function speakWeb(text) {
  if (!('speechSynthesis' in window)) return;
  try { if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); await new Promise(r => setTimeout(r, 150)); } } catch (e) {}
  try { await new Promise(res => { const u = new SpeechSynthesisUtterance(text), v = pickWebVoice();
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = 0.96; u.pitch = 1.05; u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 25000); }); } catch (e) {}
}
async function speak(text, force) {
  if ((!readAloud || muted) && !force) return;
  if (useClaudeVoice()) {
    try { await tts.speak(text, {rate:0.97, voice:(voicePref && voicePref.kind === 'claude') ? voicePref.name : 'rounded'}); return; }
    catch (e) { if (e && e.code === 'not_granted') tts = null; else return; }
  }
  await speakWeb(text);
}
try { if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { if (dlg.open && $('#voiceC')) paintVoices(); }; } catch (e) {}
function voiceChoices() {
  const out = [];
  if (tts) CLAUDE_VOICES.forEach(([id, l]) => out.push({kind:'claude', name:id, label:'Claude: ' + l}));
  rankedVoices().slice(0, 8).forEach(v => out.push({kind:'web', name:v.name, label:v.name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/Microsoft |Google /, '').trim() + (/premium|enhanced|natural|neural|siri/i.test(v.name) ? ' ✦' : '')}));
  return out;
}
function currentVoiceKey() { if (voicePref) return voicePref.kind + ':' + voicePref.name; if (tts) return 'claude:rounded'; const v = pickWebVoice(); return v ? 'web:' + v.name : ''; }
function paintVoices() {
  const el = $('#voiceC'); if (!el) return; const cur = el.dataset.sel || currentVoiceKey(), ch = voiceChoices();
  el.innerHTML = ch.length ? ch.map(c => `<button type="button" data-act="voice" data-k="${esc(c.kind)}" data-v="${esc(c.name)}" aria-pressed="${cur === c.kind + ':' + c.name}">${esc(c.label)}</button>`).join('') : '<span class="empty">This browser has no voices to choose from.</span>';
}
function stopSpeak() { try { tts && tts.stop(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
let micTarget = null, micBtn = null;
function webDictation() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null;
  let rec = null, onF = null, onS = null;
  return {
    start() { return new Promise((res, rej) => { try {
      rec = new R(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = false;
      rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal && onF) onF({text:e.results[i][0].transcript.trim()}); };
      rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') rej({code:'not_granted'}); };
      rec.onend = () => { onS && onS({state:'idle'}); };
      rec.start(); res(); } catch (err) { rej(err); } }); },
    stop() { try { rec && rec.stop(); } catch (e) {} return Promise.resolve(); },
    onFinal(f) { onF = f; }, onState(f) { onS = f; }
  };
}
function startMic(btn) {
  if (!dict) return;
  if (micBtn) { stopMic(); return; }
  micTarget = document.getElementById(btn.dataset.target); micBtn = btn;
  dict.start().catch(e => { stopMic(); if (e && e.code === 'not_granted') { dict = null; document.querySelectorAll('.mic').forEach(m => m.remove()); } });
  btn.classList.add('live'); btn.lastChild.textContent = ' Listening… tap when done';
}
function stopMic() { if (micBtn) { micBtn.classList.remove('live'); micBtn.lastChild.textContent = ' Tap to talk'; } micBtn = null; micTarget = null; try { dict && dict.stop().catch(() => {}); } catch (e) {} }
function micHTML(target) {
  return dict ? `<div class="talkhint"><button type="button" class="mic" data-act="mic" data-target="${target}"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="currentColor" stroke-width="2" fill="none"/></svg> Tap to talk</button><span>Faster than typing: tap, say it, tap again.</span></div>`
    : `<p class="talkhint"><span>Tip: tap the microphone on your keyboard to talk instead of typing.</span></p>`;
}

/* ======================= sound + confetti ======================= */
let actx = null;
function chime(level, gold) {
  if (level < 2 && !gold) return;
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const notes = gold ? [660, 880, 1320] : level === 3 ? [523, 784] : [660];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + i * .12; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + .02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + .6); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + .7); });
  } catch (e) {}
}
function confetti(n) { const c = $('#conf'), cols = ['#f2c96b','#ee9a8a','#8fbf9e','#93acd8','#b9a5e0'];
  c.innerHTML = Array.from({length:n}, (_, i) => `<i style="background:${cols[i % 5]};--x:${Math.round((Math.random() - .5) * 900)}px;--y:${Math.round((Math.random() - .7) * 600)}px"></i>`).join(''); setTimeout(() => { c.innerHTML = ''; }, 1400); }

/* ======================= talk time session ======================= */
let T = null;
function usedCards(kidId) { const u = new Set(), recentUp = Date.now() - 21 * DAY, votes = (S.kids[kidId] || {}).votes || {};
  kidSessions(kidId).forEach(s => (s.cards || []).forEach(c => { const id = typeof c === 'object' ? c.id : c; if (votes[id] === 'up' && s.at < recentUp) return; u.add(id); })); return u; }
function tagPrefs(k) {
  const p = {}, v = (k && k.votes) || {};
  for (const [id, val] of Object.entries(v)) { const c = CARDS.find(x => x.id === id); if (c) c.tags.forEach(t => { p[t] = (p[t] || 0) + (val === 'up' ? 1 : -1); }); }
  return p;
}
function pick(bands, filter, used, taken, k) {
  const votes = (k && k.votes) || {}, off = new Set((k && k.topicsOff) || []), dial = k && typeof k.depth === 'number' ? k.depth : 0.5, prefs = tagPrefs(k);
  const inBand = c => (Array.isArray(bands) ? bands : [bands]).some(b => c.bands.includes(b));
  let pool = CARDS.filter(c => inBand(c) && !taken.has(c.id) && filter(c) && votes[c.id] !== 'down');
  const allowed = pool.filter(c => !c.tags.length || c.tags.some(t => !off.has(t)));
  if (allowed.length) pool = allowed;
  const fresh = pool.filter(c => !used.has(c.id) || votes[c.id] === 'up'), from = fresh.length ? fresh : pool;
  if (!from.length) return null;
  const target = dial * 2, w = from.map(c => {
    let x = Math.exp(-Math.pow(c.depth - target, 2) / 1.2) + 0.15;
    const pref = c.tags.reduce((s, t) => s + (prefs[t] || 0), 0); x *= Math.max(0.3, Math.min(3, 1 + 0.2 * pref));
    if (votes[c.id] === 'up') x *= 1.5;
    return x;
  });
  let r = Math.random() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < from.length; i++) { r -= w[i]; if (r <= 0) return from[i]; }
  return from[from.length - 1];
}
function chooseSparkDomain(k) {
  const sp = sparksOf(k.id), explore = typeof k.explore === 'number' ? k.explore : 0.5;
  const followPool = sp.all.filter(s => s.score >= 1.5).slice(0, 4);
  if (followPool.length && Math.random() >= explore) {
    const tot = followPool.reduce((a, s) => a + s.score, 0); let r = Math.random() * tot;
    for (const s of followPool) { r -= s.score; if (r <= 0) return {dom:s.id, why:'follow'}; }
    return {dom:followPool[0].id, why:'follow'};
  }
  const least = [...sp.all].sort((a, b) => a.tries - b.tries || a.score - b.score), minT = least[0].tries;
  const cands = least.filter(s => s.tries <= minT + 1);
  return {dom:cands[Math.floor(Math.random() * cands.length)].id, why:'explore'};
}
const LIGHT = ['imag','story','game','find','teach','wond'];
function deckTools(k, taken) {
  const bands = bandsFor(k), used = usedCards(k.id), dial = typeof k.depth === 'number' ? k.depth : 0.5, out = [];
  const add = (types, extra) => { const c = pick(bands, x => types.includes(x.type), used, taken, k); if (c) { taken.add(c.id); out.push(Object.assign({}, c, extra || {})); return true; } return false; };
  const usedDoms = new Set();
  const spark = () => { let sd = chooseSparkDomain(k), tries = 0; while (usedDoms.has(sd.dom) && tries++ < 6) sd = chooseSparkDomain(k);
    usedDoms.add(sd.dom); const c = pick(bands, x => x.spark && x.dom === sd.dom, used, taken, k) || pick(bands, x => x.spark, used, taken, k);
    if (c) { taken.add(c.id); out.push(Object.assign({}, c, {why:sd.why})); } };
  const deepOrLight = (deepTypes) => add(Math.random() < 0.25 + 0.6 * dial ? deepTypes : LIGHT);
  return {out, add, spark, deepOrLight, dial};
}
function buildDeck(k) {
  const band = bandOf(k), taken = new Set(), {out:deck, add, spark, deepOrLight, dial} = deckTools(k, taken);
  add(((k.topicsOff || []).includes('silly')) ? ['imag','find','teach','wond'] : ['warm']);
  if (band === 's') {          // about 7 cards, play first
    spark(); add(['find','imag','story','game']); add(['teach','wond','find']); spark(); add(['askp','find','game']);
  } else if (band === 'm') {   // about 10 cards
    spark(); add(LIGHT); deepOrLight(['refl']); spark(); add(['game','find','story']); deepOrLight(['refl','askp']); add(['askp','teach','wond']);
  } else {                     // about 10 cards, more real talk
    deepOrLight(['refl']); spark(); add(['imag','game','story']); deepOrLight(['refl']); spark(); add(['askp','teach']); deepOrLight(['refl','askp']);
  }
  const q = activeQuest(k.id), open = openWonders(k.id).filter(w => w.at < Date.now() - 3 * DAY);
  if (q) deck.push({id:'qc-' + q.id, type:'qcheck', tags:['discovery'], depth:1, dom:q.domain, text:`Quest check-in! How is your ${q.title} quest going? What have you found out so far?`});
  if (open.length && Math.random() < 0.5) { const w = open[Math.floor(Math.random() * open.length)]; deck.push({id:'wc-' + w.id, type:'wcheck', tags:['imagination'], depth:1, dom:(w.doms || [])[0] || null, text:'Remember when you wondered: “' + w.text + '”? Want to find out together this week?'}); }
  { const r = Math.random(), g = {s:0.15, m:0.3, l:0.4}[band] * (0.5 + dial); if (r < g) add(['gold']); }
  if (!(k.topicsOff || []).includes('riddles')) {
    const round = riddleRound(k, taken);
    if (round.length) deck.splice(Math.min(3, deck.length), 0, ...round.map((r, i) => Object.assign({}, r, {round:i + 1, roundOf:round.length})));
  }
  add(['close']);
  return deck;
}
function riddleRound(k, taken) {
  const band = bandOf(k), bands = bandsFor(k), used = usedCards(k.id), votes = k.votes || {}, out = [];
  const plan = band === 's' ? [['who','what'], ['who','what'], Math.random() < 0.4 ? ['turn'] : ['who','what']]
    : band === 'm' ? [['who'], ['what'], Math.random() < 0.4 ? ['classic'] : Math.random() < 0.5 ? ['turn'] : ['who','what']]
    : [['who','what'], ['classic'], Math.random() < 0.45 ? ['turn'] : ['classic','what']];
  for (const kinds of plan) {
    let pool = RIDDLES.filter(r => kinds.includes(r.kind) && bands.some(b => r.bands.includes(b)) && !taken.has(r.id) && votes[r.id] !== 'down');
    const fresh = pool.filter(r => !used.has(r.id)); if (fresh.length) pool = fresh;
    if (!pool.length) continue;
    const r = pool[Math.floor(Math.random() * pool.length)]; taken.add(r.id); out.push(r);
  }
  return out;
}
function moreCards(k, deck) {
  const taken = new Set(deck.map(c => c.id)), t = deckTools(k, taken);
  t.add(LIGHT); t.spark(); t.deepOrLight(bandOf(k) === 's' ? ['askp','find'] : ['refl','askp']);
  return t.out;
}
function startSession(id) {
  const k0 = S.kids[id]; if (!k0) return;
  const k = {...k0, id}, lvl = levelOf(k), n = kidSessions(id).length;
  T = {kid:k, lvl, deck:buildDeck(k), i:0, log:[], leaves:1 + Math.floor(n / 10), msg:null};
  const auto = autoLevel(k);
  if (k0.seenLevel && auto < k0.seenLevel && ![1,2,3].includes(k0.sparkle)) T.msg = buddyName(k) + ' has a secret: you’re so good at talk time, ' + buddyName(k) + ' trusts you now. You’ve earned big-kid cards!';
  if (k0.seenLevel !== auto) save('kids', id, {...k0, seenLevel:auto});
  view = {name:'session'};
  $('#stage').classList.add('on'); document.body.style.overflow = 'hidden';
  T.msg ? showMsg() : showBack();
}
function muteBtn() {
  return `<button class="iconbtn mute" data-act="mute" aria-pressed="${muted}" aria-label="${muted ? 'Voice is off. Turn the voice on' : 'Turn the voice off'}" title="${muted ? 'Voice off' : 'Voice on'}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/>${muted ? '<path d="m16 9 5 6M21 9l-5 6"/>' : '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'}</svg></button>`;
}
function stageTop(right) {
  return `<div class="sbar"><span class="kn">${esc(T ? T.kid.name : '')}</span><div class="dots">${T && T.deck ? T.deck.map((_, i) => `<b class="${i <= T.i ? 'on' : ''}"></b>`).join('') : ''}</div>${right || `${muteBtn()}<button class="btn ghost" data-act="endsess" style="padding:6px 16px">Done</button>`}</div>`;
}
function showMsg() {
  $('#stage').className = 'on lv' + T.lvl;
  $('#stage').innerHTML = stageTop() + `<div class="scene"><div class="done">${pipSVG(Math.max(2, T.lvl), T.leaves)}<h2 style="font-size:clamp(28px,4vw,40px);max-width:640px">${esc(T.msg)}</h2><button class="btn" data-act="toback" style="font-size:22px;padding:14px 30px">Let’s go</button></div></div>`;
  T.msg = null;
}
function showBack() {
  const c = T.deck[T.i], gold = c.type === 'gold';
  $('#stage').className = 'on lv' + T.lvl;
  $('#stage').innerHTML = stageTop() + `<div class="scene">
    <div class="cardwrap ${gold ? 'gold' : ''} ${c.type === 'riddle' ? 'isriddle' : ''}" id="cw" style="${cardVars(c)}"><div class="face backf" data-act="flip" role="button" tabindex="0" aria-label="Flip the card"><span class="bico">${lookOf(c).icon}</span>${T.lvl >= 2 || gold ? `<div class="bud">${pipSVG(T.lvl, T.leaves)}</div>` : ''}<p>${gold ? 'A golden card!' : c.type === 'riddle' ? (c.round === 1 ? 'Riddle round!' : 'Riddle ' + c.round + ' of ' + c.roundOf) : c.spark ? 'A spark card!' : T.i === 0 ? 'Tap to flip!' : 'Next card'}</p></div>
    <div class="face frontf">${c.type === 'riddle' ? riddleFront(c, 1) : `${chip(c, esc(TYPES[c.type] || '') + (c.spark && DOM[c.dom] ? ' · ' + esc(DOM[c.dom].name) : ''))}<div class="prompt">${esc(c.text)}</div>`}</div></div></div>
    <div class="react" id="react"></div><div class="sctl" id="sctl"></div>
    <div class="dimhint">Talking time. Tap anywhere when you’re ready.</div>
    <div class="nudge" id="nudge" data-act="nudges" role="button" aria-label="Hide nudges"><h3>Just for you, grown-up <span style="float:right;font-size:15px">Tap to hide</span></h3><ul>${(c.nudges || (c.type === 'riddle' && c.kind === 'turn' ? NUDGES.rturn : NUDGES[c.type]) || []).concat(c.why === 'explore' ? ['This is a new area for them. Notice if it sparks anything.'] : c.why === 'follow' ? ['This follows one of their sparks. Go deeper.'] : []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if (gold) chime(T.lvl, false);
}
function riddleFront(c, shown) {
  const lab = chip({type:'riddle'}, `Riddle ${c.round || 1} of ${c.roundOf || 1} · ${esc(RKIND[c.kind] || '')}`);
  if (c.kind === 'turn') return lab + `<div class="prompt">${esc(c.clues[0])}</div>`;
  const multi = c.clues.length > 1, prev = c.clues.slice(0, shown - 1);
  return lab + (prev.length ? `<ol class="rprev">${prev.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '') +
    `<div class="prompt">${esc(c.clues[shown - 1])}</div>` +
    `<div class="rbtns">${multi && shown < c.clues.length ? `<button class="rbtn" data-act="clue">Next clue (${shown + 1} of ${c.clues.length})</button>` : ''}<button class="rbtn reveal" data-act="reveal">Reveal</button></div>`;
}
function riddleAnswer(c) {
  return `${chip({type:'riddle'}, `Riddle ${c.round || 1} of ${c.roundOf || 1} · The answer`)}<div class="ranswer">${esc(c.answer)}!</div>` +
    (c.fact ? `<p class="rfact"><strong>Fun fact:</strong> ${esc(c.fact)}</p>` : '') + (c.talk ? `<div class="prompt rtalk">${esc(c.talk)}</div>` : '');
}
function flip() {
  const cw = $('#cw'); if (!cw || cw.classList.contains('flipped')) return;
  const c = T.deck[T.i]; cw.classList.add('flipped');
  T.log[T.i] = {id:c.id, dom:c.dom || null, spark:!!c.spark, text:(c.type === 'riddle' && c.answer ? 'Riddle: ' + c.answer : c.text).slice(0, 140), tags:c.tags || [], t0:Date.now(), react:null, more:0, clues:c.type === 'riddle' ? 1 : undefined};
  T.fu = followUps(c);
  chime(T.lvl, c.type === 'gold'); if (T.lvl === 3 || c.type === 'gold') confetti(T.lvl === 3 ? 40 : 24);
  const last = T.i === T.deck.length - 1;
  const vote = ((S.kids[T.kid.id] || {}).votes || {})[c.id] || null, real = CARDS.some(x => x.id === c.id) || RIDDLES.some(x => x.id === c.id);
  $('#react').innerHTML = `<span>Grown-up: how did it land?</span>${[['lit','Lit up'],['into','Into it'],['meh','Meh']].map(([v, l]) => `<button data-act="react" data-v="${v}" aria-pressed="false">${l}</button>`).join('')}` +
    (real ? `<span class="vsep" aria-hidden="true"></span><button class="thumb" data-act="vote" data-v="up" aria-pressed="${vote === 'up'}" aria-label="Good question, more like this" title="Good question">${THUMB}</button><button class="thumb down" data-act="vote" data-v="down" aria-pressed="${vote === 'down'}" aria-label="Not for us, show fewer like this" title="Not for us">${THUMB}</button>` : '');
  $('#sctl').innerHTML = `<button class="btn ghost" data-act="nudges">Nudges</button><button class="btn ghost" data-act="again">Read again</button><button class="btn ghost" data-act="memory">Memory</button><button class="btn ghost" data-act="wonder">Wonder</button>${T.fu.length ? `<button class="btn more" data-act="more">Tell me more!</button>` : ''}<button class="btn" data-act="next">${last ? 'Finish' : 'Next card'}</button>`;
  lightsDown(true);
  const id = T.i;
  setTimeout(() => { if (T && T.i === id && !(T.log[id] || {}).more) speak(c.text); }, T.lvl === 1 ? 300 : 700);
}
const THUMB = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3zm0 0 4-8a2.5 2.5 0 0 1 2.5 2.5V9h5.6a2 2 0 0 1 2 2.3l-1.3 8A2 2 0 0 1 17.8 21H7"/></svg>';
function tellMore() {
  if (!T || !T.fu || !T.fu.length) return; wake(); stopSpeak();
  const l = T.log[T.i]; if (!l) return; l.more = (l.more || 0) + 1;
  const q = T.fu.shift(), n = l.more, total = n + T.fu.length;
  const p = $('#cw .frontf .prompt'), tag = $('#cw .frontf .ctype');
  if (p) { p.classList.remove('fu'); void p.offsetWidth; p.textContent = q; p.classList.add('fu'); }
  if (tag) { const sp = tag.querySelector('span'); if (sp) sp.textContent = 'Tell me more · ' + n + ' of ' + total; }
  if (!T.fu.length) { const b = $('[data-act=more]'); if (b) b.remove(); }
  if (T.lvl >= 2) chime(2, false);
  lightsDown(true);
  const id = T.i, mark = l.more;
  setTimeout(() => { const ll = T && T.log[id]; if (T && T.i === id && ll && ll.more === mark) speak(q); }, 250);
}
// An open nudge sheet closes on any tap; a tap outside it only closes it.
document.addEventListener('click', e => {
  const nu = document.getElementById('nudge'); if (!nu || !nu.classList.contains('on')) return;
  if (e.target.closest('#nudge, [data-act=nudges]')) return;
  e.preventDefault(); e.stopPropagation(); nu.classList.remove('on');
}, true);
function lightsDown(now) { const st = $('#stage'), nu = $('#nudge'); if (view.name === 'session' && nu && !nu.classList.contains('on') && !dlg.open && (now || $('#cw.flipped'))) st.classList.add('dim'); }
function wake() { $('#stage').classList.remove('dim'); }
function logSecs() { const l = T && T.log[T.i]; if (l && l.t0 && !l.secs) l.secs = Math.round((Date.now() - l.t0) / 1000); }
function nextCard() { stopSpeak(); if (!T) return; logSecs(); if (T.i < T.deck.length - 1) { T.i++; showBack(); } else endSession(true); }
function endSession(finished) {
  stopSpeak(); if (!T) return; logSecs();
  const k = T.kid, cards = T.log.filter(Boolean).map(({t0, ...rest}) => rest);
  if (!cards.length) { closeStage(); return; }
  const sid = T.sid || newId(); T.sid = sid;
  save('sessions', sid, {kid:k.id, by:leader, at:Date.now(), cards});
  const lit = cards.filter(c => c.react === 'lit' && c.dom).map(c => DOM[c.dom] && DOM[c.dom].name).filter(Boolean);
  $('#stage').className = 'on lv' + T.lvl;
  $('#stage').innerHTML = `<div class="scene"><div class="done">${pipSVG(Math.max(2, T.lvl), T.leaves)}<h2>${finished ? 'Talk time done!' : 'Nice talking!'}</h2><p style="margin:0;font-size:20px">See you tomorrow, ${esc(k.name)}.</p>${lit.length ? `<p style="margin:0;font-weight:800;color:var(--mute)">Sparks tonight: ${esc([...new Set(lit)].join(', '))}</p>` : ''}
    <div class="acts" style="justify-content:center;margin-top:10px"><button class="btn more" data-act="extend" style="font-size:20px;padding:12px 24px">3 more cards!</button></div>
    <div class="acts" style="justify-content:center;margin-top:4px"><button class="btn" data-act="note" data-id="${esc(k.id)}">Grown-up: add a quick note</button><button class="btn ghost" data-act="closestage">Later</button></div></div></div>`;
  if (finished && T.lvl >= 2) { confetti(36); chime(T.lvl, false); }
}
function closeStage() { stopSpeak(); T = null; Q = null; $('#stage').classList.remove('on'); $('#stage').innerHTML = ''; document.body.style.overflow = ''; view = {name:'home'}; renderHome(); }

/* ======================= Quest board (kid-facing) ======================= */
let Q = null;
function openBoard(id) {
  if (!S.kids[id]) return; Q = {kid:id, mode:null}; view = {name:'board'};
  $('#stage').className = 'on'; document.body.style.overflow = 'hidden'; renderBoard();
}
function boardBar() { const k = S.kids[Q.kid]; return `<div class="sbar"><span class="kn">${esc(k.name)}’s Quest board</span><span style="margin-inline:auto"></span><button class="btn ghost" data-act="closestage" style="padding:6px 16px">Close</button></div>`; }
function renderBoard() {
  if (!Q) return; const k = {...S.kids[Q.kid], id:Q.kid}, q = activeQuest(Q.kid);
  if (Q.mode === 'choose' || !q) { renderChoices(k); return; }
  const done = (q.steps || []).filter(s => s.done).length, all = (q.steps || []).length;
  $('#stage').innerHTML = boardBar() + `<div class="board"><h2>${esc(q.title)}</h2><p class="sub">${esc(DOM[q.domain] ? DOM[q.domain].name : '')}${q.focus ? ' · ' + esc(q.focus) : ''} · ${done} of ${all} done</p>
    <div class="tiles">${(q.steps || []).map((s, i) => `<div class="tile ${s.done ? 'done' : ''}"><span class="sn" style="background:${STAGECOL[s.stage] || '#6d5a78'}">${i + 1}. ${esc(STAGES[s.stage] || s.stage)}</span><p>${esc(s.kid)}</p><div class="tb"><button class="btn ghost sm" data-act="readstep" data-v="${i}">Read it</button><button class="btn sm" data-act="qstep" data-id="${esc(q.id)}" data-v="${i}" ${s.done ? 'style="background:#2f9a5e"' : ''}>${s.done ? 'Done ✓' : 'I did it!'}</button></div></div>`).join('')}</div><div class="pager"><button class="pbtn" data-act="pg" data-v="-1" aria-label="Previous">‹</button><span class="pdots"></span><button class="pbtn" data-act="pg" data-v="1" aria-label="Next">›</button></div>
    ${done === all ? `<div class="done" style="margin-top:24px">${pipSVG(3, 5)}<h2>Quest complete!</h2><button class="btn" data-act="qfinish" data-id="${esc(q.id)}" style="font-size:22px;padding:14px 30px">Finish and pick a new quest</button></div>` : `<div class="acts" style="justify-content:center;margin-top:24px"><button class="btn ghost" data-act="qchoose">See other quests</button></div>`}</div>`;
  setupPagers();
}
function setupPagers() {
  document.querySelectorAll('#stage .pager').forEach(pg => {
    const row = pg.previousElementSibling; if (!row) return; const n = row.children.length;
    const dots = pg.querySelector('.pdots'); dots.innerHTML = Array.from({length:n}, (_, i) => `<button class="pdot" data-act="pgto" data-v="${i}" aria-label="Show ${i + 1} of ${n}"></button>`).join('');
    const paint = () => { const w = row.children[0] ? row.children[0].getBoundingClientRect().width + 12 : 1, i = Math.min(n - 1, Math.round(row.scrollLeft / w));
      pg.dataset.i = i; dots.querySelectorAll('.pdot').forEach((d, j) => d.classList.toggle('on', j === i));
      pg.querySelector('[data-v="-1"]').disabled = i === 0; pg.querySelector('[data-v="1"]').disabled = i === n - 1; };
    row.addEventListener('scroll', () => { clearTimeout(row._t); row._t = setTimeout(paint, 60); }, {passive:true}); paint();
  });
}
function pageTo(pg, i) { const row = pg.previousElementSibling, c = row && row.children[i]; if (c) c.scrollIntoView({behavior:'smooth', inline:'center', block:'nearest'}); }
function questOptions(k) {
  const sp = sparksOf(k.id), done = new Set(list('quests', k.id).map(q => q.title)), opts = [];
  const add = (d, why) => { const t = QUESTS.filter(q => q.domain === d && !done.has(q.title))[0] || QUESTS.find(q => q.domain === d); if (t && !opts.find(o => o.t.domain === d)) opts.push({t, why}); };
  if (sp.top[0]) add(sp.top[0].id, 'Because you love ' + sp.top[0].name);
  if (sp.rising[0]) add(sp.rising[0].id, 'Something new you’re into');
  const fresh = shuffle(sp.fresh.length ? sp.fresh : sp.all.slice(4));
  for (const f of fresh) { if (opts.length >= 3) break; add(f.id, 'Try something new'); }
  for (const d of shuffle(DOMAINS)) { if (opts.length >= 3) break; add(d.id, 'Try something new'); }
  return opts.slice(0, 3);
}
function renderChoices(k) {
  Q.mode = 'choose'; Q.opts = Q.opts || questOptions(k);
  $('#stage').innerHTML = boardBar() + `<div class="board"><h2>Pick your next quest!</h2><p class="sub">A week of exploring, trying, making and teaching. You choose.</p>
    <div class="choices">${Q.opts.map((o, i) => `<button class="choice" data-act="qpick" data-v="${i}"><span class="why">${esc(o.why)}</span><h3>${esc(o.t.title)}</h3><p>${esc(o.t.steps[0].kid)}</p><span class="btn" style="align-self:flex-start">Choose this one</span></button>`).join('')}
    ${ai ? `<div class="choice" style="cursor:default"><span class="why">Make your own with Claude</span><h3>Anything you love</h3><p>Tell us what you want to explore: volcanoes, trains, sharks, cooking…</p><input type="text" id="qFocus" maxlength="60" placeholder="I want to explore…"><button class="btn" data-act="qai" style="align-self:flex-start">Make my quest</button></div>` : ''}</div><div class="pager"><button class="pbtn" data-act="pg" data-v="-1" aria-label="Previous">‹</button><span class="pdots"></span><button class="pbtn" data-act="pg" data-v="1" aria-label="Next">›</button></div>
    ${activeQuest(k.id) ? `<div class="acts" style="justify-content:center;margin-top:24px"><button class="btn ghost" data-act="qback">Back to my quest</button></div>` : ''}</div>`;
  setupPagers();
}
function startQuest(kidId, t, extra) {
  const cur = activeQuest(kidId); if (cur) save('quests', cur.id, {...stripId(cur), status:'dropped'});
  const id = newId();
  save('quests', id, Object.assign({kid:kidId, by:leader, at:Date.now(), status:'active', domain:t.domain, title:t.title, steps:t.steps.map(s => ({...s, done:false}))}, extra || {}));
  Q.mode = null; Q.opts = null; confetti(30); chime(3, false); renderBoard();
}
function stripId(o) { const {id, ...rest} = o; return rest; }

/* ======================= Claude ======================= */
function kidLevel(k) { const a = ageOf(k); return `a ${a}-year-old (${a < 6 ? 'pre-reader; use very short sentences and simple words' : a < 9 ? 'early reader; short sentences, everyday words' : 'confident reader; clear and vivid'})`; }
async function askWonder(wid) {
  const w = S.wonders[wid]; if (!w || !ai) return; const k = {...S.kids[w.kid], id:w.kid};
  Q = {kid:w.kid, mode:'answer'}; view = {name:'answer'};
  $('#stage').className = 'on'; document.body.style.overflow = 'hidden';
  $('#stage').innerHTML = `<div class="sbar"><span class="kn">Finding out…</span><span style="margin-inline:auto"></span><button class="btn ghost" data-act="closestage" style="padding:6px 16px">Close</button></div><div class="answer"><div class="q">${esc(w.text)}</div><div class="a" id="ansA"><span class="spin"></span> Claude is thinking…</div></div>`;
  try {
    const prompt = `You answer a child's question for a family app. The child is ${kidLevel(k)}. A parent is sitting with them.
Question: "${w.text}"
Rules: be accurate and warm; no scary or graphic detail; if the question touches something sensitive (death, bodies, danger), give a gentle, age-appropriate answer and suggest asking a grown-up for more. If science is unsure, say scientists are still finding out.
Return JSON only: {"answer": "2-4 short sentences at the child's level", "try_it": "one safe, simple at-home activity or observation to explore it (needs a grown-up if anything is sharp, hot or electrical)", "next_wonder": "one follow-up question to wonder about next", "area": one of ${JSON.stringify(DOMAINS.map(d => d.id))}}`;
    const r = await ai.json(prompt, {modelTier:'quick'});
    if (!r || !r.answer) throw new Error('empty');
    const doms = DOM[r.area] ? [r.area] : classify(w.text).slice(0, 1);
    await save('wonders', wid, {...stripId({...w}), answer:{text:String(r.answer), tryit:String(r.try_it || ''), next:String(r.next_wonder || '')}, doms});
    Q.answer = {wid, ...r};
    $('#stage').innerHTML = `<div class="sbar"><span class="kn">${esc(k.name)} found out!</span><span style="margin-inline:auto"></span><button class="btn ghost" data-act="closestage" style="padding:6px 16px">Close</button></div>
    <div class="answer"><div class="q">${esc(w.text)}</div><div class="a">${esc(r.answer)}</div>${r.try_it ? `<div class="tryit"><strong>Try it:</strong> ${esc(r.try_it)}</div>` : ''}${r.next_wonder ? `<div class="nextw"><strong>Next wonder:</strong> ${esc(r.next_wonder)}</div>` : ''}
    <div class="acts" style="justify-content:center"><button class="btn ghost" data-act="readans">Read it to me</button>${r.next_wonder ? `<button class="btn ghost" data-act="savenext">Save the next wonder</button>` : ''}<button class="btn ghost" data-act="ans2quest">Make it a quest</button><button class="btn" data-act="ansdone">We found out!</button></div>
    <p class="aiwarn">Answer written by Claude. Grown-ups: check anything surprising together.</p></div>`;
    speak(r.answer);
  } catch (e) {
    const msg = e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : e && e.code === 'not_granted' ? 'Claude isn’t turned on for this page.' : 'Couldn’t get an answer right now. Try again later.';
    if (e && e.code === 'not_granted') ai = null;
    const a = $('#ansA'); if (a) a.textContent = msg;
  }
}
async function makeAiQuest(kidId, focus, btn) {
  if (!ai || !focus) return; const k = {...S.kids[kidId], id:kidId};
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Making your quest…'; }
  try {
    const prompt = `Design a one-week "Spark Quest" for ${kidLevel(k)} who wants to explore: "${focus}".
A parent helps. Four steps in this order: explore (find out about it: a library book, video or asking someone), try (a hands-on activity or observation), make (create something), teach (teach it back to the family at talk time).
Weave in real learning at the child's level: at least one step must involve reading and at least one must involve counting, measuring or numbers.
Keep it safe, at home or nearby, cheap or free, about 15-30 minutes per step. Say "with a grown-up" for anything hot, sharp or outdoors.
Each "kid" text is addressed to the child, max 25 words, words they can follow. Each "tip" is for the parent, max 25 words.
Return JSON only: {"title": "2-4 word fun title", "area": one of ${JSON.stringify(DOMAINS.map(d => d.id))}, "steps": [{"stage":"explore|try|make|teach","kid":"...","tip":"...","skills":["read","math","make","science","move","talk"]}]}`;
    const r = await ai.json(prompt, {modelTier:'default'});
    if (!r || !Array.isArray(r.steps) || r.steps.length < 4) throw new Error('bad');
    const steps = r.steps.slice(0, 4).map((s, i) => ({stage:['explore','try','make','teach'][i], kid:String(s.kid || ''), tip:String(s.tip || ''), skills:(Array.isArray(s.skills) ? s.skills : []).filter(x => SKILLS[x]).slice(0, 3)}));
    const dom = DOM[r.area] ? r.area : (classify(focus)[0] || 'science');
    startQuest(kidId, {domain:dom, title:String(r.title || focus).slice(0, 40), steps}, {focus:focus.slice(0, 60), ai:true});
  } catch (e) {
    if (e && e.code === 'not_granted') ai = null;
    toast(e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'Couldn’t make a quest right now.');
    if (btn) { btn.disabled = false; btn.textContent = 'Make my quest'; }
  }
}
async function makeReport(kidId, btn) {
  if (!ai) return; const k = {...S.kids[kidId], id:kidId}, since = Date.now() - 31 * DAY;
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Writing the report…';
  const sp = sparksOf(kidId);
  const data = {
    child:{age:ageOf(k)},
    interest_scores:sp.all.map(s => ({area:s.name, score:+s.score.toFixed(1), cards_tried:s.tries, lit_up:s.lit, rising:s.rising})),
    lit_up_cards:kidSessions(kidId).filter(s => s.at >= since).flatMap(s => (s.cards || []).filter(c => c.react === 'lit').map(c => c.text)).slice(0, 25),
    long_talks:kidSessions(kidId).filter(s => s.at >= since).flatMap(s => (s.cards || []).filter(c => c.secs > 180).map(c => c.text)).slice(0, 15),
    shared_notes:list('notes', kidId).filter(n => n.at >= since).map(n => ({topics:n.topics, text:n.text, mood:n.mood})).slice(0, 40),
    wonders:list('wonders', kidId).filter(w => w.at >= since).map(w => w.text).slice(0, 20),
    quests:list('quests', kidId).filter(q => (q.at >= since || q.status === 'active')).map(q => ({title:q.title, area:q.domain, status:q.status, steps_done:(q.steps || []).filter(s => s.done).length})),
    memories:list('memories', kidId).filter(m => m.at >= since).map(m => m.answer).slice(0, 10)
  };
  try {
    const prompt = `You help two parents understand their child's emerging interests and passions. Below is this month's data from their family conversation app (reactions to conversation cards, parent notes, the child's questions, learning quests).
Write a warm, specific, honest monthly passion report. Use only the evidence given; if there's little data, say so and suggest how to learn more. Don't diagnose or label personality. Suggestions must be things to offer, not assign, and should mix going deeper into sparks with gently exploring untried areas. Weave in reading, math and making where natural.
DATA: ${JSON.stringify(data)}
Return JSON only: {"headline":"one sentence, under 14 words","sparks":[{"area":"...","evidence":"one sentence citing specific evidence"}],"emerging":"one or two sentences on what might be forming, or empty","try_next":["3 concrete things to offer this month"],"explore_next":["2 untried areas and a playful way in"],"conversations":["3 talk-time questions tailored to this child"]}`;
    const r = await ai.json(prompt, {modelTier:'default'});
    if (!r || !r.headline) throw new Error('bad');
    const mk = monthKey(Date.now()), old = list('reports', kidId).find(x => x.month === mk);
    await save('reports', old ? old.id : newId(), {kid:kidId, at:Date.now(), month:mk, by:leader, data:r});
    toast('Report ready.');
  } catch (e) {
    if (e && e.code === 'not_granted') ai = null;
    toast(e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'Couldn’t write the report right now.');
    rerender();
  }
}

/* ======================= events ======================= */
document.addEventListener('click', e => {
  if (view.name === 'session' && $('#stage').classList.contains('dim') && e.target.closest('#stage') && !e.target.closest('.rbtn')) { e.preventDefault(); wake(); return; }
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const a = b.dataset.act, id = b.dataset.id;
  switch (a) {
    case 'leader': leader = b.dataset.v; lsSet('tt_leader', leader); paintLeader(); rerender(); break;
    case 'settings': settingsForm(); break;
    case 'voice': { const el = $('#voiceC'); el.dataset.sel = b.dataset.k + ':' + b.dataset.v; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); break; }
    case 'trysay': { const el = $('#voiceC'), prev = voicePref; const sel = el && el.dataset.sel;
      if (sel) { const i = sel.indexOf(':'); voicePref = {kind:sel.slice(0, i), name:sel.slice(i + 1)}; }
      speak('Hi there! Ready for talk time? Let’s flip the first card and see what we get.', true).finally(() => { voicePref = prev; }); break; }
    case 'savesettings': { const p = [$('#p1').value.trim() || 'Dad', $('#p2').value.trim() || 'Mom']; readAloud = $('#rd').checked; lsSet('tt_read', readAloud);
      { const sel = ($('#voiceC') || {dataset:{}}).dataset.sel; if (sel) { const i = sel.indexOf(':'); voicePref = {kind:sel.slice(0, i), name:sel.slice(i + 1)}; lsSet('tt_voice', voicePref); } }
      if (p[0] === p[1]) { toast('Give the two grown-ups different names.'); break; }
      closeDlg(); if (p.join() !== parents().join()) save('settings', 'settings', {parents:p}); paintLeader(); rerender(); break; }
    case 'addkid': kidForm(null); break;
    case 'editkid': kidForm(id); break;
    case 'swatch': dlg.dataset.color = b.dataset.v; dlg.querySelectorAll('.buddies button').forEach(x => x.setAttribute('aria-pressed', x === b)); break;
    case 'savekid': { const name = $('#kName').value.trim(), born = $('#kBorn').value;
      if (!name || !/^\d{4}-\d{2}$/.test(born)) { toast('Add a name and birth month.'); break; }
      const seeds = [...dlg.querySelectorAll('#seedC [aria-pressed=true]')].map(x => x.dataset.v);
      const bud = dlg.dataset.color, ring = (BUDDIES[bud] || {}).ring;
      const kid = id ? {...S.kids[id], name, born, buddy:bud, color:ring} : {name, born, buddy:bud, color:ring, created:Date.now(), explore:0.5};
      const kidId = id || newId(); closeDlg(); save('kids', kidId, kid);
      if (seeds.length) save('notes', newId(), {kind:'note', kid:kidId, by:leader, at:Date.now(), mood:null, topics:[], seeds, text:'Starting interests: ' + seeds.map(s => DOM[s].name).join(', ')});
      break; }
    case 'delkid': confirmBox(`Remove ${S.kids[id] ? S.kids[id].name : 'this kid'}? Their notes and memories stay saved but won’t show anywhere.`, 'delkid2', id); break;
    case 'delkid2': closeDlg(); remove('kids', id); view = {name:'home'}; renderHome(); break;
    case 'close': closeDlg(); break;
    case 'home': renderHome(); window.scrollTo(0, 0); break;
    case 'profile': renderProfile(id, 'dash'); window.scrollTo(0, 0); break;
    case 'howto': lsSet('tt_howopen', !lsGet('tt_howopen', false)); renderHome(); break;
    case 'kidset': renderProfile(id, 'setup'); window.scrollTo(0, 0); break;
    case 'tab': renderProfile(id, b.dataset.v); break;
    case 'sparkle': { const v = b.dataset.v === 'auto' ? null : Number(b.dataset.v); save('kids', id, {...S.kids[id], sparkle:v}); break; }
    case 'start': startSession(id); break;
    case 'toback': showBack(); break;
    case 'flip': flip(); break;
    case 'again': { const p = $('#cw .frontf .prompt'), txt = p ? p.textContent : T.deck[T.i].text; try { tts && tts.stop(); } catch (e) {} speak(txt, true); break; }
    case 'nudges': wake(); $('#nudge').classList.toggle('on'); break;
    case 'react': { const l = T && T.log[T.i]; if (!l) break; const on = b.getAttribute('aria-pressed') !== 'true'; l.react = on ? b.dataset.v : null;
      b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b && on)); break; }
    case 'next': nextCard(); break;
    case 'more': tellMore(); break;
    case 'clue': { if (!T) break; const c = T.deck[T.i], l = T.log[T.i]; if (!l || c.type !== 'riddle') break; l.clues = Math.min(c.clues.length, (l.clues || 1) + 1);
      $('#cw .frontf').innerHTML = riddleFront(c, l.clues); stopSpeak(); setTimeout(() => speak(c.clues[l.clues - 1]), 120); break; }
    case 'reveal': { if (!T) break; const c = T.deck[T.i], l = T.log[T.i]; if (!l || c.type !== 'riddle') break; l.revealed = true;
      $('#cw .frontf').innerHTML = riddleAnswer(c); confetti(T.lvl >= 2 ? 30 : 16); chime(2, false); stopSpeak();
      setTimeout(() => speak(c.answer + '! ' + (c.fact ? 'Fun fact: ' + c.fact + ' ' : '') + (c.talk || '')), 150); break; }
    case 'mute': { muted = !muted; lsSet('tt_muted', muted); if (muted) stopSpeak(); b.outerHTML = muteBtn(); toast(muted ? 'Voice off. Chimes stay on.' : 'Voice on.'); break; }
    case 'extend': { if (!T) break; const extra = moreCards(S.kids[T.kid.id] ? {...S.kids[T.kid.id], id:T.kid.id} : T.kid, T.deck); if (!extra.length) { toast('That’s every card for now!'); break; }
      T.deck.push(...extra); T.i = T.deck.length - extra.length; showBack(); break; }
    case 'vote': { const k = S.kids[T.kid.id]; if (!k) break; const c = T.deck[T.i], on = b.getAttribute('aria-pressed') !== 'true', votes = {...(k.votes || {})};
      if (on) votes[c.id] = b.dataset.v; else delete votes[c.id];
      b.parentElement.querySelectorAll('.thumb').forEach(x => x.setAttribute('aria-pressed', x === b && on));
      const l = T.log[T.i]; if (l) l.vote = on ? b.dataset.v : null;
      save('kids', T.kid.id, {...k, votes}); if (on) toast(b.dataset.v === 'up' ? 'Got it. More questions like this.' : 'Got it. Fewer like this, and this one won’t come back.'); break; }
    case 'unvote': { const k = S.kids[b.dataset.k]; if (!k) break; const votes = {...(k.votes || {})}; delete votes[id]; save('kids', b.dataset.k, {...k, votes}); break; }
    case 'setband': { const k = S.kids[id]; if (k) save('kids', id, {...k, band:b.dataset.v === 'auto' ? null : b.dataset.v}); break; }
    case 'mixolder': { const k = S.kids[id]; if (k) save('kids', id, {...k, mixOlder:!k.mixOlder}); break; }
    case 'topic': { const k = S.kids[id]; if (!k) break; const off = new Set(k.topicsOff || []); off.has(b.dataset.v) ? off.delete(b.dataset.v) : off.add(b.dataset.v);
      if (off.size >= CATS.length) { toast('Keep at least one topic on.'); break; } save('kids', id, {...k, topicsOff:[...off]}); break; }
    case 'endsess': endSession(false); break;
    case 'closestage': closeStage(); break;
    case 'memory': stopSpeak(); wake(); memoryForm(); break;
    case 'savemem': { const ans = $('#memA').value.trim(); if (!ans) { toast('Write what they said first.'); break; }
      const c = T.deck[T.i]; closeDlg(); save('memories', newId(), {kid:T.kid.id, by:leader, at:Date.now(), prompt:c.text, answer:ans, age:ageOf(T.kid)}); toast('Saved to the memory book.'); break; }
    case 'note': noteForm(id); break;
    case 'skipnote': closeDlg(); closeStage(); break;
    case 'chip': { if (b.dataset.one) b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b && b.getAttribute('aria-pressed') !== 'true')); else b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); break; }
    case 'savenote': { const mood = (dlg.querySelector('#moodC [aria-pressed=true]') || {dataset:{}}).dataset.v || null;
      const topics = [...dlg.querySelectorAll('#topC [aria-pressed=true]')].map(x => x.dataset.v).concat($('#topNew').value.split(',').map(s => s.trim()).filter(Boolean).map(s => s.slice(0, 30)));
      const text = $('#noteT').value.trim(), priv = $('#privN').checked;
      if (!mood && !topics.length && !text) { toast('Pick a mood, a topic or write a line. Or tap Skip.'); break; }
      const note = {kind:'note', kid:id, by:leader, at:Date.now(), mood, topics:[...new Set(topics)], text, session:T ? T.sid : null};
      closeDlg(); save(priv && (mode !== 'db' || uid) ? 'priv' : 'notes', newId(), note); closeStage(); toast('Note saved.'); break; }
    case 'mic': startMic(b); break;
    case 'sendcode': sendCode(b); break;
    case 'gotosign': { const el = $('#signin'); if (el) { el.scrollIntoView({behavior:'smooth', block:'start'}); setTimeout(() => { const i = $('#auEmail'); if (i) i.focus(); }, 400); } break; }
    case 'verifycode': verifyCode(b); break;
    case 'authback': renderAuth(); break;
    case 'gosignin': closeDlg(); lsSet('tt_skipauth', false); if (b.dataset.v === 'join') authTab = 'join'; S.kids = {}; for (const c of COLS) S[c] = {}; renderAuth(); break;
    case 'mkfam': makeFamily(b); break;
    case 'joinfam': joinFamily(b); break;
    case 'joinfam2': joinAnother(b); break;
    case 'reload': location.reload(); break;
    case 'kidgo': { const r = $('#kidRow'), c = r && r.children[+b.dataset.v]; if (c) r.scrollTo({left:c.offsetLeft - r.offsetLeft, behavior:'smooth'}); break; }
    case 'install': if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; closeDlg(); }); } break;
    case 'shareinvite': { const url = location.origin + location.pathname + '?join=' + fam.invite_code, text = `Join our family on Talk Time so we both see the kids’ talks, notes and quests: ${url}`;
      if (navigator.share) navigator.share({title:'Join our Talk Time family', text}).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Invite link copied. Paste it in a text to your partner.'), () => toast(url));
      else toast(url); break; }
    case 'authtab': authTab = b.dataset.v === 'join' ? 'join' : 'new'; { const e = $('#auEmail') && $('#auEmail').value; renderAuth(); if (e) $('#auEmail').value = e; const el = $('#signin'); if (el) el.scrollIntoView({block:'nearest'}); } break;
    case 'switchfam': if (id && (!fam || id !== fam.id)) { lsSet('tt_fam', id); location.reload(); } break;
    case 'movelocal': closeDlg(); moveLocal(); break;
    case 'dismissmove': lsSet('tt_moved', true); renderHome(); break;
    case 'signout': closeDlg(); user = null; sb.auth.signOut().finally(() => location.reload()); break;
    case 'wonder': if (view.name === 'session' && T) { stopSpeak(); wake(); wonderForm(T.kid.id); } else wonderForm(id); break;
    case 'savewonder': { const t = $('#wonA').value.trim(); if (!t) { toast('Write the question first.'); break; }
      closeDlg(); save('wonders', newId(), {kid:id, by:leader, at:Date.now(), text:t, status:'open', doms:classify(t).slice(0, 2)}); toast('Saved to the wonder list.'); break; }
    case 'found': foundForm(id); break;
    case 'savefound': { const w = S.wonders[id]; if (!w) break; const how = (dlg.querySelector('#howC [aria-pressed=true]') || {dataset:{}}).dataset.v || null;
      const found = $('#foundT').value.trim(); closeDlg(); save('wonders', id, {...w, status:'found', how, found, foundAt:Date.now()}); toast('Nice work, explorers!'); break; }
    case 'delwonder': remove('wonders', id); break;
    case 'askai': askWonder(id); break;
    case 'readans': if (Q && Q.answer) speak(Q.answer.answer); break;
    case 'savenext': if (Q && Q.answer) { const w = S.wonders[Q.answer.wid]; save('wonders', newId(), {kid:w.kid, by:leader, at:Date.now(), text:String(Q.answer.next_wonder), status:'open', doms:w.doms || []}); toast('Saved the next wonder.'); b.remove(); } break;
    case 'ansdone': if (Q && Q.answer) { const w = S.wonders[Q.answer.wid]; save('wonders', Q.answer.wid, {...w, status:'found', how:'Asked Claude', found:String(Q.answer.answer), foundAt:Date.now()}); confetti(30); toast('Nice work, explorers!'); const kid = w.kid; closeStage(); renderProfile(kid, 'wonders'); } break;
    case 'ans2quest': if (Q && Q.answer) { const w = S.wonders[Q.answer.wid]; const kid = w.kid; openBoard(kid); Q.mode = 'choose'; renderBoard(); const f = $('#qFocus'); if (f) f.value = w.text.slice(0, 60); } break;
    case 'board': openBoard(id); break;
    case 'pg': { const pg = b.closest('.pager'); pageTo(pg, Number(pg.dataset.i || 0) + Number(b.dataset.v)); break; }
    case 'pgto': pageTo(b.closest('.pager'), Number(b.dataset.v)); break;
    case 'qchoose': Q.mode = 'choose'; Q.opts = null; renderBoard(); break;
    case 'qback': Q.mode = null; renderBoard(); break;
    case 'qpick': { const o = Q.opts[Number(b.dataset.v)]; if (o) startQuest(Q.kid, o.t); break; }
    case 'qai': { const f = ($('#qFocus') || {}).value; if (!f || !f.trim()) { toast('Tell us what you want to explore.'); break; } makeAiQuest(Q.kid, f.trim(), b); break; }
    case 'readstep': { const q = activeQuest(Q.kid); if (q) speak(q.steps[Number(b.dataset.v)].kid); break; }
    case 'qstep': { const q = S.quests[id]; if (!q || q.status !== 'active') break; const i = Number(b.dataset.v), steps = q.steps.map((s, j) => j === i ? {...s, done:!s.done, doneAt:!s.done ? Date.now() : null} : s);
      save('quests', id, {...q, steps}); if (steps[i].done) { confetti(26); chime(2, false); } if (view.name === 'board') renderBoard(); break; }
    case 'qfinish': { const q = S.quests[id]; if (q) save('quests', id, {...q, status:'done', doneAt:Date.now()}); confetti(60); chime(3, true); Q.mode = 'choose'; Q.opts = null; renderBoard(); break; }
    case 'qdrop': confirmBox('Stop this quest? It stays in the history as unfinished.', 'qdrop2', id, 'Stop quest'); break;
    case 'qdrop2': { closeDlg(); const q = S.quests[id]; if (q) save('quests', id, {...q, status:'dropped'}); break; }
    case 'report': makeReport(id, b); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.act === 'depth') { const k = S.kids[t.dataset.id]; if (k) save('kids', t.dataset.id, {...k, depth:Number(t.value) / 100}); return; }
  if (t.dataset && t.dataset.act === 'explore') { const k = S.kids[t.dataset.id]; if (k) save('kids', t.dataset.id, {...k, explore:1 - Number(t.value) / 100}); }
});
document.addEventListener('keydown', e => {
  if (view.name !== 'session' || dlg.open) return;
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.backf')) { e.preventDefault(); flip(); }
  else if (e.key === 'ArrowRight' && $('#cw.flipped')) nextCard();
});
dlg.addEventListener('close', () => stopMic());

/* ======================= start ======================= */
const SB_URL = 'https://bbyyvudoiacedactroyh.supabase.co', SB_KEY = 'sb_publishable_kOpz5pF9gac1KmcpdDGqow_zrYT6mcF';
let sb = null, fam = null, user = null;
function localHasData() { const st = lsGet('tt_store', null); return !!(st && st.kids && Object.keys(st.kids).length); }
function startLocal() { mode = 'local'; for (const c of COLS) S[c] = {}; loadLocal(); paintLeader(); renderHome(); }
function authShell(inner) { view = {name:'auth'}; $('#app').innerHTML = `<section class="hero"><div>${inner}</div><div>${pipSVG(3, 3)}</div></section>`; }
function renderAuth() {
  view = {name:'auth'};
  const I = ICONS, P = PAL, tile = (pal, icon, title, text) => `<div class="ltile" style="--cbg:${P[pal].bg};--cline:${P[pal].line};--cink:${P[pal].ink}"><span class="lico">${I[icon] || ''}</span><h3>${title}</h3><p>${text}</p></div>`;
  $('#app').innerHTML = `<div class="land">
  <section class="lhero">
    <div class="ltext"><p class="eyebrow">For kids ages 3–11 and their grown-ups</p>
      <h2>15 minutes a day to really talk with your kids.</h2>
      <p>Flip a card, the screen dims, and you just talk. Over the weeks, you discover what truly interests each kid, and why, and turn it into fun learning.</p>
      <button class="btn" data-act="gotosign">Get started</button></div>
    <div class="lpeek" aria-hidden="true"><div class="lcard" style="--cbg:${P.powder.bg};--cline:${P.powder.line};--cink:${P.powder.ink}"><span class="ctype">${I.cloud}<span>Imagine</span></span><p>If you could shrink to the size of a mouse, where would you go first?</p></div>
      <div class="lbud">${window.buddySVG ? window.buddySVG('fox') : ''}</div></div>
  </section>
  <section class="lsteps"><h3>How a talk works</h3><ol>
    <li><b>1</b><span><strong>Flip a card.</strong> It’s read aloud, so even little ones can play.</span></li>
    <li><b>2</b><span><strong>The screen goes dark.</strong> No scrolling, just the two of you talking.</span></li>
    <li><b>3</b><span><strong>Jot a one-minute note.</strong> Tap to talk instead of typing.</span></li></ol></section>
  <section class="lgrid">
    ${tile('lavender', 'question', 'Riddle round', 'Who am I?, What am I? and kid-made riddles in every talk.')}
    ${tile('powder', 'cloud', 'Tell me more', 'Follow-up questions turn a good card into a real conversation.')}
    ${tile('sage', 'leaf', 'Passion map', 'See which interests keep lighting up, from space to art to animals.')}
    ${tile('butter', 'flag', 'Spark Quests', 'Week-long projects with reading, math and making. Kids pick.')}
    ${tile('blush', 'heart', 'Memory book', 'Save their best answers to look back on years from now.')}
    ${tile('sage', 'people', 'Both parents', 'Share kids, notes and quests. Private notes stay private.')}
  </section>
  <section class="lsign" id="signin"><h3>Get started</h3>
    ${authNote ? `<p class="authnote" role="alert">${esc(authNote)}</p>` : ''}
    <div class="aseg" role="tablist"><button type="button" role="tab" data-act="authtab" data-v="new" aria-selected="${authTab === 'new'}">Start a new family</button><button type="button" role="tab" data-act="authtab" data-v="join" aria-selected="${authTab === 'join'}">Join my partner’s family</button></div>
    ${authTab === 'join'
      ? `<p class="ahelp">${invited ? 'You were invited! Just add your email.' : 'Ask your partner to send you an invite link, or to read you the family code from their account icon.'}</p>
    <label class="f">Family code<input type="text" id="auJoin" maxlength="6" placeholder="ABC123" autocapitalize="characters" value="${esc(invited || '')}" style="text-transform:uppercase;letter-spacing:3px"></label>
    <label class="f">Your email<input type="text" id="auEmail" inputmode="email" autocomplete="email" placeholder="you@example.com"></label>
    <button class="btn" data-act="sendcode" style="margin-top:12px">Email me an OTP</button>`
      : `<label class="f">Family name<input type="text" id="auFam" maxlength="60" placeholder="e.g. The Parker family"></label>
    <label class="f">Your email<input type="text" id="auEmail" inputmode="email" autocomplete="email" placeholder="you@example.com"></label>
    <button class="btn" data-act="sendcode" style="margin-top:12px">Email me an OTP</button>
    <ul class="aperks"><li>No password. We email you a one-time passcode (OTP).</li><li>Both parents see the same kids, notes and quests</li><li>Works on any phone or tablet, nothing lost if you switch</li></ul>`}
    </section>
  </div>`;
  if (authNote || invited) { authNote = ''; setTimeout(() => { const el = $('#signin'); if (el) el.scrollIntoView({block:'start'}); }, 50); }
}
let authNote = '', authTab = 'new', invited = '';
(function () { const j = new URLSearchParams(location.search).get('join'); if (j && /^[A-Za-z0-9]{6}$/.test(j)) { invited = j.toUpperCase(); authTab = 'join'; lsSet('tt_pendingjoin', invited); try { history.replaceState(null, '', location.pathname); } catch (e) {} } })();
function readLinkError() {
  const q = new URLSearchParams((location.hash || '').replace(/^#/, '') + '&' + location.search.replace(/^\?/, ''));
  const code = q.get('error_code') || q.get('error'); if (!code) return;
  authNote = /expired|otp/i.test(code + ' ' + (q.get('error_description') || '')) ? 'That sign-in link expired or was already used. Send yourself an OTP below.' : 'That sign-in link didn’t work. Send yourself an OTP below.';
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
}
async function sendCode(b) {
  const jc = $('#auJoin') ? ($('#auJoin').value || '').trim().toUpperCase() : '';
  if ($('#auJoin') && !/^[A-Z0-9]{6}$/.test(jc)) { toast('Enter the 6-letter family code.'); return; }
  const email = ($('#auEmail').value || '').trim(); if (!/^\S+@\S+\.\S+$/.test(email)) { toast('Enter a valid email.'); return; }
  lsSet('tt_pendingjoin', jc || null); lsSet('tt_pendingnew', $('#auFam') ? (($('#auFam').value || '').trim() || 'Our family') : null);
  b.disabled = true; b.innerHTML = '<span class="spin"></span> Sending…';
  const {error} = await sb.auth.signInWithOtp({email, options:{emailRedirectTo:location.origin + location.pathname, shouldCreateUser:true}});
  if (error) { b.disabled = false; b.textContent = 'Email me a code'; toast(/rate/i.test(error.message) ? 'Too many emails sent. Wait a few minutes and try again.' : 'Couldn’t send the email. Try again.'); return; }
  authShell(`<h2>Check your email</h2><p>We emailed a one-time passcode (OTP) to <strong>${esc(email)}</strong>. It can take a minute, and it may land in spam.</p>
    <label class="f" style="max-width:280px">OTP from the email<input type="text" id="auCode" inputmode="numeric" pattern="[0-9]*" maxlength="10" autocomplete="one-time-code" class="otpin" placeholder="123456"></label>
    <div class="acts" style="justify-content:flex-start;margin-top:12px"><button class="btn" data-act="verifycode" data-v="${esc(email)}">Sign in</button><button class="btn ghost" data-act="authback">Use a different email</button></div>
    <p class="empty" style="font-size:14px;margin-top:12px">No email? Check spam, or go back and send a new OTP. Each OTP works once and expires after about an hour.</p>`);
  setTimeout(() => { const i = $('#auCode'); if (i) { i.focus(); i.addEventListener('keydown', e => { if (e.key === 'Enter') { const bt = document.querySelector('[data-act=verifycode]'); if (bt) bt.click(); } }); } }, 50);
}
async function verifyCode(b) {
  const token = ($('#auCode').value || '').replace(/\s/g, ''); if (!token) { toast('Enter the OTP from the email.'); return; }
  b.disabled = true;
  const {error} = await sb.auth.verifyOtp({email:b.dataset.v, token, type:'email'});
  if (error) { b.disabled = false; b.disabled = false; toast('That OTP didn’t work. Check the numbers, or go back and send a new one.'); }
}
function renderFamilySetup() {
  authShell(`<h2>One last step</h2><p>Start a new family, or join your partner’s with the family code from their account icon.</p>
    <div class="grid2" style="margin-top:8px"><div class="panel" style="background:#f5f9ff"><h3>Start a new family</h3><label class="f">Family name<input type="text" id="famName" maxlength="60" placeholder="e.g. The Parker family"></label><button class="btn" data-act="mkfam" style="margin-top:12px">Create</button></div>
    <div class="panel" style="background:#f5f9ff"><h3>Join my partner’s family</h3><label class="f">Family code<input type="text" id="famCode" maxlength="6" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:3px"></label><button class="btn" data-act="joinfam" style="margin-top:12px">Join</button></div></div>
    <p class="empty" style="margin-top:12px">Signed in as ${esc(user && user.email || '')}. <button class="btn ghost sm" data-act="signout">Sign out</button></p>`);
}
async function rpcAuthed(name, args) {
  const {data:{session}} = await sb.auth.getSession();
  if (!session) return {error:{message:'signed out'}, signedOut:true};
  let r = await sb.rpc(name, args);
  if (r.error && (r.status === 401 || r.error.code === '42501')) { await sb.auth.refreshSession().catch(() => {}); r = await sb.rpc(name, args); }
  return r;
}
async function makeFamily(b) {
  b.disabled = true; const {data, error, signedOut} = await rpcAuthed('create_family', {p_name:($('#famName').value || '').trim()});
  if (signedOut) { toast('You’ve been signed out. Please sign in again.'); renderAuth(); return; }
  if (error || !data || !data.length) { b.disabled = false; toast('Couldn’t create the family. Try again.'); return; }
  await afterSignIn();
}
async function joinFamily(b) {
  const code = ($('#famCode').value || '').trim().toUpperCase(); if (code.length < 6) { toast('Enter the 6-character code.'); return; }
  b.disabled = true; const {data:jf, error, signedOut} = await rpcAuthed('join_family', {p_code:code}); if (jf) lsSet('tt_fam', jf);
  if (signedOut) { toast('You’ve been signed out. Please sign in again.'); renderAuth(); return; }
  if (error) { b.disabled = false; toast(/not found/i.test(error.message) ? 'That invite code wasn’t found.' : 'Couldn’t join. Try again.'); return; }
  await afterSignIn();
}
async function joinAnother(b) {
  const code = ($('#joinCode').value || '').trim().toUpperCase(); if (code.length < 6) { toast('Enter the 6-character code.'); return; }
  if (fam && code === String(fam.invite_code).toUpperCase()) { toast('You’re already in this family.'); return; }
  b.disabled = true; const {data, error, signedOut} = await rpcAuthed('join_family', {p_code:code});
  if (signedOut) { toast('You’ve been signed out. Please sign in again.'); renderAuth(); return; }
  if (error || !data) { b.disabled = false; toast(error && /not found/i.test(error.message) ? 'That code wasn’t found. Check it with your partner.' : 'Couldn’t join. Try again.'); return; }
  lsSet('tt_fam', data); toast('Joined! Opening your family…'); setTimeout(() => location.reload(), 600);
}
async function sbSave(col, id, obj) {
  if (!fam) return;
  const {error} = await sb.from('items').upsert({family_id:fam.id, col, id, data:obj});
  if (error) toast('Couldn’t save. Check your connection.');
}
async function loadFamily() {
  for (const c of COLS) S[c] = {};
  let from = 0; const step = 1000;
  for (;;) {
    const {data, error} = await sb.from('items').select('col,id,data').eq('family_id', fam.id).range(from, from + step - 1);
    if (error) { setStatus('Couldn’t load your family’s data. Check your connection.'); break; }
    data.forEach(r => { if (r.col === 'settings') S.settings = r.data; else if (S[r.col]) S[r.col][r.id] = r.data; });
    if (data.length < step) break; from += step;
  }
}
let sbChan = null, myFams = [];
function subscribeSb() {
  if (sbChan) return;
  sbChan = sb.channel('family-' + fam.id).on('postgres_changes', {event:'*', schema:'public', table:'items', filter:'family_id=eq.' + fam.id}, p => {
    if (p.eventType === 'DELETE') { const o = p.old || {}; if (o.col && S[o.col]) delete S[o.col][o.id]; }
    else { const n = p.new || {}; if (n.col === 'settings') { S.settings = n.data; paintLeader(); } else if (S[n.col]) S[n.col][n.id] = n.data; }
    rerender();
  }).subscribe();
}
async function afterSignIn() {
  const pj = lsGet('tt_pendingjoin', null), pn = lsGet('tt_pendingnew', null);
  if (pj) { lsSet('tt_pendingjoin', null); const r = await rpcAuthed('join_family', {p_code:pj}); if (r.data) lsSet('tt_fam', r.data); else setTimeout(() => toast('That family code wasn’t found. Check it with your partner.'), 400); }
  const {data, error} = await sb.from('family_members').select('family_id, families(id,name,invite_code,created_at)').eq('user_id', user.id);
  if (data) data.sort((x, y) => String((x.families || {}).created_at).localeCompare(String((y.families || {}).created_at)));
  if (error) { authShell('<h2>Can’t reach Talk Time</h2><p>Check your connection and reload the page.</p>'); return; }
  if ((!data.length || !data[0].families) && pn) { lsSet('tt_pendingnew', null); const r = await rpcAuthed('create_family', {p_name:pn}); if (!r.error) return afterSignIn(); }
  if (!data.length || !data[0].families) { renderFamilySetup(); return; }
  lsSet('tt_pendingnew', null);
  myFams = data.map(d => d.families).filter(Boolean);
  const want = lsGet('tt_fam', null);
  fam = myFams.find(f => f.id === want) || myFams[0]; mode = 'sb'; view = {name:'home'};
  $('#app').innerHTML = '<p class="status">Loading your family…</p>';
  await loadFamily(); subscribeSb(); paintLeader(); renderHome();
}
async function moveLocal() {
  const st = lsGet('tt_store', null); if (!st || !fam) return;
  const rows = []; for (const c of COLS) for (const [id, d] of Object.entries(st[c] || {})) rows.push({family_id:fam.id, col:c, id, data:d});
  if (st.settings) rows.push({family_id:fam.id, col:'settings', id:'settings', data:st.settings});
  toast('Moving ' + rows.length + ' items…');
  for (let i = 0; i < rows.length; i += 200) { const {error} = await sb.from('items').upsert(rows.slice(i, i + 200)); if (error) { toast('Some items didn’t move. Try again.'); return; } }
  lsSet('tt_moved', true); await loadFamily(); renderHome(); toast('Done. Everything now syncs with your family.');
}
async function initSb() {
  readLinkError();
  sb = window.supabase.createClient(SB_URL, SB_KEY, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, lock:async (name, timeout, fn) => await fn()}});
  $('#app').innerHTML = '<p class="status">Loading…</p>';
  sb.auth.onAuthStateChange((ev, s) => {
    if (s && s.user && !user) { user = s.user; setTimeout(afterSignIn, 0); }
    else if (ev === 'SIGNED_OUT' && user && mode === 'sb') { user = null; fam = null; mode = 'local'; if (sbChan) { try { sb.removeChannel(sbChan); } catch (e) {} sbChan = null; } stopSpeak(); $('#stage').classList.remove('on'); $('#stage').innerHTML = ''; document.body.style.overflow = ''; authNote = 'You were signed out. Sign in again to see your family.'; renderAuth(); }
  });
  const {data:{session}} = await sb.auth.getSession();
  if (session) { if (!user) { user = session.user; afterSignIn(); } return; }
  renderAuth();
}
function noSync() {
  if (location.protocol === 'file:') { startLocal(); return; }
  paintLeader();
  $('#app').innerHTML = `<section class="hero" style="display:block"><h2>Can’t reach sign-in right now</h2><p>Talk Time couldn’t connect to load your family. Check your internet, then try again. Some ad blockers or private browsing can also block it.</p><div class="acts" style="justify-content:flex-start"><button class="btn" data-act="reload">Try again</button></div></section>`;
}
if (window.claude) { loadLocal(); paintLeader(); renderHome(); }
else if (window.supabase) { paintLeader(); initSb().catch(noSync); }
else noSync();
(async () => {
  const [d, u, t, dc, sm] = await Promise.all([use('db'), use('user'), use('tts'), use('dictation'), use('sample')]);
  tts = t; dict = dc || webDictation(); ai = sm;
  if (dict) { dict.onFinal(({text}) => { if (micTarget && text) micTarget.value = (micTarget.value ? micTarget.value.trimEnd() + ' ' : '') + text; }); dict.onState(({state}) => { if (state === 'idle' && micBtn) { micBtn.classList.remove('live'); micBtn.lastChild.textContent = ' Tap to talk'; micBtn = null; } }); }
  if (d) { db = d; mode = 'db'; try { uid = u ? await u.id() : null; } catch (e) { uid = null; } subscribe(); }
  if (window.claude) { view.status = null; rerender(); }
})();
// Home screen app: lets the browser install Talk Time so it opens full screen.
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', () => { installEvt = null; toast('Talk Time is on your home screen.'); });
if (!window.claude && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/talk-time/sw.js', {scope:'/talk-time'}).catch(() => {});
function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function installHTML() {
  if (window.claude) return '';
  if (isStandalone()) return '<div class="installbox"><h3>Home screen app</h3><p style="margin:0">You’re using Talk Time from your home screen. 🎉</p></div>';
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let body;
  if (installEvt) body = '<p>Opens full screen like an app, with no browser bars.</p><button type="button" class="btn sm" data-act="install">Add to home screen</button>';
  else if (ios) body = '<p>Opens full screen like an app, with no browser bars.</p><ol><li>Open this page in <strong>Safari</strong>.</li><li>Tap the <strong>Share</strong> button (square with an arrow).</li><li>Tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li></ol>';
  else body = '<p>Opens full screen like an app, with no browser bars.</p><ol><li>Tap the browser menu <strong>⋮</strong>.</li><li>Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li><li>Open Talk Time from the new icon.</li></ol>';
  return '<div class="installbox"><h3>Add to home screen</h3>' + body + '</div>';
}

}

// Pick up new versions when an open tab comes back to the front (not during a talk).
(function () {
  if (window.claude) return;
  const mine = (document.querySelector('meta[name=tt-version]') || {}).content; if (!mine || mine === 'dev') return;
  let busy = false;
  async function check() {
    const st = document.getElementById('stage'), dl = document.getElementById('dlg');
    if (busy || document.visibilityState !== 'visible' || (st && st.classList.contains('on')) || (dl && dl.open)) return; busy = true;
    try { const r = await fetch(location.pathname + '?vcheck=' + Date.now(), {cache:'no-store'}); const t = await r.text(); const m = t.match(/name="tt-version" content="([^"]+)"/); if (m && m[1] !== mine) location.reload(); } catch (e) {}
    busy = false;
  }
  document.addEventListener('visibilitychange', check); setInterval(check, 30 * 60 * 1000);
})();
