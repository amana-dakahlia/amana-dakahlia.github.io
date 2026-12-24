// طبقة السيرفر: دخول بالحسابات، وتخزين على Firestore، وشغل من غير نت
window.Env = (() => {
  const el = document.createElement('div'); el.id = 'login'; el.hidden = true;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMES = { members: 'عضو', posts: 'تكليف', units: 'وحدة أساسية', meetings: 'اجتماع', tasks: 'تكليف متابعة', events: 'نشاط', requests: 'طلب مواطن', money: 'حركة مالية', files: 'ملف في الأرشيف', cands: 'مرشح', sites: 'لجنة', news: 'رسالة' }, TY = Object.keys(NAMES);
  let fs, auth, U, un = [], leaving = false, pub = {}, signing = null, typed = null;
  const stamp = new Map(), cols = {}, ext = {}, subs = {}, live = {}, last = {}; TY.forEach(k => { cols[k] = new Map(); ext[k] = new Map(); subs[k] = []; });
  const SV = () => firebase.firestore.FieldValue.serverTimestamp(), col = t => fs.collection('x').doc(t).collection('i'), lvl = t => U.role === 'gov' ? 2 : +(U.p?.[t] || 0), wide = () => ['gov', 'admin', 'view'].includes(U.role);

  // نسخة على الجهاز عشان مانقراش كل البيانات من السيرفر كل مرة
  const idb = new Promise(ok => { try { const r = indexedDB.open('amana', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
  const kv = async (m, k, v) => { const d = await idb; if (!d) return; return new Promise(ok => { const t = d.transaction('kv', m === 'get' ? 'readonly' : 'readwrite'), s = t.objectStore('kv'), r = m === 'get' ? s.get(k) : m === 'clear' ? s.clear() : s.put(v, k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(); }); };
  const whoKey = () => ['3', U.id, U.role, U.c, U.k, JSON.stringify(U.p || {})].join('|');
  let saveT; const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => kv('put', 'd', { who: whoKey(), last, d: TY.map(k => [k, [...cols[k]]]) }), 1200); };

  const wrap = (id, d) => ({ id, exists: d !== undefined, data: () => d, metadata: { fromCache: false } });
  const docsOf = k => [...[...cols[k]].map(([id, d]) => wrap(id, d)), ...[...ext[k]].filter(([id]) => !cols[k].has(id)).map(([id, d]) => wrap(id, { ...d, _p: 1 }))];
  const fire = k => subs[k].forEach(f => f({ docs: docsOf(k), metadata: { fromCache: !live[k] } }));
  const strip = d => { const { ts, by, c, k, ...r } = d; return r; };

  function apply(t, doc) {
    const d = doc.data({ serverTimestamps: 'estimate' }), id = doc.id, ms = d.ts?.toMillis?.() || 0; if (!doc.metadata.hasPendingWrites && ms > (last[t] || 0)) last[t] = ms;
    // سجل اتنقل لمركز تاني: بيتشال من جهاز المركز القديم، إلا لو رجعله بعدها
    if (d.mv) { if (!wide() && (stamp.get(t + '/' + d.mv) || 0) < ms) cols[t].delete(d.mv); return; }
    stamp.set(t + '/' + id, ms); if (d.del) cols[t].delete(id); else cols[t].set(id, strip(d));
  }
  // من غيرها Firebase مابيبلّغش إن السيرفر رد لو مفيش جديد، والبرنامج يفتكر إن البيانات ماوصلتش
  const META = { includeMetadataChanges: true };
  function listen(t, delta) {
    let q = col(t); if (!wide()) q = t === 'cands' ? q.where('c', '==', 'gov') : U.role === 'center' ? q.where('c', '==', U.c) : t === 'members' ? q.where('ks', 'array-contains', U.k) : q.where('k', '==', U.k);
    if (delta) q = q.where('ts', '>', firebase.firestore.Timestamp.fromMillis(last[t] - 120000)); let first = true;
    const off = q.onSnapshot(META, s => {
      let hit = false; if (!delta && first && !s.metadata.fromCache) { const have = new Set(s.docs.map(d => d.id)); for (const id of cols[t].keys()) if (!have.has(id)) { cols[t].delete(id); hit = true; } first = false; }
      s.docChanges().forEach(c => { if (c.type === 'removed') { if (!wide()) { cols[t].delete(c.doc.id); hit = true; } return; } apply(t, c.doc); hit = true; });
      const was = live[t]; if (!s.metadata.fromCache) live[t] = true; if (hit || (live[t] && !was)) fire(t); persist();
    }, e => { if (delta && e.code === 'failed-precondition') return listen(t, false); if (e.code === 'permission-denied') { live[t] = true; return fire(t); } errs.forEach(f => f({ code: e.code })); });
    un.push(off);
  }
  // حاجات الشخص نفسه: اجتماعاته وتكليفاته ورسايله، حتى لو مالوش صلاحية على الصفحة
  function own(t, tag, q) { let mineIds = new Set(); un.push(q.onSnapshot(s => { mineIds.forEach(i => ext[t].delete(i)); mineIds = new Set(); (s.docs || [s]).forEach(d => { const v = d.exists === false ? null : d.data({ serverTimestamps: 'estimate' }); if (v && !v.del && !v.mv) { ext[t].set(d.id, strip(v)); mineIds.add(d.id); } }); fire(t); }, () => { })); }
  function listenAll() {
    for (const t of TY) { const can = ['member', 'agent'].includes(U.role) ? 0 : lvl(t); if (can) listen(t, last[t] > 0 && U.role !== 'com'); else live[t] = true; }
    if (U.mid) { if (!lvl('members')) own('members', 'me', col('members').doc(U.mid)); if (!wide() || !lvl('posts')) own('posts', 'me', col('posts').where('member', '==', U.mid)); if (!wide() || !lvl('meetings')) own('meetings', 'me', col('meetings').where('invited', 'array-contains', U.mid)); if (!wide() || !lvl('tasks')) own('tasks', 'me', col('tasks').where('owner', '==', U.mid)); }
    if (!wide() || !lvl('news')) for (const to of new Set(['all', U.c, U.k].filter(Boolean))) own('news', to, col('news').where('to', '==', to));
    if (U.role === 'agent') { (U.sites || []).forEach(i => own('sites', i, col('sites').doc(i))); own('cands', 'all', col('cands').where('c', '==', 'gov')); }
  }
  const errs = [];
  const digits = v => String(v ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const phoneOf = v => { const p = digits(v).replace(/[\s().-]/g, '').replace(/^(\+|00)?20(?=1\d{9}$)/, '0').replace(/^(?=1\d{9}$)/, '0'); return /^01[0125]\d{8}$/.test(p) ? p : ''; };
  const FAKE = '@phone.example.com', fake = e => String(e || '').endsWith(FAKE), mailOf = (p, v) => `${p}${v > 1 ? '.' + v : ''}${FAKE}`;
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), hash = async n => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('amana:' + n)));
  // الدخول برقم الموبايل: مكان الإيميل محفوظ تحت بصمة من الرقم وكلمة السر مع بعض، فمحدش يعرف إيميل حد من رقمه
  const lockId = async (p, pw) => { const E = new TextEncoder(), k = await crypto.subtle.importKey('raw', E.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: E.encode('amana|' + p), iterations: 210000 }, k, 256)); };
  const lock = async (p, pw) => fs.collection('logins').doc(await lockId(p, pw));
  async function mkAccount(p, pw, email, from = 1) {
    const a = (firebase.apps.find(x => x.name === 'mk') || firebase.initializeApp(FB, 'mk')).auth();
    for (let v = from; v < from + 20; v++) { const e = email || mailOf(p, v); try { const r = await a.createUserWithEmailAndPassword(e, pw), uid = r.user.uid; await a.signOut(); return { uid, e, v }; } catch (x) { if (x.code !== 'auth/email-already-in-use') throw { msg: AUTH[x.code] || 'الحساب ما اتعملش. جرّب تاني.' }; if (email) throw { msg: 'الإيميل ده ليه حساب بالفعل. خليه يدخل بيه ويبعت طلب، وانت توافق عليه.' }; } }
    throw { msg: 'الحساب ما اتعملش. جرّب تاني.' };
  }

  const rt = a => String(a || '').split('~')[0];
  const rootOf = (t, d) => ['members', 'units', 'sites'].includes(t) ? d.center || '-' : t === 'news' ? (d.to === 'all' ? '-' : rt(d.to)) : t === 'posts' && d.scope === 'unit' ? cols.units.get(d.area)?.center || '-' : rt(d.area) || '-';
  // أمين الأمانة النوعية متعيّن في التشكيل الأساسي، وأمانته لازم تشوفه
  const headKey = (p, cfg = S.raw || S.cfg) => p.scope === 'com' ? p.area : p.scope !== 'unit' && cfg?.[p.scope === 'gov' ? 'govPosts' : 'centerPosts']?.find(x => x.id === p.post)?.com ? p.area + '~' + p.post : '';
  const keyOf = (t, d) => { if (t === 'posts') return headKey(d); const a = t === 'news' ? d.to : d.area; return a && String(a).includes('~') ? a : t === 'members' && U.role === 'com' ? U.k : ''; };
  const label = (t, d) => t === 'posts' ? `${d.name} (${d.title})` : t === 'money' ? `${d.kind === 'in' ? 'إيراد' : 'مصروف'} ${d.amount} جنيه، ${d.cat}` : d.name || d.title || '';
  const KEYS = { nid: 'الرقم القومي', phone: 'المحمول', name: 'الاسم', center: 'المركز', unit: 'الوحدة', status: 'الحالة', photo: 'الصورة', job: 'المهنة', fee: 'الرسوم', no: 'الرقم', present: 'الحضور', decisions: 'القرارات', minutes: 'المحضر', owner: 'المسؤول', due: 'الميعاد', date: 'التاريخ', okC: 'توقيع أمين المركز', amount: 'المبلغ', cat: 'البند', kind: 'النوع', files: 'المرفقات', agents: 'المندوبين', turn: 'الحضور', votes: 'النتيجة', issue: 'المشكلة' };
  function story(t, old, d) {
    const n = NAMES[t]; if (!d) return `حذف ${n}: ${label(t, old || {})}`; if (t === 'posts' && d.to && !old?.to) return `أنهى تكليف ${label(t, d)}`; if (!old) return `${t === 'posts' ? 'عيّن' : 'أضاف ' + n + ':'} ${label(t, d)}`;
    if (t === 'members' && old.status === 'pending' && d.status === 'active') return `اعتمد عضوية ${d.name} برقم ${d.no}`;
    const ch = [...new Set([...Object.keys(old), ...Object.keys(d)])].filter(k => k !== 'updated' && JSON.stringify(old[k] ?? '') !== JSON.stringify(d[k] ?? '')).map(k => KEYS[k]).filter(Boolean); return `عدّل ${n}: ${label(t, d)}${ch.length ? ` (${[...new Set(ch)].slice(0, 5).join('، ')})` : ''}`;
  }
  const logTo = (b, x, c) => b.set(fs.collection('log').doc(), { x: x.slice(0, 300), by: U.id, n: U.name || U.email || '', c: c || U.c || '', ts: SV() });
  // من غير نت الحفظ بيستنى على الجهاز ويتبعت لوحده
  const go = p => navigator.onLine === false ? (p.catch(() => { }), Promise.resolve()) : Promise.race([p, new Promise(r => setTimeout(r, 12000))]);

  async function put(t, id, data) {
    if (data) { data = { ...data }; delete data._p; if (t === 'members' && U.role === 'com') data.ks = [...new Set([...(data.ks || []), U.k])]; }
    const old = cols[t].get(id), b = fs.batch(), ref = col(t).doc(id), src = data || old || {}, c = rootOf(t, src), oc = old && rootOf(t, old), m = { c, k: keyOf(t, src), by: U.id, ts: SV() };
    b.set(ref, data ? { ...data, ...m } : { ...m, del: true });
    if (old && oc !== c) b.set(col(t).doc(`mv-${id}-${oc}`), { mv: id, c: oc, k: '', to: c, by: U.id, ts: SV() });
    if (t === 'members') {
      const n = data?.nid || '', o = old?.nid || '';
      if (n && (n !== o || oc !== c)) { const r = fs.collection('nids').doc(await hash(n)); if (n !== o) { let s; try { s = await r.get(); } catch { } if (s?.exists && s.data().m !== id) throw { code: 'dup_nid' }; } b.set(r, { m: id, c }); }
      if (o && o !== n) b.delete(fs.collection('nids').doc(await hash(o)));
      if (!data && old?.photo?.startsWith('p:')) setTimeout(() => { if (!cols.members.has(id)) fs.collection('pics').doc(id).delete().catch(() => { }); }, 15000);
    }
    // العضو بيتعلّم عليه أمانته النوعية، عشان أمينها يشوفه
    if (t === 'posts' && headKey(src) && U.role !== 'com' && !Env.quiet) { const M = cols.members.get(src.member); if (M) { const ks = new Set(); for (const [i, p] of cols.posts) if (i !== id && p.member === src.member && !p.to && headKey(p)) ks.add(headKey(p)); if (data && !data.to) ks.add(headKey(data)); const a = [...ks].sort(); if (JSON.stringify(a) !== JSON.stringify([...(M.ks || [])].sort())) b.update(col('members').doc(src.member), { ks: a, by: U.id, ts: SV() }); } }
    // الصور بتتنقل مع صاحبها للمركز الجديد
    if (old && data && oc !== c) for (const k of t === 'members' && data.photo ? [id] : t === 'events' ? (old.photos || []).map(p => p.k) : []) b.set(fs.collection('pics').doc(k), { c, by: U.id, ts: SV() }, { merge: true });
    if (!Env.quiet) logTo(b, story(t, old, data), c);
    // لو السيرفر رفض، الشاشة ترجع زي ما كانت
    return go(b.commit().catch(e => { old ? cols[t].set(id, old) : cols[t].delete(id); fire(t); throw e; }));
  }
  const db = {
    doc(p) {
      const [t, ...r] = p.split('/'), id = r.join('/'); if (t === 'config') { const d = fs.collection('config').doc(id); return { set: v => { const b = fs.batch(); b.set(d, v); logTo(b, 'عدّل إعداد الهيكل'); return go(b.commit()); }, onSnapshot: (f, e) => d.onSnapshot(META, s => f({ id, exists: s.exists, data: () => s.data(), metadata: { fromCache: s.metadata.fromCache } }), e) }; }
      return { set: v => put(t, id, v), delete: () => put(t, id, null) };
    },
    collection: k => ({ onSnapshot(f, e) { subs[k].push(f); errs.push(e); f({ docs: docsOf(k), metadata: { fromCache: !live[k] } }); } })
  };

  // ———— شاشة الدخول
  const WRONG = 'الرقم أو كلمة السر غلط.', AUTH = { 'auth/invalid-credential': WRONG, 'auth/invalid-login-credentials': WRONG, 'auth/wrong-password': WRONG, 'auth/user-not-found': WRONG, 'auth/invalid-email': 'الإيميل مش مكتوب صح.', 'auth/too-many-requests': 'محاولات كتير. استنى شوية وجرّب تاني.', 'auth/network-request-failed': 'مفيش نت. اتأكد من الاتصال.', 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'المتصفح منع نافذة جوجل. اسمح بالنوافذ للموقع ده، أو ادخل بالموبايل وكلمة السر.', 'auth/unauthorized-domain': 'اللينك ده لسه مش متضاف في إعدادات Firebase (Authorized domains).', 'auth/operation-not-allowed': 'الدخول بكلمة سر لسه مش متشغّل في Firebase (Email/Password).', 'auth/weak-password': 'كلمة السر ضعيفة. خليها 8 حروف أو أرقام على الأقل.', 'auth/email-already-in-use': 'الإيميل ده ليه حساب بالفعل. ارجع وادخل بيه، أو دوس «نسيت كلمة السر».' };
  const shell = h => { el.innerHTML = `<div><img src="logo.png" alt="حزب المؤتمر"><h1>أمانة الدقهلية</h1>${h}</div>`; el.hidden = false; if (!el.isConnected) document.body.append(el); };
  const q = x => el.querySelector(x), say = t => { const e = q('#lm'); if (e) e.textContent = t; }, fail = e => say(AUTH[e.code] ?? (e.code === 'permission-denied' ? 'السيرفر رفض الطلب. قواعد الأمان محتاجة تتحدّث.' : 'ماقدرناش نكمّل. اتأكد من النت وجرّب تاني.'));
  const inp = (id, l, x = '') => `<label><span>${l}</span><input id="${id}" ${x}></label>`, L = 'dir="ltr" style="text-align:right"', MSG = '<p id="lm" role="alert" class="acc" style="min-height:1.6em"></p>';
  const wire = (m, f) => { for (const k in m) { const e = q('#' + k); if (e) e.onclick = m[k]; } if (f) q('form').onsubmit = async e => { e.preventDefault(); say(''); const b = q('form button'); b.disabled = true; try { await f(); } catch (x) { fail(x); } b.disabled = false; }; };
  const google = async () => { say(''); const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); try { await auth.signInWithPopup(p); } catch (e) { fail(e); } };
  async function login(t, pw) {
    const p = phoneOf(t); if (!p) { await auth.signInWithEmailAndPassword(t.toLowerCase(), pw); typed = { pw }; return; }
    let e = []; try { const s = await (await lock(p, pw)).get(); if (s.exists) e = [s.data().e, s.data().e2].filter(Boolean); } catch { } if (!e.length) e = [1, 2, 3].map(v => mailOf(p, v)); let x;
    for (const m of e) try { await auth.signInWithEmailAndPassword(m, pw); typed = { p, pw }; return; } catch (y) { x = y; if (AUTH[y.code] !== WRONG) throw y; } throw x;
  }
  function loginForm() {
    if (location.hash === '#join') return joinForm(null);
    shell(`<form style="display:grid;gap:12px">${inp('le', 'رقم الموبايل أو الإيميل', `type="text" autocomplete="username" ${L} placeholder="01xxxxxxxxx"`)}${inp('lp', 'كلمة السر', `type="password" autocomplete="current-password" ${L}`)}<button class="b"><b>ادخل</b></button></form>${MSG}<button class="b o" id="lj">حساب جديد</button><button class="b o" id="lg">ادخل بحساب جوجل</button><button class="b o" id="lr" style="border:0">نسيت كلمة السر</button>`);
    wire({ lg: google, lj: () => joinForm(null), lr: () => forgot(q('#le').value.trim()) }, async () => { const t = q('#le').value.trim(), pw = digits(q('#lp').value); if (!phoneOf(t) && !t.includes('@')) return say('اكتب رقم الموبايل 11 رقم، أو الإيميل.'); if (!pw) return say('اكتب كلمة السر.'); try { await login(t, pw); } catch (x) { if (AUTH[x.code] === WRONG && phoneOf(t)) return say('الرقم أو كلمة السر غلط. ولو غيّرت كلمة السر من الإيميل، ادخل أول مرة بالإيميل بدل الرقم.'); throw x; } });
  }
  // كل واحد بيرجّع كلمة سره بنفسه من إيميله
  function forgot(t) {
    shell(`<p>اكتب الإيميل اللي سجّلت بيه، وهيوصلك رابط تختار منه كلمة سر جديدة.</p><form style="display:grid;gap:12px">${inp('le', 'الإيميل', `type="email" autocomplete="email" ${L} value="${esc(t.includes('@') ? t : '')}"`)}<button class="b"><b>ابعت الرابط</b></button></form>${MSG}<button class="b o" id="lb">ارجع لشاشة الدخول</button>${pub.wa ? `<p>مالكش إيميل متسجل؟ <a style="color:#fff" target="_blank" rel="noopener" href="https://wa.me/2${esc(pub.wa)}?text=${encodeURIComponent('السلام عليكم، نسيت كلمة السر بتاعة برنامج الأمانة. رقمي: ')}">كلّم الأمانة على واتساب</a></p>` : ''}`);
    wire({ lb: loginForm }, async () => { const m = q('#le').value.trim(); if (!m.includes('@')) return say('اكتب الإيميل.'); try { await auth.sendPasswordResetEmail(m); } catch (e) { if (AUTH[e.code] !== WRONG) throw e; } say('لو الإيميل ده متسجل، الرابط وصله دلوقتي. بص في Spam كمان. وبعد ما تغيّرها ادخل أول مرة بالإيميل.'); });
  }
  // تسجيل حساب جديد: بيروح طلب للأمانة، وصاحبه مابيشوفش حاجة لحد الموافقة
  async function joinForm(u) {
    let C = []; try { C = (await (await fetch('seed.json')).json()).centers; } catch { }
    shell(`<p>${u ? 'كمّل بياناتك وابعت الطلب.' : 'سجّل بياناتك، والأمانة هتراجع طلبك وتفتحلك.'}</p><form style="display:grid;gap:12px">${inp('jn', 'الاسم رباعي', `autocomplete="name" value="${esc(u?.displayName || '')}"`)}${inp('jp', 'رقم الموبايل', `type="tel" autocomplete="tel" ${L} placeholder="01xxxxxxxxx"`)}${u ? '' : inp('je', 'الإيميل (منه ترجّع كلمة السر لو نسيتها)', `type="email" autocomplete="email" ${L}`) + inp('jw', 'اختار كلمة سر (8 على الأقل)', `type="password" autocomplete="new-password" ${L}`)}
<label><span>عاوز إيه؟</span><select id="jt"><option value="new">أنضم للحزب</option><option value="role">أنا عضو أو مسئول، وعاوز أدخل البرنامج</option></select></label><label><span>المركز أو القسم</span><select id="jc"><option value="">اختار</option>${C.map(c => `<option value="${esc(c.id)}">${esc(c.kind + ' ' + c.name)}</option>`).join('')}</select></label>${inp('ji', 'الرقم القومي (اختياري)', `inputmode="numeric" ${L}`)}${inp('jj', 'المهنة (اختياري)')}${inp('jx', 'حاجة تحب تقولها (اختياري)')}<button class="b"><b>ابعت الطلب</b></button></form>${MSG}<button class="b o" id="lb">${u ? 'خروج' : 'ارجع لشاشة الدخول'}</button>`);
    wire({ lb: () => { history.replaceState(null, '', location.pathname); u ? auth.signOut().then(() => location.reload()) : loginForm(); } }, async () => {
      const v = k => q('#' + k)?.value.trim() || '', name = v('jn').replace(/\s+/g, ' '), p = phoneOf(v('jp')), e = u ? u.email : v('je').toLowerCase(), pw = u ? '' : digits(q('#jw').value), n = digits(v('ji')).replace(/\D/g, '');
      if (name.split(' ').length < 3) return say('اكتب اسمك ثلاثي على الأقل.'); if (!p) return say('رقم الموبايل لازم 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.'); if (!u && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return say('الإيميل مش مكتوب صح.'); if (!u && pw.length < 8) return say('كلمة السر لازم 8 حروف أو أرقام على الأقل.'); if (!v('jc')) return say('اختار المركز.'); if (n && !/^[23]\d{13}$/.test(n)) return say('الرقم القومي لازم 14 رقم.');
      let done; signing = new Promise(r => done = r); try {
        let me = u; if (!me) { me = (await auth.createUserWithEmailAndPassword(e, pw)).user; me.sendEmailVerification().catch(() => { }); }
        await fs.collection('joins').doc(me.uid).set({ name: name.slice(0, 120), phone: p, email: me.email.toLowerCase(), want: v('jt'), c: v('jc'), nid: n, job: v('jj').slice(0, 80), note: v('jx').slice(0, 300), ts: SV() });
        if (pw) (await lock(p, pw)).set({ e: me.email.toLowerCase() }).catch(() => { }); history.replaceState(null, '', location.pathname); waiting(me);
      } finally { done(); signing = null; }
    });
  }
  function waiting(u) {
    shell(`<h2 id="wt" style="font-size:22px">طلبك وصل</h2><p>الأمانة هتراجعه، والبرنامج هيفتحلك هنا لوحده أول ما يتوافق عليه. تقدر تقفل الصفحة وترجع في أي وقت.</p><p class="num" style="text-align:right">${esc(fake(u.email) ? '' : u.email)}</p>${!u.emailVerified && !fake(u.email) ? `<p>بعتنالك رسالة على إيميلك. دوس على الرابط اللي فيها عشان نتأكد إنه بتاعك (وبص في Spam).</p><button class="b" id="vk">أكدت الإيميل</button><button class="b o" id="vs">ابعت الرسالة تاني</button>` : ''}${MSG}<button class="b o" id="lb">خروج</button>`);
    wire({ lb: () => auth.signOut().then(() => location.reload()), vk: async () => { try { await auth.currentUser.reload(); if (!auth.currentUser.emailVerified) return say('لسه ما اتأكدش. دوس على الرابط اللي في الرسالة الأول.'); await auth.currentUser.getIdToken(true); location.reload(); } catch (e) { fail(e); } }, vs: () => auth.currentUser.sendEmailVerification().then(() => say('اتبعتت تاني.'), fail) });
  }
  // أول دخول بكلمة سر مؤقتة: يختار واحدة بتاعته، ويسجّل إيميل يرجّعها منه
  function ownPw(u, d) {
    const f = fake(u.email);
    shell(`<p>أهلًا ${esc(d.name)}. اختار كلمة سر بتاعتك بدل المؤقتة.</p><form style="display:grid;gap:12px">${inp('n1', 'كلمة السر الجديدة (8 على الأقل)', `type="password" autocomplete="new-password" ${L}`)}${inp('n2', 'اكتبها تاني', `type="password" autocomplete="new-password" ${L}`)}${f ? inp('nm', 'إيميلك (منه ترجّع كلمة السر لو نسيتها)', `type="email" autocomplete="email" ${L}`) : ''}<button class="b"><b>احفظ وادخل</b></button></form>${MSG}`);
    wire({}, async () => {
      const a = digits(q('#n1').value), b = digits(q('#n2').value), m = f ? q('#nm').value.trim().toLowerCase() : ''; if (a.length < 8) return say('لازم 8 حروف أو أرقام على الأقل.'); if (a !== b) return say('الاتنين مش زي بعض.'); if (m && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return say('الإيميل مش مكتوب صح.');
      try { await auth.currentUser.updatePassword(a); } catch (x) { if (x.code === 'auth/requires-recent-login') return auth.signOut(); throw x; }
      let e2 = ''; if (m) try { await auth.currentUser.verifyBeforeUpdateEmail(m); e2 = m; Env.note = `بعتنا رسالة على ${m}. دوس على الرابط اللي فيها عشان تقدر ترجّع كلمة السر منه.`; } catch { Env.note = 'الإيميل ما اتسجّلش. ضيفه بعدين من صفحة التنبيهات.'; }
      if (d.phone) await (await lock(d.phone, a)).set({ e: u.email.toLowerCase(), ...(e2 ? { e2 } : {}) }).catch(() => { }); if (typed?.p) (await lock(typed.p, typed.pw)).delete().catch(() => { }); typed = null; await fs.collection('users').doc(u.uid).update({ must: false });
    });
  }
  // الموقع اتحدّث قبل القواعد: خطوة واحدة على صاحب البرنامج
  function oldRules(u) {
    shell(`<p><b>البرنامج اتحدّث، وناقص نشر القواعد الجديدة.</b> الخطوة دي على صاحب البرنامج بس، وبياناتك كلها محفوظة.</p><button class="b" id="cr"><b>1. انسخ القواعد</b></button><a class="b o" style="justify-content:center" target="_blank" rel="noopener" href="https://console.firebase.google.com/project/${esc(FB.projectId)}/firestore/rules">2. افتح صفحة القواعد</a><p>امسح القديم كله، الصق الجديد، ودوس Publish. بعدها ارجع هنا.</p><button class="b o" id="lb">3. جرّب تاني</button>${MSG}`);
    wire({ lb: () => location.reload(), cr: async () => { try { const t = (await (await fetch('rules.txt', { cache: 'no-store' })).text()).replaceAll('OWNER_EMAIL', u.email.toLowerCase()); await navigator.clipboard.writeText(t); say('اتنسخت.'); } catch { say('ما اتنسختش. جرّب تاني.'); } } });
  }
  const wipe = async () => { leaving = true; un.forEach(f => f()); un = []; clearTimeout(saveT); await kv('clear'); for (const k in cols) { cols[k].clear(); ext[k].clear(); } try { await fs.terminate(); await fs.clearPersistence(); } catch { } };
  const isOwner = async id => { try { await fs.collection('own').doc('mig').get({ source: 'server' }); kv('put', 'boss', id); return true; } catch (e) { return e.code !== 'permission-denied' && (await kv('get', 'boss')) === id; } };

  // نقل بيانات النسخة القديمة مرة واحدة، من حساب صاحب البرنامج
  async function migrate() {
    const mark = fs.collection('own').doc('mig'); let s; try { s = await mark.get({ source: 'server' }); } catch { return; } if (s.exists) { if (s.data().uid !== U.id) mark.set({ uid: U.id }, { merge: true }).catch(() => { }); return; }
    shell('<p>بيجهّز بياناتك للنسخة الجديدة… سيب الصفحة مفتوحة.</p>'); let cfg = null; try { cfg = (await fs.collection('config').doc('main').get()).data(); } catch { } const D = (await fs.collection('d').get()).docs.map(x => [x.id, x.data()]), ops = [], ks = {}, unitC = {}; let n = 0;
    for (const [id, d] of D) { if (d.t === 'units' && !d.del) unitC[id.slice(6)] = d.center; if (d.t === 'posts' && !d.del && !d.to && headKey(d, cfg)) (ks[d.member] ||= new Set()).add(headKey(d, cfg)); }
    for (const [id, d] of D) { const i = id.indexOf('_'), t = id.slice(0, i), k = id.slice(i + 1); if (!TY.includes(t) || d.del) continue; const { t: _, by, ts, ...r } = d, a = String(r.area || ''); if (t === 'members' && ks[k]) r.ks = [...ks[k]]; ops.push([col(t).doc(k), { ...r, c: d.c || '-', k: t === 'posts' ? headKey(d, cfg) : a.includes('~') ? a : '', by: U.id, ts: SV() }]); n++; if (t === 'members' && r.photo) ops.push([fs.collection('pics').doc(k), { t: 'members', k: '', by: U.id, ts: SV() }, 1]); if (t === 'events') (r.photos || []).forEach(p => ops.push([fs.collection('pics').doc(p.k), { t: 'events', k: '', by: U.id, ts: SV() }, 1])); }
    try { for (const u of (await fs.collection('users').get()).docs) { const d = u.data(); if (u.id.includes('@') && d.uid && !d.old) { const { uid, v, ...r } = d; ops.push([fs.collection('users').doc(uid), { ...r, email: u.id, p: spread(d.role, PRES[d.role] || {}), k: '', mid: '', g: false }]); } } } catch { }
    for (let i = 0; i < ops.length; i += 400) { const b = fs.batch(); ops.slice(i, i + 400).forEach(([r, d, m]) => m ? b.set(r, d, { merge: true }) : b.set(r, d)); await b.commit(); } await mark.set({ n, uid: U.id, at: SV() }); if (n) Env.note = `بياناتك القديمة اتنقلت كلها (${n} سجل).`;
  }

  const Env = {
    mode: 'cloud', user: { role: 'member', c: '', k: '', p: {}, name: '' }, db, quiet: false, note: '',
    dl: { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: /\.html$/.test(filename) ? 'text/html' : '' })), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } },
    async start() {
      if (!window.FB?.apiKey || !window.firebase) { shell(`<p>${window.firebase ? 'البرنامج مرفوع، وناقص بيانات مشروع Firebase في ملف config.js.' : 'مفيش اتصال بالنت. افتح البرنامج تاني لما النت يرجع.'}</p>`); return new Promise(() => { }); }
      firebase.initializeApp(FB); auth = firebase.auth(); fs = firebase.firestore(); auth.languageCode = 'ar'; try { await fs.enablePersistence({ synchronizeTabs: true }); } catch { }
      fs.collection('pub').doc('site').onSnapshot(s => { pub = (s.exists && s.data()) || {}; }, () => { });
      return new Promise(ok => {
        let done = false, stop = null;
        auth.onAuthStateChanged(async u => {
          if (leaving) return; stop?.(); stop = null; if (signing) await signing; if (!u) { if (done) return location.reload(); return loginForm(); }
          if (!q('#vk')) shell('<p>بيفتح حسابك…</p>'); const boss = u.emailVerified && await isOwner(u.uid);
          stop = fs.collection('users').doc(u.uid).onSnapshot(META, async s => {
            if (s.metadata.hasPendingWrites || leaving) return; const d = s.exists ? s.data() : null; if (s.metadata.fromCache && !d && !boss) return;
            if (!boss && !d?.on) { if (done) { await wipe(); return location.reload(); } if (d) { shell(`<p>حسابك موقوف دلوقتي. كلّم الأمانة لو ده غلط.</p><button class="b" id="lb">خروج</button>`); return wire({ lb: () => auth.signOut().then(() => location.reload()) }); } let j; try { j = await fs.collection('joins').doc(u.uid).get(); } catch (x) { if (x.code === 'permission-denied') return oldRules(u); } return j?.exists ? (q('#wt') ? 0 : waiting(u)) : q('#jn') ? 0 : joinForm(u); }
            if (!boss && d.must && !done) return q('#n1') ? 0 : ownPw(u, d);
            const n = boss ? { role: 'gov', c: '', k: '', p: {}, g: true, name: d?.name || u.displayName || 'صاحب البرنامج', mid: d?.mid || '' } : { role: d.role, c: d.c || '', k: d.k || '', p: d.p || {}, g: !!d.g, name: d.name || '', mid: d.mid || '', sites: d.sites || [] };
            if (done) { if (['role', 'c', 'k', 'p', 'g', 'mid', 'sites'].some(k => JSON.stringify(n[k] || '') !== JSON.stringify(U[k] || ''))) { await wipe(); location.reload(); } return; }
            done = true; U = Env.user = { ...n, email: d?.phone || u.email, mail: u.email, boss, phone: d?.phone || '', pw: (u.providerData || []).some(x => x?.providerId === 'password') }; U.id = u.uid;
            if (boss) try { await migrate(); } catch { Env.note = 'نقل البيانات القديمة ماكملش. افتح البرنامج تاني والنت شغال.'; }
            const c = await kv('get', 'd'); if (c?.who === whoKey()) { Object.assign(last, c.last || {}); c.d.forEach(([t, l]) => cols[t] && (cols[t] = new Map(l))); } else { await kv('clear'); if (boss) kv('put', 'boss', u.uid); }
            el.remove(); listenAll(); const day = new Date().toLocaleDateString('en-CA'), up = {}; if (d) { if (d.seen !== day) up.seen = day; if (!fake(u.email) && d.email !== u.email.toLowerCase()) up.email = u.email.toLowerCase(); if (Object.keys(up).length) fs.collection('users').doc(u.uid).update(up).catch(() => { }); }
            // بعد استرجاع كلمة السر من الإيميل: الدخول بالموبايل يرجع يشتغل
            if (typed?.pw && U.phone) lock(U.phone, typed.pw).then(r => r.set({ e: u.email.toLowerCase() })).catch(() => { }); typed = null; ok();
          }, e => { if (done) return; if (e.code === 'permission-denied') return oldRules(u); shell(`<p>مقدرناش نوصل للسيرفر. اتأكد من النت.</p><button class="b" id="lb">جرّب تاني</button>`); wire({ lb: () => location.reload() }); });
        });
      });
    },
    async savePic(k, blob, a) { const u = await toUrl(blob), v = Date.now().toString(36), t = k.startsWith('ev') ? 'events' : 'members'; await go(fs.collection('pics').doc(k).set({ d: u, t, c: rt(a) || '-', k: String(a).includes('~') ? a : U.role === 'com' ? U.k : '', by: U.id, ts: SV() })); kv('put', 'pic:' + k, { v, u }); return 'p:' + v; },
    async pic(k, r) { const v = r.slice(2), h = await kv('get', 'pic:' + k); if (h?.v === v) return h.u; const s = await fs.collection('pics').doc(k).get(); if (!s.exists) return ''; const u = s.data().d; if (!/^data:image\/jpeg;base64,/.test(u)) return ''; kv('put', 'pic:' + k, { v, u }); return u; },
    // ملف كبير بيتقسم حتت عشان حدود قاعدة البيانات
    async saveFile(f, a, t) { const u = await toUrl(f.b), k = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), N = 700000, p = Math.ceil(u.length / N); for (let i = 0; i < p; i++) await fs.collection('pics').doc(`${k}_${i}`).set({ d: u.slice(i * N, i * N + N), t, c: rt(a) || '-', k: String(a).includes('~') ? a : '', by: U.id, ts: SV() }); return { k, n: String(f.n).slice(0, 120), t: f.t, s: f.b.size, p }; },
    async file(f) { let u = ''; for (let i = 0; i < f.p; i++) { const s = await fs.collection('pics').doc(`${f.k}_${i}`).get(); u += s.data().d; } if (!/^data:(image\/jpeg|application\/pdf);base64,/.test(u)) throw 0; return await (await fetch(u)).blob(); },
    log(x) { const b = fs.batch(); logTo(b, x); b.commit().catch(() => { }); },
    async logs() { const s = await fs.collection('log').orderBy('ts', 'desc').limit(150).get(); return s.docs.map(d => { const v = d.data({ serverTimestamps: 'estimate' }); return { ...v, at: v.ts?.toMillis?.() }; }); },
    users(f) { fs.collection('users').onSnapshot(s => f(s.docs.filter(d => !d.id.includes('@')).map(d => ({ ...d.data(), id: d.id })).sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'))), () => { }); },
    joins(f) { fs.collection('joins').onSnapshot(s => f(s.docs.map(d => ({ ...d.data({ serverTimestamps: 'estimate' }), id: d.id })).sort((a, b) => (a.ts?.toMillis?.() || 0) - (b.ts?.toMillis?.() || 0))), () => { }); },
    async dropJoin(id, okd) { const j = fs.collection('joins').doc(id); if (!okd) this.log('رفض طلب دخول'); await j.delete(); },
    async saveUser({ id, ...d }, pw) {
      const b = fs.batch(); if (pw) { const a = await mkAccount(d.phone, pw, d.email); id = a.uid; d = { ...d, email: a.e, must: true }; b.set(await lock(d.phone, pw), { e: a.e }); }
      b.set(fs.collection('users').doc(id), d, { merge: true }); logTo(b, `${d.on ? 'حفظ صلاحيات' : 'وقّف حساب'} ${d.name} (${RO[d.role]?.[0] || ''})`, d.c); await b.commit();
    },
    async resetPw(u, pw) { const { id, seen, old, fake: _, ...d } = u, a = await mkAccount(u.phone, pw, '', 2), b = fs.batch(); b.set(fs.collection('users').doc(a.uid), { ...d, email: a.e, must: true, on: true }); b.set(fs.collection('users').doc(id), { on: false, old: true }, { merge: true }); b.set(await lock(u.phone, pw), { e: a.e }); logTo(b, `عمل كلمة سر جديدة لحساب ${u.name}`, u.c); await b.commit(); },
    async mailPw(e) { try { await auth.sendPasswordResetEmail(e); } catch (x) { throw { msg: AUTH[x.code] || 'ما اتبعتش. جرّب تاني.' }; } },
    async changePw(old, n) { old = digits(old); n = digits(n); try { const k = auth.currentUser; await k.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(k.email, old)); await k.updatePassword(n); if (U.phone) { (await lock(U.phone, old)).delete().catch(() => { }); (await lock(U.phone, n)).set({ e: k.email.toLowerCase() }).catch(() => { }); } } catch (e) { throw { msg: AUTH[e.code] === WRONG ? 'كلمة السر الحالية غلط.' : AUTH[e.code] || 'ما اتغيّرتش. جرّب تاني.' }; } },
    needMail: () => fake(U.mail),
    async addMail(m, pw) { pw = digits(pw); try { const k = auth.currentUser; await k.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(k.email, pw)); await k.verifyBeforeUpdateEmail(m); if (U.phone) await (await lock(U.phone, pw)).set({ e: k.email.toLowerCase(), e2: m }); } catch (e) { throw { msg: AUTH[e.code] === WRONG ? 'كلمة السر غلط.' : AUTH[e.code] || 'ما اتبعتتش. جرّب تاني.' }; } },
    myTask: (id, p) => col('tasks').doc(id).update({ ...p, by: U.id, ts: SV() }),
    mySite: (id, p) => col('sites').doc(id).update({ ...p, by: U.id, ts: SV() }),
    pub: () => pub, savePub: v => fs.collection('pub').doc('site').set(v, { merge: true }),
    get links() { if (!U?.boss) return null; const h = location.hostname, r = location.pathname.split('/').filter(x => x && !x.includes('.'))[0] || h; return () => [...(h.endsWith('.github.io') ? [['ارفع التحديث', `https://github.com/${h.split('.')[0]}/${r}/upload/main`]] : []), ['صفحة القواعد', `https://console.firebase.google.com/project/${FB.projectId}/firestore/rules`]]; },
    async rules() { return (await (await fetch('rules.txt', { cache: 'no-store' })).text()).replaceAll('OWNER_EMAIL', auth.currentUser.email.toLowerCase()); },
    pushKey: () => 'PushManager' in window && pub.vapid, pushOn: () => { try { return localStorage.getItem('push') === U.id; } catch { return false; } },
    async push() {
      if (await Notification.requestPermission() !== 'granted') throw { msg: 'لازم توافق على الإشعارات من المتصفح.' }; const g = await navigator.serviceWorker.ready, k = Uint8Array.from(atob(pub.vapid.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), s = await g.pushManager.getSubscription() || await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
      await fs.collection('subs').doc(await hash(s.endpoint)).set({ uid: U.id, s: JSON.stringify(s), ts: SV() }); try { localStorage.setItem('push', U.id); } catch { }
    },
    async check() {
      const o = [], no = async f => { try { await f(); return false; } catch (e) { return e.code === 'permission-denied'; } }, yes = async f => { try { await f(); return true; } catch { return false; } }, z = col('tasks').doc('zz_check'), m = { c: '-', k: '', area: '-', del: true };
      o.push(['الاتصال بالسيرفر', await yes(() => fs.collection('config').doc('main').get({ source: 'server' })), 'اتأكد من النت']);
      o.push(['الحفظ', await yes(() => z.set({ ...m, by: U.id, ts: SV() })), 'انشر القواعد الجديدة']);
      o.push(['حفظ الصور والملفات', await yes(() => fs.collection('pics').doc('zz').set({ d: 'x', t: 'members', c: '-', k: '', by: U.id, ts: SV() })), 'انشر القواعد الجديدة']);
      o.push(['التوقيع باسم حد تاني ممنوع', await no(() => z.set({ ...m, by: 'x', ts: SV() })), 'القواعد المنشورة مش بتاعة البرنامج']);
      let l; try { l = (await fs.collection('log').limit(1).get()).docs[0]; } catch { } o.push(['سجل الحركات مابيتمسحش', l ? await no(() => l.ref.delete()) : false, l ? 'انشر القواعد الجديدة' : 'مفيش حركات لسه. احفظ أي حاجة وافحص تاني']);
      o.push(['أي مكان برّه البرنامج مقفول', await no(() => fs.collection('other').doc('x').set({ a: 1 })), 'القواعد المنشورة مفتوحة للكل. انشر القواعد الجديدة فورًا']); return o;
    },
    async logout() { try { await Promise.race([(async () => { const s = await (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription(); if (s) { await fs.collection('subs').doc(await hash(s.endpoint)).delete(); await s.unsubscribe(); } })(), new Promise(r => setTimeout(r, 4000))]); localStorage.removeItem('push'); } catch { } history.replaceState(null, '', location.pathname); await wipe(); await auth.signOut(); location.reload(); }
  };
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  return Env;
})();
