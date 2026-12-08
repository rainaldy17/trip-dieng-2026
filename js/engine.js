/* Mesin hitung: waktu, perkiraan tiba di setiap titik, saran tunggu/lanjut, anggaran, dan penyelesaian kas.
   Tidak menyentuh tampilan, jadi bisa diuji terpisah (lihat test/engine.test.js). */
(function (root) {
  "use strict";
  var MENIT = 60000;

  function wib(tanggal, jam) { return new Date(tanggal + "T" + jam + ":00+07:00"); }
  function tambah(d, menit) { return new Date(d.getTime() + menit * MENIT); }
  function maks(a, b) { return a > b ? a : b; }
  function jam(d) {
    if (!d) return "–";
    var s = d.toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });
    return s.replace(":", ".");
  }
  function tglPendek(d) {
    return d.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", weekday: "short", day: "numeric", month: "short" });
  }
  function selisihTeks(menit) {
    menit = Math.round(menit);
    if (menit < 60) return menit + " menit";
    var j = Math.floor(menit / 60), m = menit % 60;
    return j + " jam" + (m ? " " + m + " menit" : "");
  }

  /* Tanggal untuk jam rencana titik perjalanan: titik pertama memakai tanggal hari berangkat,
     titik setelahnya di hari berikutnya kalau jamnya lebih kecil dari jam berangkat (lewat tengah malam). */
  function tanggalTitik(daftar, tahunBulan, hariAwal) {
    var hasil = [], hari = hariAwal, sebelum = null;
    daftar.forEach(function (t, i) {
      var j = parseInt((t.rencana || "00:00").split(":")[0], 10);
      if (i > 0 && sebelum !== null && j < sebelum) hari += 1;
      sebelum = j;
      hasil.push(tahunBulan + "-" + String(hari).padStart(2, "0"));
    });
    return hasil;
  }

  /* Hitung perkiraan tiba & berangkat untuk setiap titik.
     log: { idTitik: ISO } jam tiba yang dicatat. mulai: Date rencana berangkat dari titik pertama. */
  function hitungPerjalanan(daftar, log, mulai, tahunBulan, hariAwal) {
    var tgl = tanggalTitik(daftar, tahunBulan, hariAwal);
    var hasil = [], berangkatSebelum = null, minSebelum = null, maxSebelum = null;
    daftar.forEach(function (t, i) {
      var tiba, tibaMin, tibaMax, dicatat = !!(log && log[t.id]);
      if (dicatat) {
        tiba = tibaMin = tibaMax = new Date(log[t.id]);
      } else if (i === 0) {
        tiba = tibaMin = tibaMax = mulai;
      } else {
        tiba = tambah(berangkatSebelum, t.menit || 0);
        tibaMin = tambah(minSebelum, (t.rentang || [t.menit])[0]);
        tibaMax = tambah(maxSebelum, (t.rentang || [0, t.menit])[1]);
      }
      var tunggu = t.tungguSampai ? wib(tgl[i], t.tungguSampai) : null;
      var singgah = t.singgah || 0;
      var berangkat = tambah(tiba, singgah), berangkatMin = tambah(tibaMin, singgah), berangkatMax = tambah(tibaMax, singgah);
      if (tunggu) { berangkat = maks(berangkat, tunggu); berangkatMin = maks(berangkatMin, tunggu); berangkatMax = maks(berangkatMax, tunggu); }
      hasil.push({ titik: t, tanggal: tgl[i], dicatat: dicatat, tiba: tiba, tibaMin: tibaMin, tibaMax: tibaMax,
        tunggu: tunggu, berangkat: berangkat, batas: t.batasAkhir ? wib(tgl[i], t.batasAkhir) : null,
        rencana: t.rencana ? wib(tgl[i], t.rencana) : null });
      berangkatSebelum = berangkat; minSebelum = berangkatMin; maxSebelum = berangkatMax;
    });
    return hasil;
  }

  /* Saran untuk rombongan di titik terakhir yang dicatat. */
  function saran(hasil, sekarang, opsi) {
    opsi = opsi || {};
    var idx = -1;
    hasil.forEach(function (h, i) { if (h.dicatat) idx = i; });
    if (idx === -1) {
      var awal = hasil[0];
      return { status: "siap", judul: "Belum berangkat", teks: "Tekan “Sampai di sini” di setiap titik supaya perkiraan dan saran ikut menyesuaikan.", titik: awal, berikut: awal };
    }
    var h = hasil[idx], berikut = hasil[idx + 1] || null, t = h.titik;
    if (!berikut) return { status: "selesai", judul: "Sudah sampai", teks: t.nama + " tercatat jam " + jam(h.tiba) + ".", titik: h, berikut: null };

    if (h.batas && h.tiba > h.batas && t.jenis === "decision") {
      return { status: "planb", judul: "Pakai Rencana B", teks: "Tiba di " + t.nama + " jam " + jam(h.tiba) + ", lewat dari batas " + t.batasAkhir.replace(":", ".") + ". " + (opsi.rencanaB || ""), titik: h, berikut: berikut };
    }
    if (h.batas && h.tiba > h.batas && t.jenis === "climb") {
      return { status: "planb", judul: "Jangan naik sekarang", teks: "Sudah lewat jam " + t.batasAkhir.replace(":", ".") + ". Kabut dan hujan sore membuat Krakalan berbahaya. Istirahat di warung, tanya warga soal kondisi jalan, dan naik hanya kalau cerah.", titik: h, berikut: berikut };
    }
    if (h.tunggu && sekarang < h.tunggu) {
      var sisa = (h.tunggu - sekarang) / MENIT;
      return { status: "tunggu", judul: "Tunggu sampai " + jam(h.tunggu), teks: "Rombongan lebih cepat dari rencana. Jangan maju dulu: tidur atau istirahat " + selisihTeks(sisa) + " lagi supaya Krakalan dilewati saat sudah terang.", titik: h, berikut: berikut };
    }
    var siapBerangkat = h.berangkat > sekarang ? h.berangkat : sekarang;
    var perkiraan = tambah(siapBerangkat, berikut.titik.menit || 0);
    return { status: "lanjut", judul: "Lanjut ke " + berikut.titik.nama, teks: "Berangkat " + (h.berangkat > sekarang ? "jam " + jam(h.berangkat) : "sekarang") + ". Perkiraan tiba jam " + jam(perkiraan) + ".", titik: h, berikut: berikut, perkiraan: perkiraan };
  }

  /* Jadwal hari 1 dari jam tiba di Dieng. */
  function jadwalHari1(program, tiba, tanggal) {
    var t = tiba, hasil = [];
    program.forEach(function (p) {
      var mulai = t;
      if (p.palingCepat) mulai = maks(mulai, wib(tanggal, p.palingCepat));
      var selesai = tambah(mulai, p.durasi);
      var lewat = p.wisata === "warna" && mulai >= wib(tanggal, "13:00");
      hasil.push({ nama: p.nama, mulai: mulai, selesai: selesai, wisata: p.wisata, lewati: lewat });
      t = lewat ? mulai : selesai;
    });
    return hasil;
  }

  function anggaran(a, ubah) {
    a = Object.assign({}, a, ubah || {});
    var dewasa = a.dewasa || 8;
    var tol = (a.tolPergi + a.tolPulang) * a.mobil;
    var solarPerMobil = a.km / a.kmPerLiter * a.hargaSolar * (1 + a.cadanganSolar);
    var baris = [
      ["Tol", "Tol pulang-pergi", a.mobil + " mobil × " + rp(a.tolPergi + a.tolPulang), tol],
      ["Solar", "Solar", a.mobil + " mobil × " + a.km + " km ÷ " + a.kmPerLiter + " km/l + " + Math.round(a.cadanganSolar * 100) + "%", solarPerMobil * a.mobil],
      ["Solar", "Cadangan Dexlite", "Kalau solar subsidi habis", a.dexlite],
      ["Penginapan", "Villa", a.malam + " malam × " + rp(a.hargaVilla), a.hargaVilla * a.malam],
      ["Tiket", "Tiket wisata", rp(a.tiketPerDewasa) + " × " + dewasa + " dewasa", a.tiketPerDewasa * dewasa],
      ["Parkir", "Parkir & retribusi", "Semua lokasi", a.parkir],
      ["Makan", "Makan", a.makanKali + " kali × " + dewasa + " dewasa × " + rp(a.makanPerOrang), a.makanKali * dewasa * a.makanPerOrang],
      ["Oleh-oleh", "Camilan & oleh-oleh", "", a.oleh],
      ["Lainnya", "Dana darurat", "", a.darurat]
    ];
    var total = baris.reduce(function (s, b) { return s + b[3]; }, 0);
    return { baris: baris, total: total, perDewasa: total / dewasa, perMobil: (a.tolPergi + a.tolPulang) + solarPerMobil };
  }

  /* Penyelesaian kas. pengeluaran: [{jumlah, sumber: "kas" | nama, diganti}] */
  function kas(anggota, setoran, pengeluaran) {
    var totalSetor = 0, dariKas = 0, talanganDiganti = 0, talanganBelum = 0, total = 0;
    var talanganOrang = {};
    anggota.forEach(function (n) { totalSetor += +(setoran[n] || 0); talanganOrang[n] = 0; });
    pengeluaran.forEach(function (p) {
      var j = +p.jumlah || 0; total += j;
      if (p.sumber === "kas") dariKas += j;
      else if (p.diganti) talanganDiganti += j;
      else { talanganBelum += j; if (p.sumber in talanganOrang) talanganOrang[p.sumber] += j; }
    });
    var bagian = anggota.length ? total / anggota.length : 0;
    var akhir = anggota.map(function (n) {
      var bersih = +(setoran[n] || 0) + talanganOrang[n] - bagian;
      return { nama: n, setor: +(setoran[n] || 0), talangan: talanganOrang[n], bersih: Math.round(bersih) };
    });
    return { totalSetor: totalSetor, total: total, dariKas: dariKas, talanganDiganti: talanganDiganti, talanganBelum: talanganBelum,
      sisaKas: totalSetor - dariKas - talanganDiganti, bagian: bagian, akhir: akhir };
  }

  function rp(n) { return "Rp " + Math.round(n || 0).toLocaleString("id-ID"); }

  var api = { wib: wib, tambah: tambah, jam: jam, tglPendek: tglPendek, selisihTeks: selisihTeks, hitungPerjalanan: hitungPerjalanan,
    saran: saran, jadwalHari1: jadwalHari1, anggaran: anggaran, kas: kas, rp: rp };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
