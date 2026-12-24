const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', tree: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4', pin: 'M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.800-7 11-7 11zM12 12.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6.500 7-6.500s7 2.500 7 6.500M16 3.500a4 4 0 010 7M18.500 15c2.200.9 3.500 3 3.500 6', cal: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5', check: 'M4 4h16v16H4zM8 12l3 3 5-6',
  flag: 'M5 21V4M5 4h13l-3 4.500 3 4.500H5', inbox: 'M3 13l3-9h12l3 9v7H3zM3 13h5l2 3h4l2-3h5', chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM9 19.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', down: 'M12 4v11M7 11l5 5 5-5M4 20h16', up: 'M12 20V9M7 13l5-5 5 5M4 4h16', edit: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', back: 'M9 5l7 7-7 7', more: 'M4 12a1 1 0 102 0 1 1 0 00-2 0M11 12a1 1 0 102 0 1 1 0 00-2 0M18 12a1 1 0 102 0 1 1 0 00-2 0', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5', cam: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.500 3.500 0 100-7 3.500 3.500 0 000 7z', chat: 'M4 5h16v11H9l-5 4z', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7', log: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', out: 'M14 4h6v16h-6M9 8l-4 4 4 4M5 12h10', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', pen: 'M4 5h16M4 12h10M4 19h7M15 19l1-4 5-5 3 3-5 5z', print: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z', a: 'M6 15l6-6 6 6', z: 'M6 9l6 6 6-6'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const NAV = [['home', 'الرئيسية', 'home'], ['structure', 'الهيكل', 'tree'], ['centers', 'المراكز', 'pin'], ['members', 'الأعضاء', 'users'], ['districts', 'الدوائر', 'grid'], ['meetings', 'الاجتماعات', 'cal'], ['tasks', 'التكليفات', 'check'], ['events', 'الأنشطة', 'flag'], ['requests', 'طلبات المواطنين', 'inbox'], ['money', 'الحسابات المالية', 'money'], ['files', 'الأرشيف', 'file'], ['elec', 'الانتخابات', 'vote'], ['news', 'التنبيهات', 'bell'], ['reports', 'التقارير', 'chart'], ['rank', 'ترتيب المراكز', 'rank'], ['users', 'الحسابات والصلاحيات', 'user'], ['log', 'سجل الحركات', 'log'], ['setup', 'الإعدادات', 'gear'], ['me', 'صفحتي', 'user']];

// ———— البيئة: صفحة كلود، أو السيرفر (cloud.js)، أو النموذج (demo.js) ————
const Env = window.Env || {
  mode: 'artifact', user: { role: 'admin', c: '', name: '' },
  async start() { if (!window.claude?.use) throw { msg: 'البرنامج ده بيتفتح من claude.ai بحسابك عشان يوصل للبيانات.' }; claude.use('downloads').then(x => this.dl = x).catch(() => { }); this.db = await claude.use('db'); if (!this.db) throw { msg: 'مقدرناش نوصل للبيانات. سجّل دخول بحسابك على claude.ai وافتح البرنامج تاني.' }; },
  async savePic(k, blob) { const as = await claude.use('assets'); if (!as) throw 0; return 'a:' + (await as.upload(blob)).id; },
  async pic(k, r) { return '/_blob/' + r.slice(2); }
};
let U = Env.user; const isAdm = () => ['gov', 'admin'].includes(U.role), isCen = () => U.role === 'center', isCom = () => U.role === 'com', isWide = () => ['gov', 'admin', 'view'].includes(U.role), isGiver = () => U.role === 'gov' || !!U.g, isSelf = () => ['member', 'agent'].includes(U.role);
// كل نوع بيانات له صلاحية لوحده: 0 مخفي، 1 يشوف، 2 يعدّل
const lv = t => U.role === 'gov' ? 2 : +(U.p?.[t] || 0), rt = a => String(a || '').split('~')[0], myArea = () => isCen() ? U.c : isCom() ? U.k : '';
const VM = { home: 'posts', structure: 'posts', centers: 'posts', center: 'posts', com: 'posts', entry: 'posts', districts: 'posts', members: 'members', meetings: 'meetings', tasks: 'tasks', events: 'events', requests: 'requests', money: 'money', files: 'files', elec: 'sites', reports: 'reports', rank: 'reports', setup: 'setup', log: 'log' };
const seeV = v => v === 'users' ? isGiver() : ['news', 'me'].includes(v) || (VM[v] ? lv(VM[v]) > 0 : false);
const nav = () => { const n = NAV.filter(x => x[0] !== 'me' && seeV(x[0])); if (isSelf()) return NAV.filter(x => ['me', 'news'].includes(x[0])); if (isCen()) return [['center-' + U.c, 'أمانتي', 'home'], ...n.filter(x => !['home', 'structure', 'centers', 'districts', 'setup', 'log', 'rank'].includes(x[0]))]; if (isCom()) return [['com-' + U.k.replace('~', '-'), 'أمانتي', 'home'], ...n.filter(x => !['home', 'structure', 'centers', 'districts', 'setup', 'log', 'rank', 'reports', 'elec'].includes(x[0]))]; return lv('posts') ? n : [['news', 'التنبيهات', 'bell'], ...n.filter(x => x[0] !== 'news')]; };
const scope = c => isWide() ? c : { ...c, centers: isCen() || isCom() ? c.centers.filter(x => x.id === rt(myArea())) : c.centers };
// كل زرار تعديل بيختفي لو صاحبه مامعاهوش صلاحية تعديل في النوع ده. والمنع الحقيقي في قواعد السيرفر
const WB = { members: 'member import bulkPic picFor editMem delMem approve apprAll pickX pickP waList', posts: 'unit delUnit swap endPost entSave fullUp', meetings: 'decAdd decDel meetSave waMeet', setup: 'cfgAdd cfgEd cfgDel cfgUp cfgDn restore initCfg', money: '', files: '', sites: 'siteUp agAdd agDel', cands: '', tasks: 'decTask', events: '', requests: '', units: '', news: '' };
const KD = { meeting: 'meetings', task: 'tasks', event: 'events', request: 'requests', money: 'money', file: 'files', cand: 'cands', site: 'sites', news: 'news', member: 'members', unit: 'units' };
document.head.insertAdjacentHTML('beforeend', `<style>${Object.entries(WB).map(([t, a]) => [...a.split(' ').filter(Boolean).map(x => `.no-${t} [data-a=${x}]`), ...Object.entries(KD).filter(([, c]) => c === t).map(([k]) => `.no-${t} [data-a=new][data-k=${k}]`), ...(t === 'posts' ? ['.no-posts [data-to^=entry]'] : [])].join()).filter(Boolean).join()}{display:none!important}</style>`);
const roCls = () => { for (const t in WB) document.body.classList.toggle('no-' + t, lv(t) < 2); };

// ———— البيانات ————
const COLS = ['members', 'posts', 'units', 'meetings', 'tasks', 'events', 'requests', 'money', 'files', 'cands', 'sites', 'news'];
const S = { cfg: null, live: {}, draft: {}, open: new Set(), page: 1, f: {}, view: 'home', id: '' };
COLS.forEach(c => S[c] = new Map());
let db = null, idx = new Map(), byMem = new Map(), stub = new Map();
const SAVE = {};
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const fd = (s, o = { day: 'numeric', month: 'long', year: 'numeric' }) => { if (!/^\d{4}-\d\d-\d\d/.test(s || '')) return ''; const d = new Date(s.slice(0, 10) + 'T00:00'); return isNaN(d) ? '' : d.toLocaleDateString('ar-EG-u-nu-latn', o); };
const ft = t => { if (!/^\d\d:\d\d/.test(t || '')) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'ص' : 'م'}`; };
const lat = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const nz = s => lat(s).toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
const all = c => [...S[c].values()];
const mem = id => S.members.get(id) || stub.get(id);
const center = id => (S.raw || S.cfg)?.centers.find(c => c.id === id);
const full = c => c.kind + ' ' + c.name;
const cname = id => String(id || '').includes('~') ? comName(comDef(id)) + '، ' + cname(rt(id)) : id === 'gov' ? S.cfg.gov : id === 'all' ? 'كل الحسابات' : center(id) ? full(center(id)) : id ? 'مركز محذوف' : 'من غير مركز';
const uname = id => S.units.get(id)?.name || '';
const KEY = { gov: 'govPosts', center: 'centerPosts', unit: 'unitPosts' };
const up1 = a => a === 'gov' ? 'gov' : String(a).includes('~') ? 'com' : 'center';
const comDef = ar => { const [a, p] = ar.split('~'); return S.cfg?.[KEY[up1(a)]].find(d => d.id === p); };
const comName = d => !d ? 'أمانة محذوفة' : d.com === 'women' ? 'أمانة المرأة' : d.com === 'youth' ? 'اتحاد الشباب' : d.id === 'org' ? 'أمانة التنظيم' : d.name.replace(/^[أا]مين[ةه]? /, 'أمانة ');
const defs = (sc, ar) => S.cfg?.[sc === 'com' ? comDef(ar)?.com : KEY[sc]] || [];
const postDef = (sc, id, ar) => defs(sc, ar || '').find(p => p.id === id);
const pn = p => postDef(p.scope, p.post, p.area)?.name || p.title || 'منصب محذوف';
const dn = (d, ar) => { const k = center(ar)?.kind; return k ? d.name.replace('المركز', k === 'قسم' ? 'القسم' : k === 'مدينة' ? 'المدينة' : 'المركز') : d.name; };
const where = (sc, ar) => sc === 'gov' ? S.cfg.gov : sc === 'unit' ? `${uname(ar)}، ${cname(S.units.get(ar)?.center)}` : sc === 'com' ? `${comName(comDef(ar))}، ${cname(ar.split('~')[0])}` : cname(ar);
const STAT = { active: 'عامل', pending: 'تحت المراجعة', frozen: 'موقوف', left: 'ترك الحزب' };
const TST = { new: 'جديد', doing: 'شغال', done: 'خلص' }, RST = { new: 'جديد', doing: 'بيتابع', done: 'اتحل', no: 'ماينفعش يتنفذ' }, EST = { plan: 'مخطط', done: 'اتنفذ', off: 'اتلغى' };

function reindex() {
  idx = new Map(); byMem = new Map(); stub = new Map();
  for (const p of S.posts.values()) {
    if (p.member && p.name && !S.members.has(p.member)) stub.set(p.member, { id: p.member, name: p.name, stub: 1 });
    if (p.to) continue;
    const k = p.scope + '|' + p.area + '|' + p.post; (idx.get(k) || idx.set(k, []).get(k)).push(p);
    (byMem.get(p.member) || byMem.set(p.member, []).get(p.member)).push(p);
  }
}
const holders = (sc, area, post) => idx.get(sc + '|' + area + '|' + post) || [];
function slots(sc, area) {
  const out = [];
  if (sc === 'com') { const [a, p] = area.split('~'), d = comDef(area); if (!d) return out; out.push({ d, a: holders(up1(a), a, p)[0] || null, sc: up1(a), ar: a, i: 0 }); }
  for (const d of defs(sc, area)) { const h = holders(sc, area, d.id), n = Math.max(d.seats || 1, h.length); for (let i = 0; i < n; i++) out.push({ d, a: h[i] || null, sc, ar: area, i }); }
  return out;
}
const fill = (sc, area) => { const s = slots(sc, area); return { n: s.length, f: s.filter(x => x.a).length, s }; };
const head1 = (sc, area) => { const d = defs(sc, area)[0]; return d ? holders(sc, area, d.id)[0] : null; };
const pname = p => mem(p.member)?.name || p.name || 'عضو محذوف';
const ptitle = p => { const d = postDef(p.scope, p.post, p.area); return (d ? dn(d, p.area) : p.title || 'منصب محذوف') + '، ' + where(p.scope, p.area); };
const age = b => { if (!b) return null; const t = new Date(), d = new Date(b + 'T00:00'); let a = t.getFullYear() - d.getFullYear(); if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) a--; return a; };
function readNid(v) {
  v = lat(v).replace(/\D/g, ''); if (!/^[23]\d{13}$/.test(v)) return null;
  const y = (v[0] === '2' ? 1900 : 2000) + +v.slice(1, 3), m = +v.slice(3, 5), d = +v.slice(5, 7), dt = new Date(y, m - 1, d);
  if (dt.getMonth() !== m - 1 || dt.getDate() !== d || dt > new Date()) return null;
  return { nid: v, birth: iso(dt), gender: +v[12] % 2 ? 'm' : 'f' };
}
const fixPhone = v => { v = lat(v).replace(/[^\d+]/g, '').replace(/^(\+|00)?20(?=1\d{9}$)/, '0'); return /^1\d{9}$/.test(v) ? '0' + v : v; };

const ERR = { quota_exceeded: 'المساحة اتملت. امسح بيانات قديمة أو كلّم اللي بيدير البرنامج.', resource_exhausted: 'فيه ضغط على الحفظ. استنى ثواني وجرّب تاني.', invalid_argument: 'ماينفعش تحفظ من حسابك ده. محتاج صلاحية تعديل.', dup_nid: 'الرقم القومي ده متسجل في مركز تاني.', 'permission-denied': 'حسابك مش مسموحله بالتعديل ده.', 'resource-exhausted': 'الحد المجاني لليوم خلص. كمّل بكرة، والمتسجل محفوظ.', revoked: 'الاتصال بالبيانات اتقطع. اقفل البرنامج وافتحه تاني.' };
const chain = {}, wait = ms => new Promise(r => setTimeout(r, ms));
function write(path, data, silent) {
  const run = async () => {
    if (!db) throw { code: 'revoked' };
    for (let i = 0; ; i++) try { return await (data === null ? db.doc(path).delete() : db.doc(path).set(data)); } catch (e) {
      if (i < 6 && (e.code === 'resource_exhausted' || e.code === 'unavailable')) { await wait(700 * (i + 1) + Math.random() * 400); continue; } throw e;
    }
  };
  const p = chain[path] = (chain[path] || Promise.resolve()).catch(() => { }).then(run);
  return silent ? p : p.catch(e => { toast('ما اتحفظش. ' + (ERR[e.code] || 'جرّب تاني.')); throw e; });
}
const put = (col, o, silent) => { const { id, ...d } = o; for (const k in d) if (d[k] === undefined) delete d[k]; d.updated = new Date().toISOString(); return write(col + '/' + id, d, silent); };
const saveCfg = cfg => write('config/main', JSON.parse(JSON.stringify(cfg)));

const T = $('#toast'); let toastT;
function toast(msg, undo) {
  const t = T; t.textContent = msg; t.hidden = false; clearTimeout(toastT);
  if (undo) { const b = document.createElement('button'); b.textContent = 'تراجع'; b.onclick = () => { t.hidden = true; undo(); }; t.append(b); }
  (dlg.open ? dlg : document.body).append(t);
  toastT = setTimeout(() => t.hidden = true, undo ? 9000 : 4200);
}

// ———— قطع مشتركة ————
const ini = n => esc((n || '؟').trim()[0]);
const PC = new Map();
const face = (m, c = '') => { const r = m?.photo; if (!r) return `<span class="ph ${c}">${ini(m?.name)}</span>`; const u = PC.get(m.id + '|' + r); return `<span class="ph ${c}" ${u ? '' : `data-ph="${esc(m.id)}" data-rv="${esc(r)}"`}>${u ? `<img alt="" src="${esc(u)}">` : ini(m.name)}</span>`; };
async function getPic(k, r) { const q = k + '|' + r; if (PC.has(q)) return PC.get(q); let u = ''; try { u = await Env.pic(k, r); } catch { } if (u) PC.set(q, u); return u; }
const io = new IntersectionObserver(l => l.forEach(async x => { if (!x.isIntersecting) return; const e = x.target; io.unobserve(e); const u = await getPic(e.dataset.ph, e.dataset.rv); if (!u) return; const i = new Image(); i.alt = ''; i.src = u; e.replaceChildren(i); e.removeAttribute('data-ph'); }), { rootMargin: '300px' });
const hydrate = r => $$('[data-ph]:not([data-w])', r).forEach(e => { e.dataset.w = 1; io.observe(e); });
const toData = async (k, r) => { const u = r && await getPic(k, r); if (!u || u.startsWith('data:')) return u || ''; try { const b = await (await fetch(u)).blob(); return await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }); } catch { return ''; } };
const jpg = (c, q = .82) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
async function shrink(file, max, q) { const im = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return jpg(c, q); }
async function square(file, x = .5, y = .38, z = 1) { const im = file.width ? file : await createImageBitmap(file, { imageOrientation: 'from-image' }), s = Math.min(im.width, im.height) / z, c = document.createElement('canvas'), k = (v, w) => Math.min(w - s, Math.max(0, v * w - s / 2)); c.width = c.height = 320; c.getContext('2d').drawImage(im, k(x, im.width), k(y, im.height), s, s, 0, 0, 320, 320); return jpg(c); }
// ظبط الوش في النص: سحب وتقريب
function crop(file) {
  return new Promise(async ok => {
    let im; try { im = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { toast('الصورة دي مش مدعومة. جرّب صورة JPG أو PNG.'); return ok(null); }
    const d = document.createElement('dialog'); d.innerHTML = `<div class="dh"><h2>ظبط الصورة</h2></div><div class="db" style="text-align:center"><canvas width="320" height="320" style="width:min(320px,100%);border-radius:50%;touch-action:none;cursor:grab"></canvas><label style="display:block;margin-top:14px"><span>قرّب</span><input type="range" min="1" max="4" step="0.01" value="1" style="padding:0"></label><p class="mut">اسحب الصورة لحد ما الوش يبقى في النص.</p></div><div class="df"><button class="b p" value="1">تمام</button><button class="b">إلغاء</button></div>`;
    document.body.append(d); let x = .5, y = .38, z = 1, p = null; const c = $('canvas', d), g = c.getContext('2d'), b = Math.min(im.width, im.height);
    const paint = () => { const s = b / z, k = (v, w) => Math.min(1 - s / 2 / w, Math.max(s / 2 / w, v)); x = k(x, im.width); y = k(y, im.height); g.drawImage(im, x * im.width - s / 2, y * im.height - s / 2, s, s, 0, 0, 320, 320); };
    c.onpointerdown = e => { p = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointerup = c.onpointercancel = () => p = null;
    c.onpointermove = e => { if (!p) return; const s = b / z / c.clientWidth; x -= (e.clientX - p[0]) * s / im.width; y -= (e.clientY - p[1]) * s / im.height; p = [e.clientX, e.clientY]; paint(); };
    $('input', d).oninput = e => { z = +e.target.value; paint(); }; let r = null;
    $$('button', d).forEach(e => e.onclick = async () => { if (e.value) r = await square(im, x, y, z); d.close(); }); d.onclose = () => { d.remove(); ok(r); }; paint(); d.showModal();
  });
}
const dots = s => `<span class="dots" aria-hidden="true">${s.map(x => `<u class="${x.a ? 'f' : ''}"></u>`).join('')}</span>`;
const none = (t, b = '') => `<div class="none"><p>${t}</p>${b}</div>`;
const btn = (a, t, i = '', c = '', d = '') => `<button class="b ${c}" data-a="${a}" ${d}>${i ? ic(i) : ''}${t}</button>`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const slotBtn = x => { const m = x.a && mem(x.a.member); return `<button class="slot ${x.a ? '' : 'v'}" data-a="slot" data-sc="${x.sc}" data-ar="${esc(x.ar)}" data-po="${esc(x.d.id)}" data-id="${x.a ? esc(x.a.id) : ''}">${x.a ? face(m || { name: x.a.name }) : `<span class="ph">${ic('plus')}</span>`}<span><small>${esc(dn(x.d, x.ar))}</small><b>${x.a ? esc(pname(x.a)) : x.n > 1 ? `شاغر (${x.n} أماكن)` : 'شاغر'}</b></span></button>`; };
const squash = l => { const o = [], seen = {}; for (const x of l) { if (x.a) { o.push(x); continue; } const k = x.sc + x.d.id; seen[k] ? seen[k].n++ : o.push(seen[k] = { ...x, n: 1 }); } return o; };
const node = (x, t) => { const m = x.a && mem(x.a.member); return `<button class="tn ${x.a ? '' : 'v'}" data-a="slot" data-sc="${x.sc}" data-ar="${esc(x.ar)}" data-po="${esc(x.d.id)}" data-id="${x.a ? esc(x.a.id) : ''}">${x.a ? face(m || { name: x.a.name }, 't') : `<span class="ph t">${ic('plus')}</span>`}<b>${x.a ? esc(pname(x.a)) : x.n > 1 ? `شاغر (${x.n})` : 'شاغر'}</b><small>${esc(t || dn(x.d, x.ar))}</small></button>`; };
const heads = () => S.cfg.centers.map(c => ({ c, x: slots('center', c.id)[0] })).filter(o => o.x);
function tree(sc, ar) {
  const s = slots(sc, ar), g = [s.slice(0, 1), squash(s.slice(1).filter(x => x.d.g === 0)), squash(s.slice(1).filter(x => x.d.g !== 0 && x.d.com)), squash(s.slice(1).filter(x => x.d.g !== 0 && !x.d.com))];
  return `<div class="tree"><div class="trw one">${g[0].map(x => node(x)).join('')}</div>${g.slice(1).map((l, i) => l.length ? `<div class="tl"></div><div class="trw ${i ? '' : 'top'}">${l.map(x => node(x)).join('')}</div>` : '').join('')}${ar === 'gov' ? `<div class="tl"></div><h3 class="gh" style="text-align:center;margin:0 0 10px">أمناء المراكز والأقسام</h3><div class="trw">${heads().map(o => node(o.x, full(o.c))).join('')}</div>` : ''}</div>`;
}
const grid = l => `<div class="slots">${squash(l).map(slotBtn).join('')}</div>`;
const comHref = (a, p) => `#com-${esc(a)}-${esc(p)}`;
function formation(sc, ar, keep = () => true) {
  const s = slots(sc, ar).filter(keep), g = [s.filter(x => x.d.g === 0), s.filter(x => x.d.g !== 0 && x.d.com), s.filter(x => x.d.g !== 0 && !x.d.com)];
  return ['القيادة', 'الأمانات النوعية', 'هيئة المكتب'].map((t, i) => !g[i].length ? '' : `<h3 class="gh">${t}</h3>` + (i === 1 ? `<div class="slots">${g[1].map(x => { const c = fill('com', ar + '~' + x.d.id); return `<div class="sw">${slotBtn(x)}<a href="${comHref(ar, x.d.id)}">تشكيل الأمانة: ${c.f} من ${c.n}</a></div>`; }).join('')}</div>` : grid(g[i]))).join('');
}
const tools = (sc, ar) => btn('go', 'إدخال سريع', 'pen', '', `data-to="entry-${esc(ar.replace('~', '-'))}"`) + btn('pForm', 'النموذج الرسمي', 'print', '', `data-sc="${sc}" data-ar="${esc(ar)}"`) + btn('xForm', 'إكسيل', 'down', '', `data-sc="${sc}" data-ar="${esc(ar)}"`);
const optC = (v, first = 'كل المراكز', gov = false) => `<option value="">${first}</option>${gov ? `<option value="gov" ${v === 'gov' ? 'selected' : ''}>أمانة المحافظة</option>` : ''}${(S.cfg?.centers || []).map(c => `<option value="${esc(c.id)}" ${v === c.id ? 'selected' : ''}>${esc(full(c))}</option>`).join('')}`;
const optO = (o, v, first) => (first ? `<option value="">${first}</option>` : '') + Object.entries(o).map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${t}</option>`).join('');
const late = t => t.status !== 'done' && t.due && t.due < today();
const up = m => m.date >= today();

// ———— الصفحات: [عنوان ثابت فيه الفلاتر، محتوى بيتحدّث] ————
const V = {
  home: [() => '', () => {
    const g = fill('gov', 'gov'), cs = S.cfg.centers, cf = cs.map(c => ({ c, x: fill('center', c.id), h: head1('center', c.id) }));
    const T = g.n + cf.reduce((s, x) => s + x.x.n, 0), Fn = g.f + cf.reduce((s, x) => s + x.x.f, 0), h = head1('gov', 'gov');
    const soon = all('meetings').filter(up).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 4), lt = all('tasks').filter(late).sort((a, b) => a.due.localeCompare(b.due)), rq = all('requests').filter(r => r.status === 'new' || r.status === 'doing').sort((a, b) => (a.date || '').localeCompare(b.date || '')), pend = all('members').filter(m => m.status === 'pending');
    const cnt = {}; let ph = 0; for (const m of S.members.values()) { cnt[m.center] = (cnt[m.center] || 0) + 1; if (m.photo) ph++; } const hasT = cs.some(c => c.target), mm = hasT && S.f.map, bd = bdays();
    const first = isAdm() && (!S.members.size || !h), reg = Object.entries(MAP.r).map(([k, v]) => { const l = cf.filter(x => x.c.map === k), n = l.reduce((s, x) => s + x.x.n, 0), f = l.reduce((s, x) => s + x.x.f, 0); const tg = l.reduce((s, x) => s + (x.c.target || 0), 0), mn = l.reduce((s, x) => s + (cnt[x.c.id] || 0), 0); return { k, v, l, f: mm ? mn : f, n: mm ? tg : n, p: mm ? Math.min(100, pct(mn, tg)) : pct(f, n), t: center(k)?.name || l[0]?.c.name || '' }; }).filter(r => r.l.length);
    const com = k => { const l = ['gov', ...cs.map(c => c.id)].map(a => fill('com', a + '~' + k)); return [l.reduce((s, x) => s + x.f, 0), l.reduce((s, x) => s + x.n, 0)]; }, big = [['women', 'أمانة المرأة'], ['youth', 'اتحاد الشباب']].filter(([k]) => S.cfg.govPosts.some(p => p.id === k)).map(([k, t]) => [k, t, ...com(k)]);
    return `<section class="hero"><div class="hg"><div><img class="lg" src="logo.png" alt="${esc(S.cfg.party)}"><h1>${esc(S.cfg.gov)}</h1>
<div class="figs"><div><span class="big">${Fn}<i> من ${T}</i></span>موقع تنظيمي متشكّل</div><div><span class="big">${cf.filter(x => x.h).length}<i> من ${cs.length}</i></span>أمين مركز وقسم</div><div><span class="big">${S.members.size}</span>عضو، ${ph} بصورة</div></div>
</div>
<svg class="map" viewBox="0 0 ${MAP.w} ${MAP.h}" role="group" aria-label="خريطة مراكز الدقهلية">${reg.map(r => `<a href="${r.l.length === 1 ? '#center-' + esc(r.l[0].c.id) : '#centers'}" ${r.l.length > 1 ? `data-a="reg" data-r="${esc(r.k)}"` : ''} aria-label="${esc(r.t)}: ${r.f} من ${r.n}"><path d="${r.v.d}" style="fill:color-mix(in srgb,#00853d ${r.p}%,#4d5bbd)"/></a>`).join('')}${reg.map(r => (r.v.lx ? `<line x1="${r.v.lx}" y1="${r.v.ly}" x2="${r.v.x}" y2="${r.v.y + (r.v.y < r.v.ly ? 8 : -20)}"/><circle cx="${r.v.lx}" cy="${r.v.ly}" r="4"/>` : '') + `<text x="${r.v.x}" y="${r.v.y}">${esc(r.t)}</text>`).join('')}</svg>
<div><button class="gov" data-a="go" data-to="structure"><small>${esc(S.cfg.govPosts[0]?.name)}</small><b class="${h ? '' : 'acc'}">${h ? esc(pname(h)) : 'شاغر'}</b><small>تشكيل المحافظة: ${g.f} من ${g.n}</small><span class="bar"><i style="width:${pct(g.f, g.n)}%"></i></span></button>
${big.map(([k, t, f, n]) => `<button class="gov" data-a="go" data-to="com-gov-${k}"><b>${t}</b><small>في المحافظة والمراكز: ${f} من ${n}</small><span class="bar"><i style="width:${pct(f, n)}%"></i></span></button>`).join('')}
<p style="margin-top:16px"><small>دوس على أي مركز في الخريطة تفتح أمانته. لونه بيخضرّ كل ما ${mm ? 'يقرّب من المستهدف' : 'تشكيله يكمل'}.</small></p>${hasT ? `<div class="seg" style="margin-top:10px">${[['', 'التشكيل'], ['1', 'الأعضاء والمستهدف']].map(([v, t]) => `<button data-a="setMap" data-v="${v}" class="${(S.f.map || '') === v ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}</div>
</div></section>
<div class="pad two">${first ? `<section class="sec" style="margin:0"><h2>ابدأ من هنا</h2><div class="steps">
<div class="li"><div><b>سجّل تشكيل المحافظة</b><small>بنفس ترتيب النموذج الرسمي، ${g.f} من ${g.n}</small></div>${btn('go', 'إدخال سريع', '', 'p', 'data-to="entry-gov"')}</div>
<div class="li"><div><b>سجّل الأعضاء</b><small>استمارة استمارة، أو كشف إكسيل مرة واحدة</small></div>${btn('member', 'عضو', 'plus')}${btn('import', 'كشف')}</div>
<div class="li"><div><b>كمّل المراكز والأقسام</b><small>${cf.filter(x => x.x.f).length} من ${cs.length} بدأوا</small></div>${btn('go', 'المراكز', '', '', 'data-to="centers"')}</div></div></section>` : ''}
<section class="sec" style="margin:0"><div class="row"><h2>الاجتماعات الجاية</h2>${btn('new', 'اجتماع', 'plus', 's', 'data-k="meeting"')}</div>${soon.map(meetRow).join('') || '<p class="mut">مفيش اجتماعات متحددة.</p>'}${bd.length ? `<div style="margin-top:28px">${bdSec(bd)}</div>` : ''}</section>
<section class="sec" style="margin:0"><div class="row"><h2>محتاج متابعة</h2>${btn('new', 'تكليف', 'plus', 's', 'data-k="task"')}</div>${lt.slice(0, 5).map(taskRow).join('')}${rq.length ? `<button class="li" data-a="go" data-to="requests"><div><b>${rq.length} طلب مواطنين مفتوح</b><small>أقدم طلب من ${fd(rq[0].date) || 'تاريخ مش مسجّل'}</small></div></button>` : ''}${pend.length ? `<button class="li" data-a="pend"><div><b>${pend.length} استمارة مستنية الاعتماد</b><small>راجعها واعتمدها</small></div></button>` : ''}${!lt.length && !rq.length && !pend.length ? '<p class="mut">مفيش حاجة متأخرة.</p>' : ''}</section></div>`;
  }],

  structure: [() => `<div class="row"><h1 class="grow">الهيكل التنظيمي</h1>${lv('posts') > 1 ? btn('fullDlg', 'التشكيل كله بملف واحد', 'up', 'p', 'data-c="gov"') : ''}${btn('xStruct', 'الهيكل كله إكسيل', 'down')}${btn('pAll', 'كل النماذج للطباعة', 'print')}</div>
<div class="row"><div class="seg">${[['', 'قايمة'], ['1', 'شجرة بالصور']].map(([v, t]) => `<button data-a="setTree" data-v="${v}" class="${(S.f.tree || '') === v ? 'on' : ''}">${t}</button>`).join('')}</div>${S.f.tree ? `<select id="fta" class="grow" style="width:auto" aria-label="الأمانة">${optC(S.f.ta || 'gov', '', true).replace(/^<option value=""><\/option>/, '')}</select>${btn('pTree', 'الشجرة للطباعة', 'print')}` : ''}</div>
<div class="row" ${S.f.tree ? 'hidden' : ''}><input class="grow" style="width:auto" id="q" type="search" placeholder="دوّر باسم الأمين أو الموقع" aria-label="بحث في الهيكل" value="${esc(S.f.sq || '')}"><label class="chk"><input type="checkbox" id="vac" ${S.f.vac ? 'checked' : ''}><span>الشاغر بس</span></label></div>`, () => {
    if (S.f.tree) { const a = center(S.f.ta) ? S.f.ta : 'gov'; return `<div class="pad">${tree(up1(a), a)}</div>`; }
    const q = nz(S.f.sq || ''), keep = x => (!S.f.vac || !x.a) && (!q || nz(dn(x.d, x.ar) + ' ' + (x.a ? pname(x.a) : '')).includes(q)), g = fill('gov', 'gov'), gf = formation('gov', 'gov', keep);
    const cs = S.cfg.centers.map(c => { const x = fill('center', c.id); return { c, x, k: x.s.filter(keep).length }; }).filter(o => o.k);
    return `<div class="pad"><section class="sec"><div class="row"><h2>${esc(S.cfg.gov)} <span class="mut">${g.f} من ${g.n}</span></h2><div class="row">${tools('gov', 'gov')}</div></div>${gf || '<p class="mut">مفيش نتايج هنا.</p>'}</section>
<section class="sec"><h2>أمانات المراكز والأقسام</h2>${cs.map(({ c, x, k }) => { const o = (q && k < 12) || S.open.has('s-' + c.id); return `<details class="ar" data-o="s-${esc(c.id)}" ${o ? 'open' : ''}><summary><b>${esc(full(c))}</b><span class="bar"><i style="width:${pct(x.f, x.n)}%"></i></span><span class="mut">${q || S.f.vac ? `${k} نتيجة` : `${x.f} من ${x.n}`}</span></summary><div class="in">${o ? `<p style="margin-bottom:12px"><a class="b s" href="#center-${esc(c.id)}">افتح صفحة ${esc(full(c))}</a></p>${formation('center', c.id, keep)}` : ''}</div></details>`; }).join('') || '<p class="mut">مفيش مراكز مطابقة.</p>'}</section></div>`;
  }],

  centers: [() => `<h1>المراكز والأقسام</h1>`, () => {
    const cnt = {}, un = {}; for (const m of S.members.values()) cnt[m.center] = (cnt[m.center] || 0) + 1; for (const u of S.units.values()) un[u.center] = (un[u.center] || 0) + 1;
    return `<div class="pad"><table class="stack"><thead><tr><th>المركز أو القسم</th><th>الأمين</th><th>التشكيل</th><th>المرأة</th><th>الشباب</th><th>الأعضاء</th><th>الوحدات</th></tr></thead><tbody>${S.cfg.centers.map(c => { const x = fill('center', c.id), h = head1('center', c.id), w = fill('com', c.id + '~women'), y = fill('com', c.id + '~youth'); return `<tr data-a="go" data-to="center-${esc(c.id)}"><td class="t"><a href="#center-${esc(c.id)}" style="color:var(--petink);font-weight:700">${esc(full(c))}</a></td><td>${h ? esc(pname(h)) : '<span class="acc">شاغر</span>'}</td><td><span class="row" style="flex-wrap:nowrap;display:inline-flex"><span class="bar" style="width:100px"><i style="width:${pct(x.f, x.n)}%"></i></span>${x.f} من ${x.n}</span></td><td>${w.f} من ${w.n}</td><td>${y.f} من ${y.n}</td><td>${cnt[c.id] || 0}${c.target ? ` من ${c.target}` : ''}</td><td>${un[c.id] || 0}</td></tr>`; }).join('')}</tbody></table></div>`;
  }],

  center: [() => { const c = center(S.id); return c ? `${isCen() ? '' : `<div class="row"><a class="b s" href="#centers">${ic('back')}المراكز</a></div>`}<div class="row"><h1 class="grow">أمانة ${esc(full(c))}</h1>${btn('member', 'عضو جديد', 'plus', 'p', `data-c="${esc(c.id)}"`)}${btn('treeOf', 'شجرة بالصور', 'tree', '', `data-c="${esc(c.id)}"`)}${lv('posts') > 1 ? btn('fullDlg', 'التشكيل كله بملف واحد', 'up', '', `data-c="${esc(c.id)}"`) : ''}${btn('new', 'اجتماع', 'cal', '', `data-k="meeting" data-c="${esc(c.id)}"`)}${btn('new', 'تكليف', 'check', '', `data-k="task" data-c="${esc(c.id)}"`)}</div>` : '<h1>المركز مش موجود</h1>'; }, () => {
    const c = center(S.id); if (!c) return '<div class="pad"><a class="b" href="#centers">ارجع للمراكز</a></div>';
    const x = fill('center', c.id), ms = all('members').filter(m => m.center === c.id).sort(byNo), us = all('units').filter(u => u.center === c.id).sort((a, b) => a.name.localeCompare(b.name, 'ar')), mt = all('meetings').filter(m => rt(m.area) === c.id).sort((a, b) => b.date.localeCompare(a.date)), tk = all('tasks').filter(t => rt(t.area) === c.id && t.status !== 'done'), ev = all('events').filter(e => rt(e.area) === c.id).sort((a, b) => (b.date || '').localeCompare(a.date || '')), ds = (S.cfg.districts || []).find(d => d.parts.includes(c.id));
    return `<div class="pad">${ds ? `<p class="mut" style="margin-bottom:16px">الدائرة ${esc(ds.name)}، ومقرها ${esc(ds.hq)}</p>` : ''}${c.target ? `<div class="hb" style="grid-template-columns:auto minmax(80px,320px) auto;justify-content:start;margin-bottom:18px"><b>الأعضاء</b><span class="bar"><i style="width:${Math.min(100, pct(ms.length, c.target))}%"></i></span><span>${ms.length} من ${c.target} مستهدف</span></div>` : ''}<section class="sec"><div class="row"><h2>التشكيل <span class="mut">${x.f} من ${x.n}</span></h2><div class="row">${tools('center', c.id)}</div></div>${S.f.ct ? tree('center', c.id) : formation('center', c.id)}</section>
<section class="sec"><div class="row"><h2>الوحدات الأساسية</h2>${btn('unit', 'ضيف وحدة', 'plus', 's', `data-c="${esc(c.id)}"`)}</div>${us.map(u => { const y = fill('unit', u.id), n = ms.filter(m => m.unit === u.id).length; return `<details class="ar" data-o="u-${esc(u.id)}" ${S.open.has('u-' + u.id) ? 'open' : ''}><summary><b>${esc(u.name)}</b><span class="mut">${y.f} من ${y.n}، و${nM(n)}</span></summary><div class="in">${grid(y.s)}<p style="margin-top:10px" class="row">${btn('unit', 'عدّل الاسم', 'edit', 's', `data-id="${esc(u.id)}"`)}${btn('delUnit', 'احذف', 'trash', 's d', `data-id="${esc(u.id)}"`)}</p></div></details>`; }).join('') || none('لسه مفيش قرى أو شياخات متسجلة هنا. ضيفها وعيّن أمين لكل وحدة.')}</section>
<div class="two sec"><section><div class="row" style="justify-content:space-between"><h2>الأعضاء</h2><span class="mut">${ms.length}</span></div>${ms.slice(0, 8).map(memRow).join('') || '<p class="mut">مفيش أعضاء متسجلين هنا.</p>'}${ms.length > 8 ? btn('memOf', `كل الأعضاء (${ms.length})`, '', 's', `data-c="${esc(c.id)}" style="margin-top:10px"`) : ''}</section>
<section><h2>الاجتماعات والأنشطة</h2>${mt.slice(0, 5).map(meetRow).join('')}${ev.slice(0, 5).map(evRow).join('')}${!mt.length && !ev.length ? '<p class="mut">مفيش اجتماعات أو أنشطة متسجلة.</p>' : ''}</section>
<section><h2>تكليفات مفتوحة</h2>${tk.map(taskRow).join('') || '<p class="mut">مفيش تكليفات مفتوحة.</p>'}</section>${bdSec(bdays(c.id))}</div></div>`;
  }],

  com: [() => { const ar = S.id.replace('-', '~'), d = comDef(ar), a = ar.split('~')[0]; return d ? `<div class="row"><a class="b s" href="${a === 'gov' ? '#structure' : '#center-' + esc(a)}">${ic('back')}${esc(cname(a))}</a></div><div class="row"><h1 class="grow">${esc(comName(d))}</h1>${tools('com', ar)}</div>` : '<h1>الأمانة مش موجودة</h1>'; }, () => {
    const ar = S.id.replace('-', '~'), d = comDef(ar); if (!d) return '<div class="pad"><a class="b" href="#structure">ارجع للهيكل</a></div>'; const x = fill('com', ar), [a, p] = ar.split('~');
    return `<div class="pad"><section class="sec"><h2 style="margin-bottom:12px">${esc(cname(a))} <span class="mut">${x.f} من ${x.n}</span></h2>${grid(x.s)}</section>${isWide() ? `<section class="sec"><h2 style="margin-bottom:8px">نفس الأمانة في باقي المحافظة</h2>${['gov', ...S.cfg.centers.map(c => c.id)].filter(k => k !== a && comDef(k + '~' + p)).map(k => { const y = fill('com', k + '~' + p); return `<a class="hb" style="color:inherit;text-decoration:none;min-height:44px;grid-template-columns:minmax(110px,190px) 1fr 76px" href="${comHref(k, p)}"><span>${esc(cname(k))}</span><span class="bar"><i style="width:${pct(y.f, y.n)}%"></i></span><span>${y.f} من ${y.n}</span></a>`; }).join('')}</section>` : ''}</div>`;
  }],

  entry: [() => { const [sc, ar] = eKey(); return `<div class="row"><a class="b s" href="${sc === 'com' ? '#com-' + esc(S.id) : ar === 'gov' ? '#structure' : '#center-' + esc(ar)}">${ic('back')}رجوع</a></div><div class="row" style="margin-top:12px"><h1 class="grow">إدخال سريع</h1>${isCom() ? '' : btn('fullDlg', 'كل الأمانات بملف واحد', 'up', '', `data-c="${esc(rt(ar))}"`)}</div>${isCom() ? '' : entNav(sc, ar)}<p class="mut" style="margin-top:4px">${esc(where(sc, ar))}. اكتب الاسم وبس، والباقي تكمّله في أي وقت. محدش محتاج حساب. وتقدر تنسخ عمود أسماء من إكسيل أو واتساب وتلصقه في أول خانة. اللي متسجل قبل كده بيتعرف بالرقم القومي أو الموبايل ومش بيتكرر.</p>`; }, () => {
    const [sc, ar] = eKey(), s = slots(sc, ar), dr = S.draft[S.id] || {}; if (!s.length) return '<div class="pad"><a class="b" href="#structure">ارجع للهيكل</a></div>';
    const inp = (k, f, l, x = '') => `<input data-e="${esc(k)}" data-f="${f}" aria-label="${l}" value="${esc(dr[k]?.[f] || '')}" autocomplete="off" ${x}>`, n = 'inputmode="numeric" dir="ltr" style="text-align:right"';
    return `<div class="pad" id="ent" data-k="${esc(S.id)}"><div class="row" style="margin-bottom:14px"><label class="grow" style="max-width:240px"><span>تاريخ التشكيل</span><input type="date" data-e="_" data-f="from" value="${esc(dr._?.from || today())}"></label><label class="grow" style="max-width:240px"><span>رقم القرار</span><input data-e="_" data-f="decision" value="${esc(dr._?.decision || '')}"></label></div>
<table class="stack ent"><thead><tr><th>م</th><th>الموقع التنظيمي</th><th>الاسم</th><th>الرقم القومي</th><th>المهنة</th><th>رقم الهاتف</th></tr></thead><tbody>${s.map((x, i) => { const k = x.sc + '|' + x.d.id + '|' + x.i, m = x.a && mem(x.a.member), lk = (isCen() && x.sc === 'center' && x.d.id === 'head') || (isCom() && x.sc !== 'com'); return `<tr><td>${i + 1}</td><td class="t"><b>${esc(dn(x.d, x.ar))}</b></td>${x.a ? `<td>${esc(pname(x.a))}</td><td>${m?.nid ? 'مسجّل' : ''}</td><td>${esc(m?.job)}</td><td>${m?.phone ? `<span class="num">${esc(m.phone)}</span>` : ''}</td>` : lk ? '<td colspan="4" class="mut">بيتعيّن من الأمانة الأعلى</td>' : `<td>${inp(k, 'name', 'الاسم')}</td><td>${inp(k, 'nid', 'الرقم القومي', n + ' maxlength="20"')}</td><td>${inp(k, 'job', 'المهنة')}</td><td>${inp(k, 'phone', 'رقم الهاتف', n)}</td>`}</tr>`; }).join('')}</tbody></table>
<div class="row" style="position:sticky;bottom:0;background:var(--bg);padding:12px 0 14px;margin-top:8px;border-top:1px solid var(--line)" id="ebar">${btn('entSave', 'احفظ التشكيل', '', 'p')}<span id="es" role="alert" class="acc"></span></div></div>`;
  }],

  districts: [() => `<h1>الدوائر الانتخابية</h1><p class="mut" style="margin-top:4px">تنظيمنا في كل دائرة: الأمناء والتشكيل والأعضاء المسجلين.</p>`, () => {
    const D = S.cfg.districts || [], f = S.cfg.facts || {}, st = D.reduce((s, d) => s + d.seats, 0), cnt = {}; for (const m of S.members.values()) cnt[m.center] = (cnt[m.center] || 0) + 1; const nf = n => Number(n || 0).toLocaleString('en');
    return `<div class="pad"><table class="stack"><thead><tr><th>الدائرة</th><th>المقر</th><th>المراكز والأقسام</th><th>المقاعد</th><th>أمناء متعينين</th><th>التشكيل</th><th>الأعضاء</th></tr></thead><tbody>${D.map(d => { const l = d.parts.map(center).filter(Boolean), x = l.map(c => fill('center', c.id)), a = x.reduce((s, y) => s + y.f, 0), n = x.reduce((s, y) => s + y.n, 0); return `<tr><td class="t"><b>${esc(d.name)}</b></td><td>${esc(d.hq)}</td><td>${l.map(c => `<a style="color:var(--petink)" href="#center-${esc(c.id)}">${esc(full(c))}</a>`).join('، ')}</td><td>${d.seats}</td><td>${l.filter(c => head1('center', c.id)).length} من ${l.length}</td><td><span class="row" style="flex-wrap:nowrap;display:inline-flex"><span class="bar" style="width:70px"><i style="width:${pct(a, n)}%"></i></span>${a} من ${n}</span></td><td>${l.reduce((s, c) => s + (cnt[c.id] || 0), 0)}</td></tr>`; }).join('')}</tbody></table>
<section class="sec"><h2>المحافظة في أرقام</h2><div class="figs" style="margin:14px 0 6px">${[[`${st} + ${nf(f.list)}`, `مقعد فردي وقايمة، يعني ${st + (f.list || 0)}`], [nf(f.voters), 'ناخب مقيّد'], [nf(f.sites), 'مقر انتخابي'], [nf(f.boxes), 'لجنة فرعية'], [D.length, 'لجان عامة']].map(([a, b]) => `<div><span class="big" style="font-weight:700;font-size:30px;display:block"><span class="num">${a}</span></span>${b}</div>`).join('')}</div><p class="mut">من ملف الأمانة، ${esc(f.note)}.</p></section></div>`;
  }],

  members: [() => `<div class="row"><h1 class="grow">الأعضاء</h1>${btn('member', 'عضو جديد', 'plus', 'p')}${btn('import', 'استيراد كشف', 'up')}${btn('bulkPic', 'صور مجمّعة', 'cam')}${btn('cards', 'كارنيهات', 'card')}${btn('xMembers', 'إكسيل', 'down')}</div>
<div class="row"><input class="grow" style="width:auto" id="q" type="search" placeholder="اسم، موبايل، أو رقم عضوية" aria-label="بحث في الأعضاء" value="${esc(S.f.mq || '')}"><select id="fc" class="grow" style="width:auto;flex-basis:140px" aria-label="المركز">${optC(S.f.mc)}<option value="-" ${S.f.mc === '-' ? 'selected' : ''}>من غير مركز</option></select><select id="fs" class="grow" style="width:auto;flex-basis:130px" aria-label="الحالة">${optO(STAT, S.f.ms, 'كل الحالات')}</select><select id="fk" class="grow" style="width:auto;flex-basis:130px" aria-label="تصفية تانية">${optO({ post: 'شاغلين منصب', nopost: 'من غير منصب', m: 'رجالة', f: 'ستات', y: 'شباب لحد 35 سنة', nopic: 'من غير صورة', nofee: 'ماسددوش الرسوم', nocard: 'من غير بطاقة عضوية', miss: 'بياناتهم ناقصة' }, S.f.mk, 'الكل')}</select></div>`, () => {
    const r = memFiltered(), n = r.length, sh = r.slice(0, S.page * 100);
    if (!S.members.size) return `<div class="pad">${none('لسه مفيش أعضاء. سجّل أول عضو، أو ارفع كشف إكسيل فيه عمود «الاسم» والبرنامج هيدخّلهم مرة واحدة.', `<div class="row">${btn('member', 'عضو جديد', 'plus', 'p')}${btn('import', 'استيراد كشف', 'up')}</div>`)}</div>`;
    return `<div class="pad"><div class="row" style="margin-bottom:10px"><div class="seg">${[['', 'قايمة'], ['1', 'صور']].map(([v, t]) => `<button data-a="setGal" data-v="${v}" class="${(S.f.gal || '') === v ? 'on' : ''}">${t}</button>`).join('')}</div><span class="mut grow">${n === S.members.size ? nM(n) : `${n} من ${S.members.size} عضو`}</span>${isAdm() && S.f.ms === 'pending' && n ? btn('apprAll', `اعتمد الكل (${n})`, 'check', 'p') : ''}${n && n <= 300 ? btn('waList', 'رسالة واتساب', 'chat', 's') : ''}</div>${n && S.f.gal ? `<div class="gal">${sh.map(m => `<button data-a="mem" data-id="${esc(m.id)}">${face(m, 'g')}<b>${esc(m.name)}</b><small>${esc((byMem.get(m.id) || []).map(pn)[0] || cname(m.center))}</small></button>`).join('')}</div>${n > sh.length ? `<p style="margin-top:14px">${btn('morePg', `اعرض كمان (باقي ${n - sh.length})`)}</p>` : ''}` : n ? `<table class="stack" id="mt"><thead><tr><th>الاسم</th><th>رقم العضوية</th><th>المركز</th><th>الموبايل</th><th>المنصب</th><th>الحالة</th></tr></thead><tbody>${sh.map(m => `<tr data-a="mem" data-id="${esc(m.id)}"><td class="t"><button style="background:none;border:0;padding:0;display:flex;gap:10px;align-items:center;font-weight:700;text-align:start;min-height:44px">${face(m)}${esc(m.name)}</button></td><td>${esc(m.no)}</td><td>${esc(cname(m.center))}${m.unit ? '، ' + esc(uname(m.unit)) : ''}</td><td>${m.phone ? `<span class="num">${esc(m.phone)}</span>` : ''}</td><td>${(byMem.get(m.id) || []).map(p => esc(pn(p))).join('، ')}</td><td><span class="tag ${m.status === 'active' ? '' : 'r'}">${STAT[m.status] || ''}</span></td></tr>`).join('')}</tbody></table>${n > sh.length ? `<p style="margin-top:14px">${btn('morePg', `اعرض كمان (باقي ${n - sh.length})`)}</p>` : ''}` : none('مفيش عضو مطابق للبحث ده.', btn('clearF', 'امسح البحث'))}</div>`;
  }],

  meetings: [() => `<div class="row"><h1 class="grow">الاجتماعات</h1>${btn('new', 'اجتماع جديد', 'plus', 'p', 'data-k="meeting"')}</div><div class="row"><select id="fa" style="width:auto" aria-label="المركز">${optC(S.f.a, 'كل الأمانات', true)}</select></div>`, () => {
    const l = all('meetings').filter(inArea).sort((a, b) => b.date.localeCompare(a.date)), a = l.filter(up).reverse(), b = l.filter(m => !up(m));
    return `<div class="pad two">${l.length ? `<section><h2>الجاي</h2>${a.map(meetRow).join('') || '<p class="mut">مفيش اجتماعات جاية.</p>'}</section><section><h2>اللي فات</h2>${b.map(meetRow).join('') || '<p class="mut">مفيش اجتماعات فاتت.</p>'}</section>` : none('حدّد أول اجتماع، والبرنامج هيجهّز كشف الحضور من شاغلي المناصب لوحده.', btn('new', 'اجتماع جديد', 'plus', 'p', 'data-k="meeting"'))}</div>`;
  }],

  tasks: [() => `<div class="row"><h1 class="grow">التكليفات</h1>${btn('new', 'تكليف جديد', 'plus', 'p', 'data-k="task"')}</div><div class="row"><select id="fa" style="width:auto" aria-label="المركز">${optC(S.f.a, 'كل الأمانات', true)}</select></div>`, () => {
    const l = all('tasks').filter(inArea).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    return `<div class="pad">${l.length ? `<div class="cols">${Object.entries(TST).map(([k, t]) => { const x = l.filter(y => y.status === k); if (k === 'done') x.reverse(); return `<section><h2>${t} <span class="mut">${x.length}</span></h2>${x.slice(0, 60).map(taskRow).join('') || '<p class="mut" style="padding:12px 0">فاضي</p>'}</section>`; }).join('')}</div>` : none('مفيش تكليفات. اكتب المطلوب ومين المسؤول وآخر ميعاد.', btn('new', 'تكليف جديد', 'plus', 'p', 'data-k="task"'))}</div>`;
  }],

  events: [() => `<div class="row"><h1 class="grow">الأنشطة والفعاليات</h1>${btn('new', 'نشاط جديد', 'plus', 'p', 'data-k="event"')}</div><div class="row"><select id="fa" style="width:auto" aria-label="المركز">${optC(S.f.a, 'كل الأمانات', true)}</select></div>`, () => {
    const l = all('events').filter(inArea).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return `<div class="pad">${l.map(evRow).join('') || none('سجّل ندوة أو قافلة أو زيارة، ومين مسؤول عنها وعدد الحضور.', btn('new', 'نشاط جديد', 'plus', 'p', 'data-k="event"'))}</div>`;
  }],

  requests: [() => `<div class="row"><h1 class="grow">طلبات المواطنين</h1>${btn('new', 'طلب جديد', 'plus', 'p', 'data-k="request"')}${btn('xReq', 'إكسيل', 'down')}</div><div class="row"><select id="fa" style="width:auto" aria-label="المركز">${optC(S.f.a, 'كل الأمانات', true)}</select><select id="fr" style="width:auto" aria-label="الحالة">${optO({ open: 'المفتوح', ...RST }, S.f.r ?? 'open', 'كل الحالات')}</select></div>`, () => {
    const st = S.f.r ?? 'open', l = all('requests').filter(inArea).filter(r => !st || (st === 'open' ? r.status === 'new' || r.status === 'doing' : r.status === st)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return `<div class="pad">${l.map(r => `<button class="li" data-a="edit" data-k="request" data-id="${esc(r.id)}"><div><b>${esc(r.title)}</b><small>${esc([r.citizen, cname(r.area), fd(r.date), r.owner ? 'المسؤول: ' + (mem(r.owner)?.name || '') : ''].filter(Boolean).join('، '))}</small></div><span class="tag ${r.status === 'done' ? '' : 'r'}">${RST[r.status]}</span></button>`).join('') || none(S.requests.size ? 'مفيش طلبات بالحالة دي.' : 'سجّل طلب المواطن ومين هيتابعه لحد ما يخلص.', S.requests.size ? '' : btn('new', 'طلب جديد', 'plus', 'p', 'data-k="request"'))}</div>`;
  }],

  reports: [() => `<div class="row"><h1 class="grow">التقارير</h1>${btn('xAll', 'التقرير الكامل إكسيل', 'down')}</div><div class="row"><label style="flex:0 1 190px"><span>تقرير شهر</span><input type="month" id="rm" value="${esc(S.f.rm || today().slice(0, 7))}"></label><label style="flex:0 1 230px"><span>الأمانة</span><select id="ra">${isCen() ? optC(U.c).replace(/^<option value="">.*?<\/option>/, '') : optC(S.f.ra, 'المحافظة كلها')}</select></label>${btn('pMonth', 'التقرير بالصور للطباعة', 'print', 'p', 'style="align-self:end"')}</div>`, () => {
    const R = report(), ms = all('members'), mx = Math.max(1, ...R.map(r => r.m)), ages = [['أقل من 25', a => a < 25], ['25 لحد 35', a => a >= 25 && a <= 35], ['36 لحد 50', a => a > 35 && a <= 50], ['أكتر من 50', a => a > 50]].map(([t, f]) => [t, ms.filter(m => m.birth && f(age(m.birth))).length]), noAge = ms.filter(m => !m.birth).length, am = Math.max(1, ...ages.map(a => a[1])), fe = ms.filter(m => m.gender === 'f').length, ma = ms.filter(m => m.gender === 'm').length;
    const hb = (t, n, m) => `<div class="hb"><span>${esc(t)}</span><span class="bar"><i style="width:${n / m * 100}%"></i></span><b>${n}</b></div>`, sum = k => ms.reduce((s, m) => s + (+m[k] || 0), 0), paid = ms.filter(m => +m.fee > 0).length, card = ms.filter(m => m.cardNo).length;
    return `<div class="pad"><div class="two"><section><h2>الأعضاء حسب المركز</h2>${ms.length ? [...R].sort((a, b) => b.m - a.m).map(r => hb(full(r.c), r.m, mx)).join('') : '<p class="mut">هيظهر أول ما تسجّل أعضاء.</p>'}</section><section><h2>الأعضاء حسب السن</h2>${ms.length ? ages.map(a => hb(a[0], a[1], am)).join('') + (noAge ? `<p class="mut hint">${noAge} عضو تاريخ ميلادهم مش مسجّل.</p>` : '') : '<p class="mut">هيظهر أول ما تسجّل أعضاء.</p>'}<h2 style="margin-top:26px">النوع</h2>${hb('رجالة', ma, Math.max(1, ma, fe))}${hb('ستات', fe, Math.max(1, ma, fe))}<h2 style="margin-top:26px">رسوم العضوية</h2><p>${paid} من ${nM(ms.length)} سدّدوا، بإجمالي ${sum('fee').toLocaleString('en')} جنيه.</p><p>${card} بطاقة عضوية طلعت، ورسومها ${sum('cardFee').toLocaleString('en')} جنيه.</p></section></div>
<section class="sec"><h2>متابعة المراكز والأقسام</h2><table class="stack"><thead><tr><th>المركز</th><th>الأمين</th><th>التشكيل</th><th>الأعضاء</th><th>اجتماعات آخر 30 يوم</th><th>أنشطة آخر 30 يوم</th><th>تكليفات متأخرة</th><th>طلبات مفتوحة</th></tr></thead><tbody>${R.map(r => `<tr><td class="t"><b>${esc(full(r.c))}</b></td><td>${r.h ? esc(pname(r.h)) : '<span class="acc">شاغر</span>'}</td><td>${r.x.f} من ${r.x.n}</td><td>${r.m}</td><td>${r.mt}</td><td>${r.ev}</td><td>${r.lt ? `<b class="acc">${r.lt}</b>` : 0}</td><td>${r.rq}</td></tr>`).join('')}</tbody></table></section></div>`;
  }],

  setup: [() => `<h1>إعداد الهيكل</h1><p class="mut" style="margin-top:6px">القوايم دي من نموذج «مشروع التشكيل» الرسمي. أول موقع في قايمة المحافظة والمركز هو الأمين المسؤول.</p>`, () => `<div class="pad"><section>${LISTS.map(([l, t]) => { const a = S.cfg[l], o = S.open.has('l-' + l); return `<details class="ar" data-o="l-${l}" ${o ? 'open' : ''}><summary><b>${t}</b><span class="mut">${l === 'centers' ? a.length : a.reduce((s, p) => s + (p.seats || 1), 0) + (LINK[l] ? 1 : 0)}</span></summary><div class="in">${LINK[l] ? `<p class="mut">الأول في التشكيل هو «${LINK[l]}»، وبيتاخد لوحده من تشكيل المحافظة أو المركز.</p>` : ''}${a.map((p, i) => `<div class="le"><span>${esc(l === 'centers' ? full(p) : p.name)}</span><span class="mut" style="text-align:center">${l === 'centers' ? '' : p.seats || 1}</span><span class="g">${[['cfgUp', 'a', 'لفوق'], ['cfgDn', 'z', 'لتحت'], ['cfgEd', 'edit', 'عدّل'], ['cfgDel', 'trash', 'احذف']].map(([x, c, n]) => `<button data-a="${x}" data-l="${l}" data-i="${i}" aria-label="${n} ${esc(p.name)}" title="${n}">${ic(c)}</button>`).join('')}</span></div>`).join('')}<p style="margin-top:12px">${btn('cfgAdd', l === 'centers' ? 'ضيف مركز أو قسم' : 'ضيف موقع', 'plus', 's', `data-l="${l}"`)}</p></div></details>`; }).join('')}</section>
<section class="sec"><h2>نسخة احتياطية</h2><p style="margin:8px 0 12px;max-width:65ch">الملف فيه كل البيانات ما عدا الصور. نزّله كل أسبوع واحفظه في مكان محدش غيرك يوصله، لأن فيه أرقام قومية وتليفونات.</p><div class="row">${btn('backup', 'نزّل نسخة', 'down')}${btn('restore', 'رجّع من نسخة', 'up')}</div><p class="mut" style="margin-top:14px">المحفوظ دلوقتي: ${COLS.reduce((s, c) => s + S[c].size, 0)} سجل.</p></section>${Env.check ? `<section class="sec"><h2>فحص النظام</h2><p style="margin:8px 0 12px;max-width:65ch">بيتأكد إن قواعد الأمان منشورة وإن الحفظ والصور شغالين.</p>${btn('check', 'افحص دلوقتي', 'check')}<div id="ck" role="status" style="margin-top:12px"></div></section>` : ''}</div>`],

  log: [() => `<div class="row"><h1 class="grow">سجل الحركات</h1>${btn('logRe', 'حدّث', '')}</div><p class="mut" style="margin-top:4px">آخر 150 حركة: مين عمل إيه وإمتى. السجل للقراية بس، ومحدش يقدر يعدّله أو يمسح منه.</p>`, () => { if (!S.log) { loadLog(); return '<div class="pad mut">بيحمّل السجل…</div>'; } return `<div class="pad">${S.log.map(l => `<div class="li"><div><b>${esc(l.x)}</b><small>${esc([l.n || l.by, l.at && new Date(l.at).toLocaleString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })].filter(Boolean).join('، '))}</small></div></div>`).join('') || '<p class="mut">مفيش حركات لسه.</p>'}</div>`; }]
};
const loadLog = () => Env.logs().then(l => { S.log = l; if (S.view === 'log') draw(); }, () => { S.log = []; toast('السجل مش متاح دلوقتي.'); });
// أعياد ميلاد السبع أيام الجايين
function bdays(c) { const o = [], t = new Date(today() + 'T00:00'); for (const m of S.members.values()) { if (!m.birth || m.status === 'left' || (c && m.center !== c)) continue; const d = new Date(t.getFullYear(), +m.birth.slice(5, 7) - 1, +m.birth.slice(8, 10)); if (d < t) d.setFullYear(d.getFullYear() + 1); const n = Math.round((d - t) / 864e5); if (n < 7) o.push({ m, n }); } return o.sort((a, b) => a.n - b.n || (byMem.has(b.m.id) - byMem.has(a.m.id))); }
const bdSec = l => l.length ? `<section class="sec" style="margin:0"><h2>أعياد ميلاد الأسبوع <span class="mut">${l.length}</span></h2>${l.slice(0, 6).map(({ m, n }) => `<div class="li">${face(m)}<div><b>${esc(m.name)}</b><small>${n ? n === 1 ? 'بكرة' : 'كمان ' + (n === 2 ? 'يومين' : n + ' أيام') : 'النهارده'}، ${esc((byMem.get(m.id) || []).map(pn)[0] || cname(m.center))}</small></div>${wa(m, `كل سنة وحضرتك طيب يا ${first2(m.name)}، وعيد ميلاد سعيد.\n${S.cfg.gov}`)}</div>`).join('')}</section>` : '';
const first2 = n => n.split(' ').slice(0, 2).join(' ');
const wa = (m, t) => /^01\d{9}$/.test(m?.phone || '') ? `<a class="b s" target="_blank" rel="noopener" href="https://wa.me/2${m.phone}?text=${encodeURIComponent(t)}">واتساب</a>` : '';
const LISTS = [['govPosts', 'تشكيل المحافظة'], ['centerPosts', 'تشكيل المركز أو القسم'], ['women', 'تشكيل أمانة المرأة'], ['youth', 'المكتب التنفيذي لاتحاد الشباب'], ['gen', 'تشكيل أي أمانة نوعية تانية'], ['unitPosts', 'الوحدة الأساسية'], ['centers', 'المراكز والأقسام']], LINK = { women: 'أمينة المرأة', youth: 'أمين الشباب', gen: 'أمين الأمانة' };
const eKey = () => { const [a, p] = S.id.split('-'); return p ? ['com', a + '~' + p] : [a === 'gov' ? 'gov' : 'center', a]; };
const inArea = o => !S.f.a || o.area === S.f.a || rt(o.area) === S.f.a;
const byNo = (a, b) => (+a.no || 1e9) - (+b.no || 1e9) || a.name.localeCompare(b.name, 'ar');
const meetRow = m => { const n = (m.present || []).length, t = (m.invited || []).length; return `<button class="li" data-a="meet" data-id="${esc(m.id)}"><div><b>${esc(m.title)}</b><small>${esc([cname(m.area), fd(m.date, { weekday: 'long', day: 'numeric', month: 'long' }), ft(m.time), m.place].filter(Boolean).join('، '))}</small></div><span class="tag">${up(m) && !n ? `${t} مدعو` : `حضر ${n} من ${t}`}</span></button>`; };
const taskRow = t => `<button class="li" data-a="edit" data-k="task" data-id="${esc(t.id)}"><div><b>${esc(t.title)}</b><small>${esc([cname(t.area), mem(t.owner)?.name].filter(Boolean).join('، '))}</small>${t.due ? `<small class="${late(t) ? 'acc' : ''}" style="display:block">${late(t) ? 'متأخر من' : 'آخر ميعاد'} ${fd(t.due)}</small>` : ''}</div></button>`;
const evRow = e => `<button class="li" data-a="edit" data-k="event" data-id="${esc(e.id)}"><div><b>${esc(e.title)}</b><small>${esc([e.type, cname(e.area), fd(e.date), e.place, e.count ? `${e.count} حضروا` : ''].filter(Boolean).join('، '))}</small></div><span class="tag ${e.status === 'off' ? 'r' : ''}">${EST[e.status] || ''}</span></button>`;
const memRow = m => `<button class="li" data-a="mem" data-id="${esc(m.id)}">${face(m)}<div><b>${esc(m.name)}</b><small>${esc([(byMem.get(m.id) || []).map(p => pn(p)).join('، '), uname(m.unit), m.phone].filter(Boolean).join('، '))}</small></div></button>`;
const missing = m => [['nid', 'الرقم القومي'], ['phone', 'المحمول'], ['center', 'المركز'], ['birth', 'تاريخ الميلاد'], ['job', 'المهنة'], ['consent', 'توقيع الإقرار']].filter(([k]) => !m[k]).map(x => x[1]);
function memFiltered() {
  const { mq, mc, ms, mk } = S.f, q = nz(mq || ''), qd = q.replace(/\s/g, '');
  return all('members').filter(m => (!mc || (mc === '-' ? !m.center : m.center === mc)) && (!ms || m.status === ms) && (!mk || { post: byMem.has(m.id), nopost: !byMem.has(m.id), m: m.gender === 'm', f: m.gender === 'f', y: m.birth && age(m.birth) <= 35, nopic: !m.photo, nofee: !m.fee, nocard: !m.cardNo, miss: missing(m).length > 0 }[mk]) && (!q || nz(m.name).includes(q) || String(m.no) === qd || (/^\d{3,}$/.test(qd) && ((m.phone || '').includes(qd) || (m.nid || '').includes(qd))))).sort(byNo);
}
function report() {
  const d = new Date(); d.setDate(d.getDate() - 30); const from = iso(d), t = today(), inn = x => x.date >= from && x.date <= t;
  return S.cfg.centers.map(c => { const f = k => all(k).filter(o => (k === 'members' ? o.center : rt(o.area)) === c.id); return { c, h: head1('center', c.id), x: fill('center', c.id), m: f('members').length, mt: f('meetings').filter(inn).length, ev: f('events').filter(e => e.status === 'done' && inn(e)).length, lt: f('tasks').filter(late).length, rq: f('requests').filter(r => r.status === 'new' || r.status === 'doing').length }; });
}

// ———— الرسم ————
const hash = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { } const m = h.match(/^(center|com|entry)-(.+)$/); return m ? [m[1], m[2]] : [h, '']; };
function guard() {
  if (S.view === 'me' || S.view === 'news') return; const nv = nav(), ok = seeV(S.view), dflt = () => { const [v, id] = nv.length ? (m => m ? [m[1], m[2]] : [nv[0][0], ''])(nv[0][0].match(/^(center|com)-(.+)$/)) : ['news', '']; S.view = v; S.id = id; };
  if (isSelf()) { S.view = 'me'; S.id = ''; return; }
  if (isCen() && (['home', 'structure', 'centers', 'districts', 'setup', 'users', 'log', 'rank'].includes(S.view) || (S.id && S.id.split('-')[0] !== U.c))) return dflt();
  if (isCom() && (!['com', 'entry', 'members', 'meetings', 'tasks', 'events', 'requests', 'money', 'files'].includes(S.view) || !ok || (S.id && S.id.replace('-', '~') !== U.k))) return dflt();
  if (!ok || (S.view === 'entry' && lv('posts') < 2)) dflt();
}
function route() {
  const [v, id] = hash();
  S.view = V[v] ? v : 'home'; S.id = id; guard(); S.page = 1; if (S.view === 'log') S.log = null; frame(); scrollTo(0, 0);
}
const bdg = k => { const n = k === 'users' ? (S.joins || []).length : k === 'news' ? unread() : 0; return n ? `<span class="bg">${n}</span>` : ''; };
function frame() {
  const ck = S.id.split('-')[0], NV = nav(), on = (isCen() || isCom()) && ['center', 'com', 'entry'].includes(S.view) ? NV[0][0] : isCen() || isCom() ? S.view : S.view === 'center' ? 'centers' : S.view === 'com' || S.view === 'entry' ? (ck === 'gov' ? 'structure' : 'centers') : S.view;
  $('#nav').innerHTML = `<div class="brand"><img src="logo.png" alt="${esc(S.cfg?.party || '')}">${esc(S.cfg?.gov || 'أمانة الدقهلية')}</div>${isSelf() ? '' : `<button class="fnd" data-a="find">${ic('search')}بحث سريع</button>`}` + NV.map(([k, t, i]) => `<a href="#${k}" class="${on === k ? 'on' : ''}" ${on === k ? 'aria-current="page"' : ''}>${ic(i)}${t}${bdg(k)}</a>`).join('') + (Env.user.pw ? `<button class="fnd" style="margin:14px 0 0" data-a="pw">${ic('gear')}كلمة السر</button>` : '') + (Env.logout ? `<button class="fnd" style="margin-top:10px" data-a="logout">${ic('out')}<span>خروج<small>${esc(U.name || U.email || '')}</small></span></button>` : '');
  $('#tabs').innerHTML = NV.slice(0, 4).map(([k, t, i]) => `<a href="#${k}" class="${on === k ? 'on' : ''}">${ic(i)}${t}${bdg(k)}</a>`).join('') + `<button data-a="menu" class="${NV.slice(4).some(n => n[0] === on) ? 'on' : ''}">${ic('more')}المزيد</button>`;
  $('#head').innerHTML = S.cfg ? V[S.view][0]() : ''; draw();
}
function draw() {
  if (!S.cfg) { if (S.live.config) { $('#head').innerHTML = ''; $('#body').innerHTML = `<div class="hero"><h1>أمانة الدقهلية</h1></div><div class="pad">${none(isAdm() ? 'أول مرة؟ حمّل الهيكل الرسمي (24 مركز وقسم بكل مواقعهم). ولو عندك نسخة احتياطية رجّعها.' : 'البرنامج لسه بيتجهّز. استنى مسئول الأمانة يحمّل الهيكل.', `<div class="row">${isAdm() ? btn('initCfg', 'حمّل الهيكل الرسمي', '', 'p') : ''}${btn('restore', 'رجّع من نسخة', 'up')}</div>`)}</div>`; } return; }
  const en = $('#ent'); if (S.view === 'entry' && en?.dataset.k === S.id && (S.draft[S.id] || en.contains(document.activeElement))) return;
  $('#body').innerHTML = V[S.view][1](); hydrate($('#body'));
}
let raf; const changed = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { reindex(); draw(); }); };
function note(t) { $('#note').textContent = t; $('#note').hidden = !t; }

// ———— النوافذ والفورمات ————
const dlg = $('#dlg'); let cur = null;
function modal(title, body, foot = '', st = null) {
  if (dlg.contains(T)) document.body.append(T);
  cur = st; dlg.innerHTML = `<div class="dh"><h2 id="dt">${esc(title)}</h2><button class="x" data-a="close" aria-label="اقفل">${ic('x')}</button></div><div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ''}`;
  if (!dlg.open) dlg.showModal(); $('.db', dlg).scrollTop = 0; hydrate(dlg);
}
const close = () => { if (dlg.contains(T)) document.body.append(T); dlg.close(); };
dlg.addEventListener('close', () => { if (dlg.open) return; if (dlg.contains(T)) document.body.append(T); cur = null; dlg.innerHTML = ''; });
const ask = (t, msg, yes, fn) => { modal(t, `<p>${msg}</p>`, `${btn('yes', yes, '', 'p')}${btn('close', 'رجوع')}`, { yes: fn }); };

const F = (k, l, t = 'text', o = {}) => ({ k, l, t, ...o });
const area = F('area', 'الأمانة', 'area', { req: 1 });
const FORMS = {
  member: { col: 'members', t: 'عضو', nw: 'استمارة عضوية جديدة', f: [
    F('s1', 'البيانات الأساسية', 'sec'), F('photo', 'الصورة الشخصية', 'photo', { w: 1 }), F('name', 'الاسم رباعي', 'text', { req: 1, w: 1 }), F('nid', 'الرقم القومي', 'text', { num: 1, hint: 'بيملا تاريخ الميلاد والنوع لوحده' }), F('phone', 'المحمول', 'tel', { num: 1 }), F('center', 'القسم أو المركز', 'center'), F('unit', 'الوحدة الأساسية', 'unit'), F('job', 'المهنة'), F('birth', 'تاريخ الميلاد', 'date'), F('gender', 'النوع', 'sel', { o: { m: 'ذكر', f: 'أنثى' }, first: 'اختار' }), F('no', 'رقم العضوية', 'text', { num: 1, adm: 1 }), F('status', 'الحالة', 'sel', { o: STAT, adm: 1 }), F('joined', 'تاريخ الانضمام', 'date'), F('consent', 'العضو وقّع الإقرار اللي في الاستمارة', 'chk'),
    F('s2', 'بيانات شخصية', 'sec'), F('nick', 'اسم الشهرة'), F('nidDate', 'تاريخ إصدار البطاقة', 'date'), F('bVil', 'محل الميلاد: القرية أو الشياخة'), F('bCen', 'محل الميلاد: القسم أو المركز'), F('bGov', 'محل الميلاد: المحافظة'), F('religion', 'الديانة'), F('marital', 'الحالة الاجتماعية', 'list', { o: ['أعزب', 'متزوج'] }), F('army', 'الموقف من التجنيد', 'sel', { o: { done: 'أدى', delay: 'مؤجل', temp: 'معاف مؤقت', final: 'معاف نهائي' }, first: 'مش محدد' }),
    F('s3', 'السكن والاتصال', 'sec'), F('aFlat', 'شقة رقم'), F('aHouse', 'منزل رقم'), F('street', 'الشارع'), F('aVil', 'السكن: القرية أو الشياخة'), F('aCity', 'السكن: المدينة أو الحي'), F('aCen', 'السكن: القسم أو المركز'), F('aGov', 'السكن: المحافظة'), F('land', 'تليفون أرضي', 'tel', { num: 1 }), F('wphone', 'تليفون العمل', 'tel', { num: 1 }), F('email', 'البريد الإلكتروني', 'email'),
    F('s4', 'العمل والدراسة', 'sec'), F('jobType', 'جهة العمل', 'sel', { o: { gov: 'حكومة أو قطاع عام', priv: 'قطاع خاص' }, first: 'مش محدد' }), F('jobAddr', 'عنوان العمل'), F('edu', 'آخر مؤهل دراسي'), F('eduFrom', 'جهة المؤهل'), F('eduYear', 'سنة المؤهل', 'text', { num: 1 }), F('college', 'للطالب: الكلية أو المعهد'), F('univ', 'للطالب: الجامعة'),
    F('s5', 'الموطن الانتخابي', 'sec'), F('eVil', 'الموطن الانتخابي: القرية أو الحي'), F('eCen', 'الموطن الانتخابي: القسم أو المركز'), F('eGov', 'الموطن الانتخابي: المحافظة'),
    F('s6', 'النشاط السياسي والعمل العام', 'sec'), F('parl', 'عضوية مجلس نيابي قبل كده'), F('parlT', 'دورة المجلس النيابي'), F('loc', 'عضوية مجلس شعبي محلي (المحافظة والمركز)'), F('locT', 'دورة المجلس المحلي'), F('ran', 'ترشّح للبرلمان (المحافظة والدائرة)'), F('ranT', 'دورة الترشح'), F('party', 'حزب سابق'), F('ngo', 'جمعية أهلية'), F('ngoA', 'نشاط الجمعية الأهلية'), F('club', 'نادي أو مركز شباب'), F('clubA', 'عنوان مقر النادي'), F('clubR', 'صفته في النادي', 'sel', { o: { m: 'عضو', b: 'عضو مجلس إدارة', h: 'رئيس المجلس' }, first: 'مش محدد' }),
    F('s7', 'النشاط النقابي والمهني', 'sec'), F('syn', 'النقابة'), F('synNo', 'رقم القيد العام', 'text', { num: 1 }), F('synD', 'تاريخ القيد', 'date'), F('synCo', 'الشركة (للنقابات العمالية)'), F('synR', 'الصفة النقابية'), F('farm', 'جمعية زراعية'), F('farmA', 'نشاط الجمعية الزراعية'), F('farmG', 'محافظة الجمعية الزراعية'), F('farmV', 'قرية الجمعية الزراعية'),
    F('s8', 'التزكية والاعتماد', 'sec'), F('end1', 'العضو المزكّي الأول', 'mem'), F('end2', 'العضو المزكّي التاني', 'mem'), F('okC', 'أمين القسم أو المركز وقّع', 'chk'), F('okG', 'أمين المحافظة اعتمد', 'chk', { adm: 1 }),
    F('s9', 'الرسوم وبطاقة العضوية', 'sec'), F('fee', 'قيمة الرسوم المسددة', 'n'), F('feeY', 'السنوات المسددة عنها'), F('feeNo', 'رقم إيصال الرسوم', 'text', { num: 1 }), F('feeD', 'تاريخ إيصال الرسوم', 'date'), F('cardFee', 'رسوم بطاقة العضوية', 'n'), F('cardNo', 'رقم إيصال البطاقة', 'text', { num: 1 }), F('cardD', 'تاريخ إيصال البطاقة', 'date'), F('notes', 'ملاحظات', 'ta', { w: 1 })] },
  meeting: { col: 'meetings', t: 'اجتماع', nw: 'اجتماع جديد', f: [F('title', 'عنوان الاجتماع', 'text', { req: 1, w: 1 }), area, F('place', 'المكان'), F('date', 'اليوم', 'date', { req: 1 }), F('time', 'الساعة', 'time'), F('agenda', 'جدول الأعمال', 'ta', { w: 1 })] },
  task: { col: 'tasks', t: 'تكليف', nw: 'تكليف جديد', f: [F('title', 'المطلوب', 'text', { req: 1, w: 1 }), area, F('owner', 'المسؤول', 'mem'), F('due', 'آخر ميعاد', 'date'), F('status', 'الحالة', 'sel', { o: TST }), F('details', 'تفاصيل', 'ta', { w: 1 })] },
  event: { col: 'events', t: 'نشاط', nw: 'نشاط جديد', f: [F('title', 'اسم النشاط', 'text', { req: 1, w: 1 }), F('type', 'النوع', 'list', { o: ['ندوة', 'قافلة طبية', 'قافلة غذائية', 'زيارة ميدانية', 'تدريب', 'مؤتمر جماهيري', 'مبادرة شبابية', 'مسابقة', 'واجب عزاء أو تهنئة'] }), area, F('date', 'التاريخ', 'date', { req: 1 }), F('place', 'المكان'), F('owner', 'المسؤول', 'mem'), F('count', 'عدد الحضور', 'n'), F('status', 'الحالة', 'sel', { o: EST }), F('details', 'ملخص', 'ta', { w: 1 }), F('photos', 'صور النشاط', 'pics', { w: 1 })] },
  request: { col: 'requests', t: 'طلب', nw: 'طلب جديد', f: [F('title', 'الطلب باختصار', 'text', { req: 1, w: 1 }), F('citizen', 'اسم المواطن', 'text', { req: 1 }), F('phone', 'الموبايل', 'tel', { num: 1 }), area, F('date', 'تاريخ الطلب', 'date'), F('owner', 'مين بيتابعه', 'mem'), F('status', 'الحالة', 'sel', { o: RST }), F('details', 'التفاصيل', 'ta', { w: 1 }), F('result', 'وصلنا لإيه', 'ta', { w: 1 })] },
  unit: { col: 'units', t: 'وحدة أساسية', nw: 'وحدة أساسية جديدة', f: [F('name', 'اسم القرية أو الشياخة أو الحي', 'text', { req: 1, w: 1 }), F('center', 'المركز أو القسم', 'center', { req: 1 })] },
  assign: { f: [F('member', 'العضو', 'mem', { req: 1, w: 1, add: 1 }), F('from', 'من تاريخ', 'date'), F('decision', 'رقم القرار', 'text'), F('nid', 'الرقم القومي', 'text', { num: 1 }), F('job', 'المهنة'), F('phone', 'المحمول', 'tel', { num: 1 })] },
  cfg: { f: [F('name', 'اسم الموقع', 'text', { req: 1, w: 1 }), F('seats', 'كام واحد في الموقع ده', 'n')] }, cfgm: { f: [F('name', 'اسم الموقع', 'text', { req: 1, w: 1 }), F('seats', 'كام واحد في الموقع ده', 'n'), F('com', 'ليه تشكيل أمانة؟', 'sel', { o: { gen: 'أيوه، 25 عضو', women: 'أيوه، تشكيل المرأة', youth: 'أيوه، تشكيل الشباب' }, first: 'لأ' })] },
  cfgc: { f: [F('name', 'الاسم', 'text', { req: 1, w: 1 }), F('kind', 'النوع', 'sel', { o: { 'مركز': 'مركز', 'مدينة': 'مدينة', 'قسم': 'قسم', 'حي': 'حي' } }), F('target', 'المستهدف من الأعضاء', 'n')] },
  pw: { f: [F('old', 'كلمة السر الحالية', 'password', { req: 1, w: 1 }), F('n1', 'كلمة السر الجديدة (8 حروف أو أرقام على الأقل)', 'password', { req: 1, w: 1 }), F('n2', 'اكتبها تاني', 'password', { req: 1, w: 1 })] }
};
const comOpts = (r, q) => `<option value="">الأمانة كلها</option>${r ? defs(up1(r), r).filter(d => d.com).map(d => `<option value="${esc(d.id)}" ${d.id === q ? 'selected' : ''}>${esc(comName(d))}</option>`).join('') : ''}`;
const unitOpts = (c, v) => `<option value="">من غير</option>${all('units').filter(u => u.center === c).sort((a, b) => a.name.localeCompare(b.name, 'ar')).map(u => `<option value="${esc(u.id)}" ${u.id === v ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}`;
function field(f, v) {
  const id = 'f-' + f.k, a = `id="${id}" name="${f.k}"`, lab = `<label class="${f.w ? 'w' : ''}"><span>${f.l}${f.req ? ' <span class="acc" style="display:inline">(لازم)</span>' : ''}</span>`, x = esc(v ?? ''), hint = `<div class="hint mut" id="h-${f.k}">${f.hint || ''}</div>`;
  switch (f.t) {
    case 'ta': return `${lab}<textarea ${a}>${x}</textarea></label>`;
    case 'sel': return `${lab}<select ${a}>${optO(f.o, v, f.first)}</select></label>`;
    case 'area': { if (isCom()) return `${lab}<select ${a}><option value="${esc(U.k)}">${esc(cname(U.k))}</option></select></label>`; const [r, q] = String(v || '').split('~'); return `${lab}<select ${a}>${optC(r, 'اختار الأمانة', !isCen())}</select></label><label><span>أمانة نوعية (اختياري)</span><select id="f-area2">${comOpts(r, q)}</select></label>`; }
    case 'center': return `${lab}<select ${a}>${optC(v, 'اختار المركز')}</select></label>`;
    case 'unit': return `${lab}<select ${a}>${unitOpts(cur?.o?.center, v)}</select></label>`;
    case 'chk': return `<label class="chk w"><input type="checkbox" ${a} ${v ? 'checked' : ''}><span>${f.l}</span></label>`;
    case 'list': return `${lab}<input ${a} list="l-${f.k}" value="${x}" autocomplete="off"><datalist id="l-${f.k}">${f.o.map(o => `<option value="${o}">`).join('')}</datalist></label>`;
    case 'mem': return `<div class="${f.w ? 'w' : ''}"><label for="q-${f.k}"><span>${f.l}${f.req ? ' <span class="acc" style="display:inline">(لازم)</span>' : ''}</span></label><div class="cb" data-add="${f.add || ''}"><input type="hidden" ${a} value="${x}"><input id="q-${f.k}" class="cbq" role="combobox" aria-expanded="false" autocomplete="off" placeholder="اكتب الاسم أو الموبايل" value="${esc(mem(v)?.name || '')}"><ul class="cbl" role="listbox" hidden></ul></div>${hint}</div>`;
    case 'photo': return `<div class="w row pf"><span id="pv">${face({ id: cur?.o?.id, photo: v, name: cur?.o?.name }, 'l')}</span><div class="grow"><span class="lab">${f.l}</span><div class="row"><label class="b s">${ic('cam')}<span style="margin:0;color:inherit">${v ? 'غيّر الصورة' : 'صوّر أو اختار صورة'}</span><input type="file" id="f-photo-o" accept="image/*" hidden></label><button type="button" class="b s d" data-a="noPic" id="np" ${v ? '' : 'hidden'}>شيلها</button></div></div><input type="hidden" ${a} value="${x}"></div>`;
    case 'files': return `<div class="w"><span class="lab">${f.l}</span><div id="fl"></div><label class="b s" style="margin-top:8px">${ic('up')}<span style="margin:0;color:inherit">صوّر أو اختار ملف</span><input type="file" id="f-files-o" accept="image/*,application/pdf" multiple hidden></label><div class="hint mut">صور أو PDF لحد 3 ميجا للملف.</div></div>`;
    case 'pics': return `<div class="w"><span class="lab">${f.l} (لحد 4)</span><div class="thumbs" id="th"></div><label class="b s" style="margin-top:8px">${ic('cam')}<span style="margin:0;color:inherit">ضيف صور</span><input type="file" id="f-pics-o" accept="image/*" multiple hidden></label></div>`;
    default: return `${lab}<input ${a} type="${{ n: 'number' }[f.t] || f.t}" ${f.num ? 'inputmode="numeric" dir="ltr" style="text-align:right"' : ''} ${f.t === 'n' ? 'min="0" inputmode="numeric"' : ''} value="${x}" autocomplete="off">${hint}</label>`;
  }
}
const fields = (kind, o) => { let h = '', on = 0; for (const f of FORMS[kind].f) if (f.adm && !isAdm()) continue; else if (f.t === 'sec') { h += `${on ? '</div></details>' : ''}<details class="ar w" ${on ? '' : 'open'}><summary><b>${f.l}</b></summary><div class="form in">`; on = 1; } else h += field(f, o[f.k]); return h + (on ? '</div></details>' : ''); };
function form(kind, o, title, extra = '', st = {}) {
  cur = { o }; const isNew = !o.id || !S[FORMS[kind].col]?.has(o.id), col = FORMS[kind].col, ro = !!col && (lv(col) < 2 || !!o._p);
  modal(ro ? FORMS[kind].t : title || (isNew ? FORMS[kind].nw : `تعديل ${FORMS[kind].t}`), `<form class="form" id="fm" novalidate>${ro ? '<fieldset disabled class="form w" style="border:0;padding:0;margin:0">' : ''}${fields(kind, o)}${ro ? '</fieldset>' : ''}</form><p id="fe" class="acc" role="alert" style="margin-top:10px"></p>${extra}`, ro ? btn('close', 'اقفل') : `${btn('save', 'احفظ', '', 'p')}${btn('close', 'إلغاء')}${!isNew && col && kind !== 'unit' ? `<span class="sp"></span>${btn('del', 'احذف', 'trash', 'd')}` : ''}`, { kind, o, isNew, title, ph: [...(o.photos || [])], fl: [...(o.files || [])], ...st }); thumbs(); if (typeof fileList === 'function') fileList();
}
function thumbs() { const t = $('#th', dlg); if (!t) return; t.innerHTML = cur.ph.map((p, i) => `<span class="tm">${p.u ? `<img alt="" src="${p.u}">` : `<span class="ph" style="border-radius:0;width:100%;height:100%" data-ph="${esc(p.k)}" data-rv="${esc(p.r)}"></span>`}<button type="button" data-a="thDel" data-i="${i}" aria-label="شيل الصورة">${ic('x')}</button></span>`).join(''); hydrate(t); }
const newM = no => isAdm() ? { no: String(no), status: 'active' } : { no: '', status: 'pending' };
function vals() { const o = {}; for (const f of FORMS[cur.kind].f) { const e = $('#f-' + f.k, dlg); if (e) o[f.k] = f.t === 'area' ? e.value + (e.value && $('#f-area2', dlg)?.value ? '~' + $('#f-area2', dlg).value : '') : f.t === 'files' ? undefined : f.t === 'chk' ? e.checked : f.t === 'n' ? (e.value === '' ? '' : Math.max(0, +e.value || 0)) : f.num ? lat(e.value).trim() : e.value.trim(); } return o; }
const nextNo = () => Math.max(0, ...all('members').map(m => +m.no || 0)) + 1;
const aPre = () => myArea() ? { area: myArea() } : {}, cPre = () => myArea() && rt(myArea()) !== 'gov' ? { center: rt(myArea()) } : {};
const PRE = { member: () => ({ ...newM(nextNo()), joined: today(), ...cPre() }), meeting: () => ({ date: today(), area: myArea() || 'gov' }), task: () => ({ status: 'new', ...aPre() }), event: () => ({ status: 'plan', date: today(), ...aPre() }), request: () => ({ status: 'new', date: today(), ...aPre() }) };
function dup(v, id) {
  const n = lat(v.nid || '').replace(/\D/g, ''), p = fixPhone(v.phone || ''), k = nz(v.name || '');
  for (const m of S.members.values()) { if (m.id === id) continue; if (n && m.nid === n) return ['الرقم القومي', m]; if (p && m.phone === p) return ['الموبايل', m]; if (k && k.split(' ').length > 2 && nz(m.name) === k) return ['الاسم', m]; }
}
async function save() {
  const { kind, o, isNew } = cur, v = vals(), er = t => { $('#fe').textContent = t; $('#fe').scrollIntoView({ block: 'nearest' }); };
  for (const f of FORMS[kind].f) if (f.req && !v[f.k]) { er(f.t === 'mem' && $('#q-' + f.k).value ? 'اختار العضو من القايمة اللي بتظهر تحت الاسم.' : `اكتب «${f.l}» الأول.`); const e = $('#' + (f.t === 'mem' ? 'q-' : 'f-') + f.k), dt = e.closest('details'); if (dt) dt.open = true; e.focus(); return; }
  if (cur.on) return cur.on(v);
  if (kind === 'member') {
    v.phone = fixPhone(v.phone); v.nid = v.nid.replace(/\D/g, '');
    if (v.nid) { const r = readNid(v.nid); if (!r) return er('الرقم القومي مش صحيح. لازم 14 رقم ويبدأ بـ 2 أو 3.'); }
    const d = dup(v, o.id); if (d && d[0] === 'الرقم القومي') return er(`الرقم القومي ده متسجل باسم ${d[1].name}.`);
    if ((isCen() || (isCom() && rt(U.k) !== 'gov')) && !v.center) return er('اختار المركز.');
    if (v.no && all('members').some(m => m.id !== o.id && String(m.no) === v.no)) return er(`رقم العضوية ${v.no} متسجل لعضو تاني.`);
  }
  const n = { ...o, ...v, id: o.id || nid() }; if (isNew) n.created = new Date().toISOString();
  if (kind === 'meeting') { if (isNew) { n.invited = invitees(n.area); n.present = []; n.decisions = []; } else if (o.area !== n.area) n.invited = [...new Set([...(o.present || []), ...invitees(n.area)])]; }
  if (kind === 'unit' && !isNew && o.center !== n.center) all('members').filter(m => m.unit === n.id).forEach(m => put('members', { ...m, center: n.center }));
  const st = cur, sb = $('[data-a=save]', dlg);
  if (kind === 'member' && st.pic) { sb.disabled = true; try { n.photo = await Env.savePic(n.id, st.pic, n.center || '-'); PC.set(n.id + '|' + n.photo, st.picU); } catch { toast('الصورة ما اترفعتش. باقي البيانات بتتحفظ.'); } }
  if (kind === 'event') { delete n.photos; const ps = []; sb.disabled = true; for (const p of st.ph) { if (!p.b) { ps.push(p); continue; } const k = 'ev' + nid(); try { const r = await Env.savePic(k, p.b, n.area); PC.set(k + '|' + r, p.u); ps.push({ k, r }); } catch { toast('فيه صورة ما اترفعتش. جرّب تاني من تعديل النشاط.'); } } n.photos = ps; }
  if (SAVE[kind]) { sb.disabled = true; try { await SAVE[kind](n, st, isNew); } catch (x) { sb.disabled = false; return er(x.msg || 'الملف ما اترفعش. اتأكد من النت وجرّب تاني.'); } }
  const w = put(FORMS[kind].col, n); close(); w.then(() => toast(isNew ? 'اتسجّل.' : 'اتحفظ التعديل.'), e => { if (dlg.open) return; form(kind, isNew ? n : { ...n }); $('#fe').textContent = 'ما اتحفظش. ' + (ERR[e.code] || 'جرّب تاني.'); });
  if (kind === 'unit') S.open.add('u-' + n.id); if (kind === 'meeting' && isNew) { S.meetings.set(n.id, n); meetDlg(n.id); } if (kind === 'member' && cur0) { const f = cur0; cur0 = null; f(n); }
}
let cur0 = null;
const invitees = a => a.includes('~') ? [...new Set(slots('com', a).map(x => x.a?.member).filter(Boolean))] : [...new Set(a === 'gov' ? slots('gov', 'gov').map(x => x.a?.member) : [...slots('center', a).map(x => x.a?.member), ...all('units').filter(u => u.center === a).map(u => head1('unit', u.id)?.member)])].filter(Boolean);

const show = (f, m) => { const v = m[f.k]; if (v === undefined || v === '' || v === false || v === null) return ''; return f.t === 'chk' ? 'أيوه' : f.t === 'sel' ? f.o[v] || '' : f.t === 'date' ? fd(v) : f.t === 'center' ? cname(v) : f.t === 'unit' ? uname(v) : f.t === 'mem' ? mem(v)?.name || '' : String(v); };
const secs = m => { const o = []; for (const f of FORMS.member.f) { if (f.t === 'sec') { o.push([o.length ? f.l : '', []]); continue; } if (['name', 'no', 'status', 'photo'].includes(f.k)) continue; const v = show(f, m); if (v) o.at(-1)[1].push([f.k, f.l, v]); } return o.filter((x, i) => !i || x[1].length); };
function memDlg(id) {
  const m = mem(id); if (!m) return; const ps = byMem.get(id) || [], old = all('posts').filter(p => p.member === id && p.to).sort((a, b) => b.to.localeCompare(a.to)), mt = all('meetings').filter(x => (x.invited || []).includes(id) && x.date <= today()), at = mt.filter(x => (x.present || []).includes(id)).length, tk = all('tasks').filter(t => t.owner === id && t.status !== 'done'), miss = missing(m), wl = /^01\d{9}$/.test(m.phone || '') ? `<a class="b s" target="_blank" rel="noopener" href="https://wa.me/2${m.phone}">واتساب</a>` : '';
  const row = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : '';
  modal('ملف العضو', `<div class="row"><button class="pb" data-a="picFor" data-id="${esc(id)}" aria-label="${m.photo ? 'غيّر الصورة' : 'ضيف صورة'}">${face(m, 'l')}<i>${ic('cam')}</i></button><div class="grow"><h2>${esc(m.name)}</h2><p class="mut">رقم العضوية ${esc(m.no || 'مش محدد')}، <span class="tag ${m.status === 'active' ? '' : 'r'}">${STAT[m.status] || ''}</span></p></div></div>
${ps.map(p => `<p style="margin-top:10px"><b>${esc(ptitle(p))}</b> <span class="mut">${p.from ? 'من ' + fd(p.from) : ''}</span></p>`).join('')}
${secs(m).map(([t, r]) => `${t ? `<h3 style="margin-top:18px">${t}</h3>` : ''}<dl>${r.map(([k, l, v]) => row(l, k === 'nid' ? `<span class="num" id="nidv">••••••••••${esc(m.nid.slice(-4))}</span> <button class="b s" style="margin-inline-start:8px" data-a="nid" data-id="${esc(id)}">اظهره</button>` : k === 'phone' ? `<a class="num" style="color:var(--petink)" href="tel:${esc(v)}">${esc(v)}</a>` : k === 'birth' ? `${esc(v)} (${age(m.birth)} سنة)` : `<span ${/^[\d+ ]+$/.test(v) ? 'class="num"' : ''}>${esc(v)}</span>`)).join('')}${t ? '' : row('حضور الاجتماعات', mt.length ? `${at} من ${mt.length}` : '')}</dl>`).join('')}
${miss.length ? `<p class="acc">ناقص: ${miss.join('، ')}</p>` : ''}${tk.length ? `<h3 style="margin-top:16px">تكليفات مفتوحة</h3>${tk.map(taskRow).join('')}` : ''}${old.length ? `<h3 style="margin-top:16px">مناصب سابقة</h3>${old.map(p => `<p>${esc(ptitle(p))} <span class="mut">${[p.from && 'من ' + fd(p.from), 'لحد ' + fd(p.to)].filter(Boolean).join(' ')}</span></p>`).join('')}` : ''}`,
    `${btn('editMem', 'عدّل', 'edit', 'p', `data-id="${esc(id)}"`)}${wl}${btn('pMem', 'الاستمارة', 'print', '', `data-id="${esc(id)}"`)}${btn('card1', 'الكارنيه', 'card', '', `data-id="${esc(id)}"`)}${m.status === 'pending' && isAdm() ? btn('approve', 'اعتمد العضوية', '', '', `data-id="${esc(id)}"`) : ''}<span class="sp"></span>${btn('delMem', 'احذف', 'trash', 'd', `data-id="${esc(id)}"`)}`, { mem: id });
}
function slotDlg(d) {
  const p = d.id && S.posts.get(d.id), def = postDef(d.sc, d.po, d.ar), hist = all('posts').filter(x => x.scope === d.sc && x.area === d.ar && x.post === d.po && x.to).sort((a, b) => b.to.localeCompare(a.to)); if (!def && !p) return;
  const hh = hist.length ? `<h3 style="margin-top:20px">مين كان قبل كده</h3>${hist.map(x => `<p>${esc(pname(x))} <span class="mut">${[x.from && 'من ' + fd(x.from), 'لحد ' + fd(x.to)].filter(Boolean).join(' ')}</span></p>`).join('')}` : '';
  const lock = lv('posts') < 2 || (isCen() && d.sc === 'center' && d.po === 'head') || (isCom() && d.sc !== 'com'); if (!p && lock) return toast(lv('posts') < 2 ? 'حسابك للاطلاع بس.' : 'المنصب ده بيتعيّن من الأمانة الأعلى.');
  if (p) { const m = mem(p.member); return modal(def ? dn(def, d.ar) : p.title, `<p class="mut">${esc(where(d.sc, d.ar))}</p><div class="row" style="margin-top:12px">${face(m || { name: p.name }, 'l')}<div class="grow"><h2>${esc(pname(p))}</h2><p>${esc(m?.job)}</p><p>${m?.phone ? `<span class="num">${esc(m.phone)}</span>` : ''}</p><p class="mut">${[p.from && 'من ' + fd(p.from), p.decision && 'قرار رقم ' + esc(p.decision)].filter(Boolean).join('، ')}</p></div></div>${def?.com && d.sc !== 'com' ? `<p style="margin-top:14px">${btn('goc', `تشكيل ${esc(comName(def))}`, 'tree', '', `data-to="com-${esc(d.ar)}-${esc(d.po)}"`)}</p>` : ''}${hh}`, `${m ? btn('mem', 'ملف العضو', '', '', `data-id="${esc(p.member)}"`) : ''}${def && !lock ? btn('swap', 'غيّره', '', 'p') : ''}<span class="sp"></span>${lock ? '' : btn('endPost', 'إنهاء التكليف', '', 'd')}`, { d, p }); }
  assignDlg(d, null, hh);
}
const homeC = (sc, ar) => { const a = sc === 'com' ? ar.split('~')[0] : sc === 'unit' ? S.units.get(ar)?.center : ar; return a === 'gov' ? '' : a || ''; };
function assignDlg(d, old, hh = '') {
  const def = postDef(d.sc, d.po, d.ar), t = dn(def, d.ar);
  form('assign', { from: today() }, `${old ? 'تغيير' : 'تعيين'} ${t}`, `<p class="mut" style="margin-top:12px">${esc(where(d.sc, d.ar))}${old ? `. ${esc(pname(old))} هيتنقل للسجل السابق.` : ''}</p>${hh}`, {
    center: homeC(d.sc, d.ar), unit: d.sc === 'unit' ? d.ar : '', d, old, on: async v => {
      const m = mem(v.member), er = x => $('#fe').textContent = x; if (!m) return;
      if (holders(d.sc, d.ar, d.po).some(p => p.member === m.id)) return er(`${m.name} شاغل الموقع ده بالفعل.`);
      const nm = { ...m, job: v.job, phone: fixPhone(v.phone) }, r = v.nid && readNid(v.nid); if (v.nid && !r) return er('الرقم القومي مش صحيح. لازم 14 رقم ويبدأ بـ 2 أو 3.'); Object.assign(nm, r || { nid: '' });
      const q = r && r.nid !== m.nid && dup({ nid: r.nid }, m.id); if (q) return er(`الرقم القومي ده متسجل باسم ${q[1].name}.`);
      const n = { id: nid(), scope: d.sc, area: d.ar, post: d.po, title: def.name, member: m.id, name: m.name, from: v.from, decision: v.decision, to: '' };
      close(); try { if (['job', 'phone', 'nid'].some(k => (nm[k] || '') !== (m[k] || ''))) await put('members', nm); if (old) await put('posts', { ...old, to: v.from || today() }); await put('posts', n); toast(`${m.name} بقى ${t}.`, async () => { await write('posts/' + n.id, null); if (old) await put('posts', old); }); } catch { }
    }
  });
}
// إدخال التشكيل كله مرة واحدة بترتيب النموذج
async function entSave() {
  const key = S.id, [sc, ar] = eKey(), dr = S.draft[key] || {}, L = [], es = $('#es'); es.textContent = ''; $$('[aria-invalid]', $('#ent')).forEach(e => e.removeAttribute('aria-invalid'));
  const bad = (k, f, t) => { const e = $$('[data-e]', $('#ent')).find(x => x.dataset.e === k && x.dataset.f === f); e.setAttribute('aria-invalid', 'true'); e.focus(); es.textContent = t; };
  const seen = new Map(), used = new Map(); let no = nextNo();
  for (const x of slots(sc, ar)) {
    const k = x.sc + '|' + x.d.id + '|' + x.i, v = dr[k]; if (!v || x.a) continue; const name = (v.name || '').replace(/\s+/g, ' ').trim(), ns = lat(v.nid || '').replace(/\D/g, ''), ph = fixPhone(v.phone || '');
    if (!name) { if (ns || ph || (v.job || '').trim()) return bad(k, 'name', `اكتب اسم ${dn(x.d, x.ar)}.`); continue; }
    const r = ns && readNid(ns); if (ns && !r) return bad(k, 'nid', `الرقم القومي بتاع ${name} مش صحيح (${ns.length} رقم).`);
    let m = (ns && all('members').find(o => o.nid === ns)) || (ph && all('members').find(o => o.phone === ph && nz(o.name).split(' ')[0] === nz(name).split(' ')[0])) || (name.split(' ').length > 2 && all('members').find(o => nz(o.name) === nz(name) && !(ns && o.nid && o.nid !== ns))) || seen.get(ns || nz(name)); const isNew = !m;
    if (!m) m = { id: nid(), name, ...newM(no++), joined: dr._?.from || today(), center: homeC(sc, ar), created: new Date().toISOString() };
    const pk = x.sc + x.d.id; if (holders(x.sc, x.ar, x.d.id).some(p => p.member === m.id) || used.get(pk)?.has(m.id)) return bad(k, 'name', `${name} مكتوب مرتين في نفس الموقع.`); (used.get(pk) || used.set(pk, new Set()).get(pk)).add(m.id);
    const nm = { ...m, ...(r || {}), job: (v.job || '').trim() || m.job || '', phone: ph || m.phone || '' }; seen.set(ns || nz(name), nm);
    if (isNew || ['nid', 'job', 'phone'].some(f => (nm[f] || '') !== (m[f] || ''))) L.push(['members', nm]);
    L.push(['posts', { id: nid(), scope: x.sc, area: x.ar, post: x.d.id, title: x.d.name, member: m.id, name: nm.name, from: dr._?.from || today(), decision: (dr._?.decision || '').trim(), to: '' }]);
  }
  if (!L.length) { es.textContent = 'اكتب اسم واحد على الأقل.'; return; }
  const b = $('#ebar .b'); b.disabled = true; const ok = await bulk(L); b.disabled = false;
  if (ok) { delete S.draft[key]; const n = L.filter(l => l[0] === 'posts').length; entNext(sc, ar); toast(n === 1 ? 'اتسجّل موقع واحد.' : `اتسجّل ${n} موقع في التشكيل.`); }
}
function meetDlg(id) {
  const m = S.meetings.get(id); if (!m) return; const inv = m.invited || [], pr = new Set(m.present || []), ed = lv('meetings') > 1 && !m._p; if (!ed) return meetView(m);
  modal(m.title, `<p>${esc([cname(m.area), fd(m.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), ft(m.time), m.place].filter(Boolean).join('، '))}</p>${m.agenda ? `<h3 style="margin-top:16px">جدول الأعمال</h3><p style="white-space:pre-wrap">${esc(m.agenda)}</p>` : ''}
<div class="row" style="justify-content:space-between;margin-top:20px"><h3>الحضور</h3><span class="mut" id="ac">${pr.size} من ${inv.length}</span></div>
${inv.length ? `<div class="att">${inv.map(i => `<label class="chk"><input type="checkbox" data-at="${esc(i)}" ${pr.has(i) ? 'checked' : ''} ${ed ? '' : 'disabled'}>${face(mem(i))}<span>${esc(mem(i)?.name || 'عضو محذوف')}<small style="display:block">${esc((byMem.get(i) || []).map(p => pn(p)).join('، '))}</small></span></label>`).join('')}</div>` : '<p class="mut">مفيش حد شاغل منصب في الأمانة دي لسه. ضيف الحاضرين بالاسم.</p>'}
<div class="cb" data-inv="1" style="margin-top:8px"><input type="hidden"><input class="cbq" role="combobox" aria-expanded="false" aria-label="ضيف عضو للكشف" autocomplete="off" placeholder="ضيف عضو للكشف بالاسم"><ul class="cbl" role="listbox" hidden></ul></div>
<label style="display:block;margin-top:8px"><span>أو ضيف أمانة كاملة</span><select id="grp"><option value="">اختار</option>${defs(up1(m.area), m.area).filter(d => d.com).map(d => [d, slots('com', m.area + '~' + d.id).filter(x => x.a).length]).filter(x => x[1]).map(([d, n]) => `<option value="${esc(d.id)}">${esc(comName(d))} (${n})</option>`).join('')}${m.area === 'gov' ? '<option value="*">كل أمناء المراكز والأقسام</option>' : ''}</select></label>
<h3 style="margin-top:22px">القرارات</h3><div id="dc">${(m.decisions || []).map((d, i) => `<div class="li"><div style="white-space:pre-wrap">${esc(d.t)}</div>${d.task && S.tasks.has(d.task) ? `<span class="tag">تكليف: ${TST[S.tasks.get(d.task).status]}</span>` : btn('decTask', 'حوّله لتكليف', '', 's', `data-i="${i}"`)}<button class="b s d" data-a="decDel" data-i="${i}" aria-label="احذف القرار">${ic('trash')}</button></div>`).join('')}</div>
<div class="row" style="margin-top:10px"><input class="grow" style="width:auto" id="nd" placeholder="اكتب قرار" aria-label="قرار جديد">${btn('decAdd', 'ضيف القرار')}</div>
<h3 style="margin-top:22px"><label for="mn">محضر الاجتماع</label></h3><textarea id="mn" style="margin-top:6px;min-height:130px">${esc(m.minutes)}</textarea>`, `${btn('meetSave', 'احفظ المحضر', '', 'p')}${inv.length && up(m) ? btn('waMeet', 'ادعيهم على واتساب', 'chat') : ''}${btn('xMeet', 'كشف الحضور', 'down')}${btn('edit', 'عدّل الميعاد', 'edit', '', `data-k="meeting" data-id="${esc(id)}"`)}`, { meet: id });
}
const mup = p => { const m = { ...S.meetings.get(cur.meet), ...p }; S.meetings.set(m.id, m); return put('meetings', m); };
const keepMeet = () => { const id = cur.meet, y = $('.db', dlg).scrollTop, v = $('#mn').value, n = $('#nd').value; meetDlg(id); $('#mn').value = v; $('#nd').value = n; $('.db', dlg).scrollTop = y; };

// ———— اختيار عضو بالكتابة ————
function cbFill(q) {
  const cb = q.closest('.cb'), ul = $('.cbl', cb), t = nz(q.value), c = cur?.center, inv = cb.dataset.inv && new Set(S.meetings.get(cur.meet).invited || []);
  let r = all('members').filter(m => m.status !== 'left' && m.id !== cur?.o?.id && !(inv && inv.has(m.id)) && (!t || nz(m.name).includes(t) || (/^\d{3,}$/.test(t) && (m.phone || '').includes(t))));
  r.sort((a, b) => (b.center === c) - (a.center === c) || a.name.localeCompare(b.name, 'ar')); r = r.slice(0, 8);
  ul.innerHTML = r.map((m, i) => `<li role="option" data-m="${esc(m.id)}" class="${i ? '' : 'on'}">${face(m)}<span>${esc(m.name)} <small>${esc([cname(m.center), (byMem.get(m.id) || []).map(p => pn(p)).join('، ')].filter(Boolean).join('، '))}</small></span></li>`).join('') + (cb.dataset.add && q.value.trim().split(/\s+/).length > 1 && !r.some(m => nz(m.name) === t) ? `<li role="option" data-new="1" class="${r.length ? '' : 'on'}">سجّل «${esc(q.value.trim())}» عضو جديد</li>` : '') || `<li class="mut">${S.members.size ? 'مفيش عضو بالاسم ده' : 'مفيش أعضاء متسجلين. اكتب الاسم كامل عشان تسجّله.'}</li>`;
  ul.hidden = false; q.setAttribute('aria-expanded', 'true'); hydrate(ul);
}
function cbPick(li) {
  const fillA = m => { if (cur?.pickM) cur.pickM(m); if (cur?.kind === 'assign') for (const k of ['nid', 'job', 'phone']) $('#f-' + k).value = m[k] || ''; };
  const cb = li.closest('.cb'), h = $('input[type=hidden]', cb), q = $('.cbq', cb), ul = $('.cbl', cb); if (!li.dataset.m && !li.dataset.new) return;
  if (li.dataset.new) { const m = { id: nid(), name: q.value.trim(), ...newM(nextNo()), center: cur.center || cPre().center || '', unit: cur.unit || '', joined: today(), created: new Date().toISOString() }; S.members.set(m.id, m); put('members', m).catch(() => { }); li.dataset.m = m.id; }
  if (cb.dataset.inv) { const m = S.meetings.get(cur.meet); mup({ invited: [...(m.invited || []), li.dataset.m], present: [...(m.present || []), li.dataset.m] }).catch(() => { }); return keepMeet(); }
  h.value = li.dataset.m; q.value = mem(li.dataset.m).name; ul.hidden = true; q.setAttribute('aria-expanded', 'false'); fillA(mem(li.dataset.m));
  const o = (byMem.get(li.dataset.m) || []).map(ptitle), hi = $('#h-' + h.name); if (hi) hi.textContent = li.dataset.new ? 'اتسجّل عضو جديد. كمّل بياناته هنا أو من صفحة الأعضاء.' : o.length && cur.kind === 'assign' ? 'شاغل كمان: ' + o.join('، ') : '';
}

// ———— ملفات ————
async function give(filename, data) {
  const dl = Env.dl; if (!dl) return toast('تنزيل الملفات مش متاح هنا. افتح البرنامج من claude.ai بحسابك.');
  try { await dl.save({ filename, data }); } catch (e) { if (e.code !== 'declined') toast('الملف مانزلش. جرّب تاني كمان شوية.'); }
}
// الديانة موجودة في الاستمارة بس، ومش بتطلع في أي كشف
const nM = n => n === 1 ? 'عضو واحد' : n === 2 ? 'عضوين' : n % 100 >= 3 && n % 100 <= 10 ? `${n} أعضاء` : `${n} عضو`;
const MF = FORMS.member.f.filter(f => f.t !== 'sec' && f.k !== 'photo');
const XF = MF.filter(f => f.k !== 'religion'), MH = [...XF.map(f => f.l), 'المنصب'];
const mline = m => [...XF.map(f => f.t === 'date' ? m[f.k] || '' : show(f, m)), (byMem.get(m.id) || []).map(ptitle).join(' / ')];
function structRows() {
  const r = [['الأمانة', 'التشكيل', 'الموقع التنظيمي', 'الاسم', 'الرقم القومي', 'المهنة', 'رقم الهاتف', 'من تاريخ', 'رقم القرار']];
  const add = (sc, a, l, t, skip = 0) => slots(sc, a).slice(skip).forEach(x => { const m = x.a && mem(x.a.member); if (sc !== 'com' || x.a) r.push([l, t, dn(x.d, x.ar), x.a ? pname(x.a) : 'شاغر', m?.nid, m?.job, m?.phone, x.a?.from, x.a?.decision]); });
  for (const a of ['gov', ...S.cfg.centers.map(c => c.id)]) { add(up1(a), a, cname(a), 'هيئة المكتب'); defs(up1(a), a).filter(d => d.com).forEach(d => add('com', a + '~' + d.id, cname(a), comName(d), 1)); all('units').filter(u => u.center === a).forEach(u => add('unit', u.id, cname(a), 'وحدة ' + u.name)); } return r;
}
const reqRows = () => [['التاريخ', 'الطلب', 'المواطن', 'الموبايل', 'الأمانة', 'المسؤول', 'الحالة', 'التفاصيل', 'النتيجة'], ...all('requests').map(r => [r.date, r.title, r.citizen, r.phone, cname(r.area), mem(r.owner)?.name, RST[r.status], r.details, r.result])];
const ar9 = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
const formRows = (sc, a) => [['م', 'الموقع التنظيمي', 'الاسم', 'الرقم القومي', 'المهنة', 'رقم الهاتف'], ...slots(sc, a).map((x, i) => { const m = x.a && mem(x.a.member); return [i + 1, dn(x.d, x.ar), x.a ? pname(x.a) : '', m?.nid, m?.job, m?.phone]; })];
let logo = ''; fetch('logo.png').then(r => r.blob()).then(b => { const f = new FileReader(); f.onload = () => logo = f.result; f.readAsDataURL(b); }).catch(() => { });
const PCSS = `@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#000;background:#777;font:bold 11pt/1.35 Arial,Tahoma,sans-serif}.pg{width:210mm;height:297mm;margin:6mm auto;background:#fff;padding:12mm 9mm;position:relative;break-after:page;overflow:hidden}.pg::before{content:"";position:absolute;inset:4mm;border:1.6mm double #00007f;pointer-events:none}.h{display:flex;justify-content:space-between;align-items:flex-start;padding:0 3mm;font-size:13pt}.h div{text-align:center}.h img:not(.ph){width:34mm}h1{font-size:17pt;text-align:center;margin:3mm 0 1mm;text-decoration:underline;text-underline-offset:5px}h2{font-size:14pt;text-align:center;margin:0 0 3mm}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #000;padding:0 1.5mm;text-align:center;height:6.9mm;overflow-wrap:anywhere;font-size:10pt}th,td:first-child{background:#d9d9d9}th{font-size:11.5pt}.big td{height:8.6mm;font-size:11pt}.bar{position:sticky;top:0;z-index:2;background:#243090;padding:10px;text-align:center}.bar button{font:bold 16px Tahoma;padding:8px 30px}.m{font-size:11.5pt;font-weight:normal}.m p{margin:0 0 2.1mm;display:flex;gap:2mm;align-items:baseline}.m p b{white-space:nowrap}.m p span{flex:1;border-bottom:1px dotted #555;min-height:5mm;font-weight:bold;padding:0 1mm}.m h1{text-decoration:none;font-size:15pt;margin:3mm 0 2.5mm}.ph{width:30mm;height:34mm;border:1px solid #000;object-fit:cover;font-size:9pt;display:grid;place-items:center;text-align:center}.nid{display:flex;direction:ltr;justify-content:center;margin:0 0 3mm}.nid i{width:7mm;height:7.5mm;border:1px solid #000;margin-inline-start:-1px;font-style:normal;font-weight:bold;display:grid;place-items:center}@media print{body{background:none}.pg{margin:0}.bar{display:none}}`;
const pdoc = (t, b) => `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(t)}</title><style>${PCSS}</style></head><body><div class="bar"><button onclick="print()">اطبع أو احفظ PDF</button></div>${b}</body></html>`;
const phead = x => `<div class="h"><div>${esc(S.cfg.party)}<br>الأمانة العامة المركزية${x ? '<br>' + esc(x) : ''}</div>${logo ? `<img src="${logo}" alt="">` : ''}</div>`;
function printForms(list) {
  return pdoc('مشروع تشكيل', list.map(([sc, a]) => {
    const r = formRows(sc, a).slice(1), d = sc === 'com' && comDef(a), t = sc === 'gov' ? `مشروع تشكيل محافظة ${S.cfg.govName}` : sc === 'center' ? `مشروع تشكيل ${cname(a)}` : d.com === 'youth' ? 'مشروع تشكيل المكتب التنفيذي لاتحاد الشباب' : `مشروع تشكيل ${comName(d)}`, sub = d ? (a.startsWith('gov~') ? `محافظة ${S.cfg.govName}` : cname(a.split('~')[0])) : '', per = r.length > 26 ? 30 : 26; let o = '';
    for (let i = 0; i < r.length; i += per) o += `<section class="pg">${phead(d ? comName(d) : '')}<h1>${i ? 'تابع ' : ''}${esc(t)}</h1>${sub ? `<h2>${esc(sub)}</h2>` : ''}<table class="${per === 26 ? 'big' : ''}"><colgroup><col style="width:7%"><col style="width:26%"><col style="width:24%"><col style="width:17%"><col style="width:12%"><col style="width:14%"></colgroup><tr><th>م</th><th>الموقع التنظيمي</th><th>الاسم</th><th>الرقم القومي</th><th>المهنة</th><th>رقم الهاتف</th></tr>${r.slice(i, i + per).map(x => `<tr><td>${ar9(x[0])}</td>${x.slice(1).map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></section>`;
    return o;
  }).join(''));
}
function printMem(m, pic) {
  const f = k => { const d = FORMS.member.f.find(x => x.k === k); return esc(show(d, m)); }, L = (...a) => `<p>${a.map(([t, k]) => `<b>${t}:</b><span>${typeof k === 'function' ? esc(k()) : f(k)}</span>`).join('')}</p>`, yes = k => () => m[k] ? 'نعم' : '', e = id => { const o = mem(id); return `<tr><td style="background:none">${esc(o?.name)}</td><td>${esc(o?.no)}</td><td>عضو</td><td></td></tr>`; };
  return pdoc('استمارة عضوية', `<section class="pg m"><div class="h"><div>${logo ? `<img src="${logo}" alt="">` : ''}</div><div><b>${esc(S.cfg.party)}</b><br>استمارة عضوية<br>رقم ( ${esc(m.no)} )</div>${pic ? `<img class="ph" src="${esc(pic)}" alt="">` : `<div class="ph">صورة شخصية ونسخة من بطاقة الرقم القومي</div>`}</div><p><b>الأمانة العامة / أمانة العضوية</b></p>
${L(['محافظة', () => S.cfg.govName], ['قسم / مركز', 'center'], ['وحدة أساسية', 'unit'])}${L(['الاسم (رباعي)', 'name'], ['اسم الشهرة', 'nick'])}${L(['تاريخ الميلاد', 'birth'], ['جهة الميلاد', 'bVil'])}${L(['قسم / مركز', 'bCen'], ['محافظة', 'bGov'])}${L(['النوع', 'gender'], ['الديانة', 'religion'], ['الحالة الاجتماعية', 'marital'])}<p><b>الرقم القومي كاملاً:</b></p><div class="nid">${Array.from({ length: 14 }, (_, i) => `<i>${esc((m.nid || '')[i])}</i>`).join('')}</div>${L(['تاريخ الإصدار', 'nidDate'], ['الموقف من التجنيد', 'army'])}${L(['عنوان المنزل: شقة رقم', 'aFlat'], ['منزل رقم', 'aHouse'], ['شارع', 'street'])}${L(['شياخة / قرية', 'aVil'], ['مدينة / حي', 'aCity'])}${L(['قسم / مركز', 'aCen'], ['محافظة', 'aGov'])}${L(['تليفون أرضي', 'land'], ['محمول', 'phone'], ['عمل', 'wphone'])}${L(['الوظيفة الحالية', 'job'], ['الجهة', 'jobType'])}${L(['عنوان العمل', 'jobAddr'], ['البريد الإلكتروني', 'email'])}${L(['آخر مؤهل دراسي', 'edu'], ['جهة الحصول عليه', 'eduFrom'], ['سنة', 'eduYear'])}${L(['خاص بالطالب: الكلية أو المعهد', 'college'], ['جامعة', 'univ'])}${L(['الموطن الانتخابي: قرية / حي', 'eVil'], ['قسم / مركز', 'eCen'], ['محافظة', 'eGov'])}
<h1>النشاط السياسي والعمل العام</h1>${L(['عضو سابق في أحد المجالس النيابية', 'parl'], ['دورة', 'parlT'])}${L(['عضو سابق في مجلس شعبي محلي', 'loc'], ['دورة', 'locT'])}${L(['ترشّح في الانتخابات البرلمانية', 'ran'], ['دورة', 'ranT'])}${L(['سبق الانضمام لحزب', 'party'])}</section>
<section class="pg m">${L(['جمعية أهلية', 'ngo'], ['نشاطها', 'ngoA'])}${L(['نادي / مركز شباب', 'club'], ['عنوان المقر', 'clubA'])}${L(['طبيعة الاشتراك', 'clubR'])}<h1>النشاط النقابي والمهني</h1>${L(['النقابة', 'syn'], ['رقم القيد العام', 'synNo'], ['تاريخ القيد', 'synD'])}${L(['الشركة (للنقابات العمالية)', 'synCo'], ['الصفة النقابية', 'synR'])}${L(['جمعية زراعية', 'farm'], ['نشاطها', 'farmA'])}${L(['المحافظة', 'farmG'], ['القرية', 'farmV'])}
<h1>إقرار</h1><p style="display:block;line-height:1.7">أقر بأني اطلعت على برنامج الحزب كاملاً وأوافق على ما جاء به، وألتزم بمبادئ الحزب وأهدافه ولائحته الأساسية، وأن جميع بياناتي المذكورة صحيحة وعلى مسئوليتي.</p>${L(['توقيع العضو', () => ''], ['التاريخ', () => ''])}<p>ملحوظة: يرجى عدم توريد أي مبالغ مالية إلا بإيصالات صادرة عن الحزب.</p>
<h1>تزكية العضو (للاستخدام بمعرفة الحزب)</h1><table class="big"><tr><th>الاسم</th><th>رقم العضوية</th><th>صفته</th><th>التوقيع</th></tr>${e(m.end1)}${e(m.end2)}</table><div class="h" style="margin:7mm 8mm 12mm"><div>التوقيع<br>أمين القسم / المركز</div><div>يعتمد<br>أمين المحافظة</div></div>
<h1>سداد رسوم العضوية واستخراج البطاقة</h1>${L(['قيمة الرسوم المسددة', 'fee'], ['السنوات المسددة عنها', 'feeY'])}${L(['إيصال سداد الرسوم رقم', 'feeNo'], ['بتاريخ', 'feeD'])}${L(['رسوم استخراج البطاقة', 'cardFee'])}${L(['إيصال البطاقة رقم', 'cardNo'], ['بتاريخ', 'cardD'])}</section>`);
}
const pick = (accept, fn) => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files[0] && fn(i.files[0]); i.click(); };

const HM = Object.fromEntries(MF.filter(f => f.t !== 'mem').map(f => [f.k, [f.l]]));
for (const [k, l] of Object.entries({ name: ['الاسم', 'اسم العضو', 'الاسم رباعي', 'الاسم الرباعي', 'الاسم بالكامل', 'الاسم كامل', 'الاسم ثلاثي', 'name'], nid: ['رقم قومي', 'رقم البطاقة', 'nid'], phone: ['الموبايل', 'موبايل', 'رقم الموبايل', 'التليفون', 'رقم التليفون', 'تليفون', 'الهاتف', 'رقم الهاتف', 'رقم المحمول', 'phone', 'mobile'], center: ['المركز', 'مركز', 'القسم', 'المدينة', 'قسم / مركز', 'المركز او القسم', 'الامانه'], unit: ['القرية', 'الوحدة', 'قرية', 'القرية أو الوحدة', 'وحدة اساسية', 'الوحدة الحزبية'], job: ['الوظيفة', 'العمل', 'الوظيفة الحالية'], edu: ['المؤهل', 'المؤهل الدراسي'], street: ['العنوان', 'محل الاقامة', 'عنوان المنزل'], birth: ['الميلاد'], gender: ['الجنس'], no: ['العضوية', 'رقم الكارنيه'], joined: ['تاريخ العضوية'] })) HM[k].push(...l);
const xdate = v => { if (typeof v === 'number' && v > 3000 && v < 80000) { const d = new Date(1899, 11, 30 + Math.floor(v)); return iso(d); } const s = lat(v).trim(); let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if (m) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`; m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/); return m ? `${m[3]}-${pad(m[2])}-${pad(m[1])}` : ''; };
const matchC = v => { const k = nz(v).replace(/^(امانه|مدينه) /, '').replace(/^مركز ومدينه /, 'مركز '), b = x => nz(x).replace(/(^| )ال/g, '$1').replace(/ثاني/g, 'ثان'); if (!k) return ''; const C = S.cfg.centers, q = b(k), n = q.replace(/^(مركز|قسم) /, ''); return (C.find(c => b(full(c)) === q) || C.find(c => c.kind === 'مركز' && b(c.name) === n) || C.find(c => b(c.name) === n || b(c.name).split(' ').reverse().join(' ') === n))?.id || ''; };
async function importFile(file) {
  let rows; try { rows = await XL.read(file); } catch { return toast('الملف مش مقروء. احفظه من إكسيل بصيغة xlsx وجرّب تاني.'); }
  const al = {}; for (const k in HM) HM[k].forEach(a => al[nz(a)] = k);
  const hi = rows.slice(0, 15).findIndex(r => r.some(c => al[nz(c)] === 'name')); if (hi < 0) return modal('استيراد كشف', '<p>مالقيتش عمود اسمه «الاسم» في أول 15 صف. سمّي عمود الأسماء «الاسم» وارفع الملف تاني.</p>', `${btn('import', 'ارفع تاني', 'up', 'p')}${btn('close', 'رجوع')}`);
  const map = rows[hi].map(c => al[nz(c)] || ''), ok = [], dups = [], noc = new Map(), badn = []; let no = nextNo(); const seenN = new Set(), seenP = new Set(), seenK = new Set(), nos = new Set(all('members').map(m => String(m.no))); const units = new Map(all('units').map(u => [u.center + '|' + nz(u.name), u.id])), newU = [];
  for (const r of rows.slice(hi + 1)) {
    const o = {}; map.forEach((k, i) => { if (k && o[k] === undefined) o[k] = r[i] ?? ''; }); const name = String(o.name ?? '').replace(/\s+/g, ' ').trim(); if (!name) continue;
    const m = { id: nid(), name, phone: fixPhone(o.phone ?? ''),  gender: /^(ذكر|رجل|m)/i.test(o.gender) ? 'm' : /^(انث|أنث|سيده|f)/i.test(o.gender) ? 'f' : '', status: 'active', nid: '', center: matchC(o.center ?? ''), unit: '', created: new Date().toISOString() };
    for (const f of MF) if (!(f.k in m) && f.t !== 'mem' && o[f.k] !== undefined && String(o[f.k]).trim()) { const t = String(o[f.k]).trim(), v = f.t === 'date' ? xdate(o[f.k]) : f.t === 'chk' ? /^(ايوه|نعم|1|true)$/.test(nz(t)) : f.t === 'n' ? +lat(t).replace(/[^\d.]/g, '') || '' : f.t === 'sel' ? Object.keys(f.o).find(k => nz(f.o[k]) === nz(t)) || '' : t; if (v) m[f.k] = v; }
    const st = Object.keys(STAT).find(k => nz(STAT[k]) === nz(o.status ?? '')); if (st) m.status = st;
    const raw = lat(o.nid ?? '').replace(/\D/g, ''), rn = readNid(raw); if (rn) Object.assign(m, { nid: rn.nid, birth: rn.birth, gender: rn.gender }); else if (raw) { badn.push(name); m.notes = (m.notes ? m.notes + '. ' : '') + 'الرقم القومي في الكشف غلط: ' + raw; }
    const d = dup(m) || (m.nid && seenN.has(m.nid)) || (m.phone && seenP.has(m.phone)) || (name.split(' ').length > 2 && seenK.has(nz(name))); if (d) { dups.push(name); continue; }
    if (o.center && !m.center) noc.set(String(o.center), (noc.get(String(o.center)) || 0) + 1);
    if (m.center && String(o.unit ?? '').trim()) { const un = String(o.unit).trim(), k = m.center + '|' + nz(un); if (!units.has(k)) { const u = { id: nid(), center: m.center, name: un }; units.set(k, u.id); newU.push(u); } m.unit = units.get(k); }
    if (!isAdm()) { Object.assign(m, cPre()); m.status = 'pending'; m.no = ''; }
    const n0 = !isAdm() ? '' : lat(o.no ?? '').trim(); if (!isAdm()) { } else if (n0 && !nos.has(n0)) m.no = n0; else { while (nos.has(String(no))) no++; m.no = String(no++); } if (m.no) nos.add(m.no);
    if (m.nid) seenN.add(m.nid); if (m.phone) seenP.add(m.phone); seenK.add(nz(name)); ok.push(m);
  }
  const li = (t, a) => a.length ? `<details class="ar"><summary><b>${t}</b><span class="mut">${a.length}</span></summary><div class="in">${a.slice(0, 60).map(esc).join('، ')}${a.length > 60 ? '…' : ''}</div></details>` : '';
  modal('مراجعة الكشف', `<p><span class="big" style="font-size:38px;font-weight:700">${ok.length}</span> عضو جاهز للتسجيل${newU.length ? `، ومعاهم ${newU.length} وحدة أساسية جديدة` : ''}.</p><div style="margin-top:10px">${li('متكررين ومش هيتسجلوا', dups)}${li('الرقم القومي غلط، هيتسجلوا من غيره', badn)}${li('مركز مش معروف، هيتسجلوا من غير مركز', [...noc].map(([k, n]) => `${k} (${n})`))}</div>${ok.length ? `<div class="scroll" style="margin-top:14px"><table><thead><tr><th>الاسم</th><th>الموبايل</th><th>المركز</th></tr></thead><tbody>${ok.slice(0, 6).map(m => `<tr><td>${esc(m.name)}</td><td><span class="num">${esc(m.phone)}</span></td><td>${m.center ? esc(cname(m.center)) : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}<p id="pg" role="status" style="margin-top:12px"></p>`, `${ok.length ? btn('yes', `سجّل ${nM(ok.length)}`, '', 'p') : ''}${btn('close', 'إلغاء')}`, {
    yes: async () => { if (await bulk([...newU.map(u => ['units', u]), ...ok.map(m => ['members', m])])) { close(); toast(`اتسجّل ${nM(ok.length)}.`); } }
  });
}
let busy = false;
async function bulk(list) {
  if (busy) return false; busy = true; Env.quiet = true; $$('.df button', dlg).forEach(b => b.disabled = true); let i = 0, done = 0, bad = null;
  const work = async () => { while (i < list.length && !bad) { const [c, o] = list[i++]; try { await (c === 'config' ? saveCfg(o) : put(c, o, true)); done++; if ($('#pg')) $('#pg').textContent = `اتسجّل ${done} من ${list.length}. سيب الصفحة مفتوحة.`; } catch (e) { bad = e; } } };
  await Promise.all(Array.from({ length: Env.mode === 'artifact' ? 4 : 12 }, work)); busy = Env.quiet = false; Env.log?.(`سجّل ${done} سجل مرة واحدة`); $$('.df button', dlg).forEach(b => b.disabled = false);
  if (bad) toast(`وقف بعد ${done} من ${list.length}. ` + (ERR[bad.code] || 'جرّب تاني، والمتسجل مش هيتكرر.')); return !bad;
}
const backupData = () => JSON.stringify({ v: 1, at: new Date().toISOString(), config: S.raw || S.cfg, ...Object.fromEntries(COLS.map(c => [c, all(c)])) });
async function restoreFile(file) {
  let b; try { b = JSON.parse(await file.text()); COLS.slice(7).forEach(c => { b[c] ||= []; }); if (!b.config?.centers || !COLS.slice(0, 7).every(c => Array.isArray(b[c]))) throw 0; } catch { return toast('ده مش ملف نسخة احتياطية من البرنامج.'); }
  const n = COLS.reduce((s, c) => s + b[c].length, 0);
  modal('رجّع من نسخة', `<p>النسخة من ${fd(b.at)} وفيها ${n} سجل، منهم ${nM(b.members.length)}.</p><p style="margin-top:8px">السجلات اللي في النسخة هترجع زي ما كانت وقتها. أي حاجة اتسجلت بعدها هتفضل موجودة.</p><p id="pg" role="status" style="margin-top:12px"></p>`, `${btn('yes', 'رجّع', '', 'p')}${btn('close', 'إلغاء')}`, { yes: async () => { if (await bulk([['config', b.config], ...COLS.flatMap(c => b[c].filter(o => o && /^[\w-]+$/.test(o.id)).map(o => [c, o]))])) { close(); toast('النسخة رجعت.'); } } });
}
async function photo(file) { const b = await crop(file); if (!b || !cur) return; cur.pic = b; cur.picU = await toUrl(b); $('#pv').innerHTML = `<span class="ph l"><img alt="" src="${cur.picU}"></span>`; $('#np').hidden = false; }
const toUrl = b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); });
async function setPhoto(m, b) { const u = await toUrl(b), r = await Env.savePic(m.id, b, m.center || '-'); PC.set(m.id + '|' + r, u); return put('members', { ...mem(m.id), photo: r }, true); }
// صور كتير مرة واحدة: اسم الملف هو رقم العضوية أو الرقم القومي أو الموبايل أو الاسم
function matchPic(name) {
  const t = lat(name.replace(/\.[a-z0-9]+$/i, '')).trim(), d = t.replace(/\D/g, ''), k = nz(t.replace(/[_\-.()\d]+/g, ' ')), M = all('members');
  if (/^\d+$/.test(t.replace(/[\s_-]/g, ''))) return M.find(m => m.nid === d || m.phone === d || m.phone === fixPhone(d) || String(m.no) === String(+d));
  if (!k) return null; const e = M.filter(m => nz(m.name) === k); if (e.length === 1) return e[0]; const w = k.split(' ').length > 1 ? M.filter(m => nz(m.name).startsWith(k + ' ')) : []; return !e.length && w.length === 1 ? w[0] : null;
}
async function bulkPics(files) {
  const ok = [], no = [], seen = new Set(); for (const f of files) { const m = matchPic(f.name); m && !seen.has(m.id) ? (seen.add(m.id), ok.push([m, f])) : no.push(f.name); }
  modal('صور الأعضاء', `<p><span class="big" style="font-size:38px;font-weight:700">${ok.length}</span> صورة اتعرفت على صاحبها.</p>${ok.length ? `<div class="gal" style="margin-top:12px">${ok.slice(0, 24).map(([m, f]) => `<div><span class="ph g"><img alt="" src="${URL.createObjectURL(f)}"></span><b>${esc(m.name)}</b><small>${m.photo ? 'هتتغيّر' : 'صورة جديدة'}</small></div>`).join('')}</div>${ok.length > 24 ? `<p class="mut">و${ok.length - 24} كمان.</p>` : ''}` : ''}${no.length ? `<p class="acc" style="margin-top:12px">ماتعرفتش (${no.length}): ${no.slice(0, 20).map(esc).join('، ')}</p><p class="mut hint">سمّي الصورة برقم العضوية أو الرقم القومي أو الموبايل أو الاسم كامل.</p>` : ''}<p id="pg" role="status" style="margin-top:12px"></p>`, `${ok.length ? btn('yes', `احفظ ${ok.length} صورة`, '', 'p') : ''}${btn('close', 'إلغاء')}`, { yes: async () => {
    $$('.df button', dlg).forEach(b => b.disabled = true); let i = 0, n = 0; const bad = []; Env.quiet = true;
    const w = async () => { while (i < ok.length) { const [m, f] = ok[i++]; try { await setPhoto(m, await square(f)); n++; } catch { bad.push(m.name); } if ($('#pg')) $('#pg').textContent = `اتحفظ ${n} من ${ok.length}. سيب الصفحة مفتوحة.`; } }; await Promise.all([w(), w(), w()]);
    Env.quiet = false; Env.log?.(`حفظ ${n} صورة أعضاء`); close(); toast(bad.length ? `اتحفظ ${n} صورة، و${bad.length} ماتحفظتش: ${bad.slice(0, 3).join('، ')}.` : `اتحفظ ${n} صورة.`);
  } });
}
// رسالة واتساب لكل واحد باسمه، بيبعتها من تليفونه
function waDlg(title, ids, text, sent, onSent) {
  const L = [...new Set(ids)].map(mem).filter(Boolean), can = L.filter(m => /^01\d{9}$/.test(m.phone || '')), done = new Set(sent), link = m => `https://wa.me/2${m.phone}?text=${encodeURIComponent($('#wt').value.replaceAll('{الاسم}', first2(m.name)))}`;
  modal(title, `<label><span>نص الرسالة</span><textarea id="wt" style="min-height:130px">${esc(text)}</textarea></label><p class="hint mut">{الاسم} بيتبدل باسم كل واحد. دوس «ابعت» عند كل اسم، وواتساب بيفتح والرسالة مكتوبة.</p><div class="row" style="margin:12px 0"><span class="grow">${can.length} من ${L.length} ليهم رقم صحيح</span>${btn('copyN', 'انسخ كل الأرقام', '', 's')}</div>${can.length ? `<div class="row wn"><a class="b p grow" id="wn" target="_blank" rel="noopener" href="#"></a><a class="b" id="wg" target="_blank" rel="noopener" href="#">ابعتها لجروب</a></div>` : ''}${can.map(m => `<div class="li">${face(m)}<div><b>${esc(m.name)}</b><small class="num">${esc(m.phone)}</small></div><a class="b s ${done.has(m.id) ? '' : 'p'}" target="_blank" rel="noopener" data-wa="${esc(m.id)}" href="#">${done.has(m.id) ? 'اتبعت، ابعت تاني' : 'ابعت'}</a></div>`).join('')}`, '', { nums: can.map(m => m.phone), waSet: () => { $$('[data-wa]', dlg).forEach(a => { if (a.id !== 'wn') a.href = link(mem(a.dataset.wa)); }); const nx = can.find(m => !done.has(m.id)), w = $('#wn'); if (!w) return; $('#wg').href = 'https://wa.me/?text=' + encodeURIComponent($('#wt').value.replaceAll(' {الاسم}', '').replaceAll('{الاسم}', '')); if (nx) { w.dataset.wa = nx.id; w.href = link(nx); w.textContent = `ابعت للي بعده: ${first2(nx.name)} (${done.size} من ${can.length})`; } else { delete w.dataset.wa; w.removeAttribute('href'); w.textContent = `اتبعتت لكل الـ${can.length}`; } }, waOk: a => { const id = a.dataset.wa; done.add(id); const r = $$('[data-wa]', dlg).find(x => x.id !== 'wn' && x.dataset.wa === id); if (r) { r.classList.remove('p'); r.textContent = 'اتبعت، ابعت تاني'; } onSent?.([...done]); setTimeout(() => cur?.waSet?.(), 60); } }); cur.waSet();
}
// بحث سريع في كل حاجة
function find(q) {
  const k = nz(q), d = k.replace(/\s/g, ''), hit = t => nz(t).includes(k), g = [];
  if (k.length > 1) {
    g.push(['أعضاء', all('members').filter(m => hit(m.name) || String(m.no) === d || (/^\d{3,}$/.test(d) && (m.phone || '').includes(d))).slice(0, 7).map(memRow)]);
    g.push(['مراكز', S.cfg.centers.filter(c => hit(full(c))).slice(0, 5).map(c => `<button class="li" data-a="goc" data-to="center-${esc(c.id)}"><div><b>${esc(full(c))}</b></div></button>`)]);
    if (isWide()) g.push(['أمانات نوعية', S.cfg.govPosts.filter(p => p.com && hit(p.name)).slice(0, 4).map(p => `<button class="li" data-a="goc" data-to="com-gov-${esc(p.id)}"><div><b>${esc(comName(p))}</b></div></button>`)]);
    g.push(['اجتماعات وتكليفات وأنشطة', [...all('meetings').filter(m => hit(m.title)).slice(0, 3).map(meetRow), ...all('tasks').filter(t => hit(t.title)).slice(0, 3).map(taskRow), ...all('events').filter(e => hit(e.title)).slice(0, 3).map(evRow)]]);
    g.push(['طلبات', all('requests').filter(r => hit(r.title) || hit(r.citizen)).slice(0, 4).map(r => `<button class="li" data-a="edit" data-k="request" data-id="${esc(r.id)}"><div><b>${esc(r.title)}</b><small>${esc(r.citizen)}، ${RST[r.status]}</small></div></button>`)]);
  }
  const o = $('#fr'); o.innerHTML = g.filter(x => x[1].length).map(([t, l]) => `<h3 class="gh">${t}</h3>${l.join('')}`).join('') || `<p class="mut" style="padding:14px 0">${k.length > 1 ? 'مفيش نتايج.' : 'اكتب حرفين على الأقل.'}</p>`; hydrate(o);
}
// الشجرة بالصور، ورقة A3
async function printTree(a) {
  const sc = up1(a), s = slots(sc, a), H = a === 'gov' ? heads() : [], im = new Map(); await Promise.all([...s, ...H.map(o => o.x)].filter(x => x.a).map(async x => { const m = mem(x.a.member); if (m?.photo) im.set(m.id, await toData(m.id, m.photo)); }));
  const n = (x, t) => { const m = x.a && mem(x.a.member), u = m && im.get(m.id); return `<div class="n ${x.a ? '' : 'v'}">${u ? `<img src="${esc(u)}" alt="">` : `<i>${x.a ? ini(pname(x.a)) : ''}</i>`}<b>${x.a ? esc(pname(x.a)) : 'شاغر'}</b><small>${esc(t || dn(x.d, x.ar))}</small></div>`; }, f = p => squash(s.slice(1).filter(p));
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>شجرة ${esc(cname(a))}</title><style>@page{size:A3;margin:9mm}*{box-sizing:border-box}body{font:10pt/1.3 "Segoe UI",Tahoma,sans-serif;margin:auto;max-width:279mm;color:#14172e;text-align:center}header{display:flex;justify-content:space-between;align-items:center;border-bottom:1mm solid #243090;padding-bottom:3mm}header img{height:18mm}h1{font-size:22pt;margin:0;color:#243090}h2{font-size:12pt;margin:4mm 0 2mm;color:#243090}.r{display:flex;flex-wrap:wrap;justify-content:center;gap:2.5mm}.n{width:25mm;break-inside:avoid}.n img,.n i{display:grid;place-items:center;width:15mm;height:15mm;border-radius:50%;object-fit:cover;margin:0 auto 1mm;background:#ecedf9;color:#243090;font:bold 14pt Tahoma;border:.5mm solid #00853d}.n.v i{border:.4mm dashed #aaa;background:none}.n b{display:block;font-size:8.5pt}.n small{font-size:7.5pt;color:#525778}.n.v b{color:#c9330f;font-weight:400}.big .n{width:44mm}.big img,.big i{width:27mm;height:27mm}.big b{font-size:13pt}.big small{font-size:10pt}.bar{padding:10px}.bar button{font:bold 16px Tahoma;padding:8px 30px}@media print{.bar{display:none}}</style></head><body><div class="bar"><button onclick="print()">اطبع أو احفظ PDF</button></div><header><div>${esc(S.cfg.party)}<br>${fd(today())}</div><h1>${esc(a === 'gov' ? S.cfg.gov : 'أمانة ' + cname(a))}</h1>${logo ? `<img src="${logo}" alt="">` : '<span></span>'}</header><div class="r big" style="margin-top:4mm">${n(s[0])}</div><h2>القيادة</h2><div class="r">${f(x => x.d.g === 0).map(x => n(x)).join('')}</div><h2>الأمانات النوعية</h2><div class="r">${f(x => x.d.g !== 0 && x.d.com).map(x => n(x)).join('')}</div>${f(x => x.d.g !== 0 && !x.d.com && x.a).length ? `<h2>هيئة المكتب</h2><div class="r">${f(x => x.d.g !== 0 && !x.d.com && x.a).map(x => n(x)).join('')}</div>` : ''}${H.length ? `<h2>أمناء المراكز والأقسام</h2><div class="r">${H.map(o => n(o.x, full(o.c))).join('')}</div>` : ''}</body></html>`;
}
// التقرير الشهري بالصور
async function printMonth(mo, a) {
  const I = o => (o.date || '').startsWith(mo) && o.date <= today() && (!a || rt(o.area) === a), M = all('meetings').filter(I).sort((x, y) => x.date.localeCompare(y.date)), E = all('events').filter(e => I(e) && e.status === 'done').sort((x, y) => x.date.localeCompare(y.date)), nm = all('members').filter(m => (m.joined || '').startsWith(mo) && (!a || m.center === a)), tk = all('tasks').filter(t => !a || rt(t.area) === a), rq = all('requests').filter(r => !a || r.area === a), as = a ? [a] : ['gov', ...S.cfg.centers.map(c => c.id)], F1 = as.map(x => [x, fill(up1(x), x)]), P1 = new Map(); await Promise.all(E.flatMap(e => e.photos || []).map(async p => P1.set(p.k, await toData(p.k, p.r))));
  const t = new Date(mo + '-01T00:00').toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' }), f = F1.reduce((s, x) => s + x[1].f, 0), n = F1.reduce((s, x) => s + x[1].n, 0), at = M.reduce((s, m) => s + (m.present || []).length, 0), iv = M.reduce((s, m) => s + (m.invited || []).length, 0);
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير ${esc(t)}</title><style>@page{size:A4;margin:13mm}*{box-sizing:border-box}body{font:12pt/1.6 "Segoe UI",Tahoma,sans-serif;max-width:184mm;margin:auto;color:#14172e}header{display:flex;justify-content:space-between;align-items:center;border-bottom:1mm solid #243090;padding-bottom:3mm}header img{height:19mm}h1{font-size:20pt;margin:0;color:#243090}h2{font-size:14pt;color:#243090;margin:7mm 0 2mm}.k{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:5mm 0}.k b{display:block;font-size:22pt;line-height:1.2;color:#00853d}article{break-inside:avoid;border-bottom:1px solid #d0d3e8;padding:3mm 0}.ph{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;margin-top:2mm}.ph img{width:100%;height:32mm;object-fit:cover;border-radius:2mm}p{margin:1mm 0}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #d0d3e8;padding:1mm 2mm;text-align:right;font-size:11pt}.bar{padding:10px;text-align:center}.bar button{font:bold 16px Tahoma;padding:8px 30px}@media print{.bar{display:none}}</style></head><body><div class="bar"><button onclick="print()">اطبع أو احفظ PDF</button></div><header><div><h1>تقرير شهر ${esc(t)}</h1>${esc(a ? cname(a) : S.cfg.gov)}، ${esc(S.cfg.party)}</div>${logo ? `<img src="${logo}" alt="">` : ''}</header>
<div class="k"><div><b>${nm.length}</b>عضو جديد</div><div><b>${M.length}</b>اجتماع${iv ? `، حضر ${pct(at, iv)}%` : ''}</div><div><b>${E.length}</b>نشاط، ${E.reduce((s, e) => s + (+e.count || 0), 0)} حضور</div><div><b>${f}</b>من ${n} موقع متشكّل</div></div>
${E.length ? `<h2>الأنشطة</h2>${E.map(e => `<article><b>${esc(e.title)}</b><p>${esc([e.type, cname(e.area), fd(e.date), e.place, e.count ? e.count + ' حضروا' : ''].filter(Boolean).join('، '))}</p>${e.details ? `<p>${esc(e.details)}</p>` : ''}${(e.photos || []).some(p => P1.get(p.k)) ? `<div class="ph">${e.photos.map(p => P1.get(p.k)).filter(Boolean).map(u => `<img src="${esc(u)}" alt="">`).join('')}</div>` : ''}</article>`).join('')}` : ''}${M.length ? `<h2>الاجتماعات</h2>${M.map(m => `<article><b>${esc(m.title)}</b><p>${esc([cname(m.area), fd(m.date), m.place, `حضر ${(m.present || []).length} من ${(m.invited || []).length}`].filter(Boolean).join('، '))}</p>${(m.decisions || []).length ? `<p>القرارات: ${m.decisions.map(d => esc(d.t)).join('، ')}</p>` : ''}</article>`).join('')}` : ''}
<h2>المتابعة لحد النهارده</h2><p>التكليفات: ${tk.filter(x => x.status === 'done').length} خلصت من ${tk.length}، و${tk.filter(late).length} متأخرة. طلبات المواطنين: ${rq.filter(r => r.status === 'done').length} اتحلت من ${rq.length}.</p>${a ? '' : `<h2>التشكيل والأعضاء</h2><table><tr><th>الأمانة</th><th>الأمين</th><th>التشكيل</th><th>الأعضاء</th></tr>${F1.map(([x, y]) => { const h = head1(up1(x), x); return `<tr><td>${esc(cname(x))}</td><td>${h ? esc(pname(h)) : 'شاغر'}</td><td>${y.f} من ${y.n}</td><td>${x === 'gov' ? '' : all('members').filter(m => m.center === x).length}</td></tr>`; }).join('')}</table>`}</body></html>`;
}

// ———— الأوامر ————
const A = {
  go: e => { location.hash = e.dataset.to; }, entSave,
  reg: e => modal(`منطقة ${center(e.dataset.r)?.name || ''}`, S.cfg.centers.filter(c => c.map === e.dataset.r).map(c => { const x = fill('center', c.id), h = head1('center', c.id); return `<button class="li" data-a="goc" data-to="center-${esc(c.id)}"><div><b>${esc(full(c))}</b><small class="${h ? '' : 'acc'}">${h ? 'الأمين: ' + esc(pname(h)) : 'الأمين: شاغر'}</small></div><span class="tag">${x.f} من ${x.n}</span></button>`; }).join('')),
  pForm: e => give(`نموذج تشكيل ${where(e.dataset.sc, e.dataset.ar)}.html`, printForms([[e.dataset.sc, e.dataset.ar]])),
  xForm: e => give(`تشكيل ${where(e.dataset.sc, e.dataset.ar)}.xlsx`, XL.write([{ name: 'التشكيل', rows: formRows(e.dataset.sc, e.dataset.ar) }])),
  pAll: () => give(`نماذج تشكيل ${S.cfg.gov}.html`, printForms([['gov', 'gov'], ...S.cfg.centers.map(c => ['center', c.id]), ...['gov', ...S.cfg.centers.map(c => c.id)].flatMap(a => defs(up1(a), a).filter(d => d.com && fill('com', a + '~' + d.id).s.slice(1).some(x => x.a)).map(d => ['com', a + '~' + d.id]))])),
  pMem: async e => { const m = mem(e.dataset.id); give(`استمارة ${m.name}.html`, printMem(m, await toData(m.id, m.photo))); }, close, save, yes: () => cur?.yes?.(),
  find: () => { modal('بحث سريع', `<input id="fq" type="search" placeholder="اسم، موبايل، مركز، اجتماع، طلب" aria-label="بحث" autocomplete="off"><div id="fr"></div>`); $('#fq').focus(); find(''); },
  setTree: e => { S.f.tree = e.dataset.v; frame(); }, setGal: e => { S.f.gal = e.dataset.v; draw(); }, setMap: e => { S.f.map = e.dataset.v; draw(); }, treeOf: () => { S.f.ct = S.f.ct ? '' : '1'; draw(); },
  pTree: async () => { const a = center(S.f.ta) ? S.f.ta : 'gov'; toast('بيجهّز الشجرة…'); give(`شجرة ${cname(a)}.html`, await printTree(a)); },
  pMonth: async () => { const mo = $('#rm').value || today().slice(0, 7), a = $('#ra').value; toast('بيجهّز التقرير…'); give(`تقرير ${mo} ${a ? cname(a) : S.cfg.gov}.html`, await printMonth(mo, a)); },
  picFor: e => { if (lv('members') < 2) return; const m = mem(e.dataset.id); pick('image/*', async f => { const b = await crop(f); if (!b) return; try { await setPhoto(m, b); toast('الصورة اتحفظت.'); if (dlg.open && cur?.mem === m.id) memDlg(m.id); } catch { toast('الصورة ما اترفعتش. جرّب تاني.'); } }); },
  noPic: () => { cur.pic = null; $('#f-photo').value = ''; $('#pv').innerHTML = face({ name: $('#f-name').value }, 'l'); $('#np').hidden = true; },
  thDel: e => { cur.ph.splice(+e.dataset.i, 1); thumbs(); },
  bulkPic: () => modal('صور مجمّعة', `<p>اختار صور كتير مرة واحدة، والبرنامج بيعرف صاحب كل صورة من اسم الملف: رقم العضوية، أو الرقم القومي، أو الموبايل، أو الاسم كامل.</p><p class="mut" style="margin-top:8px">مثال: 125.jpg أو «أحمد محمود السيد.jpg». هتراجعهم قبل الحفظ.</p>`, btn('pickP', 'اختار الصور', 'cam', 'p')),
  pickP: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.onchange = () => i.files.length && bulkPics([...i.files]); i.click(); },
  apprAll: () => { const l = memFiltered().filter(m => m.status === 'pending'); let n = nextNo(); ask('اعتماد العضويات', `هتعتمد ${nM(l.length)} مرة واحدة، والبرنامج هيديهم أرقام عضوية بالترتيب.<span id="pg" style="display:block;margin-top:10px"></span>`, 'اعتمد', async () => { if (await bulk(l.map(m => ['members', { ...m, no: m.no || String(n++), status: 'active', okG: true }]))) { close(); S.f.ms = ''; frame(); toast(`اتعتمد ${nM(l.length)}.`); } }); },
  waList: () => waDlg('رسالة واتساب', memFiltered().map(m => m.id), `السلام عليكم أستاذ {الاسم}،\n\n${S.cfg.gov}، ${S.cfg.party}`, []),
  waMeet: () => { const m = S.meetings.get(cur.meet), id = m.id; waDlg('دعوة للاجتماع', m.invited || [], `السلام عليكم أستاذ {الاسم}،\nندعوكم لحضور «${m.title}» يوم ${fd(m.date, { weekday: 'long', day: 'numeric', month: 'long' })}${m.time ? ' الساعة ' + ft(m.time) : ''}${m.place ? '، ' + m.place : ''}.\n${cname(m.area)}، ${S.cfg.party}`, m.asked || [], l => { const x = { ...S.meetings.get(id), asked: l }; S.meetings.set(id, x); put('meetings', x, true).catch(() => { }); }); },
  copyN: () => navigator.clipboard.writeText(cur.nums.join('\n')).then(() => toast('الأرقام اتنسخت.'), () => toast('النسخ مش متاح هنا.')),
  logout: () => ask('خروج', 'هتخرج من حسابك، والبيانات المتخزنة على الجهاز ده هتتمسح.', 'خروج', () => Env.logout()),
  logRe: () => { S.log = null; draw(); }, check: async () => { $('#ck').textContent = 'بيفحص…'; const l = await Env.check(); $('#ck').innerHTML = l.map(([t, ok, h]) => `<p><b class="${ok ? '' : 'acc'}">${ok ? 'تمام' : 'مشكلة'}</b>: ${esc(t)}${!ok && h ? `. ${esc(h)}` : ''}</p>`).join(''); },
  initCfg: async () => { try { await saveCfg(await (await fetch('seed.json')).json()); toast('الهيكل اتحمّل.'); } catch { toast('الهيكل ما اتحمّلش. اتأكد إن ملف seed.json مرفوع وإن القواعد منشورة.'); } },
  copyL: () => navigator.clipboard.writeText(cur.txt).then(() => toast('اتنسخ.'), () => toast('النسخ مش متاح هنا.')),
  pw: () => form('pw', {}, 'غيّر كلمة السر', '', { on: async v => { const er = t => $('#fe').textContent = t; if (v.n1.length < 8) return er('كلمة السر الجديدة لازم 8 على الأقل.'); if (v.n1 !== v.n2) return er('الاتنين مش زي بعض.'); const b = $('[data-a=save]', dlg); b.disabled = true; try { await Env.changePw(v.old, v.n1); close(); toast('كلمة السر اتغيّرت.'); } catch (x) { b.disabled = false; er(x.msg || 'ما اتغيّرتش. جرّب تاني.'); } } }),
  menu: () => modal('المزيد', (isSelf() ? '' : `<button class="li" data-a="find">${ic('search')}<div><b>بحث سريع</b></div></button>`) + nav().slice(4).map(([k, t, i]) => `<button class="li" data-a="goc" data-to="${k}">${ic(i)}<div><b>${t}</b>${bdg(k)}</div></button>`).join('') + (Env.user.pw ? `<button class="li" data-a="pw">${ic('gear')}<div><b>غيّر كلمة السر</b></div></button>` : '') + (Env.logout ? `<button class="li" data-a="logout">${ic('out')}<div><b>خروج</b><small>${esc(U.name || U.email || '')}</small></div></button>` : '')),
  goc: e => { close(); location.hash = e.dataset.to; },
  member: e => form('member', { ...PRE.member(), center: e.dataset.c || (S.view === 'members' && S.f.mc !== '-' && S.f.mc) || PRE.member().center || '' }),
  mem: e => memDlg(e.dataset.id), editMem: e => form('member', { ...mem(e.dataset.id) }),
  approve: e => { const m = mem(e.dataset.id); close(); const no = m.no || String(nextNo()); put('members', { ...m, no, status: 'active', okG: true }).then(() => toast(`اتعتمدت عضوية ${m.name} برقم ${no}.`), () => { }); },
  nid: e => { $('#nidv').textContent = mem(e.dataset.id).nid; e.remove(); },
  delMem: e => {
    const m = mem(e.dataset.id), ps = byMem.get(m.id) || []; if (!isAdm() && m.status !== 'pending') return ask('حذف عضو', 'العضوية دي معتمدة. حذفها أو تغيير حالتها من أمانة المحافظة.', 'تمام', close);
    ask('حذف عضو', `هيتمسح ملف ${esc(m.name)}.${ps.length ? ` والمناصب دي هتبقى شاغرة: ${ps.map(p => esc(ptitle(p))).join('، ')}.` : ''} لو ساب الحزب بس، الأحسن تغيّر حالته لـ«ترك الحزب» عشان السجل يفضل.`, 'احذف', async () => { close(); try { for (const p of ps) await put('posts', { ...p, to: today() }); await write('members/' + m.id, null); toast(`اتحذف ${m.name}.`, async () => { await put('members', m); for (const p of ps) await put('posts', p); }); } catch { } });
  },
  new: e => { const k = e.dataset.k; form(k, { ...PRE[k](), ...(e.dataset.c || (S.f.a && S.view === k + 's') ? { area: e.dataset.c || S.f.a } : {}) }); },
  edit: e => form(e.dataset.k, { ...S[FORMS[e.dataset.k].col].get(e.dataset.id) }),
  del: () => { const { kind, o } = cur, c = FORMS[kind].col; if (kind === 'member') return A.delMem({ dataset: { id: o.id } }); close(); const was = S[c].get(o.id); write(c + '/' + o.id, null).then(() => toast('اتحذف.', () => put(c, was)), () => { }); },
  slot: e => slotDlg({ sc: e.dataset.sc, ar: e.dataset.ar, po: e.dataset.po, id: e.dataset.id }),
  swap: () => assignDlg(cur.d, cur.p),
  endPost: () => { const p = cur.p; ask('إنهاء التكليف', `${esc(pname(p))} هيتنقل للسجل السابق، والمنصب هيبقى شاغر من النهارده.`, 'إنهاء', () => { close(); put('posts', { ...p, to: today() }).then(() => toast('المنصب بقى شاغر.', () => put('posts', p)), () => { }); }); },
  unit: e => form('unit', e.dataset.id ? { ...S.units.get(e.dataset.id) } : { center: e.dataset.c }),
  delUnit: e => { const u = S.units.get(e.dataset.id), ms = all('members').filter(m => m.unit === u.id).length, ps = all('posts').filter(p => p.scope === 'unit' && p.area === u.id && !p.to).length; if (ms || ps) return ask('حذف وحدة', `${esc(u.name)} فيها ${ms} عضو و${ps} منصب شاغله حد. انقلهم الأول وبعدين احذفها.`, 'تمام', close); write('units/' + u.id, null).then(() => toast('اتحذفت.', () => put('units', u)), () => { }); },
  memOf: e => { S.f = { ...S.f, mc: e.dataset.c, mq: '', ms: '', mk: '' }; location.hash = 'members'; },
  pend: () => { S.f = { ...S.f, mc: '', mq: '', ms: 'pending', mk: '' }; location.hash = 'members'; },
  morePg: () => { S.page++; draw(); }, clearF: () => { S.f = { a: S.f.a }; frame(); },
  meet: e => meetDlg(e.dataset.id), meetSave: () => { const w = mup({ minutes: $('#mn').value.trim() }); close(); w.then(() => toast('المحضر اتحفظ.'), () => { }); },
  decAdd: () => { const t = $('#nd').value.trim(); if (!t) return $('#nd').focus(); $('#nd').value = ''; mup({ decisions: [...(S.meetings.get(cur.meet).decisions || []), { t }] }).catch(() => { }); keepMeet(); $('#nd').focus(); },
  decDel: e => { mup({ decisions: S.meetings.get(cur.meet).decisions.filter((_, i) => i != e.dataset.i) }).catch(() => { }); keepMeet(); },
  decTask: e => { const m = S.meetings.get(cur.meet), i = +e.dataset.i, id = nid(), d = m.decisions[i]; const t = { id, title: d.t, area: m.area, status: 'new', details: `من اجتماع «${m.title}» يوم ${fd(m.date)}`, created: new Date().toISOString() }; S.tasks.set(id, t); mup({ minutes: $('#mn').value.trim(), decisions: m.decisions.map((x, k) => k === i ? { ...x, task: id } : x) }).catch(() => { }); put('tasks', t).then(() => form('task', { ...t }), () => { }); },
  cfgAdd: e => cfgForm(e.dataset.l, -1), cfgEd: e => cfgForm(e.dataset.l, +e.dataset.i),
  cfgUp: e => mv(e, -1), cfgDn: e => mv(e, 1),
  cfgDel: e => {
    const l = e.dataset.l, i = +e.dataset.i, o = S.cfg[l][i], op = all('posts').filter(p => !p.to); let why = '';
    if (l === 'centers') { const n = all('members').filter(m => m.center === o.id).length, p = op.filter(p => p.area.split('~')[0] === o.id).length, u = all('units').filter(u => u.center === o.id).length; if (n || p || u) why = `${full(o)} فيه ${n} عضو و${p} موقع شاغله حد و${u} وحدة. انقلهم الأول.`; }
    else { const sc = Object.keys(KEY).find(k => KEY[k] === l), p = op.filter(p => sc ? (p.scope === sc && p.post === o.id) || (p.scope === 'com' && p.area.endsWith('~' + o.id) && up1(p.area.split('~')[0]) === sc) : p.scope === 'com' && p.post === o.id && comDef(p.area)?.com === l).length; if (p) why = `فيه ${p} شاغلين الموقع ده أو أمانته دلوقتي. أنهي تكليفهم الأول.`; else if (S.cfg[l].length === 1) why = 'لازم يفضل موقع واحد على الأقل.'; }
    if (why) return ask('ماينفعش يتحذف', esc(why), 'تمام', close); const was = S.cfg; saveCfg({ ...S.cfg, [l]: S.cfg[l].filter((_, k) => k !== i) }).then(() => toast(`اتحذف «${o.name}».`, () => saveCfg(was)), () => { });
  },
  xMembers: () => give(`أعضاء ${S.cfg.gov}.xlsx`, XL.write([{ name: 'الأعضاء', rows: [MH, ...memFiltered().map(mline)] }])),
  xStruct: () => give(`هيكل ${S.cfg.gov}.xlsx`, XL.write([{ name: 'الهيكل', rows: structRows() }])),
  xReq: () => give('طلبات المواطنين.xlsx', XL.write([{ name: 'الطلبات', rows: reqRows() }])),
  xMeet: () => { const m = S.meetings.get(cur.meet), p = new Set(m.present || []); give(`حضور اجتماع ${m.date}.xlsx`, XL.write([{ name: 'الحضور', rows: [['الاسم', 'المنصب', 'الموبايل', 'الحضور'], ...(m.invited || []).map(i => [mem(i)?.name || '', (byMem.get(i) || []).map(ptitle).join('، '), mem(i)?.phone, p.has(i) ? 'حضر' : 'غايب'])] }, { name: 'القرارات', rows: [['القرار'], ...(m.decisions || []).map(d => [d.t])] }])); },
  xAll: () => give(`تقرير ${S.cfg.gov} ${today()}.xlsx`, XL.write([{ name: 'المراكز', rows: [['المركز', 'الأمين', 'مناصب مشغولة', 'إجمالي المناصب', 'الأعضاء', 'اجتماعات آخر 30 يوم', 'أنشطة آخر 30 يوم', 'تكليفات متأخرة', 'طلبات مفتوحة'], ...report().map(r => [full(r.c), r.h ? pname(r.h) : 'شاغر', r.x.f, r.x.n, r.m, r.mt, r.ev, r.lt, r.rq])] }, { name: 'الهيكل', rows: structRows() }, { name: 'الأعضاء', rows: [MH, ...all('members').sort(byNo).map(mline)] }, { name: 'الاجتماعات', rows: [['التاريخ', 'الاجتماع', 'الأمانة', 'المكان', 'المدعوين', 'الحاضرين', 'القرارات'], ...all('meetings').map(m => [m.date, m.title, cname(m.area), m.place, (m.invited || []).length, (m.present || []).length, (m.decisions || []).map(d => d.t).join('، ')])] }, { name: 'الأنشطة', rows: [['التاريخ', 'النشاط', 'النوع', 'الأمانة', 'المكان', 'الحضور', 'الحالة'], ...all('events').map(e => [e.date, e.title, e.type, cname(e.area), e.place, e.count, EST[e.status]])] }, { name: 'التكليفات', rows: [['التكليف', 'الأمانة', 'المسؤول', 'آخر ميعاد', 'الحالة'], ...all('tasks').map(t => [t.title, cname(t.area), mem(t.owner)?.name, t.due, TST[t.status]])] }, { name: 'الطلبات', rows: reqRows() }])),
  backup: () => give(`نسخة احتياطية ${today()}.json`, backupData()), restore: () => pick('.json', restoreFile),
  import: () => modal('استيراد كشف أعضاء', `<p>ارفع ملف إكسيل أو CSV. لازم يبقى فيه عمود «الاسم»، والباقي حسب المتاح: الرقم القومي، الموبايل، المركز أو القسم، المهنة، المؤهل، العنوان، وأي خانة من استمارة العضوية.</p><p style="margin-top:8px">هتراجع الأسماء قبل ما تتسجل، والمتكرر مش هيدخل مرتين.</p>`, `${btn('pickX', 'اختار الملف', 'up', 'p')}${btn('tpl', 'نزّل كشف فاضي', 'down')}`),
  pickX: () => pick('.xlsx,.csv', importFile), tpl: () => give('كشف أعضاء فاضي.xlsx', XL.write([{ name: 'الأعضاء', rows: [XF.filter(f => f.t !== 'mem').map(f => f.l)] }, { name: 'أسماء المراكز', rows: [['المركز أو القسم'], ...S.cfg.centers.map(c => [full(c)])] }]))
};
// كلمة سر مؤقتة: 8 أرقام عشوائية، وصاحبها بيغيّرها أول ما يدخل
const tmpPw = () => Array.from(crypto.getRandomValues(new Uint32Array(8)), n => n % 10).join('');
function shareLogin(name, ph, pw) {
  const url = Env.mode === 'cloud' ? location.origin + location.pathname : 'لينك البرنامج', txt = `السلام عليكم أستاذ ${first2(name)}،\nحسابك على برنامج ${S.cfg.gov} جاهز.\nاللينك: ${url}\nرقم الموبايل: ${ph}\nكلمة السر المؤقتة: ${pw}\nهتغيّرها أول ما تدخل.`;
  modal('الحساب جاهز', `<p>ابعت البيانات دي لـ ${esc(name)}. كلمة السر المؤقتة مش هتظهر تاني.</p><dl><dt>رقم الموبايل</dt><dd class="num" style="font-size:20px;text-align:right">${esc(ph)}</dd><dt>كلمة السر</dt><dd class="num" style="font-size:26px;font-weight:700;text-align:right;letter-spacing:.08em">${esc(pw)}</dd></dl>`, `<a class="b p" target="_blank" rel="noopener" href="https://wa.me/2${esc(ph)}?text=${encodeURIComponent(txt)}">ابعتها واتساب</a>${btn('copyL', 'انسخها')}<span class="sp"></span>${btn('close', 'تمام')}`, { txt });
}
const mv = (e, d) => { const l = e.dataset.l, i = +e.dataset.i, a = [...S.cfg[l]]; if (i + d < 0 || i + d >= a.length) return; [a[i], a[i + d]] = [a[i + d], a[i]]; saveCfg({ ...S.cfg, [l]: a }).catch(() => { }); };
function cfgForm(l, i) {
  const c = l === 'centers', main = l === 'govPosts' || l === 'centerPosts', o = S.cfg[l][i] || (c ? { kind: 'مركز' } : { seats: 1 });
  form(c ? 'cfgc' : main ? 'cfgm' : 'cfg', { ...o }, i < 0 ? (c ? 'مركز أو قسم جديد' : 'موقع تنظيمي جديد') : `تعديل ${o.name}`, '', { cl: l, ci: i, on: v => { const n = { ...o, ...v, id: o.id || nid() }; if (!c) { n.seats = Math.min(40, Math.max(1, v.seats || 1)); if (!n.com) delete n.com; } const cl = c || main ? all('posts').filter(p => !p.to && p.scope === 'com' && p.area.endsWith('~' + n.id)) : []; if (main && (o.com || '') !== (n.com || '') && cl.length) { $('#fe').textContent = `الأمانة دي فيها ${cl.length} عضو متسجلين. أنهي تكليفهم قبل ما تغيّر تشكيلها.`; return; } const a = [...S.cfg[l]]; if (a.some((x, k) => k !== i && nz(x.name) === nz(n.name) && x.kind === n.kind)) { $('#fe').textContent = 'الاسم ده موجود في القايمة.'; return; } i < 0 ? a.push(n) : a[i] = n; close(); S.open.add('l-' + l); saveCfg({ ...S.cfg, [l]: a }).then(() => toast('اتحفظ.'), () => { }); } });
}

document.addEventListener('click', e => {
  const wl = e.target.closest('[data-wa]'); if (wl) { cur.waOk(wl); return; }
  const li = e.target.closest('.cbl li'); if (li) return cbPick(li);
  $$('.cbl').forEach(u => { if (!u.parentNode.contains(e.target)) u.hidden = true; });
  const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) { if (b.tagName === 'A') e.preventDefault(); if (e.target.closest('a[href]') && b.tagName === 'TR') return; A[b.dataset.a](b); }
});
document.addEventListener('submit', e => { e.preventDefault(); if (cur?.kind) save(); });
document.addEventListener('focusin', e => { if (e.target.classList.contains('cbq')) cbFill(e.target); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.cfg) { e.preventDefault(); return A.find(); }
  if (e.target.id === 'nd' && e.key === 'Enter') { e.preventDefault(); return A.decAdd(); }
  if (!e.target.classList?.contains('cbq')) return; const ul = $('.cbl', e.target.parentNode), l = $$('li[role]', ul), i = l.findIndex(x => x.classList.contains('on'));
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!l.length) return; l[i]?.classList.remove('on'); const n = l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]; n.classList.add('on'); n.scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter') { e.preventDefault(); if (!ul.hidden && l[i]) cbPick(l[i]); } if (e.key === 'Tab') ul.hidden = true;
});
const FM = { rm: 'rm', ra: 'ra', fta: 'ta', fc: 'mc', fs: 'ms', fk: 'mk', fa: 'a', fr: 'r' };
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { S.f[S.view === 'structure' ? 'sq' : 'mq'] = t.value; S.page = 1; draw(); }
  if (t.id === 'fq') find(t.value); if (t.id === 'wt') cur.waSet();
  if (t.dataset.e) { const k = S.draft[S.id] ||= {}; (k[t.dataset.e] ||= {})[t.dataset.f] = t.value; }
  if (t.classList.contains('cbq')) { const h = $('input[type=hidden]', t.parentNode); h.value = ''; cbFill(t); }
  if (cur?.kind === 'member' && ['f-nid', 'f-phone', 'f-name'].includes(t.id)) {
    const v = vals(), r = readNid(v.nid), h = $('#h-nid'), n = v.nid.replace(/\D/g, '');
    if (t.id === 'f-nid') { if (r) { $('#f-birth').value = r.birth; $('#f-gender').value = r.gender; h.textContent = ''; } else h.textContent = n ? `${n.length} من 14 رقم` : 'بيملا تاريخ الميلاد والنوع لوحده'; }
    const d = dup(v, cur.o.id); $('#fe').textContent = d ? `انتبه: ${d[0]} ده متسجل لـ ${d[1].name} (عضوية ${d[1].no || 'من غير رقم'}).` : '';
  }
  snap();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (FM[t.id]) { S.f[FM[t.id]] = t.value; S.page = 1; draw(); }
  if (t.id === 'grp' && t.value) { const m = S.meetings.get(cur.meet), l = t.value === '*' ? S.cfg.centers.map(c => head1('center', c.id)?.member) : slots('com', m.area + '~' + t.value).map(x => x.a?.member); mup({ invited: [...new Set([...(m.invited || []), ...l.filter(Boolean)])] }).catch(() => { }); keepMeet(); }
  if (t.id === 'vac') { S.f.vac = t.checked; draw(); }
  if (t.id === 'f-area' && $('#f-area2')) $('#f-area2').innerHTML = comOpts(t.value, '');
  if (t.id === 'f-center' && $('#f-unit')) $('#f-unit').innerHTML = unitOpts(t.value, '');
  if (t.id === 'f-photo-o' && t.files[0]) { photo(t.files[0]); t.value = ''; }
  if (t.id === 'f-pics-o') { const fs = [...t.files].slice(0, 4 - cur.ph.length), c0 = cur; t.value = ''; if (!fs.length) toast('أقصى حاجة 4 صور للنشاط.'); (async () => { for (const f of fs) try { const b = await shrink(f, 900, .72); c0.ph.push({ b, u: await toUrl(b) }); } catch { toast('فيه صورة مش مدعومة.'); } if (cur === c0) thumbs(); })(); }
  if (t.dataset.at) { const m = S.meetings.get(cur.meet), p = new Set(m.present || []); t.checked ? p.add(t.dataset.at) : p.delete(t.dataset.at); $('#ac').textContent = `${p.size} من ${(m.invited || []).length}`; mup({ present: [...p] }).catch(() => { t.checked = !t.checked; }); }
});
document.addEventListener('toggle', e => { const k = e.target.dataset?.o; if (!k) return; const had = S.open.has(k); e.target.open ? S.open.add(k) : S.open.delete(k); if (e.target.open && !had && !$('.in', e.target)?.innerHTML) draw(); }, true);
addEventListener('hashchange', () => { if (dlg.open) close(); route(); });
addEventListener('claude:export', e => { if (S.view === 'members') e.detail.setRows('#mt', memFiltered().map(m => ({ 'الاسم': m.name, 'رقم العضوية': m.no, 'المركز': cname(m.center), 'الموبايل': m.phone || '', 'المنصب': (byMem.get(m.id) || []).map(ptitle).join('، '), 'الحالة': STAT[m.status] || '' }))); });

// لو نزلت نسخة جديدة وانت بتكتب، اللي كتبته بيرجع (ما عدا الرقم القومي)
const hot = window.claude?.hot;
function state() {
  const st = { f: S.f, e: JSON.parse(JSON.stringify(S.draft, (k, v) => k === 'nid' ? undefined : v)) }; if (cur?.meet && $('#mn')) st.m = { id: cur.meet, mn: $('#mn').value, nd: $('#nd').value };
  else if (cur?.kind && FORMS[cur.kind].col) { const { nid: _, ...v } = vals(), { nid: __, ...o } = cur.o; st.d = { k: cur.kind, o, v }; } return st;
}
const snap = () => hot?.snapshot?.(state);
let back = null;
function resume() {
  if (!back) return; const b = back; back = null;
  if (b.m && S.meetings.has(b.m.id)) { meetDlg(b.m.id); $('#mn').value = b.m.mn; $('#nd').value = b.m.nd; }
  else if (b.d) { const was = b.d.o.id && S[FORMS[b.d.k].col].get(b.d.o.id); form(b.d.k, { ...(was || b.d.o) }); for (const k in b.d.v) { const e = $('#f-' + k); if (e) e.type === 'checkbox' ? e.checked = b.d.v[k] : e.value = b.d.v[k]; if ($('#q-' + k)) $('#q-' + k).value = mem(b.d.v[k])?.name || ''; } if (b.d.v.unit) { $('#f-unit').innerHTML = unitOpts(b.d.v.center, b.d.v.unit); } }
}

async function start(d) {
  if (d?.f) S.f = d.f; if (d?.e) S.draft = d.e; if (d?.m || d?.d) back = d;
  frame();
  const slow = setTimeout(() => note('البيانات لسه ماوصلتش. اتأكد من النت، والبرنامج هيكمّل لوحده أول ما يتصل.'), 10000);
  const off = t => { clearTimeout(slow); note(t); };
  try { await Env.start(); } catch (e) { off(e?.msg || 'مقدرناش نوصل للبيانات. افتح البرنامج تاني.'); return; }
  db = Env.db; U = Env.user; roCls(); guard(); frame();
  if (Env.users && isGiver()) { Env.users(l => { S.users = l; if (S.view === 'users') draw(); }); Env.joins?.(l => { S.joins = l; frame(); }); }
  onReady();
  const bad = e => off(ERR[e.code] || 'الاتصال بالبيانات وقف. افتح البرنامج تاني.');
  const got = (k, s) => { if (!s.metadata.fromCache) S.live[k] = 1; if (S.live.config && COLS.every(c => S.live[c])) { clearTimeout(slow); note(''); if (back) requestAnimationFrame(() => requestAnimationFrame(resume)); } };
  db.doc('config/main').onSnapshot(s => { const first = !S.cfg; if (s.exists) { S.raw = s.data(); S.cfg = scope(S.raw); } got('config', s); if (first && S.cfg) { reindex(); frame(); } else changed(); }, bad);
  COLS.forEach(c => db.collection(c).onSnapshot(s => { S[c] = new Map(s.docs.map(x => [x.id, { ...x.data(), id: x.id }])); got(c, s); changed(); }, bad));
}
function boot() { const [v, id] = hash(); if (V[v]) { S.view = v; S.id = id; } hot?.ready ? hot.ready(start) : start(hot?.data); }
