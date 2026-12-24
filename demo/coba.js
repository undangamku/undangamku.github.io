/*
  Mode DEMO (hanya ikut pada build demo/katalog):
  1) Tanda air di seluruh halaman (teks dari alat/merek.json → window.DEMO_KIT.tandaAir).
  2) ?coba=1 → isi undangan diganti data yang diketik calon pembeli di halaman /coba/
     (tersimpan di localStorage browser itu sendiri, tidak dikirim ke mana pun).
  Berjalan setelah data.js dan sebelum script.js.
*/
(function () {
  var K = window.DEMO_KIT || {};
  var D = window.UNDANGAN || {};
  var h = document.documentElement;
  var q = new URLSearchParams(location.search);

  // ---------- 1. Tanda air ----------
  var teksAir = K.tandaAir || "contoh";
  var air = document.createElement("div");
  air.className = "tanda-air";
  air.setAttribute("aria-hidden", "true");
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="290"><text x="200" y="158" text-anchor="middle" transform="rotate(-28 200 145)" font-family="Georgia,serif" font-size="42" letter-spacing="2" fill="rgba(255,255,255,.26)" stroke="rgba(0,0,0,.28)" stroke-width="1">' +
    teksAir.replace(/[<&>"]/g, "") + '</text></svg>';
  air.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  var lencana = document.createElement("div");
  lencana.className = "lencana-demo";
  lencana.textContent = "DEMO · " + teksAir;
  document.body.appendChild(air);
  document.body.appendChild(lencana);

  // ---------- Ajakan pesan/tanya ----------
  // Tidak tampil di dalam pratinjau halaman coba (iframe), karena tombol pesannya sudah ada di sampingnya.
  if (window.self === window.top && (K.wa || K.instagram)) {
    var desain = (K.desain || {})[q.get("tema")] || "";
    var urlWA = "https://wa.me/" + K.wa + "?text=" + encodeURIComponent("Halo" + (K.kontak ? " " + K.kontak : "") + ", saya tertarik dengan undangan digital" + (desain ? " desain " + desain : "") + ".");
    var urlIG = "https://www.instagram.com/" + K.instagram + "/";
    var tombol = function (url, kelas, ikon, isi) { return '<a class="' + kelas + '" href="' + url + '" target="_blank" rel="noopener">' + ikon + "<span>" + isi + "</span></a>"; };
    var pesan = document.createElement("a");
    pesan.className = "lencana-pesan"; pesan.target = "_blank"; pesan.rel = "noopener"; pesan.href = K.wa ? urlWA : urlIG;
    pesan.textContent = "Pesan";
    lencana.appendChild(pesan);
    lencana.classList.add("ada-pesan");
    var ajak = document.createElement("section");
    ajak.className = "ajakan-demo"; ajak.setAttribute("aria-label", "Pesan undangan seperti ini");
    ajak.innerHTML = "<h2>Cocok dengan desain ini?</h2><p>Pesan sekarang, atau tanya dulu lewat chat.</p>" +
      (K.wa ? tombol(urlWA, "wa", K.ikonWA, "WhatsApp " + K.nomor) : "") + (K.instagram ? tombol(urlIG, "ig", K.ikonIG, "Instagram @" + K.instagram) : "");
    var utama = document.querySelector("main"); if (utama) utama.appendChild(ajak);
  }

  // ---------- 2. Data coba (nama + foto) ----------
  if (q.get("coba") !== "1") return;
  var c = null;
  try { c = JSON.parse(localStorage.getItem("coba-undangan") || "null"); } catch (e) { c = null; }
  if (!c) return;

  // Hanya nama & foto dari pembeli; bagian lain memakai isi contoh yang jelas terlihat sebagai contoh.
  var isi = function (v, cadangan) { return v != null && String(v).trim() !== "" ? String(v).trim().slice(0, 30) : cadangan; };
  // Tiga foto: berdua (halaman utama), wanita, pria. Kalau ada satu saja unggahan, foto orang contoh tidak dipakai;
  // profil yang kosong menampilkan inisial.
  var foto = c.foto || c.sampul || "", fotoW = (c.wanita || {}).foto || "", fotoP = (c.pria || {}).foto || "";
  var unggahan = [foto, fotoW, fotoP].filter(Boolean);
  var ORTU = "Bapak Fulan & Ibu Fulanah";
  var orang = function (p, lama, ket) {
    var n = isi((p || {}).panggilan, lama.panggilan || "");
    return { panggilan: n, lengkap: n, keterangan: ket, orangTua: ORTU, instagram: "", foto: unggahan.length ? (p || {}).foto || "" : lama.foto || "" };
  };
  D.wanita = orang(c.wanita, D.wanita || {}, "Putri dari");
  D.pria = orang(c.pria, D.pria || {}, "Putra dari");
  var N1 = D.wanita, N2 = D.pria;
  D.inisial = (N1.panggilan.charAt(0) + N2.panggilan.charAt(0)).toUpperCase();
  D.acara = (D.acara || []).map(function (a) {
    return Object.assign({}, a, { tempat: "Nama Gedung Acara", alamat: "Alamat lengkap acara", maps: "https://www.google.com/maps" });
  });
  D.tempatSingkat = "Kota Anda"; D.kota = D.tempatSingkat; D.labelTempat = D.kota;
  var label = document.getElementById("labelTanggal"); if (label) label.textContent = D.kota;
  var t0 = new Date(D.tanggalUtama);
  D.cerita = [];
  if (unggahan.length) D.galeri = unggahan;
  D.rekening = [{ bank: "Nama Bank", logo: "", nomor: "1234567890", atasNama: N1.panggilan }];
  D.alamatKado = "Alamat pengiriman kado";
  D.hashtag = "";
  D.turutMengundang = ["Keluarga besar Bapak Fulan", "Keluarga besar Bapak Fulanah"];
  if (unggahan.length) D.video = "";
  D.judul = "The Wedding of " + N1.panggilan + " & " + N2.panggilan;
  D.RSVP_ENDPOINT = "";

  // Nama & monogram yang tertulis langsung di HTML
  var duaNama = function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      var s = el.querySelectorAll("span:not(.dan)");
      if (s.length >= 2) { s[0].textContent = N1.panggilan; s[1].textContent = N2.panggilan; }
    });
  };
  duaNama(".nama-cover"); duaNama(".nama-panel"); duaNama(".nama-besar");
  document.querySelectorAll(".ap-kartu p").forEach(function (p) { p.innerHTML = ""; p.append(N1.panggilan + " "); var d = document.createElement("span"); d.className = "dan"; d.textContent = "&"; p.append(d, " " + N2.panggilan); });
  document.querySelectorAll(".mono-a1").forEach(function (e) { e.textContent = D.inisial.charAt(0); });
  document.querySelectorAll(".mono-a2").forEach(function (e) { e.textContent = D.inisial.charAt(1) || ""; });
  document.querySelectorAll(".ap-segel").forEach(function (e) { e.textContent = D.inisial; });
  if (!isNaN(t0)) {
    var tt = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Jakarta" }).format(t0).replace(/\//g, " · ");
    document.querySelectorAll(".ap-kartu > span").forEach(function (e) { e.textContent = tt; });
  }
  // Foto besar: sampul → sambutan, panel laptop, penutup. Tanpa foto berdua = latar lukisan desainnya.
  var fotoBesar = foto;
  if (fotoBesar) {
    h.classList.remove("tanpa-foto"); h.classList.add("sampul-foto");
    [".foto-cover", ".foto-sambutan", ".panel", ".foto-penutup"].forEach(function (s) { var e = document.querySelector(s); if (e) e.style.backgroundImage = 'url("' + fotoBesar + '")'; });
  } else {
    h.classList.add("tanpa-foto"); h.classList.remove("sampul-foto");
    [".foto-cover", ".foto-sambutan", ".panel", ".foto-penutup"].forEach(function (s) { var e = document.querySelector(s); if (e) e.style.backgroundImage = ""; });
  }
})();
