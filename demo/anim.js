/*
  Animasi undangan (mesin undangan-kit, ringan)
  - GSAP 3.13 + ScrollTrigger, SplitText, DrawSVGPlugin            github.com/greensock/GSAP
  - Lenis (scroll halus)                                          github.com/darkroomengineering/lenis
  - Sakura.js (kelopak berjatuhan, hanya di penutup)              github.com/jhammann/sakura
  Bunga hiasan = potongan lukisan "Nasturtiums" (Louis Prang, domain publik) berupa gambar.
  Goyangnya memakai animasi CSS (dikerjakan kartu grafis), jadi jauh lebih ringan daripada bunga SVG.
*/
(() => {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  // Animasi penuh untuk semua tamu (pengaturan "kurangi gerakan" HP diabaikan atas permintaan pemilik).
  // Mode lembut hanya lewat ?gerak=kurang.
  const hpKurangiGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tenang = /[?&]gerak=kurang\b/.test(location.search);
  const gayaHalaman = document.documentElement.getAttribute("data-gaya") || "rustic";
  const ada = typeof gsap !== "undefined";
  if (tenang) document.documentElement.classList.add("gerak-kurang");

  const pelanSakura = (sel) => {
    if (tenang || gayaHalaman !== "rustic" || typeof Sakura === "undefined" || !document.querySelector(sel)) return null;
    try {
      return new Sakura(sel, { delay: 650, minSize: 9, maxSize: 14, fallSpeed: 1, colors: [
        { gradientColorStart: "rgba(242,230,207,.95)", gradientColorEnd: "rgba(226,211,182,.95)", gradientColorDegree: 120 },
        { gradientColorStart: "rgba(217,83,30,.85)", gradientColorEnd: "rgba(235,165,126,.85)", gradientColorDegree: 120 },
        { gradientColorStart: "rgba(158,27,31,.85)", gradientColorEnd: "rgba(217,83,30,.8)", gradientColorDegree: 120 },
        { gradientColorStart: "rgba(233,166,38,.9)", gradientColorEnd: "rgba(242,230,207,.9)", gradientColorDegree: 120 }] });
    } catch (e) { return null; }
  };

  // Mode cek (?cek=1): kotak info teknis untuk mendiagnosis di HP. Tidak memuat data pribadi.
  if (/[?&]cek=1\b/.test(location.search)) {
    const kotak = document.createElement("pre");
    kotak.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:99;margin:0;padding:10px;font:12px/1.4 monospace;white-space:pre-wrap;background:rgba(0,0,0,.82);color:#fff;border-radius:10px";
    document.body.appendChild(kotak);
    let fps = 0, n = 0, t0 = performance.now();
    const hitung = () => { n++; const t = performance.now(); if (t - t0 >= 1000) { fps = n; n = 0; t0 = t; } requestAnimationFrame(hitung); };
    requestAnimationFrame(hitung);
    const tulis = () => {
      kotak.textContent = [
        "versi anim: 13",
        "pengaturan HP kurangi gerakan: " + (hpKurangiGerak ? "YA (diabaikan, animasi tetap penuh)" : "tidak"),
        "mode animasi: " + (tenang ? "lembut (?gerak=kurang)" : "penuh"),
        "GSAP: " + (ada ? gsap.version : "TIDAK TERMUAT"),
        "frame/detik: " + fps,
        "bunga gambar: " + document.querySelectorAll(".sprig").length,
        "layar: " + innerWidth + "x" + innerHeight,
        (() => {
          const m = window.__musik, a = m && m.aktif();
          if (!a) return "musik: tidak ada";
          const kesalahan = a.error ? " | galat file " + a.error.code : "";
          return "musik: " + a.src.split("/").pop() + " | " + (a.paused ? "DIAM" : "MEMUTAR") + " | detik " + a.currentTime.toFixed(1) +
            " | volume " + a.volume.toFixed(2) + (a.muted ? " (BISU)" : "") + " | siap " + a.readyState + "/4" + kesalahan +
            (m.dimatikan() ? " | dimatikan tamu" : "") + (m.galat.length ? "\nditolak browser: " + m.galat.slice(-2).join(" / ") : "");
        })(),
        "browser: " + (navigator.userAgent.match(/(FBAN|Instagram|WhatsApp|Line|SamsungBrowser|CriOS|Chrome|Firefox|FxiOS|Version\/[\d.]+ Mobile.*Safari|Safari)[\/ ]?[\d.]*/) || ["?"])[0]
      ].join("\n");
    };
    setInterval(tulis, 500); tulis();
  }

  if (!ada || tenang) {
    window.setelahBuka = () => {}; window.bukaMulai = () => {}; window.amplopTerbuka = () => {}; window.ucapanBaru = () => {};
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  // Teks muncul per kata (tanpa "mask", supaya ujung huruf kaligrafi tidak terpotong)
  const pisahKata = (el) => SplitText.create(el, { type: "words", wordsClass: "kata" }).words;

  // 2. COVER: monogram, nama, tombol
  const animasiCover = () => {
    const tl = gsap.timeline({ delay: .3 });
    tl.from("#cover .mono-a1", { y: 40, opacity: 0, duration: 1, ease: "power3.out" })
      .from("#cover .mono-a2", { x: 30, y: 30, opacity: 0, duration: 1, ease: "power3.out" }, "-=.7")
      .from("#cover .mono-ekor", { drawSVG: 0, duration: 1.2, ease: "power2.inOut" }, "-=.5")
      .from(".judul-cover", { opacity: 0, y: 16, duration: .9, ease: "power3.out" }, "-=.8");
    const nama = document.querySelector(".nama-cover");
    if (nama) tl.from(pisahKata(nama), { y: 34, opacity: 0, duration: .9, ease: "power3.out", stagger: .12 }, "-=.6");
    tl.from(".lokasi-cover", { opacity: 0, y: 12, duration: .7 }, "-=.3")
      .from(".tamu", { opacity: 0, y: 20, duration: .7 }, "-=.3")
      .from("#bukaUndangan", { opacity: 0, duration: .7 }, "-=.3")
      .from(".ajak-musik", { opacity: 0, duration: .6 }, "-=.2");
  };
  // Tunggu huruf siap, maksimal 1,5 detik (jaringan lambat tidak menahan cover)
  const fontSiap = Promise.race([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]);
  let coverMulai = false;
  window.mulaiCover = () => { if (coverMulai) return; coverMulai = true; fontSiap.then(animasiCover); };
  if (!document.getElementById("gerbang") && !document.getElementById("amplopPembuka")) window.mulaiCover();
  window.sebelumTutupCover = () => { gsap.killTweensOf("#bukaUndangan"); };

  // 3. Animasi isi disiapkan bertahap saat browser senggang (sebelum tombol ditekan)
  const tugas = [];
  const senggang = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 500 }) : (fn) => setTimeout(fn, 50);
  const kerjakanBertahap = () => {
    if (!tugas.length) return;
    senggang((dl) => {
      if (!tugas.length) return;   // sudah dihabiskan jalankanSisa()
      do { tugas.shift()(); } while (tugas.length && dl && dl.timeRemaining && dl.timeRemaining() > 8);
      kerjakanBertahap();
    });
  };
  const jalankanSisa = () => { while (tugas.length) tugas.shift()(); };

  // Pembuka sambutan: diputar saat cover terbuka
  let intro = null;
  tugas.push(() => {
    intro = gsap.timeline({ paused: true });
    intro.from(".sambutan .kecil, .sambutan .nama-besar, .tgl-sambutan, #hitung", { opacity: 0, duration: .8, stagger: .12 }, .3);
  });

  tugas.push(() => {
    gsap.to("#progres", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });
  });

  const anginBunga = [];

  // Foto, profil mempelai, bingkai, dan lukisan sengaja DIAM (permintaan pemilik: terlalu banyak transisi terlihat norak).
  // Judul, kartu, cerita, dan galeri cukup memudar lewat [data-anim] di bawah. Jangan menambah animasi per bagian.

  // Penutup: kelopak turun pelan (hanya rustic)
  tugas.push(() => {
    let hujanPenutup = null;
    ScrollTrigger.create({ trigger: ".penutup", start: "top 70%", end: "bottom top",
      onEnter: () => { if (!hujanPenutup) hujanPenutup = pelanSakura("#hujanPenutup"); else hujanPenutup.start(); },
      onEnterBack: () => { if (hujanPenutup) hujanPenutup.start(); },
      onLeave: () => { if (hujanPenutup) hujanPenutup.stop(true); },
      onLeaveBack: () => { if (hujanPenutup) hujanPenutup.stop(true); } });
  });

  // Elemen lain: muncul halus saat discroll
  tugas.push(() => {
    gsap.set("[data-anim]", { y: 14, opacity: 0 });
    ScrollTrigger.batch("[data-anim]", { start: "top 90%", once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: .7, ease: "power2.out", overwrite: true }) });
  });

  // Mulai persiapan setelah animasi cover hampir selesai
  fontSiap.then(() => setTimeout(kerjakanBertahap, 1600));

  window.ucapanBaru = () => {
    const li = document.querySelector("#daftarUcapan li"); if (!li) return;
    gsap.from(li, { y: -20, opacity: 0, duration: .6, ease: "power3.out", delay: .3 });
    ScrollTrigger.refresh();
  };
  window.amplopTerbuka = (wadah) => {
    gsap.from(wadah.querySelectorAll(".kartu"), { y: 30, opacity: 0, duration: .7, stagger: .12, ease: "power3.out" });
    ScrollTrigger.refresh();
  };

  // 4. Tombol Buka Undangan ditekan
  window.bukaMulai = () => { jalankanSisa(); if (intro) intro.play(.1); };

  // 5. Cover sudah tergeser: scroll halus, hembusan angin pada bunga, hitung ulang posisi
  window.setelahBuka = () => {
    jalankanSisa();
    try {
      const lenis = window.lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      let kTerakhir = 0;
      lenis.on("scroll", (l) => {
        const k = gsap.utils.clamp(-12, 12, -(l.velocity || 0) * .5);
        if (Math.abs(k - kTerakhir) < .4) return; // jangan perbarui bila perubahan kecil
        kTerakhir = k; anginBunga.forEach((q, i) => q(i % 2 ? k * .8 : k));
      });
    } catch (e) {}
    senggang(() => ScrollTrigger.refresh());
  };
})();
