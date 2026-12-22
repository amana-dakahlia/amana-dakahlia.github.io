// قراءة وكتابة ملفات إكسيل من غير مكتبات خارجية
const XL = (() => {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const x = v => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const col = i => { let s = ''; for (i++; i; i = (i - 1) / 26 | 0) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };

  function zip(files) {
    const parts = [], dir = []; let at = 0;
    const head = (sig, a) => { const v = new DataView(new ArrayBuffer(a.reduce((s, [n]) => s + n, 4))); v.setUint32(0, sig, true); let o = 4; for (const [n, val] of a) { n === 2 ? v.setUint16(o, val, true) : v.setUint32(o, val, true); o += n; } return new Uint8Array(v.buffer); };
    for (const [name, text] of files) {
      const n = enc.encode(name), d = enc.encode(text), c = crc(d);
      const h = head(0x04034b50, [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x5a21], [4, c], [4, d.length], [4, d.length], [2, n.length], [2, 0]]);
      dir.push(head(0x02014b50, [[2, 20], [2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x5a21], [4, c], [4, d.length], [4, d.length], [2, n.length], [2, 0], [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), n);
      parts.push(h, n, d); at += h.length + n.length + d.length;
    }
    const size = dir.reduce((s, p) => s + p.length, 0);
    return new Blob([...parts, ...dir, head(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])]);
  }

  // sheets: [{name, rows:[[...]], widths:[..]}] وأول صف هو العناوين
  function write(sheets) {
    const used = new Set();
    const names = sheets.map(s => { let n = s.name.replace(/[\\/?*[\]:']/g, ' ').slice(0, 28), k = n, i = 2; while (used.has(k)) k = n + ' ' + i++; used.add(k); return k; });
    const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', h = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const files = [
      ['[Content_Types].xml', `${h}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${h}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${h}<workbook ${ns} xmlns:r="${rel}"><sheets>${names.map((n, i) => `<sheet name="${x(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${h}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', `${h}<styleSheet ${ns}><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF243090"/></patternFill></fill></fills><borders count="2"><border/><border><left/><right/><top/><bottom style="thin"><color rgb="FFD0D3E8"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf numFmtId="49" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center" wrapText="1"/></xf><xf fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf></cellXfs></styleSheet>`]
    ];
    sheets.forEach((s, i) => {
      const w = s.rows[0].map((_, c) => Math.min(46, Math.max(9, ...s.rows.slice(0, 300).map(r => String(r[c] ?? '').length + 4))));
      const last = col(s.rows[0].length - 1) + s.rows.length;
      files.push([`xl/worksheets/sheet${i + 1}.xml`, `${h}<worksheet ${ns}><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((v, c) => `<col min="${c + 1}" max="${c + 1}" width="${v}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, c) => { const a = `r="${col(c)}${ri + 1}" s="${ri ? 1 : 2}"`; return v === '' || v == null ? `<c ${a}/>` : typeof v === 'number' ? `<c ${a.replace('s="1"', 's="0"')}><v>${v}</v></c>` : `<c ${a} t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData>${s.rows.length > 1 ? `<autoFilter ref="A1:${last}"/>` : ''}</worksheet>`]);
    });
    return zip(files);
  }

  async function unzip(buf) {
    const v = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw Error('not-xlsx');
    const out = {}; let p = v.getUint32(e + 16, true);
    for (let n = v.getUint16(e + 10, true); n--;) {
      const m = v.getUint16(p + 10, true), cs = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), el = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
      const name = dec.decode(u.subarray(p + 46, p + 46 + nl)), st = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), raw = u.subarray(st, st + cs);
      out[name] = async () => m ? new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(raw);
      p += 46 + nl + el + cl;
    }
    return out;
  }
  const els = (d, t) => [...d.getElementsByTagNameNS('*', t)];
  const txt = n => els(n, 't').filter(t => !t.closest || t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');

  // بيرجّع صفوف أول شيت كمصفوفات
  async function read(file) {
    if (/\.(csv|txt)$/i.test(file.name)) {
      const s = (await file.text()).replace(/^\ufeff/, ''), first = s.split('\n')[0], sep = ['\t', ';', ','].find(c => first.includes(c)) || ',', rows = [[]]; let q = false, c = '';
      for (let i = 0; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === sep) { rows.at(-1).push(c); c = ''; } else if (ch === '\n') { rows.at(-1).push(c.replace(/\r$/, '')); c = ''; rows.push([]); } else c += ch; }
      rows.at(-1).push(c); return rows.filter(r => r.some(v => v.trim()));
    }
    const z = await unzip(await file.arrayBuffer()), parse = t => new DOMParser().parseFromString(t, 'application/xml');
    const ss = z['xl/sharedStrings.xml'] ? els(parse(await z['xl/sharedStrings.xml']()), 'si').map(txt) : [];
    const wb = parse(await z['xl/workbook.xml']()), rels = parse(await z['xl/_rels/workbook.xml.rels']());
    const sh = els(wb, 'sheet')[0], id = sh.getAttribute('r:id'), r = els(rels, 'Relationship').find(n => n.getAttribute('Id') === id), tg = r.getAttribute('Target').replace(/^\//, '');
    const d = parse(await z[tg.startsWith('xl/') ? tg : 'xl/' + tg]());
    return els(d, 'row').map(row => {
      const out = [];
      els(row, 'c').forEach((c, k) => {
        const ref = (c.getAttribute('r') || '').replace(/\d/g, ''), i = ref ? [...ref].reduce((a, l) => a * 26 + l.charCodeAt(0) - 64, 0) - 1 : k, t = c.getAttribute('t'), v = els(c, 'v')[0]?.textContent ?? '';
        out[i] = t === 's' ? ss[+v] ?? '' : t === 'inlineStr' ? txt(c) : t === 'str' || t === 'b' || t === 'e' || v === '' ? v : Number(v);
      });
      return Array.from(out, v => v ?? '');
    }).filter(r => r.some(v => String(v).trim()));
  }
  return { write, read };
})();
