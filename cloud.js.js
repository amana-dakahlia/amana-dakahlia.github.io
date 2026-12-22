// طبقة السيرفر: دخول بالحسابات، وتخزين على Firestore، وشغل من غير نت
window.Env = (() => {
  const el = document.createElement('div'); el.id = 'login'; el.hidden = true;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMES = { members: 'عضو', posts: 'تكليف', units: 'وحدة أساسية', meetings: 'اجتماع', tasks: 'تكليف متابعة', events: 'نشاط', requests: 'طلب مواطن' };
  let fs, auth, U, last = 0, un = null, live = false, leaving = false;
  const stamp = new Map();
  const cols = {}, subs = {}; Object.keys(NAMES).forEach(k => { cols[k] = new Map(); subs[k] = []; });
  const SV = () => firebase.firestore.FieldValue.serverTimestamp();
  // سجل صغير بيتحفظ على الجهاز عشان نعرف سبب أي رجوع لشاشة الدخول
  const dbg = m => { try { const a = JSON.parse(localStorage.getItem('amana_dbg') || '[]'); a.push(new Date().toTimeString().slice(0, 8) + ' ' + m); localStorage.setItem('amana_dbg', JSON.stringify(a.slice(-30))); } catch { } };
  const dbgShow = () => { try { const a = JSON.parse(localStorage.getItem('amana_dbg') || '[]'); return a.length ? `<details style="margin-top:18px;opacity:.85;font-size:12px"><summary>تفاصيل فنية</summary><pre dir="ltr" style="white-space:pre-wrap;text-align:left;max-width:520px">${esc(a.join('\n'))}</pre></details>` : ''; } catch { return ''; } };
  addEventListener('error', e => dbg('ERR ' + (e.message || '') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => dbg('REJ ' + (e.reason?.code || e.reason?.message || e.reason)));

  // نسخة على الجهاز عشان مانقراش كل البيانات من السيرفر كل مرة
  const idb = new Promise(ok => { try { const r = indexedDB.open('amana', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
  const kv = async (m, k, v) => { const d = await idb; if (!d) return; return new Promise(ok => { const t = d.transaction('kv', m === 'get' ? 'readonly' : 'readwrite'), s = t.objectStore('kv'), r = m === 'get' ? s.get(k) : m === 'clear' ? s.clear() : s.put(v, k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(); }); };
  let saveT; const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => kv('put', 'd', { who: U.id + '|' + U.role + '|' + U.c, last, d: Object.entries(cols).map(([k, m]) => [k, [...m]]) }), 1200); };

  const wrap = (id, d) => ({ id, exists: d !== undefined, data: () => d, metadata: { fromCache: false } });
  const fire = k => { const docs = [...cols[k]].map(([id, d]) => wrap(id, d)); subs[k].forEach(f => f({ docs, metadata: { fromCache: !live } })); };
  const strip = d => { const { t, ts, by, c, ...r } = d; return r; };

  function apply(doc) {
    const d = doc.data({ serverTimestamps: 'estimate' }), i = doc.id.indexOf('_'), t = doc.id.slice(0, i), id = doc.id.slice(i + 1), ms = d.ts?.toMillis?.() || 0; if (!doc.metadata.hasPendingWrites && ms > last) last = ms;
    // عضو اتنقل لمركز تاني: بيتشال من جهاز المركز القديم، إلا لو رجعله بعدها
    if (t === 'x') { const [k, m] = d.ref.split('/'); if (U.role === 'center' && (stamp.get(d.ref) || 0) < ms) cols[k]?.delete(m); return k; }
    if (!cols[t]) return; stamp.set(t + '/' + id, ms); if (d.del) cols[t].delete(id); else cols[t].set(id, strip(d)); return t;
  }
  function listen(delta) {
    un?.(); let q = fs.collection('d'); if (U.role === 'center') q = q.where('c', '==', U.c); if (delta) q = q.where('ts', '>', firebase.firestore.Timestamp.fromMillis(last - 120000)); let first = true;
    un = q.onSnapshot(s => {
      const hit = new Set();
      if (!delta && first && !s.metadata.fromCache) { const have = new Set(s.docs.map(d => d.id)); for (const k in cols) for (const id of cols[k].keys()) if (!have.has(k + '_' + id)) { cols[k].delete(id); hit.add(k); } first = false; }
      s.docChanges().forEach(c => { if (c.type === 'removed') { if (U.role === 'center') { const i = c.doc.id.indexOf('_'), t = c.doc.id.slice(0, i); if (cols[t]?.delete(c.doc.id.slice(i + 1))) hit.add(t); } return; } const t = apply(c.doc); if (t) hit.add(t); });
      const was = live; if (!s.metadata.fromCache) live = true; (live && !was ? Object.keys(cols) : hit).forEach(fire); persist();
    }, e => { dbg('listen ERR ' + e.code); if (delta && e.code === 'failed-precondition') return listen(false); errs.forEach(f => f({ code: e.code === 'permission-denied' ? 'revoked' : e.code })); });
  }
  const errs = [];
  const digits = v => String(v ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const phoneOf = v => { const p = digits(v).replace(/[\s().-]/g, '').replace(/^(\+|00)?20(?=1\d{9}$)/, '0').replace(/^(?=1\d{9}$)/, '0'); return /^01[0125]\d{8}$/.test(p) ? p : ''; };
  const mailOf = (p, v) => `${p}${v > 1 ? '.' + v : ''}@phone.example.com`;
  // رقم نسخة الحساب بيزيد لما كلمة السر تتعمل من جديد
  const verDoc = async p => fs.collection('logins').doc(await hash('ph:' + p));
  const verOf = async p => { try { const s = await (await verDoc(p)).get(); return s.exists ? s.data().v : 1; } catch { return 1; } };
  async function mkAccount(p, pw, from) {
    const a = (firebase.apps.find(x => x.name === 'mk') || firebase.initializeApp(FB, 'mk')).auth();
    for (let v = from; v < from + 20; v++) try { const r = await a.createUserWithEmailAndPassword(mailOf(p, v), pw), uid = r.user.uid; await a.signOut(); return { id: mailOf(p, v), uid, v }; } catch (e) { if (e.code !== 'auth/email-already-in-use') throw { msg: AUTH[e.code] || 'الحساب ما اتعملش. جرّب تاني.' }; }
    throw { msg: 'الحساب ما اتعملش. جرّب تاني.' };
  }

  const rootOf = (t, d) => t === 'members' || t === 'units' ? d.center || '-' : t === 'posts' ? d.scope === 'unit' ? cols.units.get(d.area)?.center || '-' : d.area.split('~')[0] : d.area || '-';
  const hash = async n => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('amana:' + n)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const label = (t, d) => t === 'posts' ? `${d.name} (${d.title})` : d.name || d.title || '';
  const KEYS = { nid: 'الرقم القومي', phone: 'المحمول', name: 'الاسم', center: 'المركز', unit: 'الوحدة', status: 'الحالة', photo: 'الصورة', job: 'المهنة', fee: 'الرسوم', no: 'رقم العضوية', present: 'الحضور', decisions: 'القرارات', minutes: 'المحضر', owner: 'المسؤول', due: 'الميعاد', date: 'التاريخ', okC: 'توقيع أمين المركز' };
  function story(t, old, d) {
    const n = NAMES[t]; if (!d) return `حذف ${n}: ${label(t, old || {})}`; if (t === 'posts' && d.to && !old?.to) return `أنهى تكليف ${label(t, d)}`; if (!old) return `${t === 'posts' ? 'عيّن' : 'أضاف ' + n + ':'} ${label(t, d)}`;
    if (t === 'members' && old.status === 'pending' && d.status === 'active') return `اعتمد عضوية ${d.name} برقم ${d.no}`;
    const ch = [...new Set([...Object.keys(old), ...Object.keys(d)])].filter(k => k !== 'updated' && JSON.stringify(old[k] ?? '') !== JSON.stringify(d[k] ?? '')).map(k => KEYS[k]).filter(Boolean); return `عدّل ${n}: ${label(t, d)}${ch.length ? ` (${[...new Set(ch)].slice(0, 5).join('، ')})` : ''}`;
  }
  const logTo = (b, x, c) => b.set(fs.collection('log').doc(), { x: x.slice(0, 300), by: U.id, n: U.name || '', c: c || U.c || '', ts: SV() });
  // من غير نت الحفظ بيستنى على الجهاز ويتبعت لوحده
  const go = p => navigator.onLine === false ? (p.catch(() => { }), Promise.resolve()) : Promise.race([p, new Promise(r => setTimeout(r, 12000))]);

  async function put(t, id, data) {
    const old = cols[t].get(id), b = fs.batch(), ref = fs.collection('d').doc(t + '_' + id), c = rootOf(t, data || old || {}), oc = old && rootOf(t, old), m = { t, c, by: U.id, ts: SV() };
    b.set(ref, data ? { ...data, ...m } : { ...m, del: true });
    if (old && oc !== c) b.set(fs.collection('d').doc(`x_${t}-${id}-${oc}`), { t: 'x', ref: t + '/' + id, c: oc, to: c, by: U.id, ts: SV() });
    if (t === 'members') {
      const n = data?.nid || '', o = old?.nid || '';
      if (n && (n !== o || oc !== c)) { const r = fs.collection('nids').doc(await hash(n)); if (n !== o) { let s; try { s = await r.get(); } catch { } if (s?.exists && s.data().m !== id) throw { code: 'dup_nid' }; } b.set(r, { m: id, c }); }
      if (o && o !== n) b.delete(fs.collection('nids').doc(await hash(o)));
      if (!data && old?.photo?.startsWith('p:')) setTimeout(() => { if (!cols.members.has(id)) fs.collection('pics').doc(id).delete().catch(() => { }); }, 15000);
    }
    // الصور بتتنقل مع صاحبها للمركز الجديد
    if (old && data && oc !== c) for (const k of t === 'members' && data.photo ? [id] : t === 'events' ? (old.photos || []).map(p => p.k) : []) b.set(fs.collection('pics').doc(k), { c, by: U.id, ts: SV() }, { merge: true });
    if (!Env.quiet) logTo(b, story(t, old, data), c);
    // لو السيرفر رفض، الشاشة ترجع زي ما كانت
    return go(b.commit().catch(e => { old ? cols[t].set(id, old) : cols[t].delete(id); fire(t); throw e; }));
  }
  const db = {
    doc(p) {
      const [t, ...r] = p.split('/'), id = r.join('/'); if (t === 'config') { const d = fs.collection('config').doc(id); return { set: v => { const b = fs.batch(); b.set(d, v); logTo(b, 'عدّل إعداد الهيكل'); return go(b.commit()); }, onSnapshot: (f, e) => d.onSnapshot(s => f({ id, exists: s.exists, data: () => s.data(), metadata: { fromCache: s.metadata.fromCache } }), e) }; }
      return { set: v => put(t, id, v), delete: () => put(t, id, null) };
    },
    collection: k => ({ onSnapshot(f, e) { subs[k].push(f); errs.push(e); f({ docs: [...cols[k]].map(([id, d]) => wrap(id, d)), metadata: { fromCache: !live } }); } })
  };

  // ———— شاشة الدخول
  const WRONG = 'الرقم أو كلمة السر غلط.', AUTH = { 'auth/invalid-credential': WRONG, 'auth/invalid-login-credentials': WRONG, 'auth/wrong-password': WRONG, 'auth/user-not-found': WRONG, 'auth/invalid-email': 'الإيميل مش مكتوب صح.', 'auth/too-many-requests': 'محاولات كتير. استنى شوية وجرّب تاني.', 'auth/network-request-failed': 'مفيش نت. اتأكد من الاتصال.', 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/unauthorized-domain': 'اللينك ده لسه مش متضاف في إعدادات Firebase (Authorized domains).', 'auth/operation-not-allowed': 'الدخول بكلمة سر لسه مش متشغّل في Firebase (Email/Password).', 'auth/weak-password': 'كلمة السر ضعيفة.' };
  const shell = h => { el.innerHTML = `<div><img src="logo.png" alt="حزب المؤتمر"><h1>أمانة الدقهلية</h1>${h}</div>`; el.hidden = false; if (!el.isConnected) document.body.append(el); };
  function loginForm() {
    shell(`<form id="lf" style="display:grid;gap:12px"><label><span>رقم الموبايل</span><input id="le" type="text" inputmode="tel" autocomplete="username" dir="ltr" style="text-align:right" placeholder="01xxxxxxxxx"></label><label><span>كلمة السر</span><input id="lp" type="password" autocomplete="current-password" dir="ltr" style="text-align:right"></label><button class="b"><b>ادخل</b></button></form><p id="lm" role="alert" class="acc" style="min-height:1.6em"></p><button class="b o" id="lg">ادخل بحساب جوجل</button><button class="b o" id="lr" style="border:0">نسيت كلمة السر</button>${dbgShow()}`);
    const q = x => el.querySelector(x), say = t => q('#lm').textContent = t, fail = e => say(AUTH[e.code] ?? 'ماقدرناش ندخّلك. جرّب تاني.');
    q('#lg').onclick = async () => { say(''); const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); try { dbg('popup start'); await auth.signInWithPopup(p); dbg('popup ok'); } catch (e) { dbg('popup ERR ' + e.code); if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') say('المتصفح مانع نافذة جوجل. ادخل بإيميلك بدلها: اكتب الإيميل في خانة الموبايل، واختار كلمة سر 8 حروف أو أرقام على الأقل، ودوس ادخل.'); else fail(e); } };
    q('#lf').onsubmit = async e => {
      e.preventDefault(); say(''); const t = q('#le').value.trim(), p = phoneOf(t), pw = digits(q('#lp').value); if (!p && !t.includes('@')) return say('اكتب رقم الموبايل 11 رقم.'); if (!pw) return say('اكتب كلمة السر.');
      const b = q('#lf button'); b.disabled = true; try { await auth.signInWithEmailAndPassword(p ? mailOf(p, await verOf(p)) : t, pw); } catch (x) {
        if (!p && pw.length >= 8 && AUTH[x.code] === WRONG) try { const r = await auth.createUserWithEmailAndPassword(t, pw); await r.user.sendEmailVerification(); return; } catch (y) { if (y.code === 'auth/email-already-in-use') { try { await auth.sendPasswordResetEmail(t); } catch { } say('الإيميل ده متسجل من قبل. بعتنالك رسالة عليه فيها رابط تختار منه كلمة السر (بص في Spam كمان)، وبعدين ادخل هنا بالإيميل وكلمة السر الجديدة.'); b.disabled = false; return; } fail(y); b.disabled = false; return; }
        fail(x); b.disabled = false; }
    };
    q('#lr').onclick = async () => { const m = q('#le').value.trim(); if (!m.includes('@')) return say('كلّم مسئول الأمانة يعملك كلمة سر جديدة في دقيقة.'); try { await auth.sendPasswordResetEmail(m); } catch (e) { if (e.code !== 'auth/user-not-found') return fail(e); } say('لو الإيميل متسجل، هتوصلك رسالة تغيّر منها كلمة السر.'); };
  }
  // أول دخول بكلمة سر مؤقتة: لازم يختار واحدة بتاعته
  function ownPw(em, d) {
    shell(`<p>أهلًا ${esc(d.name)}. اختار كلمة سر بتاعتك بدل المؤقتة.</p><form id="nf" style="display:grid;gap:12px"><label><span>كلمة السر الجديدة (8 على الأقل)</span><input id="n1" type="password" autocomplete="new-password" dir="ltr" style="text-align:right"></label><label><span>اكتبها تاني</span><input id="n2" type="password" autocomplete="new-password" dir="ltr" style="text-align:right"></label><button class="b"><b>احفظ وادخل</b></button></form><p id="lm" role="alert" class="acc"></p>`);
    const q = x => el.querySelector(x), say = t => q('#lm').textContent = t; q('#nf').onsubmit = async e => {
      e.preventDefault(); const a = digits(q('#n1').value), b = digits(q('#n2').value); if (a.length < 8) return say('لازم 8 حروف أو أرقام على الأقل.'); if (a !== b) return say('الاتنين مش زي بعض.'); const k = q('#nf button'); k.disabled = true;
      try { await auth.currentUser.updatePassword(a); await fs.collection('users').doc(em).update({ must: false }); } catch (x) { if (x.code === 'auth/requires-recent-login') return auth.signOut(); k.disabled = false; say(AUTH[x.code] || 'ما اتحفظتش. جرّب تاني.'); }
    };
  }
  // حساب بإيميل وكلمة سر: لازم يأكد الإيميل الأول من الرسالة اللي وصلته
  async function verify(u) {
    try { await u.reload(); } catch { } if (u.emailVerified) { try { await u.getIdToken(true); } catch { } return location.reload(); }
    shell(`<p>بعتنا رسالة على <b dir="ltr">${esc(u.email)}</b>. افتح الإيميل (وبص في Spam كمان)، ودوس على الرابط اللي فيها، وبعدين ارجع هنا ودوس «أكدت».</p><div style="display:grid;gap:10px"><button class="b" id="vk"><b>أكدت، ادخل</b></button><button class="b o" id="vs">ابعت الرسالة تاني</button><button class="b o" id="vo" style="border:0">خروج</button></div><p id="lm" role="alert" class="acc"></p>`);
    const q = x => el.querySelector(x), say = t => q('#lm').textContent = t;
    q('#vk').onclick = async () => { try { await u.reload(); } catch { } if (!u.emailVerified) return say('لسه الإيميل ما اتأكدش. دوس على الرابط اللي في الرسالة الأول.'); try { await u.getIdToken(true); } catch { } location.reload(); };
    q('#vs').onclick = async () => { try { await u.sendEmailVerification(); say('اتبعتت تاني.'); } catch (e) { say(AUTH[e.code] || 'ما اتبعتتش. استنى دقيقة وجرّب تاني.'); } };
    q('#vo').onclick = () => auth.signOut().then(() => location.reload());
  }
  const wipe = async () => { dbg('wipe'); leaving = true; un?.(); clearTimeout(saveT); await kv('clear'); for (const k in cols) cols[k].clear(); try { await fs.terminate(); await fs.clearPersistence(); } catch { } };

  const isBoss = async em => { try { await fs.collection('log').limit(1).get({ source: 'server' }); kv('put', 'boss', em); return true; } catch (e) { dbg('isBoss ERR ' + e.code); return e.code !== 'permission-denied' && (await kv('get', 'boss')) === em; } };

  const Env = {
    mode: 'cloud', user: { role: 'view', c: '', name: '' }, db, quiet: false,
    dl: { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: /\.html$/.test(filename) ? 'text/html' : '' })), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } },
    async start() {
      if (!window.FB?.apiKey || !window.firebase) { shell(`<p>${window.firebase ? 'البرنامج مرفوع، وناقص بيانات مشروع Firebase في ملف config.js.' : 'مفيش اتصال بالنت. افتح البرنامج تاني لما النت يرجع.'}</p>`); return new Promise(() => { }); }
      firebase.initializeApp(FB); auth = firebase.auth(); fs = firebase.firestore(); try { await fs.enablePersistence({ synchronizeTabs: true }); } catch { }
      return new Promise(ok => {
        let done = false, stop = null;
        auth.onAuthStateChanged(u => {
          dbg('auth ' + (u ? u.email + ' verified=' + u.emailVerified : 'NULL') + ' done=' + done + ' leaving=' + leaving); if (leaving) return; stop?.(); stop = null; if (!u) { if (done) return location.reload(); return loginForm(); }
          const em = u.email.toLowerCase(); shell('<p>بيفتح حسابك…</p>');
          if (!u.emailVerified && !em.endsWith('@phone.example.com')) return verify(u);
          stop = fs.collection('users').doc(em).onSnapshot(async s => {
            if (s.metadata.hasPendingWrites) return; const d = s.exists ? s.data() : null, boss = !d?.on && u.emailVerified && await isBoss(em); dbg('userdoc exists=' + s.exists + ' on=' + d?.on + ' boss=' + boss + ' cache=' + s.metadata.fromCache + ' done=' + done); if (s.metadata.fromCache && !d && !boss) return;
            if (!boss && d?.on && d.must && !done) return ownPw(em, d); const n = boss ? { role: 'admin', c: '', name: d?.name || u.displayName || '' } : d?.on ? { role: d.role, c: d.c || '', name: d.name || '' } : null;
            if (leaving) return; if (!n) { stop?.(); await wipe(); if (done) return location.reload(); shell(`<p>حسابك لسه مش متضاف في البرنامج. ابعت الإيميل ده لمسئول الأمانة يضيفه:</p><p dir="ltr"><b>${esc(em)}</b></p><button class="b" id="lo">ادخل بحساب تاني</button>${dbgShow()}`); el.querySelector('#lo').onclick = () => auth.signOut().then(() => location.reload()); return; }
            if (done) { if (n.role !== U.role || n.c !== U.c) { await wipe(); location.reload(); } return; }
            done = true; U = Env.user = { ...n, email: d?.phone || em, pw: (u.providerData || []).some(x => x?.providerId === 'password') }; U.id = em;
            const k = await kv('get', 'd'); if (k?.who === em + '|' + U.role + '|' + U.c) { last = k.last || 0; k.d.forEach(([t, l]) => cols[t] && (cols[t] = new Map(l))); } else await kv('clear');
            el.remove(); listen(last > 0); const day = new Date().toLocaleDateString('en-CA'); if (d && d.seen !== day) fs.collection('users').doc(em).update({ seen: day }).catch(() => { }); ok();
          }, e => { dbg('userdoc ERR ' + e.code); if (done) return; shell(`<p>${e.code === 'permission-denied' ? 'قواعد الأمان لسه مش منشورة على السيرفر، أو حسابك اتقفل.' : 'مقدرناش نوصل للسيرفر. اتأكد من النت.'}</p><button class="b" id="lo">جرّب تاني</button>`); el.querySelector('#lo').onclick = () => location.reload(); });
        });
      });
    },
    async savePic(k, blob, c) { const u = await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(blob); }), v = Date.now().toString(36); await go(fs.collection('pics').doc(k).set({ d: u, c: c || '-', by: U.id, ts: SV() })); kv('put', 'pic:' + k, { v, u }); return 'p:' + v; },
    async pic(k, r) { const v = r.slice(2), h = await kv('get', 'pic:' + k); if (h?.v === v) return h.u; const s = await fs.collection('pics').doc(k).get(); if (!s.exists) return ''; const u = s.data().d; if (!/^data:image\/jpeg;base64,/.test(u)) return ''; kv('put', 'pic:' + k, { v, u }); return u; },
    log(x) { const b = fs.batch(); logTo(b, x); b.commit().catch(() => { }); },
    async logs() { const s = await fs.collection('log').orderBy('ts', 'desc').limit(150).get(); return s.docs.map(d => { const v = d.data({ serverTimestamps: 'estimate' }); return { ...v, at: v.ts?.toMillis?.() }; }); },
    users(f) { fs.collection('users').onSnapshot(s => f(s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'))), () => { }); },
    async saveUser({ id, ...d }, pw) {
      const b = fs.batch(); if (pw) { const p = d.phone, from = await verOf(p), a = await mkAccount(p, pw, from); id = a.id; d = { ...d, uid: a.uid, v: a.v, must: true }; if (a.v > 1) b.set(await verDoc(p), { v: a.v }); }
      b.set(fs.collection('users').doc(id), d, { merge: true }); logTo(b, `${d.on ? 'حفظ' : 'وقّف'} حساب ${d.name} (${d.role === 'admin' ? 'إدارة' : d.role === 'view' ? 'اطلاع' : 'أمين مركز'})`, d.c); await b.commit();
    },
    async resetPw(u, pw) {
      const { id, seen, old, ...d } = u, a = await mkAccount(u.phone, pw, (u.v || 1) + 1), b = fs.batch();
      b.set(fs.collection('users').doc(a.id), { ...d, uid: a.uid, v: a.v, must: true, on: true }); b.set(fs.collection('users').doc(id), { on: false, old: true }, { merge: true }); b.set(await verDoc(u.phone), { v: a.v }); logTo(b, `عمل كلمة سر جديدة لحساب ${u.name}`, u.c); await b.commit();
    },
    async changePw(old, n) { try { const k = auth.currentUser; await k.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(k.email, digits(old))); await k.updatePassword(digits(n)); } catch (e) { throw { msg: AUTH[e.code] === WRONG ? 'كلمة السر الحالية غلط.' : AUTH[e.code] || 'ما اتغيّرتش. جرّب تاني.' }; } },
    async check() {
      const o = [], no = async f => { try { await f(); return false; } catch (e) { return e.code === 'permission-denied'; } }, yes = async f => { try { await f(); return true; } catch { return false; } }, z = fs.collection('d').doc('zz_check');
      o.push(['الاتصال بالسيرفر', await yes(() => fs.collection('config').doc('main').get({ source: 'server' })), 'اتأكد من النت']);
      o.push(['الحفظ', await yes(() => z.set({ t: 'zz', c: '-', by: U.id, ts: SV(), del: true })), 'انشر ملف firestore.rules']);
      o.push(['حفظ الصور', await yes(() => fs.collection('pics').doc('zz').set({ d: 'x', c: '-', by: U.id, ts: SV() })), 'انشر ملف firestore.rules']);
      o.push(['التوقيع باسم حد تاني ممنوع', await no(() => z.set({ t: 'zz', c: '-', by: 'x@x', ts: SV(), del: true })), 'القواعد المنشورة مش بتاعة البرنامج. انشر firestore.rules']);
      let l; try { l = (await fs.collection('log').limit(1).get()).docs[0]; } catch { } o.push(['سجل الحركات مابيتمسحش', l ? await no(() => l.ref.delete()) : false, l ? 'انشر firestore.rules' : 'مفيش حركات لسه. احفظ أي حاجة وافحص تاني']);
      o.push(['أي مكان برّه البرنامج مقفول', await no(() => fs.collection('other').doc('x').set({ a: 1 })), 'القواعد المنشورة مفتوحة للكل. انشر firestore.rules فورًا']); return o;
    },
    async logout() { history.replaceState(null, '', location.pathname); await wipe(); await auth.signOut(); location.reload(); }
  };
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  return Env;
})();
