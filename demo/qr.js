/* Pembuat kode QR ringkas (mode byte, koreksi M, versi 1-20) untuk QR kehadiran tamu. QR.svg(teks) -> <svg> */
(function (akar) {
  const EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
  const BLOK = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
  const kali = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const pembagi = (n) => { const r = Array(n - 1).fill(0).concat(1); let a = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = kali(r[j], a); if (j + 1 < n) r[j] ^= r[j + 1]; } a = kali(a, 2); } return r; };
  const sisa = (d, p) => { const r = p.map(() => 0); d.forEach((b) => { const f = b ^ r.shift(); r.push(0); p.forEach((c, i) => { r[i] ^= kali(c, f); }); }); return r; };
  const modulMentah = (v) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const kapasitas = (v) => Math.floor(modulMentah(v) / 8) - EC[v - 1] * BLOK[v - 1];

  function matriks(teks) {
    const isi = Array.from(new TextEncoder().encode(teks));
    let v = 1; while (v <= 20 && 4 + (v < 10 ? 8 : 16) + isi.length * 8 > kapasitas(v) * 8) v++;
    if (v > 20) throw new Error("Teks QR terlalu panjang");
    // Data + blok koreksi
    const bit = [], tulis = (x, n) => { for (let i = n - 1; i >= 0; i--) bit.push((x >>> i) & 1); };
    tulis(4, 4); tulis(isi.length, v < 10 ? 8 : 16); isi.forEach((b) => tulis(b, 8));
    const total = kapasitas(v) * 8; tulis(0, Math.min(4, total - bit.length)); while (bit.length % 8) bit.push(0);
    for (let p = 0xEC; bit.length < total; p ^= 0xEC ^ 0x11) tulis(p, 8);
    const data = []; for (let i = 0; i < bit.length; i += 8) data.push(parseInt(bit.slice(i, i + 8).join(""), 2));
    const nb = BLOK[v - 1], ne = EC[v - 1], mentah = Math.floor(modulMentah(v) / 8), pendek = nb - mentah % nb, panjang = Math.floor(mentah / nb), pb = pembagi(ne), blok = [];
    for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + panjang - ne + (i < pendek ? 0 : 1)); k += d.length; const e = sisa(d, pb); if (i < pendek) d.push(null); blok.push(d.concat(e)); }
    const kata = []; for (let i = 0; i < blok[0].length; i++) blok.forEach((b) => { if (b[i] !== null) kata.push(b[i]); });
    // Pola tetap
    const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(false)), tetap = Array.from({ length: n }, () => Array(n).fill(false));
    const set = (x, y, g) => { m[y][x] = g; tetap[y][x] = true; };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const j = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, j !== 2 && j !== 4); } });
    const pos = []; if (v > 1) { const na = Math.floor(v / 7) + 2, st = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2; pos.push(6); for (let p = n - 7, k = 1; k < na; k++, p -= st) pos.splice(1, 0, p); }
    pos.forEach((x, i) => pos.forEach((y, j) => { const l = pos.length - 1; if ((i === 0 && j === 0) || (i === 0 && j === l) || (i === l && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const format = (topeng) => { let r = topeng; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((topeng << 10) | r) ^ 0x5412, k = (i) => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, k(i)); set(8, 7, k(6)); set(8, 8, k(7)); set(7, 8, k(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, k(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, k(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, k(i)); set(8, n - 8, true); };
    format(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3), g = ((b >>> i) & 1) === 1; set(a, c, g); set(c, a, g); } }
    // Isi data zigzag
    let k = 0; for (let ka = n - 1; ka >= 1; ka -= 2) { if (ka === 6) ka = 5; for (let t = 0; t < n; t++) for (let j = 0; j < 2; j++) { const x = ka - j, y = ((ka + 1) & 2) === 0 ? n - 1 - t : t; if (!tetap[y][x] && k < kata.length * 8) { m[y][x] = ((kata[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; } } }
    // Pilih topeng dengan nilai penalti terkecil
    const TP = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
    const topengi = (i) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!tetap[y][x] && TP[i](x, y) === 0) m[y][x] = !m[y][x]; };
    const nilai = () => { let s = 0, g = 0; const baris = (a) => { let r = 1; for (let i = 1; i <= n; i++) { if (i < n && a[i] === a[i - 1]) r++; else { if (r >= 5) s += r - 2; r = 1; } } const t = a.map((b) => (b ? 1 : 0)).join(""); for (const p of ["10111010000", "00001011101"]) for (let i = t.indexOf(p); i >= 0; i = t.indexOf(p, i + 1)) s += 40; };
      for (let y = 0; y < n; y++) { baris(m[y]); baris(m.map((r) => r[y])); for (let x = 0; x < n; x++) { if (m[y][x]) g++; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) s += 3; } }
      return s + Math.floor(Math.abs(g * 20 - n * n * 10) / (n * n)) * 10; };
    let baik = 0, min = Infinity; for (let i = 0; i < 8; i++) { topengi(i); format(i); const p = nilai(); if (p < min) { min = p; baik = i; } topengi(i); }
    topengi(baik); format(baik);
    return m;
  }
  const svg = (teks, label) => { const m = matriks(teks), n = m.length + 8; let d = ""; m.forEach((r, y) => r.forEach((g, x) => { if (g) d += "M" + (x + 4) + " " + (y + 4) + "h1v1h-1z"; }));
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + " " + n + '" role="img" aria-label="' + String(label || "Kode QR").replace(/[<&>"]/g, "") + '" shape-rendering="crispEdges"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path fill="#111" d="' + d + '"/></svg>'; };
  const QR = { matriks, svg };
  if (typeof module !== "undefined" && module.exports) module.exports = QR; else akar.QR = QR;
})(typeof window !== "undefined" ? window : this);
