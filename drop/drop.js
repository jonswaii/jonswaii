/* Jon Swaii drops: finder page + Jon's log. One file for both pages. */
{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day = t => new Date(t).toLocaleDateString('en-US', {month:'short', day:'numeric'});
const when = t => new Date(t).toLocaleString('en-US', {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
const SITE_URL = 'https://jonswaii.com/drop/?b=';
const RVA = [37.5407, -77.4360];
const params = new URLSearchParams(location.search);
const DEMO = window.DROP_DEMO === true || params.has('demo') || !(window.SITE && window.SITE.supabase && window.SITE.supabase.url);
const mine = { get(){ try { return localStorage.getItem('swaii-me') === '1'; } catch(e){ return false; } }, set(){ try { localStorage.setItem('swaii-me', '1'); } catch(e){} } };
const store = { get(k){ try { return sessionStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { sessionStorage.setItem(k,v); } catch(e){} } };

/* ---------- data: live (Supabase) or demo (sample boards, nothing saved) ---------- */
function demoData(){
  const now = Date.now(), d = n => new Date(now - n*864e5).toISOString();
  const P = {rva:[37.5407,-77.436,'Richmond'], ch:[37.531,-77.417,'Richmond'], cary:[37.553,-77.489,'Richmond'], scott:[37.568,-77.47,'Richmond'],
    pete:[37.2279,-77.4019,'Petersburg'], cville:[38.0293,-78.4767,'Charlottesville'], dc:[38.9072,-77.0369,'Washington'],
    nor:[36.8508,-76.2859,'Norfolk'], bk:[40.6782,-73.9442,'Brooklyn'], dur:[35.994,-78.8986,'Durham']};
  const t = (k, n, precise) => ({at:d(n), city:P[k][2], region:'', country:'United States', lat:P[k][0], lon:P[k][1], precise:!!precise});
  return [
    {id:'001', title:'Grandma Taught Me Which Words Get You Killed (study)', spot:'Behind the bench on the canal walk', dropped_at:d(21),
      taps:[t('rva',20,1),t('rva',20),t('cary',14),t('dc',9),t('dc',8),t('bk',2)],
      claims:[{at:d(20),name:'Dre',ig:'dre.paints',public:true,city:'Richmond'},{at:d(9),name:'Nia',ig:'nia.k',public:false,city:'Washington'},{at:d(2),name:'Marcus',ig:'mvrcus_',public:true,city:'Brooklyn'}]},
    {id:'002', title:'Small teeth', spot:'Taped under the rail at the floodwall', dropped_at:d(16),
      taps:[t('ch',15,1),t('ch',15),t('pete',6)], claims:[{at:d(15),name:'Kay',ig:null,public:false,city:'Richmond'}]},
    {id:'003', title:'The Whisper', spot:'Leaned on the mural wall off Broad', dropped_at:d(12),
      taps:[t('scott',11,1),t('cville',7),t('cville',7),t('nor',3)],
      claims:[{at:d(11),name:'Jaylen',ig:'jaylen.rva',public:true,city:'Richmond'},{at:d(7),name:'Sam',ig:'sam_draws',public:true,city:'Charlottesville'}]},
    {id:'004', title:'Burn study no. 4', spot:'Inside the free library box on Grace', dropped_at:d(5),
      taps:[t('cary',4,1),t('dur',1)], claims:[{at:d(4),name:'Toni',ig:'toni.wav',public:true,city:'Richmond'}]},
    {id:'005', title:'', spot:'Not hidden yet', dropped_at:d(0), taps:[], claims:[]}
  ];
}
let DB = null;
async function api(){
  if (DB) return DB;
  if (DEMO){
    const boards = demoData();
    const find = id => boards.find(b => b.id === id);
    const view = b => b && ({id:b.id, title:b.title, dropped_at:b.dropped_at, taps:b.taps.length,
      cities:new Set(b.taps.map(t => t.city)).size,
      owners:b.claims.map((c,i) => ({n:i+1, at:c.at, ig:c.public ? c.ig : null, city:c.city}))});
    DB = {
      demo:true,
      view: async id => view(find(id)),
      tap: async (id, g) => { const b = find(id); if (!b) return null; b.taps.push({at:new Date().toISOString(), city:g.city, lat:g.lat, lon:g.lon, precise:false}); return 'demo-' + b.taps.length; },
      pin: async () => true,
      claim: async (id, tap, name, ig, pub) => { const b = find(id); b.claims.push({at:new Date().toISOString(), name, ig:ig || null, public:pub, city:'Richmond'}); return b.claims.length; },
      check: async () => true,
      all: async () => boards,
      pub: async () => boards.filter(b => new Date(b.dropped_at) <= new Date()).map(b => ({id:b.id, title:b.title, dropped_at:b.dropped_at,
        taps:b.taps.map(t => ({at:t.at, city:t.city, lat:Math.round(t.lat*10)/10, lon:Math.round(t.lon*10)/10})),
        owners:b.claims.map((c,i) => ({n:i+1, at:c.at, ig:c.public ? c.ig : null, city:c.city}))})),
      save: async (p, id, title, spot, at) => { const b = find(id); if (b) Object.assign(b, {title, spot, dropped_at:at}); else boards.push({id, title, spot, dropped_at:at, taps:[], claims:[]}); return true; }
    };
    return DB;
  }
  const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient(SITE.supabase.url, SITE.supabase.key, {auth:{persistSession:false}});
  const rpc = async (f, a) => { const {data, error} = await sb.rpc(f, a); if (error) throw error; return data; };
  DB = {
    view: id => rpc('drop_view', {p_board:id}),
    tap: (id, g) => rpc('drop_tap', {p_board:id, p_city:g.city, p_region:g.region, p_country:g.country, p_lat:g.lat, p_lon:g.lon}),
    pin: (tap, lat, lon) => rpc('drop_pin', {p_tap:tap, p_lat:lat, p_lon:lon}),
    claim: (id, tap, name, ig, pub) => rpc('drop_claim', {p_board:id, p_tap:tap, p_name:name, p_ig:ig, p_public:pub}),
    check: p => rpc('admin_check', {p_pass:p}),
    all: p => rpc('admin_drops', {p_pass:p}),
    pub: () => rpc('drops_public', {}),
    save: (p, id, title, spot, at) => rpc('admin_drop_save', {p_pass:p, p_id:id, p_title:title, p_spot:spot, p_dropped_at:at})
  };
  return DB;
}

/* rough city from the internet connection (ipapi.co). Falls back to nothing. */
async function roughGeo(){
  if (DEMO) return {city:'Richmond', region:'Virginia', country:'United States', lat:37.54, lon:-77.44};
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 3500);
    const r = await fetch('https://ipapi.co/json/', {signal:ctl.signal}); const j = await r.json();
    if (j.error) throw 0;
    return {city:j.city || null, region:j.region || null, country:j.country_name || null, lat:j.latitude ?? null, lon:j.longitude ?? null};
  } catch(e){ return {city:null, region:null, country:null, lat:null, lon:null}; }
}

/* ---------- embers ---------- */
function embers(){
  const c = $('#embers'); if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const x = c.getContext && c.getContext('2d'); if (!x) return; let W, H, ps = [];
  const size = () => { W = c.width = innerWidth * devicePixelRatio; H = c.height = innerHeight * devicePixelRatio; };
  size(); addEventListener('resize', size);
  const spawn = (y) => ({x:Math.random()*W, y:y ?? H + 10, r:(Math.random()*1.6 + .4)*devicePixelRatio, v:(Math.random()*.6 + .25)*devicePixelRatio, s:Math.random()*6.28, l:1});
  for (let i = 0; i < 70; i++) ps.push(spawn(Math.random()*H));
  const tick = () => {
    x.clearRect(0, 0, W, H);
    for (const p of ps){
      p.y -= p.v; p.s += .02; p.x += Math.sin(p.s) * .5 * devicePixelRatio; p.l -= .0012;
      if (p.y < -10 || p.l <= 0) Object.assign(p, spawn());
      const a = Math.max(0, p.l) * (.55 + .45*Math.sin(p.s*3));
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.28);
      x.fillStyle = `rgba(255,${90 + (p.r*30|0)},31,${a})`; x.shadowColor = '#ff5a1f'; x.shadowBlur = 8*devicePixelRatio; x.fill();
    }
    requestAnimationFrame(tick);
  };
  tick();
}

/* ---------- finder page ---------- */
async function initClaim(){
  const root = $('#claim'); if (!root) return;
  const id = (params.get('b') || window.DROP_BOARD || '').replace(/\D/g, '').padStart(3, '0').slice(-3);
  const db = await api();
  let v = null; try { v = await db.view(id); } catch(e){}
  if (!v){ $('#lost').hidden = false; $('#found').hidden = true; return; }
  const key = 'drop-' + v.id;
  let tap = store.get(key + '-tap');
  const me = mine.get();
  if (me){ const n = document.createElement('div'); n.className = 'metest'; n.textContent = "Your phone. Test tap, not logged."; document.body.appendChild(n); }
  if (!tap && !me){
    const g = await roughGeo();
    try { tap = await db.tap(v.id, g); if (tap) store.set(key + '-tap', tap); v = await db.view(id) || v; } catch(e){}
  }
  const paint = () => {
    $('#bnum').textContent = v.id;
    document.title = 'Drop ' + v.id + ' · Jon Swaii';
    $('#btitle').textContent = v.title ? '“' + v.title + '”' : '';
    const owners = v.owners || [];
    $('#stats').innerHTML = `<span>Dropped <b>${esc(day(v.dropped_at))}</b></span><span>Tapped <b>${v.taps}</b> ${v.taps === 1 ? 'time' : 'times'}</span><span><b>${owners.length}</b> ${owners.length === 1 ? 'owner' : 'owners'}${v.cities > 1 ? ` in <b>${v.cities}</b> cities` : ''}</span>`;
    $('#links').innerHTML = `<li class="found"><b>Dropped</b> <span class="mute">· ${esc(day(v.dropped_at))} · somewhere in Richmond</span></li>` +
      owners.map(o => `<li><b>Owner ${o.n}</b> · ${o.ig ? '@' + esc(o.ig) : '<span class="mute">kept it quiet</span>'} <span class="mute">${o.city ? '· ' + esc(o.city) : ''} · ${esc(day(o.at))}</span></li>`).join('') +
      (owners.length ? '' : `<li class="mute">Nobody's claimed it yet. You'd be first.</li>`);
  };
  paint();
  const doneN = store.get(key + '-n');
  if (doneN) showDone(+doneN);
  function showDone(n){
    $('#form').hidden = true; $('#done').hidden = false;
    $('#ownern').textContent = '#' + n;
    $('#donesub').textContent = 'Owner ' + n + ' of board ' + v.id + '.';
  }
  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('#fname').value.trim(), ig = $('#fig').value.trim().replace(/^@/, '');
    const m = $('#fmsg'); m.className = 'msg';
    if (!name){ m.textContent = 'Put a name on it.'; m.className = 'msg err'; return; }
    if (ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig)){ m.textContent = "That @ doesn't look right."; m.className = 'msg err'; return; }
    const btn = $('#fgo'); btn.disabled = true; m.textContent = 'Burning your name in…';
    try {
      const n = await db.claim(v.id, (tap && !String(tap).startsWith('demo')) ? tap : null, name, ig || null, $('#fpub').checked);
      store.set(key + '-n', n); v = await db.view(id) || v; paint(); showDone(n); m.textContent = '';
    } catch(err){ btn.disabled = false; m.textContent = "Didn't save. Try again in a sec."; m.className = 'msg err'; }
  });
  $('#pin').addEventListener('click', () => {
    const m = $('#pinmsg'), b = $('#pin');
    if (!tap){ m.textContent = "Couldn't log this tap, so there's nothing to pin."; return; }
    if (db.demo){ b.disabled = true; m.textContent = 'Pinned. (Sample: nothing saved.)'; return; }
    if (!navigator.geolocation){ m.textContent = "Your phone won't share location here. That's fine."; return; }
    b.disabled = true; m.textContent = 'Asking your phone…';
    navigator.geolocation.getCurrentPosition(async p => {
      try { await db.pin(tap, p.coords.latitude, p.coords.longitude); m.textContent = 'Pinned. Thanks.'; } catch(e){ m.textContent = "Didn't save the pin."; b.disabled = false; }
    }, () => { m.textContent = 'No pin. All good.'; b.disabled = false; }, {enableHighAccuracy:true, timeout:10000});
  });
}

/* ---------- the burn map ---------- */
function miles(a, b){
  const R = 3958.8, t = Math.PI/180, dl = (b[0]-a[0])*t, dn = (b[1]-a[1])*t;
  const h = Math.sin(dl/2)**2 + Math.cos(a[0]*t)*Math.cos(b[0]*t)*Math.sin(dn/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
function bearing(a, b){
  const t = Math.PI/180, y = Math.sin((b[1]-a[1])*t)*Math.cos(b[0]*t);
  const x = Math.cos(a[0]*t)*Math.sin(b[0]*t) - Math.sin(a[0]*t)*Math.cos(b[0]*t)*Math.cos((b[1]-a[1])*t);
  return Math.atan2(y, x);
}
const MAXMI = 600, S = 1000, C = S/2, R0 = S*.46;
const rad = d => R0 * Math.log1p(d) / Math.log1p(MAXMI);
function xy(lat, lon){ const p = [lat, lon], d = Math.min(miles(RVA, p), MAXMI), b = bearing(RVA, p), r = rad(d); return [C + r*Math.sin(b), C - r*Math.cos(b)]; }

function drawMap(svg, boards, upto){
  const rings = [1, 5, 25, 100, 500];
  let h = `<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  h += rings.map(m => `<circle class="ring" cx="${C}" cy="${C}" r="${rad(m).toFixed(1)}"/><text class="ringl" x="${C + 4}" y="${(C - rad(m) - 5).toFixed(1)}">${m} mi</text>`).join('');
  h += `<text class="ringl" x="${C}" y="22" text-anchor="middle">N</text><circle cx="${C}" cy="${C}" r="3" fill="rgba(236,230,218,.6)"/><text class="cityl" x="${C + 8}" y="${C + 16}">RVA</text>`;
  const cities = new Map();
  boards.forEach(b => {
    const pts = (b.taps || []).filter(t => t.lat != null && t.lon != null && (upto == null || new Date(t.at) <= upto)).map(t => ({...t, p:xy(t.lat, t.lon)}));
    if (!pts.length) return;
    let d = `M${pts[0].p[0].toFixed(1)},${pts[0].p[1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++){
      const [x0, y0] = pts[i-1].p, [x1, y1] = pts[i].p, mx = (x0 + x1)/2 - (y1 - y0)*.18, my = (y0 + y1)/2 + (x1 - x0)*.18;
      d += ` Q${mx.toFixed(1)},${my.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
    const last = pts[pts.length - 1].p;
    h += `<g class="b" data-b="${esc(b.id)}"><path class="path" d="${d}"/>` +
      pts.map((t, i) => `<circle class="dot${i === 0 ? ' start' : ''}" cx="${t.p[0].toFixed(1)}" cy="${t.p[1].toFixed(1)}" r="${i === pts.length - 1 ? 6 : 3.5}"/>`).join('') +
      `<text class="boardl" x="${(last[0] + 9).toFixed(1)}" y="${(last[1] - 8).toFixed(1)}">${esc(b.id)}</text></g>`;
    pts.forEach(t => { if (t.city && miles(RVA, [t.lat, t.lon]) > 8 && !cities.has(t.city)) cities.set(t.city, t.p); });
  });
  cities.forEach((p, n) => { h += `<text class="cityl" x="${(p[0] + 9).toFixed(1)}" y="${(p[1] + 16).toFixed(1)}">${esc(n)}</text>`; });
  svg.setAttribute('viewBox', `0 0 ${S} ${S}`);
  svg.innerHTML = h;
}

/* ---------- Jon's log ---------- */
async function initLog(){
  const root = $('#log'); if (!root) return;
  const db = await api();
  let pass = store.get('swaii-admin') || '', boards = [], open = null, focus = null;
  const unlock = async () => {
    const p = ($('#pass') && $('#pass').value.trim()) || pass; if (!p && !db.demo) return;
    $('#gmsg').textContent = 'Checking…';
    let ok = false; try { ok = await db.check(p); } catch(e){}
    if (!ok){ $('#gmsg').textContent = 'Wrong passcode.'; return; }
    pass = p; store.set('swaii-admin', p); if (!db.demo) mine.set(); $('#gate').hidden = true; $('#app').hidden = false; load();
  };
  $('#go').addEventListener('click', unlock);
  $('#pass').addEventListener('keydown', e => { if (e.key === 'Enter') unlock(); });
  if (pass || db.demo) unlock();

  async function load(){ try { boards = await db.all(pass) || []; } catch(e){ boards = []; } render(); }
  function owner(b){ const c = b.claims[b.claims.length - 1]; return c ? c : null; }
  function render(){
    const taps = boards.reduce((a, b) => a + b.taps.length, 0), owners = boards.reduce((a, b) => a + b.claims.length, 0);
    const cities = new Set(boards.flatMap(b => b.taps.map(t => t.city).filter(Boolean)));
    const far = boards.flatMap(b => b.taps).filter(t => t.lat != null).reduce((m, t) => Math.max(m, miles(RVA, [t.lat, t.lon])), 0);
    $('#kpis').innerHTML = [[boards.length, 'boards'], [taps, 'taps and scans'], [owners, 'owners'], [Math.round(far) + ' mi', 'farthest one got']]
      .map(([n, l]) => `<div><b>${esc(n)}</b><span>${l}</span></div>`).join('');
    drawMap($('#map'), boards);
    $('#map').classList.toggle('dim', !!focus);
    if (focus) $('#map').querySelectorAll('.b').forEach(g => g.classList.toggle('on', g.dataset.b === focus));
    const nolocs = boards.flatMap(b => b.taps).filter(t => t.lat == null).length;
    $('#maptxt').textContent = (focus ? 'Board ' + focus + ' only. ' : 'Every board, every tap. ') + (nolocs ? nolocs + ' taps had no location.' : 'White dot = first tap.');
    $('#list').innerHTML = boards.map(b => {
      const o = owner(b), last = b.taps[b.taps.length - 1];
      const ev = [...b.taps.map(t => ({at:t.at, what:'Tap', where:[t.city, t.region].filter(Boolean).join(', ') + (t.precise ? ' (pinned)' : ''), who:''})),
                  ...b.claims.map((c, i) => ({at:c.at, what:'Claimed · owner ' + (i + 1), where:c.city || '', who:c.name + (c.ig ? ' · @' + c.ig : '') + (c.public ? '' : ' (private)')}))]
                 .sort((a, z) => new Date(a.at) - new Date(z.at));
      return `<div class="bd" data-b="${esc(b.id)}"><button aria-expanded="${open === b.id}"><span class="n">${esc(b.id)}</span>
        <span class="t"><b>${esc(b.title || 'Untitled')}</b><span>${esc(b.spot || '')} · dropped ${esc(day(b.dropped_at))}</span></span>
        <span class="c"><b>${o ? esc(o.ig ? '@' + o.ig : o.name) : '—'}</b>${b.taps.length} taps${last ? ' · last ' + esc(day(last.at)) : ''}</span></button>
        ${open === b.id ? `<div class="bdx">
          <div class="linkrow"><code>${esc(SITE_URL + b.id)}</code><button class="ghost" data-copy="${esc(SITE_URL + b.id)}">Copy link</button><button class="ghost" data-tag="${esc(b.id)}">Hang tag</button><button class="ghost" data-focus="${esc(b.id)}">${focus === b.id ? 'Show all on map' : 'Only this on map'}</button></div>
          ${ev.length ? `<table class="stack"><thead><tr><th>When</th><th>What</th><th>Where</th><th>Who</th></tr></thead><tbody>${ev.map(e => `<tr><td>${esc(when(e.at))}</td><td>${e.what.startsWith('Claimed') ? '<span class="pill">' + esc(e.what) + '</span>' : esc(e.what)}</td><td>${esc(e.where || '—')}</td><td>${esc(e.who)}</td></tr>`).join('')}</tbody></table>` : '<p class="mute">Nobody has tapped it yet.</p>'}
        </div>` : ''}</div>`;
    }).join('') || '<p class="mute">No boards yet. Add your first one below.</p>';
    const nums = boards.map(b => +b.id).filter(Boolean);
    $('#nid').value = String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0');
  }
  $('#list').addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]'), t = e.target.closest('[data-tag]'), f = e.target.closest('[data-focus]');
    if (c){ try { await navigator.clipboard.writeText(c.dataset.copy); c.textContent = 'Copied'; } catch(er){ c.textContent = 'Copy failed'; } return; }
    if (t){ showTag(boards.find(b => b.id === t.dataset.tag)); return; }
    if (f){ focus = focus === f.dataset.focus ? null : f.dataset.focus; render(); return; }
    const head = e.target.closest('.bd>button'); if (!head) return;
    const id = head.parentElement.dataset.b; open = open === id ? null : id; render();
  });
  $('#addform').addEventListener('submit', async e => {
    e.preventDefault();
    const id = $('#nid').value.replace(/\D/g, '').padStart(3, '0').slice(-3), m = $('#amsg');
    const at = $('#ndate').value ? new Date($('#ndate').value + 'T12:00').toISOString() : new Date().toISOString();
    try { await db.save(pass, id, $('#ntitle').value, $('#nspot').value, at); m.textContent = 'Board ' + id + ' saved. Its link: ' + SITE_URL + id; open = id; $('#ntitle').value = $('#nspot').value = ''; load(); }
    catch(er){ m.textContent = "Didn't save."; }
  });

  /* record mode: the burn spreads tap by tap, no names or spots on screen */
  $('#record').addEventListener('click', () => {
    const svg = $('#map'), all = boards.flatMap(b => b.taps.map(t => new Date(t.at))).sort((a, z) => a - z);
    if (!all.length) return;
    focus = null; svg.classList.remove('dim'); $('#list').hidden = true; $('#kpis').hidden = true;
    svg.scrollIntoView({behavior:'smooth', block:'center'});
    let i = 0;
    const step = () => {
      drawMap(svg, boards, all[i]);
      svg.querySelectorAll('.path').forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = 0; });
      $('#maptxt').textContent = all[i].toLocaleDateString('en-US', {month:'long', day:'numeric'});
      if (++i < all.length) setTimeout(step, 650); else setTimeout(() => { $('#list').hidden = false; $('#kpis').hidden = false; render(); }, 2600);
    };
    step();
  });

  window.dropShowTag = id => { open = id; render(); showTag(boards.find(b => b.id === id)); };
  async function showTag(b){
    const box = $('#tagbox'); box.hidden = false;
    box.innerHTML = `<div class="tags printing">
      <div class="tag"><span class="hole"></span><span class="sig">№</span><span class="tn">${esc(b.id)}</span>
        <span class="tt">You found a<br>Jon Swaii drop.</span><span class="th">it's yours. tap or scan to claim it.</span>
        <span class="qr" id="qr"></span><span class="tap"><i>NFC</i>or tap your phone here</span><span class="sig">jonswaii.com/drop</span></div>
      <div class="tag back"><span class="hole"></span><p>Nobody hung this here by accident.</p><p>Take it home.<br>Claim it so the next one<br>knows where it's been.</p><span class="sig">@jonswaii</span></div>
    </div><div class="row"><button class="ghost" id="tagprint">Print</button><button class="ghost" id="tagclose">Close</button></div>
    <p class="small mute">Print on heavy cardstock at 100%. Stick an NFC sticker behind the dashed circle. Same link goes in the hidden NFC on the back of the board.</p>`;
    $('#tagprint').onclick = () => { try { window.print(); } catch(e){} };
    $('#tagclose').onclick = () => { box.hidden = true; };
    box.scrollIntoView({behavior:'smooth', block:'start'});
    try {
      if (!window.QRCode) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      new QRCode($('#qr'), {text:SITE_URL + b.id, width:220, height:220, colorDark:'#15110d', colorLight:'#ffffff', correctLevel:QRCode.CorrectLevel.M});
    } catch(e){ $('#qr').textContent = 'QR needs internet'; }
  }
}

/* ---------- public drop map ---------- */
async function initMap(){
  const root = $('#pubmap'); if (!root) return;
  const db = await api();
  let boards = [];
  try { boards = await db.pub() || []; } catch(e){ boards = []; }
  const svg = $('#pmap');
  const trail = b => { const out = []; (b.taps || []).forEach(t => { if (t.city && out[out.length - 1] !== t.city) out.push(t.city); }); return out; };
  const draw = () => {
    const owners = boards.reduce((a, b) => a + (b.owners || []).length, 0), found = boards.filter(b => (b.owners || []).length).length;
    const far = boards.flatMap(b => b.taps || []).filter(t => t.lat != null).reduce((m, t) => Math.max(m, miles(RVA, [t.lat, t.lon])), 0);
    $('#pkpis').innerHTML = [[boards.length, 'boards out'], [found, 'found'], [owners, 'owners so far'], [Math.round(far) + ' mi', 'farthest one got']]
      .map(([n, l]) => `<div><b>${esc(n)}</b><span>${l}</span></div>`).join('');
    drawMap(svg, boards);
    $('#ptxt').textContent = boards.length ? 'Every dot is a tap. White dot is where it was first found.' : 'First drop is coming.';
    $('#plist').innerHTML = boards.map(b => {
      const os = b.owners || [], o = os[os.length - 1], tr = trail(b);
      const who = o ? `Owner #${o.n}${o.ig ? ` · <a href="https://instagram.com/${encodeURIComponent(o.ig)}" target="_blank" rel="noopener">@${esc(o.ig)}</a>` : ' · keeping it quiet'}` : 'Still out there';
      return `<div class="bd pubbd"><div class="pubrow"><span class="n">${esc(b.id)}</span>
        <span class="t"><b>${esc(b.title || 'Untitled')}</b><span>Dropped ${esc(day(b.dropped_at))}${tr.length ? ' · ' + esc(tr.join(' → ')) : ''}</span></span>
        <span class="c${o ? '' : ' out'}">${who}</span></div></div>`;
    }).join('') || '<p class="mute">No boards out yet. Follow <a href="https://instagram.com/jonswaii" target="_blank" rel="noopener">@jonswaii</a> for the first clue.</p>';
  };
  draw();
  $('#pplay').addEventListener('click', () => {
    const all = boards.flatMap(b => (b.taps || []).filter(t => t.lat != null).map(t => new Date(t.at))).sort((a, z) => a - z);
    if (!all.length) return;
    const btn = $('#pplay'); btn.disabled = true; svg.scrollIntoView({behavior:'smooth', block:'center'});
    let i = 0;
    const step = () => {
      drawMap(svg, boards, all[i]);
      $('#ptxt').textContent = all[i].toLocaleDateString('en-US', {month:'long', day:'numeric'});
      if (++i < all.length) setTimeout(step, 650); else setTimeout(() => { btn.disabled = false; draw(); }, 2200);
    };
    step();
  });
}

embers();
initClaim();
initLog();
initMap();
}
