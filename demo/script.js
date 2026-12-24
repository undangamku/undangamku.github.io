{
  const D = window.UNDANGAN || {};
  const $ = (s) => document.querySelector(s);
  // Animasi penuh untuk semua tamu; pengaturan "kurangi gerakan" di HP sengaja tidak dipakai.
  const tenang = /[?&]gerak=kurang\b/.test(location.search);
  // Konfeti di kanvas sendiri tanpa worker: versi worker bawaan error saat layar berubah ukuran
  // (mis. address bar HP menghilang) ketika konfeti sedang jatuh.
  // v5: konfeti dihapus (permintaan pemilik undangan)
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Gambar: nama file biasa ada di assets/img/; data:, http(s): dan assets/ dipakai apa adanya (mode coba memakai data:)
  const srcImg = (f) => /^(data:|https?:|assets\/|\/)/.test(String(f || "")) ? String(f) : "assets/img/" + f;
  const zonaIANA = { WIB: "Asia/Jakarta", WITA: "Asia/Makassar", WIT: "Asia/Jayapura" };
  const tz = (z) => zonaIANA[z] || "Asia/Jakarta";
  const fmtTanggal = (iso, z, opsi) => new Intl.DateTimeFormat("id-ID", { timeZone: tz(z), ...opsi }).format(new Date(iso)).replace("Minggu", (window.UNDANGAN || {}).namaHariMinggu || "Minggu");
  const zonaUtama = (D.acara && D.acara[0] && D.acara[0].zona) || "WIB";

  // Pemilih versi untuk membandingkan desain (hanya dengan ?pilih=1, tidak terlihat oleh tamu)
  {
    const q = new URLSearchParams(location.search);
    if (q.get("pilih") === "1") {
      const h = document.documentElement, link = (k, v, teks) => {
        const u = new URLSearchParams(q); u.set(k, v);
        const aktif = (h.getAttribute("data-" + k) || "") === v;
        return `<a href="?${u.toString()}"${aktif ? ' class="aktif"' : ""}>${teks}</a>`;
      };
      const bar = document.createElement("nav"); bar.className = "pemilih"; bar.setAttribute("aria-label", "Pilih versi desain");
      const aktifPembuka = (q.get("pembuka") || "rustic");
      const linkP = (v, teks) => { const u = new URLSearchParams(q); u.set("pembuka", v); return `<a href="?${u.toString()}"${aktifPembuka === v ? ' class="aktif"' : ""}>${teks}</a>`; };
      bar.innerHTML = `<span class="baris">${linkP("cover", "Cover") + linkP("rustic", "Amplop polos")}</span>`;
      document.body.appendChild(bar);
    }
  }

  // Gambar bunga statis mengikuti set bunga terpilih
  {
    const set = document.documentElement.getAttribute("data-bunga") || "pilihan";
    if (set === "tanpa") document.querySelectorAll("img[data-slot]").forEach((i) => i.closest(".sprig").remove());
    document.querySelectorAll("img[data-slot]").forEach((i) => { i.decoding = "async"; i.src = "assets/bunga/" + set + "/" + i.dataset.slot + ".webp"; });
  }

  // Isi teks sederhana
  document.querySelectorAll("[data-isi]").forEach((el) => {
    const v = el.dataset.isi.split(".").reduce((o, k) => (o ? o[k] : undefined), D);
    if (v) el.textContent = v;
  });

  // Nama tamu dari ?to=
  const tamu = (new URLSearchParams(location.search).get("to") || "").trim().slice(0, 60);
  if (tamu) { $("#namaTamu").textContent = tamu; $("#fNama").value = tamu; }

  // Tanggal dan tempat
  if (D.tanggalUtama) {
    const panjang = fmtTanggal(D.tanggalUtama, zonaUtama, { day: "numeric", month: "long", year: "numeric" });
    const hari = fmtTanggal(D.tanggalUtama, zonaUtama, { weekday: "long" });
    const tempat = D.tempatSingkat || (D.acara && D.acara[0] && D.acara[0].tempat) || "";
    $("#lokasiCover").textContent = (tempat ? tempat + " · " : "") + panjang;
    $("#tglPanel").textContent = hari + ", " + panjang;
    $("#tglSambutan").textContent = hari + ", " + panjang;
    // Angka tanggal besar (gaya editorial)
    const bagianTgl = (o) => fmtTanggal(D.tanggalUtama, zonaUtama, o);
    const angka = $("#angkaTanggal");
    if (angka) angka.innerHTML = `<b>${esc(bagianTgl({ day: "2-digit" }))}</b><span>${esc(bagianTgl({ month: "long" }))}<br>${esc(bagianTgl({ year: "numeric" }))}</span>`;
    const kaki = $("#kakiTanggal"); if (kaki) kaki.textContent = (D.wanita?.panggilan || "") + " & " + (D.pria?.panggilan || "") + " · " + panjang;
  }
  if (D.judul) document.title = D.judul;
  if (D.judulKecil) document.querySelectorAll(".judul-cover .kecil, .panel-isi .kecil, .ap-kartu small").forEach((e) => { e.textContent = D.judulKecil; });
  if (D.pengantar) { const p = $(".pengantar"); if (p) p.textContent = D.pengantar; }
  if (D.labelTempat) { const l = $("#labelTanggal"); if (l) l.textContent = D.labelTempat; }

  // Hitung mundur
  const target = new Date(D.tanggalUtama || Date.now()).getTime();
  const isi2 = (n) => String(n).padStart(2, "0");
  const detak = () => {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    $("#hHari").textContent = Math.floor(s / 86400);
    $("#hJam").textContent = isi2(Math.floor((s % 86400) / 3600));
    $("#hMenit").textContent = isi2(Math.floor((s % 3600) / 60));
    $("#hDetik").textContent = isi2(s % 60);
    if (s === 0) { $("#hitung").hidden = true; $("#selesaiHitung").hidden = false; return false; }
    return true;
  };
  if (detak()) { const iv = setInterval(() => { if (!detak()) clearInterval(iv); }, 1000); }

  // Ikon tiap bagian
  const ikon = (n) => (window.IKON ? IKON.svg(n) : "");
  document.querySelectorAll("[data-ikon]").forEach((el) => { el.innerHTML = ikon(el.dataset.ikon); });

  // Profil mempelai
  const gayaHalaman = document.documentElement.getAttribute("data-gaya") || "rustic";
  const ikonIG = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg>';
  // Tanpa foto (p.foto kosong): hanya rangkaian bunga di atas nama
  const profil = (p) => p ? (p.foto ? `
    <div class="bingkai-wrap"><div class="bingkai"><img src="${esc(p.foto)}" alt="Foto ${esc(p.lengkap)}" loading="lazy"></div>
      ${window.IKON ? IKON.sprig(p === D.wanita ? "amplop" : "kuning", "rk-profil") : ""}</div>` : `
    <div class="bunga-profil" aria-hidden="true">${gayaHalaman !== "rustic" ? `<span class="lambang">${esc((p.panggilan || "").charAt(0))}</span>` : window.IKON ? IKON.sprig(p === D.wanita ? "amplop" : "kuning", "rk-profil-tengah") : ""}</div>`) + `
    <h3>${esc(p.panggilan)}</h3>
    <p class="lengkap">${esc(p.lengkap)}</p>
    <span class="pemisah" aria-hidden="true"></span>
    <p class="ortu">${esc(p.keterangan)}<br><b>${esc(p.orangTua)}</b></p>
    ${p.instagram ? `<a class="ig" href="https://instagram.com/${encodeURIComponent(p.instagram)}" target="_blank" rel="noopener">${ikonIG}@${esc(p.instagram)}</a>` : ""}` : "";
  $("#profilWanita").innerHTML = profil(D.wanita);
  $("#profilPria").innerHTML = profil(D.pria);

  // Nama panjang: kecilkan huruf sampai kata terpanjang muat selebar layar dan tombol sampul tidak keluar layar.
  // Diukur lewat lebar teks (offsetWidth), bukan scrollWidth, supaya tidak terpengaruh animasi yang sedang berjalan.
  const pasNama = () => {
    const ukur = document.createElement("span");
    ukur.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0";
    document.body.appendChild(ukur);
    const lebarIsi = (el) => { const c = getComputedStyle(el); return el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
    document.querySelectorAll(".nama-cover, .nama-besar, .nama-panel, .profil h3").forEach((el) => {
      el.style.fontSize = "";
      const wadah = el.closest(".cover-isi, .pita, .profil, .penutup-isi, .panel");
      if (!wadah || !wadah.clientWidth) return;
      let ruang = lebarIsi(wadah);
      for (let p = el.parentElement; p && p !== wadah; p = p.parentElement) { const c = getComputedStyle(p); ruang -= parseFloat(c.paddingLeft) + parseFloat(c.paddingRight); }
      const g = getComputedStyle(el);
      ["fontFamily", "fontWeight", "fontSize", "letterSpacing", "textTransform"].forEach((k) => { ukur.style[k] = g[k]; });
      let terlebar = 0;
      el.textContent.split(/\s+/).forEach((kata) => { ukur.textContent = kata; terlebar = Math.max(terlebar, ukur.offsetWidth); });
      if (terlebar > ruang) el.style.fontSize = Math.max(20, Math.floor(parseFloat(g.fontSize) * ruang / terlebar * .97)) + "px";
    });
    ukur.remove();
    const nama = document.querySelector(".nama-cover"), isi = document.querySelector(".cover-isi");
    for (let i = 0; nama && isi && i < 12 && isi.offsetHeight > innerHeight; i++) {
      const f = parseFloat(getComputedStyle(nama).fontSize); if (f <= 28) break;
      nama.style.fontSize = Math.floor(f * .92) + "px";
    }
  };
  pasNama();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pasNama);
  let lebarLama = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lebarLama) { lebarLama = innerWidth; pasNama(); } });

  // Acara
  const gcal = (a) => {
    const f = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const q = new URLSearchParams({
      action: "TEMPLATE",
      text: `${a.nama} ${D.wanita?.panggilan || ""} & ${D.pria?.panggilan || ""}`,
      dates: a.jamPasti === false ? (() => { const t = a.mulai.slice(0, 10).replace(/-/g, ""); const b = new Date(a.mulai.slice(0, 10) + "T00:00:00Z"); b.setUTCDate(b.getUTCDate() + 1); return t + "/" + b.toISOString().slice(0, 10).replace(/-/g, ""); })() : `${f(a.mulai)}/${f(a.selesai || a.mulai)}`,
      location: `${a.tempat}, ${a.alamat}`,
      details: "Undangan " + (D.jenisAcara ? D.jenisAcara.toLowerCase() : "pernikahan") + " " + (D.wanita?.lengkap || "") + " & " + (D.pria?.lengkap || "")
    });
    return "https://calendar.google.com/calendar/render?" + q.toString();
  };
  const aman = (u) => /^https:\/\//.test(u || "") ? u : "#";
  // Resepsi dua sesi: ?sesi=1 / ?sesi=2 dari link tamu memilih jam sesinya; tanpa itu kedua sesi ditampilkan
  const sesiTamu = parseInt(new URLSearchParams(location.search).get("sesi"), 10);
  const jamSaja = (iso, z) => esc(fmtTanggal(iso, z, { hour: "2-digit", minute: "2-digit" }));
  const rentang = (m, s, z) => jamSaja(m, z) + (s ? " – " + jamSaja(s, z) : " – selesai") + " " + esc(z || "WIB");
  const acaraTampil = (D.acara || []).map((a) => {
    const ss = Array.isArray(a.sesi) ? a.sesi : null;
    if (ss && ss[sesiTamu - 1]) { const p = ss[sesiTamu - 1]; return Object.assign({}, a, { mulai: p.mulai, selesai: p.selesai, sesi: null, labelSesi: p.nama }); }
    return a;
  });
  const teksJam = (a) => {
    if (a.jamPasti === false) return "Jam akan dikonfirmasi";
    // Tamu hanya melihat jam sesinya (tanpa tulisan "Sesi"); link tanpa sesi menampilkan rentang penuh
    if (a.labelSesi) return rentang(a.mulai, a.selesai, a.zona);
    return rentang(a.mulai, a.selesai, a.zona);
  };
  $("#daftarAcara").innerHTML = acaraTampil.map((a, i) => `
    <article class="kartu" data-anim>
      <span class="ikon ikon-kecil">${ikon(a.ikon || (i ? "resepsi" : "akad"))}</span>
      <h3>${esc(a.nama)}</h3>
      ${a.catatan ? `<p class="catatan">(${esc(a.catatan)})</p>` : ""}
      <p class="hari">${esc(fmtTanggal(a.mulai, a.zona, { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}</p>
      ${window.IKON ? IKON.sprig(i ? "merah" : "kuning", "rk-kartu") : ""}
      <p class="jam">${teksJam(a)}</p>
      <p class="tempat"><span class="ikon-inline">${ikon("lokasi")}</span>${esc(a.tempat)}</p>
      <p class="alamat">${esc(a.alamat)}</p>
      <div class="aksi">
        <a class="tombol kecil-t" href="${esc(aman(a.maps))}" target="_blank" rel="noopener">Buka Google Maps</a>
        <a class="tombol garis kecil-t" href="${esc(gcal(a))}" target="_blank" rel="noopener">Simpan ke Kalender</a>
      </div>
    </article>`).join("") +
    // Dress code dan siaran langsung (opsional)
    (D.dresscode && (D.dresscode.teks || (D.dresscode.warna || []).length) ? `
    <article class="kartu kartu-info" data-anim>
      <h3>Dress Code</h3>
      ${D.dresscode.teks ? `<p class="alamat">${esc(D.dresscode.teks)}</p>` : ""}
      ${(D.dresscode.warna || []).length ? `<p class="warna-baju" aria-hidden="true">${D.dresscode.warna.filter((w) => /^#[0-9a-f]{3,8}$/i.test(w)).map((w) => `<i style="background:${w}"></i>`).join("")}</p>` : ""}
    </article>` : "") +
    (D.streaming && /^https:\/\//.test(D.streaming.link || "") ? `
    <article class="kartu kartu-info" data-anim>
      <h3>Siaran Langsung</h3>
      <p class="alamat">${esc(D.streaming.ket || "Bagi yang belum bisa hadir, acara dapat disaksikan secara langsung.")}</p>
      <div class="aksi"><a class="tombol kecil-t" href="${esc(D.streaming.link)}" target="_blank" rel="noopener">Tonton siaran</a></div>
    </article>` : "");

  // Cerita bergambar
  const gaya = (c) => [c.rasio ? `--rasio:${c.rasio}` : "", c.posisi ? `object-position:${c.posisi}` : ""];
  if (!D.cerita || !D.cerita.length) $("#bagianCerita").hidden = true;
  else $("#daftarCerita").innerHTML = D.cerita.map((c, i) => {
    const [r, p] = gaya(c);
    const foto = c.foto ? `<a class="foto-cerita glightbox" href="${esc(srcImg(c.foto))}" data-gallery="cerita" style="${esc(r)}" aria-label="Perbesar foto ${esc(c.judul)}">
      <img src="${esc(srcImg(c.foto))}" alt="${esc(c.judul)}" loading="lazy" style="${esc(p)}"></a>` : "";
    return `<li data-anim><span class="tanda">${ikon(c.ikon || "hati")}</span><span class="w">${esc(c.waktu)}</span><h3>${esc(c.judul)}</h3>${foto}<p>${esc(c.isi)}</p></li>`;
  }).join("");

  // Galeri
  $("#galeri").innerHTML = (D.galeri || []).map((g, i) => `
    <div class="swiper-slide"><a class="glightbox" href="${esc(srcImg(g))}" data-gallery="galeri" aria-label="Foto ${i + 1}">
      <img src="${esc(srcImg(g))}" alt="Foto ${i + 1} ${esc((D.wanita?.panggilan || "") + " dan " + (D.pria?.panggilan || ""))}" loading="lazy"></a></div>`).join("");
  if (!D.galeri || !D.galeri.length) {
    const gl = document.querySelector(".galeri");
    if (gl && !D.video) gl.hidden = true;
    else if (gl) { gl.querySelector(".swiper").hidden = true; gl.querySelector(".petunjuk").hidden = true; gl.querySelector("h2").textContent = "Video"; }
  }
  // Video: link YouTube atau berkas mp4 di folder foto. Pemutar baru dimuat setelah diketuk, supaya undangan tetap ringan.
  if (D.video) {
    const yt = (String(D.video).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
    const berkas = !yt && /\.(mp4|webm)$/i.test(D.video) ? srcImg(D.video) : "";
    const sampul = D.videoSampul ? srcImg(D.videoSampul) : yt ? "https://i.ytimg.com/vi/" + yt + "/hqdefault.jpg" : "";
    if (yt || berkas) {
      const b = document.createElement("button"); b.type = "button"; b.className = "video-undangan"; b.setAttribute("aria-label", "Putar video");
      if (sampul) b.style.backgroundImage = 'url("' + sampul.replace(/"/g, "%22") + '")';
      b.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
      b.addEventListener("click", () => {
        if (aktif && !aktif.paused) aktif.pause();
        const w = document.createElement("div"); w.className = "video-undangan";
        w.innerHTML = yt ? `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1" title="Video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`
          : `<video src="${esc(berkas)}" controls autoplay playsinline></video>`;
        b.replaceWith(w);
      });
      document.querySelector(".galeri .petunjuk").after(b);
    }
  }
  // Tumpukan kartu hanya untuk Rustic; gaya lain memakai susunan sendiri (mesin/gaya/bentuk/)
  const gayaGaleri = document.documentElement.dataset.gaya || "rustic", petunjuk = document.querySelector(".petunjuk");
  if (petunjuk && (["modern", "islami", "editorial"].includes(gayaGaleri) || (D.galeri || []).length < 2)) petunjuk.textContent = "Ketuk foto untuk memperbesar.";
  else if (petunjuk && gayaGaleri !== "rustic") petunjuk.textContent = "Geser foto, ketuk untuk memperbesar.";
  if (gayaGaleri === "rustic") try {
    new Swiper(".swiper", { effect: tenang ? "slide" : "cards", cardsEffect: { perSlideOffset: 9, perSlideRotate: 3, slideShadows: false },
      grabCursor: true, autoplay: tenang ? false : { delay: 3200, disableOnInteraction: true } });
  } catch (e) {}
  try { GLightbox({ selector: ".glightbox", touchNavigation: true, loop: true }); } catch (e) {}

  // Amplop
  if (!D.rekening || !D.rekening.length) { if (!D.alamatKado) $("#bagianAmplop").hidden = true; }
  $("#daftarRekening").innerHTML = (D.rekening || []).map((r, i) => r.qris ? `
    <div class="kartu kartu-qris">
      <p class="bank">${esc(r.bank || "QRIS")}</p>
      <img class="qris" src="${esc(srcImg(r.qris))}" alt="Kode QRIS${r.atasNama ? " a.n. " + esc(r.atasNama) : ""}" loading="lazy">
      ${r.atasNama ? `<p class="an">a.n. ${esc(r.atasNama)}</p>` : ""}
      <a class="tombol kecil-t" href="${esc(srcImg(r.qris))}" download>Simpan QRIS</a>
    </div>` : `
    <div class="kartu">
      ${r.logo && window.IKON ? `<div class="logo-wrap">${IKON.bank(r.logo)}</div>` : `<p class="bank">${esc(r.bank)}</p>`}
      <p class="nomor" id="rek${i}">${esc(r.nomor)}</p>
      <p class="an">a.n. ${esc(r.atasNama)}</p>
      <button class="tombol kecil-t salin" data-salin-dari="rek${i}">Salin nomor</button>
    </div>`).join("");
  if (D.alamatKado) { $("#kartuKado").hidden = false; $("#alamatKado").textContent = D.alamatKado; }
  const tAmplop = $("#bukaAmplop"), isiAmplop = $("#isiAmplop");
  tAmplop.addEventListener("click", () => {
    const buka = isiAmplop.hidden;
    isiAmplop.hidden = !buka;
    tAmplop.setAttribute("aria-expanded", String(buka));
    tAmplop.lastChild.textContent = buka ? " Tutup Amplop" : " Buka Amplop";
    if (buka && window.amplopTerbuka) window.amplopTerbuka(isiAmplop);
  });
  const salin = async (teks) => {
    try { await navigator.clipboard.writeText(teks); return true; } catch (e) {
      const t = document.createElement("textarea"); t.value = teks; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e2) {} t.remove(); return ok;
    }
  };
  document.addEventListener("click", async (e) => {
    const b = e.target.closest(".salin"); if (!b) return;
    const sumber = document.getElementById(b.dataset.salinDari); if (!sumber) return;
    const asli = b.textContent;
    const ok = await salin(sumber.textContent.replace(/\s+/g, b.dataset.salinDari.startsWith("rek") ? "" : " ").trim());
    b.textContent = ok ? "Tersalin" : "Gagal menyalin"; b.classList.add("tersalin");
    setTimeout(() => { b.textContent = asli; b.classList.remove("tersalin"); }, 1800);
  });

  // Musik memakai <audio> bawaan browser: play() dipanggil langsung di dalam ketukan tamu,
  // cara yang paling andal di Chrome, Safari/iOS, dan browser di dalam WhatsApp.
  // Lagu pembuka (ukulele) mulai saat tamu mengetuk layar gerbang, lalu memudar berganti
  // lagu utama saat undangan dibuka.
  const tMusik = $("#tombolMusik");
  let aktif = null;        // lagu yang sedang dipakai
  let dimatikan = false;   // tamu sengaja mematikan musik
  const buatLagu = (src, preload = "auto") => {
    if (!src) return null;
    const a = new Audio(); a.loop = true; a.preload = preload; a.src = src;
    a.addEventListener("play", () => { if (a === aktif) { tMusik.hidden = false; tMusik.classList.add("main"); } });
    a.addEventListener("pause", () => { if (a === aktif) tMusik.classList.remove("main"); });
    return a;
  };
  const galatMusik = [];   // dicatat untuk mode cek (?cek=1)
  const putar = (a) => {
    if (!a || dimatikan) return;
    const p = a.play();
    if (p && p.catch) p.catch((err) => galatMusik.push((err && (err.name + ": " + err.message)) || String(err)));
  };
  // Volume bergeser halus (iOS mengabaikan volume, jadi lagu langsung berpindah di sana)
  const pudar = (a, ke, ms, selesai) => {
    const dari = a.volume, t0 = performance.now();
    const langkah = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      try { a.volume = dari + (ke - dari) * k; } catch (e) {}
      if (k < 1) requestAnimationFrame(langkah); else if (selesai) selesai();
    };
    requestAnimationFrame(langkah);
  };
  if (D.kreditLagu) $("#kreditLagu").textContent = D.kreditLagu;
  const pembuka = buatLagu(D.musikPembuka);
  if (pembuka) pembuka.volume = .6;
  aktif = pembuka;
  window.__musik = { aktif: () => aktif, galat: galatMusik, dimatikan: () => dimatikan };
  tMusik.addEventListener("click", () => {
    if (!aktif) return;
    if (!aktif.paused) { dimatikan = true; aktif.pause(); } else { dimatikan = false; putar(aktif); }
  });

  // Amplop pembuka (opsional): ketukan membuka amplop, memutar lagu pembuka, lalu cover beranimasi
  const amplopEl = $("#amplopPembuka");
  const pakaiAmplop = amplopEl && getComputedStyle(amplopEl).display !== "none";
  if (amplopEl && !pakaiAmplop) amplopEl.remove();
  if (pakaiAmplop) {
    if (tamu) $("#apNama").textContent = tamu;
    // Pembuka tiap gaya: isi sampul terlihat begitu panel bergerak, jadi animasi sampul dimulai lebih awal
    const pembukaGaya = document.documentElement.getAttribute("data-pembuka") === "gaya";
    const geser = pembukaGaya && document.documentElement.getAttribute("data-gaya") === "modern";
    if (pembukaGaya) { $("#apAjak").textContent = geser ? "Geser ke atas untuk membuka" : "Ketuk untuk membuka"; amplopEl.setAttribute("aria-label", "Buka undangan"); }
    const bukaAmplop = () => {
      if (amplopEl.classList.contains("buka")) return;
      amplopEl.classList.add("buka");
      putar(pembuka);
      if (pembukaGaya && window.mulaiCover) window.mulaiCover();
      setTimeout(() => { amplopEl.classList.add("selesai"); if (window.mulaiCover) window.mulaiCover(); }, pembukaGaya ? 1300 : 1750);
      setTimeout(() => amplopEl.remove(), pembukaGaya ? 2000 : 2600);
    };
    if (geser) {
      let y0 = null;
      amplopEl.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
      amplopEl.addEventListener("touchend", (e) => { if (y0 != null && y0 - e.changedTouches[0].clientY > 40) bukaAmplop(); y0 = null; });
      amplopEl.addEventListener("wheel", (e) => { if (e.deltaY > 0) bukaAmplop(); }, { passive: true });
    }
    amplopEl.addEventListener("click", bukaAmplop);
    amplopEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bukaAmplop(); } });
  }

  // Satu layar pembuka (cover): sentuhan pertama di mana saja memutar lagu pembuka.
  // Browser baru mengizinkan suara setelah ada sentuhan, jadi ada petunjuk kecil "Ketuk layar untuk musik".
  const ajakMusik = $("#ajakMusik");
  if (pembuka) pembuka.addEventListener("playing", () => { if (ajakMusik) ajakMusik.classList.add("hilang"); });
  const coverEl = $("#cover");
  const sentuhCover = (e) => {
    if (e.target.closest("#bukaUndangan, #tombolMusik")) return;
    putar(pembuka);
    coverEl.removeEventListener("click", sentuhCover);
  };
  if (coverEl && pembuka) coverEl.addEventListener("click", sentuhCover);
  else if (ajakMusik) ajakMusik.hidden = true;

  // Buka undangan: lagu berganti, konfeti, cover bergeser ke atas (ringan, memakai GPU)
  $("#bukaUndangan").addEventListener("click", (e) => {
    e.currentTarget.disabled = true;
    if (D.musik) {
      if (pembuka && !pembuka.paused) pudar(pembuka, 0, 900, () => pembuka.pause());
      else if (pembuka) pembuka.pause();
      aktif = buatLagu(D.musik);
      if (!dimatikan) { aktif.volume = 0; putar(aktif); pudar(aktif, .7, 1800); }
    }
    const tutup = () => {
      const c = $("#cover"); if (!c) return;
      c.remove(); document.body.classList.remove("terkunci");
      if (window.setelahBuka) window.setelahBuka();
    };
    if (window.sebelumTutupCover) window.sebelumTutupCover();
    if (window.bukaMulai) window.bukaMulai();

    if (typeof gsap !== "undefined") {
      gsap.set("#cover", { willChange: "transform" });
      gsap.timeline({ onComplete: tutup })
        .to(".cover-isi", { y: -30, opacity: 0, duration: .45, ease: "power2.in" })
        .to("#cover", { yPercent: -100, duration: tenang ? .8 : 1, ease: "power3.inOut", force3D: true }, "-=.15");
    } else tutup();
  });

  // RSVP
  const maks = Math.max(1, Number(D.maksTamu) || 2);
  $("#fJumlah").innerHTML = Array.from({ length: maks }, (_, i) => `<option value="${i + 1}">${i + 1} orang</option>`).join("");
  const pesan = $("#pesanRsvp");
  const formR = $("#formRsvp");
  formR.addEventListener("change", (e) => { if (e.target.name === "hadir") $("#grupJumlah").hidden = e.target.value !== "Hadir"; });
  if (D.batasRSVP) {
    $("#batasRsvp").textContent = fmtTanggal(D.batasRSVP, zonaUtama, { day: "numeric", month: "long", year: "numeric" });
    if (Date.now() > new Date(D.batasRSVP).getTime()) {
      formR.querySelectorAll("input,select,textarea,button").forEach((el) => { el.disabled = true; });
      pesan.textContent = "Konfirmasi kehadiran sudah ditutup. Terima kasih.";
    }
  }
  if (D.hashtag) $("#hashtag").textContent = D.hashtag;
  if (Array.isArray(D.turutMengundang) && D.turutMengundang.length) {
    $("#turutMengundang").hidden = false;
    $("#turutMengundang ul").innerHTML = D.turutMengundang.map((n) => `<li>${esc(n)}</li>`).join("");
  }

  // QR kehadiran: dipindai penerima tamu memakai kamera HP biasa -> membuka halaman admin tepat di nama tamu ini
  if (D.checkin && window.QR && (tamu || window.DEMO_KIT)) try {
    const u = new URL(window.DEMO_KIT ? "../" : "admin/", location.origin + location.pathname);
    if (!window.DEMO_KIT) { u.search = "?cek=" + encodeURIComponent(tamu) + (document.documentElement.getAttribute("data-acara") === "ngunduh" ? "&a=ngunduh" : ""); }
    $("#qrTamu").innerHTML = QR.svg(u.href, "QR kehadiran " + (tamu || "tamu"));
    $("#namaTiket").textContent = tamu || "Tamu Undangan";
    $("#tiketTamu").hidden = false;
  } catch (e) {}

  // Daftar ucapan: nama, kehadiran, waktu, dan pesan tiap tamu
  const KUNCI_LOKAL = "ucapan-" + String((D.wanita?.panggilan || "") + "-" + (D.pria?.panggilan || "")).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const bacaLokal = () => { try { return JSON.parse(localStorage.getItem(KUNCI_LOKAL) || "[]"); } catch (e) { return []; } };
  const simpanLokal = (r) => { try { localStorage.setItem(KUNCI_LOKAL, JSON.stringify([r, ...bacaLokal()].slice(0, 20))); } catch (e) {} };
  const lalu = (w) => {
    const t = new Date(w).getTime(); if (!t) return "";
    const d = Math.max(0, (Date.now() - t) / 1000);
    if (d < 60) return "baru saja";
    if (d < 3600) return Math.floor(d / 60) + " menit lalu";
    if (d < 86400) return Math.floor(d / 3600) + " jam lalu";
    if (d < 86400 * 7) return Math.floor(d / 86400) + " hari lalu";
    return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(t));
  };
  let dariServer = [];
  const tampilUcapan = () => {
    const kunci = (r) => (r.nama + "|" + (r.ucapan || "")).toLowerCase();
    const ada = new Set(dariServer.map(kunci));
    const daftar = [...bacaLokal().filter((r) => !ada.has(kunci(r))), ...dariServer].filter((r) => r && r.nama);
    $("#bagianUcapan").hidden = !daftar.length;
    $("#jumlahUcapan").textContent = daftar.length ? `(${daftar.length})` : "";
    const ul = $("#daftarUcapan"); ul.textContent = "";
    daftar.forEach((r) => {
      const li = document.createElement("li");
      const av = document.createElement("span"); av.className = "inisial"; av.setAttribute("aria-hidden", "true");
      av.textContent = String(r.nama).trim().split(/\s+/).slice(0, 2).map((k) => k[0] || "").join("").toUpperCase();
      const isi = document.createElement("div");
      const atas = document.createElement("p"); atas.className = "siapa";
      const nm = document.createElement("b"); nm.textContent = r.nama; atas.appendChild(nm);
      if (r.hadir) { const s = document.createElement("span"); s.className = "status" + (r.hadir === "Hadir" ? " hadir" : ""); s.textContent = r.hadir; atas.appendChild(s); }
      isi.appendChild(atas);
      if (r.waktu) { const w = document.createElement("p"); w.className = "waktu"; w.textContent = lalu(r.waktu); isi.appendChild(w); }
      if (r.ucapan) { const t = document.createElement("p"); t.className = "teks"; t.textContent = r.ucapan; isi.appendChild(t); }
      li.append(av, isi); ul.appendChild(li);
    });
  };
  const muatUcapan = () => {
    tampilUcapan();
    if (!D.RSVP_ENDPOINT) return Promise.resolve();
    return fetch(D.RSVP_ENDPOINT + "?aksi=daftar").then((r) => r.json()).then((j) => { dariServer = j.data || []; tampilUcapan(); }).catch(() => {});
  };
  muatUcapan();

  formR.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const data = { acara: D.jenisAcara || "Pernikahan", nama: f.nama.value.trim(), hadir: f.hadir.value, jumlah: f.hadir.value === "Hadir" ? f.jumlah.value : "0", ucapan: f.ucapan.value.trim() };
    pesan.classList.remove("galat");
    if (!data.nama) { pesan.textContent = "Mohon isi nama Anda."; pesan.classList.add("galat"); f.nama.focus(); return; }
    const tombol = $("#kirimRsvp"); tombol.disabled = true; pesan.textContent = "Mengirim…";
    try {
      if (D.RSVP_ENDPOINT) {
        const r = await fetch(D.RSVP_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) });
        const j = await r.json();
        if (!j.ok) throw new Error(j.pesan || "gagal");
        pesan.textContent = "Terima kasih, konfirmasi dan doa Anda sudah kami terima.";
      } else if (D.whatsappRSVP) {
        const teks = `RSVP Pernikahan ${D.wanita?.panggilan || ""} & ${D.pria?.panggilan || ""}\nNama: ${data.nama}\nKehadiran: ${data.hadir}\nJumlah: ${data.jumlah} orang\nUcapan: ${data.ucapan || "-"}`;
        window.location.href = `https://wa.me/${encodeURIComponent(D.whatsappRSVP)}?text=${encodeURIComponent(teks)}`;
        pesan.textContent = "Membuka WhatsApp…";
      } else {
        // Pratinjau tanpa Google Sheets: ucapan hanya tampil di perangkat ini
        pesan.textContent = "Terima kasih, konfirmasi dan doa Anda sudah kami terima.";
      }
      simpanLokal({ nama: data.nama, hadir: data.hadir, ucapan: data.ucapan, waktu: new Date().toISOString() });
      f.ucapan.value = "";
      await muatUcapan();
      const daftarEl = $("#bagianUcapan");
      if (window.lenis) window.lenis.scrollTo(daftarEl, { offset: -40 }); else daftarEl.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.ucapanBaru) window.ucapanBaru();

    } catch (err) {
      pesan.textContent = "Maaf, belum berhasil terkirim. Coba lagi sebentar lagi."; pesan.classList.add("galat");
    } finally { tombol.disabled = false; }
  });
}
