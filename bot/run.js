// بينشر قواعد Firebase ويبعت إشعارات الموبايل. من غير أي مكتبات برّه
// سجل التشغيل على GitHub مفتوح للناس، فممنوع يتطبع فيه أي اسم أو رقم أو إيميل
const C = require('crypto'), fs = require('fs');
const say = (t, k = 'notice') => { console.log(`::${k}::${t}`); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n\n'); };
const b64 = b => Buffer.from(b).toString('base64url'), un = s => Buffer.from(s, 'base64url');
let K, P, H;

async function api(url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: H, body: body && JSON.stringify(body) }); if (r.status === 404 && method === 'GET') return null;
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return r.status === 204 ? {} : r.json();
}
async function connect() {
  const raw = (process.env.FIREBASE_KEY || '').trim(); if (!raw) return say('مفتاح Firebase لسه مش متضاف. الموقع بيتحدّث عادي، والقواعد بتتنسخ بإيدك من صفحة الإعدادات.'), false;
  try { K = JSON.parse(raw); if (!K.private_key || !K.client_email) throw 0; } catch { throw new Error('مفتاح Firebase مش كامل. افتح الملف، انسخ كل اللي فيه من أول { لحد }، والصقه تاني.'); }
  P = K.project_id; const mine = (fs.readFileSync('config.js', 'utf8').match(/projectId["']?\s*:\s*["']([^"']+)/) || [])[1]; if (P !== mine) throw new Error('المفتاح ده بتاع مشروع Firebase تاني. نزّل المفتاح من مشروع البرنامج نفسه.');
  const t = Math.floor(Date.now() / 1000), uri = 'https://oauth2.googleapis.com/token', j = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({ iss: K.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/firebase', aud: uri, iat: t, exp: t + 3000 }))}`;
  const r = await fetch(uri, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${j}.${C.sign('RSA-SHA256', Buffer.from(j), K.private_key).toString('base64url')}` });
  if (!r.ok) throw new Error('جوجل رفض المفتاح. نزّل مفتاح جديد وحطه مكانه.'); H = { authorization: 'Bearer ' + (await r.json()).access_token, 'content-type': 'application/json' }; return true;
}

// ———— Firestore
const DB = () => `https://firestore.googleapis.com/v1/projects/${P}/databases/(default)/documents`;
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'mapValue' in v ? obj(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : 'timestampValue' in v ? v.timestampValue : null, obj = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dec(v)]));
const enc = v => typeof v === 'string' ? { stringValue: v } : typeof v === 'number' ? { integerValue: String(Math.round(v)) } : typeof v === 'boolean' ? { booleanValue: v } : { mapValue: { fields: Object.fromEntries(Object.entries(v || {}).map(([k, x]) => [k, enc(x)])) } };
const doc = d => ({ id: d.name.split('/').pop(), path: d.name.split('/documents/')[1], ...obj(d.fields) });
const get = async p => { const d = await api(`${DB()}/${p}`); return d && doc(d); };
const put = (p, o) => api(`${DB()}/${p}?${Object.keys(o).map(k => 'updateMask.fieldPaths=' + k).join('&')}`, 'PATCH', { fields: enc(o).mapValue.fields });
const all = async (parent, id, wh = []) => (await api(`${DB()}${parent ? '/' + parent : ''}:runQuery`, 'POST', { structuredQuery: { from: [{ collectionId: id }], ...(wh.length ? { where: { compositeFilter: { op: 'AND', filters: wh.map(([f, op, v]) => ({ fieldFilter: { field: { fieldPath: f }, op, value: Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : enc(v) } })) } } } : {}) } })).filter(x => x.document).map(x => doc(x.document)).filter(x => !x.del);

// ———— القواعد
async function rules() {
  const src = fs.readFileSync('rules.txt', 'utf8'), h = C.createHash('sha256').update(src).digest('hex'), st = await get('sys/rules'); if (st?.h === h) return;
  const R = 'https://firebaserules.googleapis.com/v1', rel = await api(`${R}/projects/${P}/releases/cloud.firestore`), old = rel && (await api(`${R}/${rel.rulesetName}`)).source.files.map(f => f.content).join('\n'), own = old && (old.match(/==\s*'([^'\s]+@[^'\s]+)'/) || [])[1];
  if (!own) throw new Error('ماعرفناش صاحب البرنامج من القواعد الحالية. انسخ القواعد مرة واحدة بإيدك من صفحة الإعدادات، وبعدها كله تلقائي.');
  const rs = await api(`${R}/projects/${P}/rulesets`, 'POST', { source: { files: [{ name: 'firestore.rules', content: src.replaceAll('OWNER_EMAIL', own) }] } }), name = `projects/${P}/releases/cloud.firestore`;
  await api(`${R}/${name}`, 'PATCH', { release: { name, rulesetName: rs.name } }); await put('sys/rules', { h, at: new Date().toISOString() }); say('القواعد الجديدة اتنشرت.');
  // فهرس بيقلل القراءات، ولو ما اتعملش البرنامج شغال عادي
  try { await api(`https://firestore.googleapis.com/v1/projects/${P}/databases/(default)/collectionGroups/i/indexes`, 'POST', { queryScope: 'COLLECTION', fields: [{ fieldPath: 'c', order: 'ASCENDING' }, { fieldPath: 'ts', order: 'ASCENDING' }] }); } catch { }
}

// ———— الإشعارات (RFC 8291 و RFC 8292)
const pkcs = (d, pub) => C.createPrivateKey({ key: { kty: 'EC', crv: 'P-256', d, x: b64(un(pub).subarray(1, 33)), y: b64(un(pub).subarray(33)) }, format: 'jwk' });
function seal(text, p256dh, auth, salt = C.randomBytes(16), e = C.createECDH('prime256v1'), made = false) {
  if (!made) e.generateKeys(); const pk = e.getPublicKey(), hk = (s, k, i, n) => Buffer.from(C.hkdfSync('sha256', k, s, i, n));
  const ikm = hk(un(auth), e.computeSecret(un(p256dh)), Buffer.concat([Buffer.from('WebPush: info\0'), un(p256dh), pk]), 32), c = C.createCipheriv('aes-128-gcm', hk(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), hk(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12)), rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([pk.length]), pk, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
async function send(sub, msg, v) {
  const u = new URL(sub.endpoint), j = `${b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))}.${b64(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: process.env.SITE || 'https://amana-dakahlia.github.io/' }))}`, s = C.sign('sha256', Buffer.from(j), { key: pkcs(v.d, v.pub), dsaEncoding: 'ieee-p1363' });
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { ttl: '43200', 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', authorization: `vapid t=${j}.${b64(s)}, k=${v.pub}` }, body: seal(JSON.stringify(msg), sub.keys.p256dh, sub.keys.auth) }); return r.status;
}
const root = a => String(a || '').split('~')[0];
async function notify() {
  let v = await get('sys/vapid'); if (!v) { const e = C.createECDH('prime256v1'); e.generateKeys(); v = { d: b64(e.getPrivateKey()), pub: b64(e.getPublicKey()) }; await put('sys/vapid', v); }
  if ((await get('pub/site'))?.vapid !== v.pub) await put('pub/site', { vapid: v.pub });
  const now = new Date(), cai = d => d.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), hr = +now.toLocaleString('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', hour12: false }), today = cai(now), tom = cai(new Date(+now + 864e5)); if (hr < 8 || hr > 21) return;
  const S = await all('', 'subs'); if (!S.length) return; const U = {}, boss = (await get('own/mig'))?.uid; for (const id of new Set(S.map(s => s.uid))) { const u = await get('users/' + id); if (id === boss) U[id] = { ...u, id, role: 'gov', g: true }; else if (u?.on) U[id] = { ...u, id }; }
  const st = (await get('sys/sent')) || {}, sent = JSON.parse(st.k || '{}'), fresh = !st.k, L = [], us = Object.values(U), tm = t => { const [h, m] = String(t).split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'ص' : 'م'}`; };
  // مين يوصله: صاحب الشأن، والمسؤول عن الأمانة نفسها
  const lead = (u, a) => (u.role === 'center' && root(a) === u.c) || (u.role === 'com' && a === u.k) || (u.role === 'gov' && root(a) === 'gov');
  for (const m of await all('x/meetings', 'i', [['date', 'IN', [today, tom]]])) { const d = m.date === today; if (!d && hr < 17) continue; if (d && m.time && +m.time.split(':')[0] < hr) continue; L.push({ k: `m${d ? 0 : 1}:${m.id}:${m.date}:${m.time || ''}`, to: us.filter(u => (u.mid && (m.invited || []).includes(u.mid)) || lead(u, m.area)), t: `اجتماع ${d ? 'النهارده' : 'بكرة'}${m.time ? ' الساعة ' + tm(m.time) : ''}`, b: [m.title, m.place].filter(Boolean).join('، '), u: '#news' }); }
  for (const t of await all('x/tasks', 'i', [['status', 'IN', ['new', 'doing']]])) { if (!t.due || t.due > tom) continue; const w = t.due < today ? 'late' : t.due === today ? 'today' : 'tom'; L.push({ k: `t:${t.id}:${t.due}:${w}`, to: us.filter(u => (u.mid && t.owner === u.mid) || (w === 'late' && lead(u, t.area))), t: { late: 'تكليف متأخر', today: 'تكليف آخر ميعاده النهارده', tom: 'تكليف آخر ميعاده بكرة' }[w], b: t.title, u: '#news' }); }
  for (const j of await all('', 'joins')) L.push({ k: 'j:' + j.id, to: us.filter(u => u.role === 'gov' || u.g), t: 'طلب دخول جديد', b: 'فيه حد مستني موافقتك على البرنامج.', u: '#users' });
  for (const n of await all('x/news', 'i', [['at', 'GREATER_THAN', +now - 864e5]])) L.push({ k: 'n:' + n.id, to: us.filter(u => u.id !== n.by && (n.to === 'all' || [u.c, u.k].includes(n.to))), t: n.title, b: String(n.body || '').slice(0, 300), u: '#news' });
  let ok = 0; for (const l of L) { if (sent[l.k]) continue; sent[l.k] = +now; if (fresh && l.k.startsWith('t:') && l.k.endsWith('late')) continue; for (const u of l.to) for (const s of S.filter(x => x.uid === u.id && !x.dead)) { let c = 0; try { c = await send(JSON.parse(s.s), { t: l.t, b: l.b, u: l.u, k: l.k }, v); } catch { } if (c === 404 || c === 410) { s.dead = 1; await api(`${DB()}/subs/${s.id}`, 'DELETE').catch(() => { }); } else if (c >= 200 && c < 300) ok++; } }
  for (const k in sent) if (+now - sent[k] > 30 * 864e5) delete sent[k]; await put('sys/sent', { k: JSON.stringify(sent) }); if (ok) console.log(`اتبعت ${ok} إشعار`);
}
module.exports = { seal, un, b64, pkcs };
if (require.main === module) (async () => { if (!await connect()) return; await rules(); if (process.argv[2] !== 'rules') await notify(); })().catch(e => { say(/^HTTP|fetch/.test(e.message) ? `الخدمة ردّت بخطأ (${e.message}). هيجرّب تاني لوحده.` : e.message, 'error'); process.exitCode = 1; });
