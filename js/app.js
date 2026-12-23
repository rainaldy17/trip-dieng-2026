/* Tampilan aplikasi. Isi rencana ada di data.js, hitungan ada di engine.js. */
(function () {
  "use strict";
  var T = window.TRIP, E = window.ENGINE;
  var KEY = "dieng26-v1";
  var VIEWS = ["beranda", "jalan", "jadwal", "peta", "rute", "wisata", "villa", "uang", "cek", "tim", "darurat", "menu", "data"];
  var KATEGORI = ["Tol", "Solar", "Makan", "Penginapan", "Tiket", "Parkir", "Oleh-oleh", "Lainnya"];
  var app = document.getElementById("app");

  /* ---------- Penyimpanan di HP ini ---------- */
  function awal() {
    var anggota = []; for (var i = 1; i <= T.peserta.dewasa; i++) anggota.push("Dewasa " + i);
    return {
      log: { pergi: {}, pulang: {} }, rencanaB: false,
      cek: {}, cekTambahan: [], wisataSudah: {},
      tim: { anggota: anggota, peran: {}, mobil: { m1: "Mobil 1", m2: "Mobil 2" } },
      villa: { kontak: "", checkin: "", sarapan: "Belum tahu", parkir: "", pelunasan: "", catatan: "" },
      uang: { setoran: {}, pengeluaran: [] },
      kalk: {}
    };
  }
  var S = (function () {
    try { var x = JSON.parse(localStorage.getItem(KEY)); if (x && x.log) return Object.assign(awal(), x); } catch (e) {}
    return awal();
  })();
  function simpan() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- Bantuan ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function maps(q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }
  function arah(q) { return "https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=" + encodeURIComponent(q); }
  var rp = E.rp, jam = E.jam;
  function sekarang() { return new Date(); }
  function toast(t) {
    var d = document.createElement("div"); d.className = "toast"; d.textContent = t; d.setAttribute("role", "status");
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200);
  }
  function salin(teks) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(teks).then(function () { toast("Tersalin. Tempel di WA."); }, function () { toast("Gagal menyalin. Tekan lama teksnya untuk salin manual."); });
    } else toast("Tekan lama teksnya untuk salin manual.");
  }
  function idBaru() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function inputJam(d) {
    var p = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(d);
    return p.replace(" ", "T");
  }

  /* ---------- Data turunan ---------- */
  function daftarPergi() {
    if (!S.rencanaB) return T.pergi;
    var i = T.pergi.findIndex(function (t) { return t.id === "p4"; });
    return T.pergi.slice(0, i + 1).concat(T.rencanaBTitik);
  }
  function hitungPergi() { return E.hitungPerjalanan(daftarPergi(), S.log.pergi, new Date(T.berangkat), "2026-12", 23); }
  function hitungPulang() { return E.hitungPerjalanan(T.pulang, S.log.pulang, E.wib("2026-12-26", "08:00"), "2026-12", 26); }
  function tibaDieng() {
    var h = hitungPergi();
    var t = h.find(function (x) { return x.titik.jenis === "arrive"; });
    return t ? t : null;
  }
  function fase() {
    var n = sekarang();
    var kumpul = new Date(T.kumpul);
    var dieng = tibaDieng();
    if (n < new Date(kumpul.getTime() - 6 * 3600000)) return "persiapan";
    if (!(S.log.pergi[dieng.titik.id]) && n < E.wib("2026-12-24", "13:00")) return "pergi";
    if (!S.log.pulang.q0 && n < E.wib("2026-12-26", "10:30")) return "dieng";
    if (!S.log.pulang.q7 && n < new Date(T.selesai)) return "pulang";
    return "selesai";
  }
  function kasSekarang() {
    var p = S.uang.pengeluaran.map(function (x) { return { jumlah: x.jumlah, sumber: x.sumber, diganti: x.diganti }; });
    return E.kas(S.tim.anggota, S.uang.setoran, p);
  }
  function anggaranSekarang() {
    var k = S.kalk;
    return E.anggaran(T.anggaran, {
      hargaSolar: +k.hargaSolar || T.anggaran.hargaSolar, kmPerLiter: +k.kmPerLiter || T.anggaran.kmPerLiter,
      hargaVilla: +k.hargaVilla || T.villa.hargaListing, makanPerOrang: +k.makanPerOrang || T.anggaran.makanPerOrang,
      dewasa: T.peserta.dewasa
    });
  }

  /* ---------- Komponen ---------- */
  function kartuSaran(jenis) {
    var h = jenis === "pulang" ? hitungPulang() : hitungPergi();
    var s = E.saran(h, sekarang(), { rencanaB: T.rencanaB });
    var label = { siap: "Siap", tunggu: "Tunggu", lanjut: "Lanjut", planb: "Rencana B", selesai: "Selesai" }[s.status];
    var cls = { siap: "", tunggu: "tunggu", lanjut: "", planb: "planb", selesai: "selesai" }[s.status];
    var berikut = s.berikut;
    var html = '<section class="card state ' + cls + '"><div class="row between"><span class="chip ' + (s.status === "tunggu" ? "warn" : s.status === "planb" ? "bad" : s.status === "selesai" ? "good" : "") + '">' + label + '</span><span class="small muted">' + (jenis === "pulang" ? "Perjalanan pulang" : "Perjalanan pergi") + '</span></div>' +
      '<h2>' + esc(s.judul) + '</h2><p>' + esc(s.teks) + '</p>';
    if (s.status === "planb" && jenis !== "pulang" && !S.rencanaB) html += '<button class="btn bad" data-act="planb-on">Aktifkan Rencana B</button>';
    if (s.status === "planb" && jenis !== "pulang" && !S.rencanaB) berikut = null;
    if (berikut) {
      html += '<div class="stat"><span>Titik berikutnya</span><b>' + esc(berikut.titik.nama) + '</b><span>Perkiraan tiba ' + jam(s.perkiraan || berikut.tiba) + (berikut.tibaMin && !berikut.dicatat ? " (rentang " + jam(berikut.tibaMin) + "–" + jam(berikut.tibaMax) + ")" : "") + '</span></div>' +
        '<div class="row"><button class="btn" data-act="tiba" data-jenis="' + jenis + '" data-id="' + berikut.titik.id + '">Sampai di ' + esc(pendek(berikut.titik.nama)) + '</button>' +
        '<a class="btn ghost" href="' + arah(berikut.titik.maps) + '" target="_blank" rel="noopener">Arah di Maps</a></div>';
      if (berikut.titik.lakukan) html += '<details><summary>Yang dilakukan di sana</summary><ul class="dots">' + berikut.titik.lakukan.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></details>";
    }
    return html + "</section>";
  }
  function pendek(n) { return n.replace(/^Rencana B: /, "").split(/[(:]/)[0].trim(); }

  function daftarTitik(jenis) {
    var h = jenis === "pulang" ? hitungPulang() : hitungPergi();
    var terakhir = -1; h.forEach(function (x, i) { if (x.dicatat) terakhir = i; });
    return '<ol class="cp">' + h.map(function (x, i) {
      var t = x.titik, kelas = (x.dicatat ? "done " : "") + (i === terakhir + 1 ? "cur " : "") + (t.jenis === "climb" || t.jenis === "decision" ? "hot" : "");
      var waktu = x.dicatat ? "Tercatat " + jam(x.tiba) : "Perkiraan " + jam(x.tiba) + (i > 0 ? " (" + jam(x.tibaMin) + "–" + jam(x.tibaMax) + ")" : "");
      var tunggu = x.tunggu ? '<div class="small"><span class="chip warn">Jangan lanjut sebelum ' + jam(x.tunggu) + "</span></div>" : "";
      var batas = x.batas ? '<div class="small"><span class="chip bad">Batas ' + t.batasAkhir.replace(":", ".") + "</span></div>" : "";
      return '<li class="' + kelas + '"><div class="row between"><h3>' + esc(t.nama) + '</h3><span class="eta">' + waktu + "</span></div>" + tunggu + batas +
        '<details' + (i === terakhir + 1 ? " open" : "") + '><summary>Detail & catat</summary><ul class="dots">' + (t.lakukan || []).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + '</ul>' +
        '<div class="row" style="margin-top:8px"><button class="btn sm" data-act="tiba" data-jenis="' + jenis + '" data-id="' + t.id + '">Sampai sekarang</button>' +
        '<label style="flex:1;min-width:170px">Atau isi jam tiba<input type="datetime-local" data-act="jamtiba" data-jenis="' + jenis + '" data-id="' + t.id + '" value="' + (x.dicatat ? inputJam(x.tiba) : "") + '"></label>' +
        (x.dicatat ? '<button class="btn sm ghost" data-act="hapus-tiba" data-jenis="' + jenis + '" data-id="' + t.id + '">Hapus</button>' : "") +
        '<a class="btn sm ghost" href="' + arah(t.maps) + '" target="_blank" rel="noopener">Maps</a></div></details></li>';
    }).join("") + "</ol>";
  }

  function tabelHari1() {
    var d = tibaDieng(); if (!d) return "";
    var j = E.jadwalHari1(T.hari1Program, d.tiba, "2026-12-24"), n = sekarang();
    return '<div class="tbl"><table><tbody>' + j.map(function (x) {
      var cls = x.lewati ? "skip" : (n >= x.selesai ? "past" : (n >= x.mulai ? "now" : ""));
      return '<tr class="' + cls + '"><td class="t">' + jam(x.mulai) + "</td><td>" + esc(x.nama) + (x.lewati ? " · lewati, pindah ke Jumat" : "") + "</td></tr>";
    }).join("") + "</tbody></table></div>" + '<p class="small muted">Dihitung dari ' + (d.dicatat ? "jam tiba yang dicatat" : "perkiraan") + " tiba di Dieng: " + jam(d.tiba) + ".</p>";
  }

  /* ---------- Halaman ---------- */
  var V = {};

  V.beranda = function () {
    var f = fase(), n = sekarang(), html = "";
    if (f === "persiapan") {
      var sisa = new Date(T.berangkat) - n, hari = Math.floor(sisa / 864e5), jm = Math.floor(sisa % 864e5 / 36e5);
      var tugas = T.checklist.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c[0] === "persiapan" && !S.cek["b" + x.i]; }).slice(0, 4);
      var k = kasSekarang(), target = T.anggaran.kasPerDewasa * T.peserta.dewasa;
      html += '<section class="card"><span class="kicker">Menuju berangkat</span><div class="row"><span class="big">' + hari + ' hari ' + jm + ' jam</span></div><p class="muted">Rabu 23 Desember, kumpul 21.30, berangkat 22.00 dari Nambo Jaya.</p></section>';
      html += '<section class="card"><div class="row between"><h2>Tugas berikutnya</h2><a href="#cek" class="small">Semua</a></div>' +
        (tugas.length ? '<ul class="check">' + tugas.map(function (x) { return itemCek("b" + x.i, x.c[1], x.c[2]); }).join("") + "</ul>" : '<p class="okbox">Semua tugas persiapan sudah dicentang.</p>') + "</section>";
      html += '<section class="card"><div class="row between"><h2>Kas rombongan</h2><a href="#uang" class="small">Buka</a></div><div class="row"><div class="progress"><i style="width:' + Math.min(100, k.totalSetor / target * 100) + '%"></i></div><span class="small">' + rp(k.totalSetor) + " / " + rp(target) + "</span></div></section>";
      html += ringkasCepat();
    } else if (f === "pergi") {
      html += kartuSaran("pergi") + '<section class="card"><p class="small">Semua titik dan aturan Krakalan ada di tab <a href="#jalan">Jalan</a>. Posisi rombongan di <a href="#peta">Peta</a>.</p></section>';
    } else if (f === "dieng") {
      html += kartuSekarang() + ringkasCepat();
    } else if (f === "pulang") {
      html += kartuSaran("pulang");
    } else {
      var kk = kasSekarang();
      html += '<section class="card state selesai"><span class="chip good">Selesai</span><h2>Perjalanan selesai</h2><p>Total pengeluaran ' + rp(kk.total) + ", sisa kas " + rp(kk.sisaKas) + '.</p><a class="btn" href="#uang">Lihat penyelesaian kas</a></section>';
    }
    return html;
  };

  function kartuSekarang() {
    var n = sekarang(), hariIni = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(n);
    if (hariIni === "2026-12-24") return '<section class="card state"><span class="kicker">Hari ini · Kamis 24 Des</span><h2>Program Hari 1</h2>' + tabelHari1() + "</section>";
    var d = T.jadwal.find(function (x) { return x.tanggal === hariIni; }) || T.jadwal[2];
    var items = d.item.map(function (it) { return { t: E.wib(d.tanggal, it[0]), s: it[1] }; });
    var berikut = items.find(function (x) { return x.t > n; });
    return '<section class="card state"><span class="kicker">' + esc(d.judul) + '</span>' + (berikut ? '<h2>Berikutnya jam ' + jam(berikut.t) + '</h2><p>' + esc(berikut.s) + "</p>" : "<h2>Agenda hari ini selesai</h2>") + '<a href="#jadwal" class="small">Jadwal lengkap</a></section>';
  }
  function ringkasCepat() {
    return '<section class="card"><h2>Akses cepat</h2><div class="grid2">' +
      '<a class="btn ghost block" href="' + arah(T.villa.lat + "," + T.villa.lng) + '" target="_blank" rel="noopener">Arah ke villa</a>' +
      '<a class="btn ghost block" href="#peta">Peta</a>' +
      '<a class="btn ghost block" href="#darurat">Darurat</a>' +
      '<a class="btn ghost block" href="#uang">Catat pengeluaran</a>' +
      '<a class="btn ghost block" href="#wisata">Wisata</a></div></section>';
  }

  V.jalan = function () {
    var tab = S._tabJalan || (fase() === "pulang" || fase() === "dieng" ? "pulang" : "pergi");
    var html = '<div class="tabs-inline" role="group" aria-label="Pilih perjalanan"><button data-act="tabjalan" data-v="pergi" aria-pressed="' + (tab === "pergi") + '">Pergi</button><button data-act="tabjalan" data-v="pulang" aria-pressed="' + (tab === "pulang") + '">Pulang</button></div>';
    html += kartuSaran(tab);
    if (tab === "pergi") {
      html += '<section class="card"><h2>Prinsipnya</h2><ul class="dots"><li><b>Tiba lebih cepat? Jangan maju.</b> Tidur di Banjaratma sampai 04.15. Krakalan harus dilewati saat terang.</li><li><b>Tiba terlambat?</b> Lewat dari jam 11.00 di GT Batang, langsung Rencana B.</li><li>Catat jam di setiap titik. Perkiraan berikutnya dan saran tunggu/lanjut akan menyesuaikan.</li></ul>' +
        '<div class="row"><span class="small">Rencana B (lewat Wonosobo):</span><button class="btn sm ' + (S.rencanaB ? "bad" : "ghost") + '" data-act="planb-toggle">' + (S.rencanaB ? "Aktif · matikan" : "Aktifkan") + "</button></div></section>";
    }
    html += '<section class="card"><h2>Semua titik</h2>' + daftarTitik(tab) + "</section>";
    if (tab === "pergi") html += '<section class="card"><h2>Aturan Tanjakan Krakalan</h2><div class="alert"><ul class="dots">' + T.aturanKrakalan.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul></div><p class=\"note\"><b>Rencana B:</b> " + esc(T.rencanaB) + "</p></section>";
    else html += '<section class="card"><div class="alert"><b>Jangan turun lewat Sikarim atau Krakalan.</b> Google Maps mungkin menyarankan jalan pintas lewat Sikarim: abaikan, tetap lewat pertigaan Dieng – Kejajar – Wonosobo. Di turunan pakai gigi rendah.</div></section>';
    return html;
  };

  V.jadwal = function () {
    var n = sekarang();
    return T.jadwal.map(function (d) {
      var isi;
      if (d.tanggal === "2026-12-24") {
        isi = '<p class="small muted">' + esc(d.catatan) + "</p><h3>Perjalanan sampai Dieng</h3>" + tabelHariIni(d, n) + "<h3>Program di Dieng</h3>" + tabelHari1();
      } else isi = tabelHariIni(d, n);
      return '<section class="card"><h2>' + esc(d.judul) + "</h2>" + isi + "</section>";
    }).join("") + '<section class="card"><p class="note">Hujan dan kabut di Dieng biasanya mulai setelah jam 13.00. Semua wisata luar ruangan diletakkan di pagi hari.</p></section>';
  };
  function tabelHariIni(d, n) {
    var items = d.item.filter(function (it) { return d.tanggal !== "2026-12-24" || it[0] < "08:00"; });
    return '<div class="tbl"><table><tbody>' + items.map(function (it, i) {
      var t = E.wib(d.tanggal, it[0]), next = items[i + 1] ? E.wib(d.tanggal, items[i + 1][0]) : new Date(t.getTime() + 36e5);
      var cls = n >= next ? "past" : (n >= t ? "now" : "");
      return '<tr class="' + cls + '"><td class="t">' + it[0].replace(":", ".") + "</td><td>" + esc(it[1]) + "</td></tr>";
    }).join("") + "</tbody></table></div>";
  }

  V.rute = function () {
    function blok(judul, daftar, info) {
      return '<section class="card"><h2>' + judul + "</h2>" + (info || "") + '<ol class="cp">' + daftar.map(function (t) {
        return '<li class="' + (t.jenis === "climb" || t.jenis === "decision" ? "hot" : "") + '"><div class="row between"><h3>' + esc(t.nama) + '</h3><a class="small" href="' + maps(t.maps) + '" target="_blank" rel="noopener">Maps</a></div><ul class="dots small">' + (t.lakukan || []).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></li>";
      }).join("") + "</ol></section>";
    }
    return blok("Pergi · ± 447 km lewat Bawang – Krakalan", T.pergi, '<p class="small muted">Tol sampai GT Batang, lalu Subah – Limpung – Bawang – Deles – Krakalan – Tol Kahyangan – Dieng Kulon – Sembungan.</p>') +
      blok("Rencana B · lewat Wonosobo", T.rencanaBTitik, '<p class="small muted">' + esc(T.rencanaB) + "</p>") +
      blok("Pulang · ± 590 km lewat Wonosobo", T.pulang, '<p class="alert small">Tidak turun lewat Krakalan atau Sikarim. Rest Area KM 456 (Salatiga) tidak dilewati.</p>');
  };

  V.wisata = function () {
    return '<section class="card"><p class="small muted">Jarak dari villa. Jam buka adalah perkiraan, cek di loket.</p></section>' + T.wisata.map(function (w) {
      var sudah = !!S.wisataSudah[w.id];
      return '<section class="card"><div class="row between"><h2>' + esc(w.nama) + '</h2>' + (w.lewati ? '<span class="chip bad">Dilewati</span>' : sudah ? '<span class="chip good">Sudah</span>' : '<span class="chip">' + esc(w.waktu) + "</span>") + "</div>" +
        '<div class="grid2"><div class="stat"><span>Dari villa</span><b>' + esc(w.jarak) + '</b></div><div class="stat"><span>Lama</span><b>' + esc(w.lama) + '</b></div></div>' +
        '<p class="small"><b>Buka:</b> ' + esc(w.buka) + '</p><p class="small"><b>Untuk anak:</b> ' + esc(w.anak) + "</p>" +
        '<div class="row"><a class="btn sm ghost" href="' + arah(w.maps) + '" target="_blank" rel="noopener">Arah</a>' + (w.lewati ? "" : '<button class="btn sm ' + (sudah ? "ghost" : "") + '" data-act="wisata" data-id="' + w.id + '">' + (sudah ? "Batal tandai" : "Tandai sudah") + "</button>") + "</div></section>";
    }).join("");
  };

  V.villa = function () {
    var v = T.villa, s = S.villa;
    function f(id, label, ph) { return '<label for="v-' + id + '">' + label + '<input id="v-' + id + '" data-act="villa" data-k="' + id + '" value="' + esc(s[id]) + '" placeholder="' + esc(ph || "") + '"></label>'; }
    return '<section class="card state selesai"><span class="chip good">Sudah DP</span><h2>' + esc(v.nama) + '</h2><p class="small">' + esc(v.alamat) + '</p><div class="row"><a class="btn" href="' + arah(v.lat + "," + v.lng) + '" target="_blank" rel="noopener">Arah ke villa</a><a class="btn ghost" href="' + v.listing + '" target="_blank" rel="noopener">Listing</a></div></section>' +
      '<section class="card"><h2>Fakta villa</h2><div class="tbl"><table><tbody>' + v.fakta.map(function (x) { return '<tr><th scope="row">' + esc(x[0]) + "</th><td>" + esc(x[1]) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section class="card"><h2>Catatan dari pengelola</h2><p class="small muted">Isi setelah pengelola menjawab. Tersimpan di HP ini.</p><div class="form">' +
      f("kontak", "Nomor pengelola", "08xx") + f("checkin", "Jam check-in / titip barang", "mis. 14.00, boleh titip barang") +
      '<label for="v-sarapan">Sarapan<select id="v-sarapan" data-act="villa" data-k="sarapan">' + ["Belum tahu", "Termasuk", "Tidak termasuk"].map(function (o) { return "<option" + (s.sarapan === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></label>" +
      f("parkir", "Posisi parkir 2 mobil", "") + f("pelunasan", "Sisa pelunasan & caranya", "") + f("catatan", "Catatan lain", "") + "</div>" +
      (s.kontak ? '<p>Hubungi: <b>' + esc(s.kontak) + '</b> · <a href="https://wa.me/' + esc(s.kontak.replace(/\D/g, "").replace(/^0/, "62")) + '" target="_blank" rel="noopener">Buka WA</a></p>' : "") + "</section>" +
      '<section class="card"><h2>Pesan konfirmasi</h2><div class="tpl" id="tpl-villa">' + esc(v.pesanKonfirmasi) + '</div><button class="btn" data-act="salin" data-src="tpl-villa">Salin pesan</button></section>' +
      '<section class="card"><h2>Hidup di villa</h2><ul class="dots"><li>Kamar mandi hanya 1: mandi bergiliran setelah makan malam, 10 menit per orang.</li><li>Sembungan desa tertinggi di Jawa (± 2.300 mdpl). Malam bisa mendekati 0°C: anak tidur pakai kaus kaki dan kupluk.</li><li>Tutup pintu dan jendela sejak sore supaya hangat.</li></ul></section>';
  };

  V.uang = function () {
    var k = kasSekarang(), a = anggaranSekarang(), ang = S.tim.anggota, target = T.anggaran.kasPerDewasa;
    var tab = S._tabUang || "ringkas";
    var html = '<div class="tabs-inline" role="group" aria-label="Bagian kas">' + [["ringkas", "Ringkasan"], ["catat", "Catat"], ["setoran", "Setoran"], ["anggaran", "Anggaran"], ["akhir", "Penyelesaian"]].map(function (t) {
      return '<button data-act="tabuang" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + "</button>";
    }).join("") + "</div>";
    if (tab === "ringkas") {
      var perKat = {}; S.uang.pengeluaran.forEach(function (p) { perKat[p.kategori] = (perKat[p.kategori] || 0) + (+p.jumlah || 0); });
      var anggKat = {}; a.baris.forEach(function (b) { anggKat[b[0]] = (anggKat[b[0]] || 0) + b[3]; });
      html += '<section class="card"><div class="grid2"><div class="stat"><span>Kas terkumpul</span><b>' + rp(k.totalSetor) + '</b></div><div class="stat"><span>Total pengeluaran</span><b>' + rp(k.total) + '</b></div><div class="stat"><span>Sisa kas</span><b>' + rp(k.sisaKas) + '</b></div><div class="stat"><span>Talangan belum diganti</span><b>' + rp(k.talanganBelum) + "</b></div></div>" +
        '<p class="small muted">Rencana anggaran ' + rp(a.total) + " · kas Rp " + target.toLocaleString("id-ID") + " per dewasa.</p></section>";
      html += '<section class="card"><h2>Pemakaian per kategori</h2><div class="tbl"><table><thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Anggaran</th></tr></thead><tbody>' +
        KATEGORI.map(function (c) { var t = perKat[c] || 0, g = anggKat[c] || 0; return "<tr><td>" + c + (g && t > g ? ' <span class="chip bad">lebih</span>' : "") + '</td><td class="num">' + rp(t) + '</td><td class="num">' + (g ? rp(g) : "–") + "</td></tr>"; }).join("") + "</tbody></table></div></section>";
      html += solarRingkas();
      html += '<section class="card"><h2>Pengeluaran terakhir</h2>' + daftarPengeluaran(8) + '<button class="btn" data-act="tabuang" data-v="catat">Catat pengeluaran</button></section>';
    } else if (tab === "catat") {
      html += '<section class="card"><h2>Catat pengeluaran</h2><form id="f-keluar" class="form">' +
        '<label for="k-ket">Untuk apa<input id="k-ket" name="ket" required placeholder="mis. Makan siang Dieng"></label>' +
        '<label for="k-jml">Jumlah (Rp)<input id="k-jml" name="jumlah" type="number" inputmode="numeric" min="0" step="500" required></label>' +
        '<label for="k-kat">Kategori<select id="k-kat" name="kategori">' + KATEGORI.map(function (c) { return "<option>" + c + "</option>"; }).join("") + "</select></label>" +
        '<label for="k-src">Dibayar dari<select id="k-src" name="sumber"><option value="kas">Kas rombongan</option>' + ang.map(function (n) { return '<option value="' + esc(n) + '">Ditalangi ' + esc(n) + "</option>"; }).join("") + "</select></label>" +
        '<label for="k-mobil">Mobil (untuk tol/solar)<select id="k-mobil" name="mobil"><option value="">–</option><option value="m1">' + esc(S.tim.mobil.m1) + '</option><option value="m2">' + esc(S.tim.mobil.m2) + "</option></select></label>" +
        '<label for="k-liter">Liter (kalau solar)<input id="k-liter" name="liter" type="number" inputmode="decimal" min="0" step="0.1"></label>' +
        '<button class="btn" type="submit">Simpan</button></form></section>';
      html += '<section class="card"><h2>Semua pengeluaran</h2>' + daftarPengeluaran(0) + "</section>";
    } else if (tab === "setoran") {
      html += '<section class="card"><h2>Setoran kas</h2><p class="small muted">Target Rp ' + target.toLocaleString("id-ID") + " per dewasa. Anak tidak dihitung. Ubah nama di menu Tim.</p>" +
        '<div class="tbl"><table><tbody>' + ang.map(function (n) {
          var v = +(S.uang.setoran[n] || 0);
          return '<tr><td>' + esc(n) + (v >= target ? ' <span class="chip good">lunas</span>' : "") + '</td><td style="width:45%"><input aria-label="Setoran ' + esc(n) + '" type="number" inputmode="numeric" min="0" step="50000" data-act="setor" data-n="' + esc(n) + '" value="' + (v || "") + '"></td><td><button class="btn sm ghost" data-act="setor-penuh" data-n="' + esc(n) + '">Lunas</button></td></tr>';
        }).join("") + '<tr class="total"><td>Total</td><td class="num">' + rp(k.totalSetor) + "</td><td></td></tr></tbody></table></div></section>";
    } else if (tab === "anggaran") {
      var kk = S.kalk;
      function inp(id, label, nilai, step) { return '<label for="a-' + id + '">' + label + '<input id="a-' + id + '" type="number" min="0" step="' + step + '" data-act="kalk" data-k="' + id + '" value="' + nilai + '"></label>'; }
      html += '<section class="card"><h2>Kalkulator anggaran</h2><div class="form">' + inp("hargaSolar", "Harga solar per liter", kk.hargaSolar || T.anggaran.hargaSolar, 100) + inp("kmPerLiter", "Konsumsi km/liter", kk.kmPerLiter || T.anggaran.kmPerLiter, 0.5) + inp("hargaVilla", "Villa per malam", kk.hargaVilla || T.villa.hargaListing, 50000) + inp("makanPerOrang", "Makan per dewasa per kali", kk.makanPerOrang || T.anggaran.makanPerOrang, 5000) + "</div>" +
        '<div class="grid2"><div class="stat"><span>Total</span><b>' + rp(a.total) + '</b></div><div class="stat"><span>Per dewasa (÷' + T.peserta.dewasa + ')</span><b>' + rp(a.perDewasa) + '</b></div><div class="stat"><span>Per mobil (tol + solar)</span><b>' + rp(a.perMobil) + "</b></div></div>" +
        '<div class="tbl"><table><thead><tr><th>Pos</th><th>Dasar</th><th class="num">Rupiah</th></tr></thead><tbody>' + a.baris.map(function (b) { return "<tr><td>" + b[1] + "</td><td class=\"small\">" + esc(b[2]) + '</td><td class="num">' + rp(b[3]) + "</td></tr>"; }).join("") + '<tr class="total"><td>Total</td><td></td><td class="num">' + rp(a.total) + "</td></tr></tbody></table></div>" +
        '<p class="small muted">Makan dihitung 9 kali (bekal sarapan 24 Des sampai makan di Banjaratma saat pulang). Kalau sarapan termasuk di villa, kurangi ± Rp 960 ribu.</p></section>';
      html += '<section class="card"><h2>Tol per mobil</h2><div class="tbl"><table><thead><tr><th>Ruas</th><th class="num">Pergi</th><th class="num">Pulang</th></tr></thead><tbody>' + T.tol.map(function (t) { return "<tr><td>" + t[0] + '</td><td class="num">' + (t[1] ? rp(t[1]) : "–") + '</td><td class="num">' + (t[2] ? rp(t[2]) : "–") + "</td></tr>"; }).join("") + '<tr class="total"><td>Jumlah</td><td class="num">' + rp(T.anggaran.tolPergi) + '</td><td class="num">' + rp(T.anggaran.tolPulang) + '</td></tr></tbody></table></div><p class="small muted">E-toll Rp 1.000.000 per mobil + kartu cadangan Rp 200.000. Tarif mengacu pada data Maret 2026.</p></section>';
    } else {
      html += '<section class="card"><h2>Penyelesaian akhir</h2><p class="small muted">Total pengeluaran dibagi rata ' + ang.length + " dewasa (" + rp(k.bagian) + " per orang). Angka positif berarti orang itu menerima uang kembali, negatif berarti masih harus membayar.</p>" +
        '<div class="tbl"><table><thead><tr><th>Nama</th><th class="num">Setor</th><th class="num">Talangan</th><th class="num">Hasil</th></tr></thead><tbody>' + k.akhir.map(function (x) {
          return "<tr><td>" + esc(x.nama) + '</td><td class="num">' + rp(x.setor) + '</td><td class="num">' + rp(x.talangan) + '</td><td class="num"><b style="color:var(' + (x.bersih >= 0 ? "--ok" : "--danger") + ')">' + (x.bersih >= 0 ? "terima " : "bayar ") + rp(Math.abs(x.bersih)) + "</b></td></tr>";
        }).join("") + "</tbody></table></div><p class=\"small\">Jumlah semua hasil sama dengan sisa kas di tangan bendahara: <b>" + rp(k.sisaKas) + "</b>.</p>" +
        '<button class="btn" data-act="salin-laporan">Salin laporan kas untuk WA</button></section>';
    }
    return html;
  };
  function solarRingkas() {
    var m = { m1: { rp: 0, l: 0 }, m2: { rp: 0, l: 0 } };
    S.uang.pengeluaran.forEach(function (p) { if (p.kategori === "Solar" && m[p.mobil]) { m[p.mobil].rp += +p.jumlah || 0; m[p.mobil].l += +p.liter || 0; } });
    if (!m.m1.rp && !m.m2.rp) return "";
    return '<section class="card"><h2>Solar per mobil</h2><div class="grid2">' + ["m1", "m2"].map(function (id) { return '<div class="stat"><span>' + esc(S.tim.mobil[id]) + "</span><b>" + rp(m[id].rp) + "</b><span>" + (m[id].l ? m[id].l.toFixed(1) + " liter" : "liter belum dicatat") + "</span></div>"; }).join("") + "</div></section>";
  }
  function daftarPengeluaran(batas) {
    var arr = S.uang.pengeluaran.slice().reverse(); if (batas) arr = arr.slice(0, batas);
    if (!arr.length) return '<p class="muted">Belum ada pengeluaran.</p>';
    return '<div class="tbl"><table><tbody>' + arr.map(function (p) {
      var dari = p.sumber === "kas" ? "Kas" : "Talangan " + esc(p.sumber) + (p.diganti ? " · sudah diganti" : "");
      return "<tr><td>" + esc(p.ket) + '<div class="small muted">' + esc(p.kategori) + " · " + dari + " · " + jam(new Date(p.t)) + "</div>" +
        (p.sumber !== "kas" ? '<button class="btn sm ghost" data-act="ganti" data-id="' + p.id + '">' + (p.diganti ? "Batal diganti" : "Tandai sudah diganti kas") + "</button>" : "") +
        '</td><td class="num">' + rp(p.jumlah) + '<div><button class="btn sm bad" data-act="hapus-keluar" data-id="' + p.id + '" aria-label="Hapus ' + esc(p.ket) + '">Hapus</button></div></td></tr>';
    }).join("") + "</tbody></table></div>";
  }

  function itemCek(id, kapan, teks, hapus) {
    return '<li><label for="c-' + id + '"><input type="checkbox" id="c-' + id + '" data-act="cek" data-id="' + id + '"' + (S.cek[id] ? " checked" : "") + "><span>" + (kapan ? '<span class="when">' + esc(kapan) + "</span>" : "") + esc(teks) + "</span></label>" +
      (hapus ? '<button class="btn sm bad" data-act="hapus-cek" data-id="' + id + '">Hapus</button>' : "") + "</li>";
  }
  V.cek = function () {
    var grup = S._tabCek || "persiapan";
    var nama = { persiapan: "Persiapan", orang: "Per orang", anak: "Anak", umum: "Umum", mobil: "Mobil" };
    var semua = T.checklist.map(function (c, i) { return { id: "b" + i, g: c[0], k: c[1], t: c[2] }; }).concat(S.cekTambahan.map(function (c) { return { id: c.id, g: c.g, k: "", t: c.t, tambahan: true }; }));
    var dlm = semua.filter(function (x) { return x.g === grup; }), selesai = dlm.filter(function (x) { return S.cek[x.id]; }).length;
    return '<div class="tabs-inline" role="group" aria-label="Kelompok checklist">' + Object.keys(nama).map(function (g) { return '<button data-act="tabcek" data-v="' + g + '" aria-pressed="' + (g === grup) + '">' + nama[g] + "</button>"; }).join("") + "</div>" +
      '<section class="card"><div class="row"><div class="progress"><i style="width:' + (dlm.length ? selesai / dlm.length * 100 : 0) + '%"></i></div><span class="small">' + selesai + " / " + dlm.length + '</span></div><ul class="check">' + dlm.map(function (x) { return itemCek(x.id, x.k, x.t, x.tambahan); }).join("") + "</ul>" +
      '<form id="f-cek" class="row"><label for="cek-baru" style="flex:1">Tambah item<input id="cek-baru" required placeholder="Item baru"></label><button class="btn" type="submit">Tambah</button></form><p class="small muted">Centang tersimpan di HP ini.</p></section>';
  };

  V.tim = function () {
    var p = S.tim.peran;
    var peran = [["bendahara", "Bendahara (pegang kas & aplikasi utama)"], ["m1a", "Mobil 1 · Sopir A (malam & tol)"], ["m1b", "Mobil 1 · Sopir B (Krakalan & turunan)"], ["m2a", "Mobil 2 · Sopir A"], ["m2b", "Mobil 2 · Sopir B"], ["anak", "Penanggung jawab anak & P3K"], ["navigator", "Navigator & pencatat jam titik"]];
    return '<section class="card"><h2>Anggota dewasa</h2><p class="small muted">Nama dipakai di setoran dan pembagian kas.</p><div class="form">' + S.tim.anggota.map(function (n, i) { return '<label for="ang-' + i + '">Dewasa ' + (i + 1) + '<input id="ang-' + i + '" data-act="anggota" data-i="' + i + '" value="' + esc(n) + '"></label>'; }).join("") + "</div></section>" +
      '<section class="card"><h2>Peran</h2><div class="form">' + peran.map(function (r) { return '<label for="pr-' + r[0] + '">' + r[1] + '<input id="pr-' + r[0] + '" data-act="peran" data-k="' + r[0] + '" value="' + esc(p[r[0]] || "") + '" placeholder="Nama"></label>'; }).join("") + "</div></section>" +
      '<section class="card"><h2>Mobil</h2><div class="form"><label for="mb-1">Mobil 1 (nama / plat)<input id="mb-1" data-act="mobil" data-k="m1" value="' + esc(S.tim.mobil.m1) + '"></label><label for="mb-2">Mobil 2 (nama / plat)<input id="mb-2" data-act="mobil" data-k="m2" value="' + esc(S.tim.mobil.m2) + '"></label></div>' +
      '<p class="note small">Pembagian sopir: Sopir A menyetir malam sampai Banjaratma dan KM 344A. Sopir B tidur, lalu memegang Krakalan pagi hari dan turunan Dieng–Wonosobo saat pulang.</p></section>';
  };

  V.darurat = function () {
    return '<section class="card"><h2>Nomor darurat</h2><div class="sos">' + T.darurat.map(function (d) { return '<a href="tel:' + d[0] + '"><b>' + d[0] + "</b><span>" + esc(d[1]) + "</span></a>"; }).join("") + '</div><p class="small muted">Kalau tombol tidak bisa menelepon, ketik nomornya manual.</p>' + (S.villa.kontak ? "<p>Pengelola villa: <b>" + esc(S.villa.kontak) + "</b></p>" : "") + "</section>" +
      '<section class="card"><h2>Fasilitas terdekat</h2><ul class="plain">' + T.faskes.map(function (f) { return '<li class="row between"><span><b>' + esc(f[0]) + '</b><br><span class="small muted">' + esc(f[1]) + '</span></span><a class="btn sm ghost" href="' + arah(f[2]) + '" target="_blank" rel="noopener">Arah</a></li>'; }).join("") + "</ul></section>" +
      '<section class="card"><h2>Kesehatan</h2>' + T.kesehatan.map(function (k) { return "<div><h3>" + esc(k[0]) + '</h3><p class="small">' + esc(k[1]) + "</p></div>"; }).join("") + "</section>";
  };

  V.menu = function () {
    var m = [["peta", "Peta", "Rute, posisi saya, wisata"], ["jalan", "Asisten jalan", "Tunggu atau lanjut di tiap titik"], ["jadwal", "Jadwal", "4 hari, menyesuaikan jam tiba"], ["rute", "Rute & peta", "Pergi, Rencana B, pulang"], ["villa", "Villa", "Omah Danau, kontak, pesan"], ["wisata", "Wisata", "Jarak, jam buka, anak"], ["uang", "Kas", "Catat, setoran, penyelesaian"], ["cek", "Checklist", "Persiapan & bawaan"], ["tim", "Tim", "Anggota, sopir, mobil"], ["darurat", "Darurat", "Nomor, faskes, kesehatan"], ["data", "Data & bagikan", "Pindah data antar HP"]];
    return '<section class="card"><div class="menu-grid">' + m.map(function (x) { return '<a href="#' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span></a>"; }).join("") + "</div></section>" +
      '<section class="card"><h2>Tautan</h2><ul class="plain">' + T.tautan.map(function (t) { return '<li><a href="' + t[1] + '" target="_blank" rel="noopener">' + esc(t[0]) + "</a></li>"; }).join("") + '</ul><p class="small muted">Versi ' + esc(T.versi) + ".</p></section>";
  };

  /* ---------- Peta skematis (SVG, jalan tanpa internet) ---------- */
  var gps = null, gpsPantau = null, gpsPesan = "";
  function jarakKm(a, b) {
    var R = 6371, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function ruteGoogle(k) {
    var r = T.peta.ruteGoogle[k];
    return "https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=" + encodeURIComponent(r.asal) + "&destination=" + encodeURIComponent(r.tujuan) + "&waypoints=" + encodeURIComponent(r.lewat.join("|"));
  }
  var SISI = { arjuna: "kanan", dpt: "kanan", kailasa: "kiri", bima: "kiri", sikidang: "kanan", warna: "kanan", sikunir: "kanan", prau: "kanan", curug: "kiri" };
  var LEVEL = {
    semua: { nama: "Seluruh rute", fokus: ["p0", "p1", "p2", "p3", "p4", "p8", "b1", "q4"], kota: ["Jakarta", "Semarang"], minH: 190 },
    naik: { nama: "Naik ke Dieng", fokus: ["p3", "p4", "p5", "p6", "p7", "p8", "b2"], kota: ["Pekalongan", "Bawang"] },
    dieng: { nama: "Sekitar villa", fokus: ["p8"], wisata: true }
  };
  function svgPeta(level) {
    var P = T.peta, L = LEVEL[level], W = 360, pad = 26;
    var titikFokus = L.fokus.map(function (id) { return P.titik[id]; });
    if (L.wisata) Object.keys(P.wisata).forEach(function (k) { if (k !== "tambi") titikFokus.push(P.wisata[k]); });
    var lat = titikFokus.map(function (x) { return x[0]; }), lng = titikFokus.map(function (x) { return x[1]; });
    var n = Math.max.apply(0, lat), s = Math.min.apply(0, lat), w = Math.min.apply(0, lng), e = Math.max.apply(0, lng);
    var kos = Math.cos((n + s) / 2 * Math.PI / 180);
    var lebar = (e - w) * kos, tinggi = n - s;
    var dalam = W - 2 * pad, skala = dalam / lebar, H = tinggi * skala + 2 * pad;
    var minH = L.minH || 240;
    if (H < minH) { var tambah = (minH - H) / skala / 2; n += tambah; s -= tambah; H = minH; }
    if (H > 540) { skala = (540 - 2 * pad) / tinggi; var tambahLng = (dalam / skala / kos - (e - w)) / 2; w -= tambahLng; e += tambahLng; H = 540; }
    function xy(ll) { return [pad + (ll[1] - w) * kos * skala, pad + (n - ll[0]) * skala]; }
    function dalamPeta(p) { return p[0] > -40 && p[0] < W + 40 && p[1] > -40 && p[1] < H + 40; }
    function garis(ids, kelas) { return '<polyline class="' + kelas + '" points="' + ids.map(function (id) { return xy(P.titik[id]).map(function (v) { return v.toFixed(1); }).join(","); }).join(" ") + '"/>'; }
    var hp = hitungPergi(), hq = hitungPulang(), dicatat = {};
    hp.concat(hq).forEach(function (h) { if (h.dicatat) dicatat[h.titik.id] = true; });
    var svg = '<svg class="peta" viewBox="0 0 ' + W + " " + H.toFixed(0) + '" role="img" aria-label="Peta ' + L.nama + '">';
    svg += '<rect width="' + W + '" height="' + H.toFixed(0) + '" class="laut"/>';
    if (L.kota) P.kota.filter(function (k) { return L.kota === true || L.kota.indexOf(k[0]) > -1; }).forEach(function (k) { var p = xy([k[1], k[2]]); if (p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H) svg += '<text class="kota" x="' + p[0].toFixed(1) + '" y="' + (p[1] - 6).toFixed(1) + '" text-anchor="middle">' + esc(k[0]) + "</text>"; });
    if (level !== "dieng") {
      svg += garis(["q0", "q1", "q3", "q4", "q5", "q6", "q7"], "r-pulang");
      svg += garis(["p4", "b1", "b2", "b3"], "r-b");
      svg += garis(T.pergi.map(function (t) { return t.id; }), "r-pergi");
    }
    var label = [];
    if (L.wisata) {
      Object.keys(P.wisata).forEach(function (k) {
        var w0 = T.wisata.find(function (x) { return x.id === k; }); if (!w0) return;
        var p = xy(P.wisata[k]); if (!dalamPeta(p) || k === "cebong") return;
        label.push({ p: p, teks: w0.nama.split(/ [&+(]/)[0], kelas: w0.lewati ? "wis lewat" : (S.wisataSudah[k] ? "wis sudah" : "wis"), info: "w:" + k, sisi: SISI[k] });
      });
      label.push({ p: xy(P.titik.p8), teks: "Villa + Telaga Cebong", kelas: "villa", info: "t:p8", sisi: "kiri" });
    } else {
      var semua = T.pergi.concat(T.rencanaBTitik.slice(0, 2), T.pulang.filter(function (t) { return ["q4", "q6"].indexOf(t.id) > -1; }));
      semua.forEach(function (t) {
        var p = xy(P.titik[t.id]); if (!dalamPeta(p)) return;
        var kls = (t.id[0] === "b" ? "tb" : t.id[0] === "q" ? "tq" : "tp") + (t.jenis === "hold" || t.jenis === "decision" || t.jenis === "climb" ? " penting" : "") + (dicatat[t.id] ? " dicatat" : "");
        var namaPendek = { p0: "Nambo Jaya", p1: "Cipali", p2: "Banjaratma (tahan)", p4: "GT Batang", p8: "Villa", b1: "GT Bawen", q4: "KM 379B" };
        var teks = level === "semua" ? (["p0", "p1", "p2"].indexOf(t.id) > -1 ? namaPendek[t.id] : "") : pendek(t.nama).replace(/^Rest Area /i, "").replace(/^Keluar /, "");
        if (level === "semua" && t.id === "p8") teks = "Dieng";
        var atur = level === "semua" ? { p2: ["kiri", 18], p8: ["kanan", 20] }[t.id] : null;
        label.push({ p: p, teks: teks, kelas: kls, info: "t:" + t.id, sisi: atur && atur[0], dy: atur && atur[1] });
      });
    }
    label.forEach(function (l) {
      if (!l.teks && l.kelas.indexOf("penting") === -1 && level === "semua") { svg += '<g class="pt kecil ' + l.kelas + '" data-act="peta-info" data-info="' + l.info + '"><circle cx="' + l.p[0].toFixed(1) + '" cy="' + l.p[1].toFixed(1) + '" r="4"/></g>'; return; }
      var kanan = l.sisi ? l.sisi === "kanan" : l.p[0] < W * 0.62, dy = l.dy || 4;
      svg += '<g class="pt ' + l.kelas + '" data-act="peta-info" data-info="' + l.info + '" tabindex="0" role="button" aria-label="' + esc(l.teks) + '">' +
        '<circle cx="' + l.p[0].toFixed(1) + '" cy="' + l.p[1].toFixed(1) + '" r="' + (l.kelas.indexOf("villa") > -1 ? 8 : 6) + '"/>' +
        '<text x="' + (l.p[0] + (kanan ? 10 : -10)).toFixed(1) + '" y="' + (l.p[1] + dy).toFixed(1) + '" text-anchor="' + (kanan ? "start" : "end") + '">' + esc(l.teks) + "</text></g>";
    });
    if (gps) {
      var g = xy([gps.lat, gps.lng]);
      if (g[0] >= 0 && g[0] <= W && g[1] >= 0 && g[1] <= H) svg += '<circle class="gps-ring" cx="' + g[0].toFixed(1) + '" cy="' + g[1].toFixed(1) + '" r="14"/><circle class="gps" cx="' + g[0].toFixed(1) + '" cy="' + g[1].toFixed(1) + '" r="6"/>';
    }
    return svg + "</svg>";
  }
  function infoGps() {
    if (!gps) return gpsPesan ? '<p class="small muted">' + esc(gpsPesan) + "</p>" : "";
    var posisi = [gps.lat, gps.lng], terdekat = null;
    T.pergi.concat(T.rencanaBTitik, T.pulang).forEach(function (t) {
      var d = jarakKm(posisi, T.peta.titik[t.id]);
      if (!terdekat || d < terdekat.d) terdekat = { t: t, d: d };
    });
    var keVilla = jarakKm(posisi, T.peta.titik.p8);
    return '<div class="grid2"><div class="stat"><span>Titik terdekat</span><b>' + esc(pendek(terdekat.t.nama)) + "</b><span>± " + terdekat.d.toFixed(terdekat.d < 10 ? 1 : 0) + ' km garis lurus</span></div><div class="stat"><span>Ke villa</span><b>± ' + keVilla.toFixed(keVilla < 10 ? 1 : 0) + ' km</b><span>garis lurus, jalan sebenarnya lebih jauh</span></div></div><p class="small muted">Lokasi diperbarui ' + jam(new Date(gps.t)) + " · akurasi ± " + Math.round(gps.akurasi) + " m</p>";
  }
  V.peta = function () {
    var level = S._levelPeta || (fase() === "dieng" ? "dieng" : "semua");
    var html = '<div class="tabs-inline" role="group" aria-label="Skala peta">' + Object.keys(LEVEL).map(function (k) { return '<button data-act="levelpeta" data-v="' + k + '" aria-pressed="' + (k === level) + '">' + LEVEL[k].nama + "</button>"; }).join("") + "</div>";
    html += '<section class="card"><div class="peta-wrap">' + svgPeta(level) + '</div><div id="peta-info"></div>';
    html += level === "dieng"
      ? '<div class="legend small"><span><i class="lg villa"></i>Villa</span><span><i class="lg wis"></i>Wisata</span><span><i class="lg sudah"></i>Sudah</span><span><i class="lg lewat"></i>Dilewati</span></div>'
      : '<div class="legend small"><span><i class="ln pergi"></i>Pergi (Krakalan)</span><span><i class="ln b"></i>Rencana B</span><span><i class="ln pulang"></i>Pulang (Wonosobo)</span><span><i class="lg penting"></i>Titik tahan / batas</span></div>';
    html += '<div class="row"><button class="btn ' + (gpsPantau !== null ? "ghost" : "") + '" data-act="gps">' + (gpsPantau !== null ? "Matikan posisi saya" : "Tunjukkan posisi saya") + "</button></div>" + infoGps();
    html += '<p class="small muted">Peta ini skematis: garis lurus antartitik, bisa dibuka tanpa sinyal. GPS juga jalan tanpa sinyal. Untuk belok-belok jalan, pakai Google Maps di bawah. Ketuk titik untuk detail.</p></section>';
    html += '<section class="card"><h2>Buka rute lengkap di Google Maps</h2><p class="small">Rute sudah diberi titik lewat supaya Google Maps tidak memilih jalan lain.</p><div class="grid2">' +
      '<a class="btn block" href="' + ruteGoogle("pergi") + '" target="_blank" rel="noopener">Pergi lewat Krakalan</a>' +
      '<a class="btn bad block" href="' + ruteGoogle("rencanaB") + '" target="_blank" rel="noopener">Rencana B lewat Wonosobo</a>' +
      '<a class="btn ghost block" href="' + ruteGoogle("pulang") + '" target="_blank" rel="noopener">Pulang lewat Wonosobo</a>' +
      '<a class="btn ghost block" href="' + arah(T.villa.lat + "," + T.villa.lng) + '" target="_blank" rel="noopener">Dari sini ke villa</a></div>' +
      '<p class="note small">Mendekati Dieng, kalau Google Maps menyarankan lewat Sikarim saat pulang, abaikan. Tetap lewat Kejajar – Wonosobo.</p></section>';
    html += '<section class="card"><h2>Unduh peta offline (sekali saja, di rumah)</h2><ol class="small" style="margin:0;padding-left:1.2em;display:grid;gap:4px"><li>Buka Google Maps, ketik <b>Dieng</b>.</li><li>Ketuk foto profil → <b>Peta offline</b> → <b>Pilih peta Anda sendiri</b>.</li><li>Geser kotak sampai mencakup Batang, Bawang, Dieng, dan Wonosobo, lalu <b>Download</b>.</li></ol><p class="small muted">Dengan ini navigasi belok-belok tetap jalan saat sinyal hilang di tanjakan.</p></section>';
    return html;
  };
  function tampilInfoPeta(info) {
    var box = document.getElementById("peta-info"); if (!box) return;
    var jenis = info[0], id = info.slice(2), html;
    if (jenis === "w") {
      var w0 = T.wisata.find(function (x) { return x.id === id; });
      html = '<div class="stat"><span>Wisata · ' + esc(w0.jarak) + "</span><b>" + esc(w0.nama) + "</b><span>" + esc(w0.waktu) + " · " + esc(w0.anak) + '</span></div><div class="row"><a class="btn sm" href="' + arah(w0.maps) + '" target="_blank" rel="noopener">Arah</a><a class="btn sm ghost" href="#wisata">Detail wisata</a></div>';
    } else {
      var t = T.pergi.concat(T.rencanaBTitik, T.pulang).find(function (x) { return x.id === id; });
      html = '<div class="stat"><span>' + (id[0] === "q" ? "Pulang" : id[0] === "b" ? "Rencana B" : "Pergi") + (t.rencana ? " · rencana " + t.rencana.replace(":", ".") : "") + (t.tungguSampai ? " · tahan sampai " + t.tungguSampai.replace(":", ".") : "") + "</span><b>" + esc(t.nama) + "</b>" +
        (t.lakukan ? '<span>' + esc(t.lakukan[0]) + "</span>" : "") + '</div><div class="row"><a class="btn sm" href="' + arah(t.maps) + '" target="_blank" rel="noopener">Arah</a><a class="btn sm ghost" href="#jalan">Buka di Jalan</a></div>';
    }
    box.innerHTML = html;
  }
  function gpsToggle() {
    if (gpsPantau !== null) { navigator.geolocation.clearWatch(gpsPantau); gpsPantau = null; gps = null; gpsPesan = ""; render(); return; }
    if (!navigator.geolocation) { gpsPesan = "HP ini tidak mendukung lokasi."; render(); return; }
    gpsPesan = "Mencari lokasi…";
    gpsPantau = navigator.geolocation.watchPosition(function (p) {
      gps = { lat: p.coords.latitude, lng: p.coords.longitude, akurasi: p.coords.accuracy, t: Date.now() };
      if ((location.hash || "").slice(1) === "peta") render();
    }, function (err) {
      gpsPesan = err.code === 1 ? "Izin lokasi ditolak. Izinkan lokasi untuk situs ini di pengaturan browser." : "Lokasi belum didapat. Coba di tempat terbuka.";
      if (gpsPantau !== null) navigator.geolocation.clearWatch(gpsPantau);
      gpsPantau = null; gps = null; render();
    }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 30000 });
    render();
  }

  V.data = function () {
    return '<section class="card"><h2>Pindahkan data ke HP lain</h2><p class="small">Data (catatan jam, kas, checklist, nama tim) tersimpan di HP masing-masing. Supaya kas tidak dobel, <b>yang mencatat pengeluaran cukup bendahara</b>. Untuk menyalin semua data ke HP lain: salin kode di bawah, kirim lewat WA, lalu tempel di HP tujuan.</p>' +
      '<label for="exp">Kode data HP ini<textarea id="exp" readonly>' + esc(JSON.stringify(S)) + '</textarea></label><button class="btn" data-act="salin" data-src="exp">Salin kode data</button></section>' +
      '<section class="card"><h2>Tempel data dari HP lain</h2><label for="imp">Kode data<textarea id="imp" placeholder="Tempel kode di sini"></textarea></label><button class="btn warn" data-act="impor">Ganti data HP ini dengan kode</button></section>' +
      '<section class="card"><h2>Pasang di layar utama</h2><p class="small">Buka alamat GitHub Pages aplikasi ini di Chrome, lalu pilih menu ⋮ → <b>Tambahkan ke layar utama</b>. Setelah dibuka sekali saat ada sinyal, aplikasi tetap bisa dibuka tanpa sinyal di Dieng.</p></section>' +
      '<section class="card"><h2>Mulai dari awal</h2><button class="btn bad" data-act="reset">Hapus semua data di HP ini</button></section>';
  };

  /* ---------- Router ---------- */
  var konfirmasiReset = false;
  function render() {
    var v = (location.hash || "#beranda").slice(1);
    if (VIEWS.indexOf(v) === -1) v = "beranda";
    var judul = { beranda: "Trip Keluarga ke Dieng", jalan: "Asisten jalan", jadwal: "Jadwal", peta: "Peta", rute: "Rute & peta", wisata: "Wisata", villa: "Villa Omah Danau", uang: "Kas rombongan", cek: "Checklist", tim: "Tim", darurat: "Darurat", menu: "Menu", data: "Data & bagikan" }[v];
    document.getElementById("judul").textContent = judul;
    app.innerHTML = V[v]();
    document.querySelectorAll("nav.bottom a").forEach(function (a) {
      var aktif = a.dataset.nav === v || (a.dataset.nav === "menu" && ["rute", "wisata", "villa", "cek", "tim", "darurat", "data"].indexOf(v) > -1);
      if (aktif) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });

  /* ---------- Aksi ---------- */
  function catatTiba(jenis, id, waktu) { S.log[jenis][id] = waktu.toISOString(); simpan(); render(); toast("Tercatat jam " + jam(waktu)); }
  app.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b || b.tagName === "INPUT" || b.tagName === "SELECT") return;
    var d = b.dataset, act = d.act;
    if (act === "tiba") catatTiba(d.jenis, d.id, sekarang());
    else if (act === "hapus-tiba") { delete S.log[d.jenis][d.id]; simpan(); render(); }
    else if (act === "planb-on") { S.rencanaB = true; simpan(); render(); }
    else if (act === "planb-toggle") { S.rencanaB = !S.rencanaB; simpan(); render(); }
    else if (act === "tabjalan") { S._tabJalan = d.v; render(); }
    else if (act === "tabuang") { S._tabUang = d.v; render(); }
    else if (act === "levelpeta") { S._levelPeta = d.v; render(); }
    else if (act === "peta-info") tampilInfoPeta(d.info);
    else if (act === "gps") gpsToggle();
    else if (act === "tabcek") { S._tabCek = d.v; render(); }
    else if (act === "wisata") { S.wisataSudah[d.id] = !S.wisataSudah[d.id]; simpan(); render(); }
    else if (act === "salin") salin(document.getElementById(d.src).value || document.getElementById(d.src).textContent);
    else if (act === "setor-penuh") { S.uang.setoran[d.n] = T.anggaran.kasPerDewasa; simpan(); render(); }
    else if (act === "ganti") { S.uang.pengeluaran.forEach(function (p) { if (p.id === d.id) p.diganti = !p.diganti; }); simpan(); render(); }
    else if (act === "hapus-keluar") { S.uang.pengeluaran = S.uang.pengeluaran.filter(function (p) { return p.id !== d.id; }); simpan(); render(); toast("Pengeluaran dihapus"); }
    else if (act === "hapus-cek") { S.cekTambahan = S.cekTambahan.filter(function (c) { return c.id !== d.id; }); delete S.cek[d.id]; simpan(); render(); }
    else if (act === "salin-laporan") salin(laporanKas());
    else if (act === "impor") {
      try { var x = JSON.parse(document.getElementById("imp").value); if (!x || !x.log || !x.uang) throw 0; S = Object.assign(awal(), x); simpan(); render(); toast("Data berhasil dipindahkan"); }
      catch (err) { toast("Kode tidak valid. Pastikan disalin utuh."); }
    } else if (act === "reset") {
      if (!konfirmasiReset) { konfirmasiReset = true; b.textContent = "Tekan sekali lagi untuk menghapus"; return; }
      S = awal(); simpan(); konfirmasiReset = false; render(); toast("Data dihapus");
    }
  });
  app.addEventListener("keydown", function (e) {
    var g = e.target.closest && e.target.closest('[data-act="peta-info"]');
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tampilInfoPeta(g.dataset.info); }
  });
  app.addEventListener("change", function (e) {
    var el = e.target, d = el.dataset;
    if (d.act === "cek") { S.cek[d.id] = el.checked; simpan(); render(); }
    else if (d.act === "jamtiba" && el.value) catatTiba(d.jenis, d.id, new Date(el.value + ":00+07:00"));
    else if (d.act === "villa") { S.villa[d.k] = el.value; simpan(); }
    else if (d.act === "setor") { S.uang.setoran[d.n] = +el.value || 0; simpan(); render(); }
    else if (d.act === "kalk") { S.kalk[d.k] = +el.value || 0; simpan(); render(); }
    else if (d.act === "anggota") {
      var lama = S.tim.anggota[+d.i], baru = el.value.trim() || lama;
      if (baru !== lama && S.tim.anggota.indexOf(baru) === -1) {
        S.tim.anggota[+d.i] = baru;
        if (lama in S.uang.setoran) { S.uang.setoran[baru] = S.uang.setoran[lama]; delete S.uang.setoran[lama]; }
        S.uang.pengeluaran.forEach(function (p) { if (p.sumber === lama) p.sumber = baru; });
        simpan();
      }
    } else if (d.act === "peran") { S.tim.peran[d.k] = el.value; simpan(); }
    else if (d.act === "mobil") { S.tim.mobil[d.k] = el.value || S.tim.mobil[d.k]; simpan(); }
  });
  app.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "f-keluar") {
      var f = e.target, j = +f.jumlah.value; if (!j) return;
      S.uang.pengeluaran.push({ id: idBaru(), t: sekarang().toISOString(), ket: f.ket.value.trim(), jumlah: j, kategori: f.kategori.value, sumber: f.sumber.value, mobil: f.mobil.value, liter: +f.liter.value || 0, diganti: false });
      simpan(); render(); toast("Tersimpan: " + rp(j));
    } else if (e.target.id === "f-cek") {
      var t = document.getElementById("cek-baru").value.trim(); if (!t) return;
      S.cekTambahan.push({ id: "x" + idBaru(), g: S._tabCek || "persiapan", t: t }); simpan(); render();
    }
  });

  function laporanKas() {
    var k = kasSekarang(), baris = ["*Laporan kas Trip Dieng*", "Kas terkumpul: " + rp(k.totalSetor), "Total pengeluaran: " + rp(k.total), "Sisa kas: " + rp(k.sisaKas), "Bagian per dewasa: " + rp(k.bagian), "", "*Penyelesaian*"];
    k.akhir.forEach(function (x) { baris.push("- " + x.nama + ": " + (x.bersih >= 0 ? "terima " : "bayar ") + rp(Math.abs(x.bersih))); });
    baris.push("", "*Rincian*");
    S.uang.pengeluaran.forEach(function (p) { baris.push("- " + p.ket + " (" + p.kategori + "): " + rp(p.jumlah) + (p.sumber === "kas" ? "" : " · talangan " + p.sumber)); });
    return baris.join("\n");
  }

  render();
  setInterval(function () {
    var v = (location.hash || "#beranda").slice(1);
    var aktif = document.activeElement;
    if ((v === "beranda" || v === "jalan") && !(aktif && /INPUT|SELECT|TEXTAREA/.test(aktif.tagName))) render();
  }, 60000);

  /* Mode offline: hanya jalan di hosting sendiri (GitHub Pages), dilewati di tempat lain. */
  try {
    if ("serviceWorker" in navigator && location.protocol === "https:" && /github\.io$/.test(location.hostname)) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  } catch (e) {}
})();
