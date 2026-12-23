/* Semua isi rencana perjalanan ada di sini. Ubah file ini untuk mengubah isi aplikasi;
   logika tampilan ada di app.js dan tidak perlu disentuh untuk perubahan isi. */
window.TRIP = {
  versi: "1.2 · 23 Desember 2026",
  judul: "Trip Keluarga ke Dieng",
  peserta: { dewasa: 8, anak: 2, catatanAnak: "2 anak di bawah 6 tahun, tidak dihitung biaya" },
  berangkat: "2026-12-23T22:00:00+07:00",
  kumpul: "2026-12-23T21:30:00+07:00",
  selesai: "2026-12-27T03:00:00+07:00",

  villa: {
    nama: "Villa Omah Danau",
    alamat: "Blok S3, Telaga Cebong, Desa Sembungan, Kec. Kejajar, Wonosobo",
    lat: -7.2349887, lng: 109.920261,
    listing: "https://diengcool.com/p/villa-dekat-telaga-cebong-dan-sikunir-omah-danau/",
    hargaListing: 1560000,
    fakta: [
      ["Kamar", "2 kamar privat (kasur 180×200) + 1 mezzanine (2 kasur 160×200)"],
      ["Kapasitas", "Maksimal 8 orang. 2 balita tidur bersama orang tua"],
      ["Kamar mandi", "Hanya 1. Mandi bergiliran malam hari"],
      ["Jarak", "Telaga Cebong 82 m, pintu naik Sikunir ± 1 menit"],
      ["Aturan", "Tidak boleh membawa hewan peliharaan"],
      ["Status", "Sudah DP"]
    ],
    pesanKonfirmasi:
"Selamat siang, Bapak/Ibu pengelola Villa Omah Danau. Saya yang sudah DP untuk check-in 24 Des, check-out 26 Des 2026 (2 malam), rombongan 8 dewasa + 2 anak di bawah 6 tahun. Mau konfirmasi beberapa hal:\n1. Anak di bawah 6 tahun tidur bersama orang tua, apakah tanpa biaya tambahan?\n2. Kami kemungkinan tiba di Dieng antara jam 07.30–09.30 pagi. Apakah bisa check-in lebih awal atau titip barang dulu?\n3. Parkir muat 2 mobil? Di mana posisinya?\n4. Air panas di kamar mandi dan selimut tambahan tersedia? Sarapan termasuk atau tidak?\n5. Sisa pelunasan berapa dan dibayar kapan, lewat apa?\n6. Boleh minta nomor yang bisa dihubungi saat kami sudah dekat?\nTerima kasih."
  },

  /* Titik pemeriksaan perjalanan pergi. Jam dalam WIB.
     tungguSampai: jangan berangkat lagi dari titik ini sebelum jam tersebut (hari 24 Des).
     batasAkhir: lewat dari jam ini, pakai Rencana B. menit: lama tempuh normal dari titik sebelumnya. */
  pergi: [
    { id: "p0", nama: "Nambo Jaya, Karawaci", jenis: "start", rencana: "22:00", hari: 23,
      maps: "Nambo Jaya Karawaci Tangerang",
      lakukan: ["Kumpul 21.30, cek ban, lampu, dokumen, e-toll", "Doa bersama", "Anak pakai baju tidur hangat dan sabuk pengaman", "Sopir A menyetir, Sopir B langsung tidur"] },
    { id: "p1", nama: "Rest Area KM 102A atau 130A Cipali", jenis: "stop", menit: 105, rentang: [90, 150], singgah: 15, rencana: "23:45",
      maps: "Rest Area KM 130A Cipali",
      lakukan: ["Toilet, regangkan badan 10–15 menit", "Lewati KM 57 (biasanya macet)"] },
    { id: "p2", nama: "Rest Area KM 287A (Pejagan–Pemalang)", jenis: "hold", menit: 155, rentang: [130, 200], singgah: 30, rencana: "02:35",
      tungguSampai: "04:30", maps: "Rest Area KM 287A Tol Pejagan Pemalang",
      lakukan: ["Isi solar penuh kedua mobil (rest area arah Semarang yang ada SPBU)", "Toilet, beli bekal sarapan dan isi termos air panas", "Tidur di sini kalau tiba cepat: jangan lanjut sebelum 04.30", "Salat Subuh di sini (± 04.05)", "Sebelum berangkat: ganti ke Sopir B (sopir Krakalan), anak minum obat anti mabuk", "Jangan cari Banjaratma KM 260B: itu hanya untuk arah Jakarta"] },
    { id: "p4", nama: "Keluar GT Batang", jenis: "decision", menit: 55, rentang: [45, 80], singgah: 0, rencana: "05:25",
      tungguSampai: "05:15", batasAkhir: "11:00", maps: "Gerbang Tol Batang Pasekaran",
      lakukan: ["Titik keputusan rute", "Jangan keluar tol sebelum 05.15 (masih gelap)", "Rest area di ruas Pemalang–Batang kecil; berhenti hanya kalau perlu toilet", "Ikuti Pantura ke timur menuju Subah"] },
    { id: "p5", nama: "SPBU Subah / Limpung / Bawang", jenis: "stop", menit: 40, rentang: [30, 60], singgah: 20, rencana: "06:05",
      maps: "SPBU Limpung Batang",
      lakukan: ["Tambah solar sampai penuh", "Toilet terakhir sebelum naik", "Cek rem dan suhu mesin"] },
    { id: "p6", nama: "Mulai naik: Bawang → Deles → Tanjakan Krakalan", jenis: "climb", menit: 30, rentang: [25, 50], singgah: 0, rencana: "06:55",
      batasAkhir: "13:00", maps: "Tanjakan Krakalan Bawang Batang",
      lakukan: ["Setelah gapura Desa Deles, ambil kanan di percabangan", "Gigi 1 / L sejak bawah tanjakan", "Jarak antar mobil 50–100 m, AC mati", "Jangan berhenti di tengah tanjakan"] },
    { id: "p7", nama: "Tiba di Dieng Kulon", jenis: "arrive", menit: 75, rentang: [60, 105], rencana: "08:10",
      maps: "Kompleks Candi Arjuna Dieng",
      lakukan: ["Sarapan di warung Dieng kalau belum", "Mulai program Hari 1 (lihat Jadwal)", "Telepon pengelola villa: kabarkan sudah di Dieng"] },
    { id: "p8", nama: "Check-in Villa Omah Danau", jenis: "end", menit: 15, rentang: [10, 25], rencana: "14:00",
      maps: "-7.2349887,109.920261",
      lakukan: ["Pastikan posisi parkir 2 mobil", "Tidur siang", "Mandi bergiliran setelah makan malam"] }
  ],

  pulang: [
    { id: "q0", nama: "Check-out Omah Danau", jenis: "start", rencana: "08:00", hari: 26, maps: "-7.2349887,109.920261",
      lakukan: ["Cek kamar: charger, obat, baju anak", "Turun lewat pertigaan Dieng, BUKAN lewat Sikarim"] },
    { id: "q1", nama: "Kota Wonosobo", jenis: "stop", menit: 75, rentang: [60, 105], singgah: 75, rencana: "09:15", maps: "Alun-alun Wonosobo",
      lakukan: ["Oleh-oleh: carica, keripik kentang", "Makan siang lebih awal (mie ongklok)", "Isi solar penuh kedua mobil", "Berangkat lagi sekitar 10.30, arah Temanggung – Secang – Ambarawa"] },
    { id: "q3", nama: "Masuk tol GT Bawen", jenis: "stop", menit: 120, rentang: [100, 170], singgah: 0, rencana: "12:30", maps: "Gerbang Tol Bawen",
      lakukan: ["Tol Bawen – Ungaran – Semarang, lalu di Simpang Susun Kalikangkung ambil arah Batang / Jakarta", "Rest Area KM 456 tidak dilewati (ada di arah Solo)"] },
    { id: "q4", nama: "Rest Area KM 389B (Semarang–Batang)", jenis: "stop", menit: 80, rentang: [65, 115], singgah: 20, rencana: "13:50", maps: "Rest Area KM 389B Tol Semarang Batang",
      lakukan: ["Toilet, ganti sopir, ada SPBU", "Kalau penuh: KM 360B Gondang (lebih besar, ± 25 menit lagi)"] },
    { id: "q5", nama: "Rest Area KM 260B Banjaratma", jenis: "stop", menit: 105, rentang: [90, 160], singgah: 45, rencana: "15:55", maps: "Rest Area KM 260B Banjaratma Brebes",
      lakukan: ["Makan (sore / malam awal)", "Tambah solar"] },
    { id: "q6", nama: "Rest area di Cipali", jenis: "stop", menit: 120, rentang: [100, 170], singgah: 20, rencana: "18:40", maps: "Rest Area KM 102B Cipali",
      lakukan: ["Ganti sopir, tambah solar kalau perlu"] },
    { id: "q7", nama: "Tiba di Nambo Jaya", jenis: "end", menit: 130, rentang: [110, 200], rencana: "21:10", maps: "Nambo Jaya Karawaci Tangerang",
      lakukan: ["Catat sisa kas dan selesaikan talangan"] }
  ],

  aturanKrakalan: [
    "Hanya untuk arah NAIK. Pulang wajib lewat Wonosobo.",
    "Mulai naik saat sudah terang (setelah ± 05.45) dan paling lambat jam 13.00.",
    "Disetir Sopir B yang sudah tidur di perjalanan.",
    "Gigi 1 / L / 4L sejak bawah, jangan pindah gigi di tengah tanjakan.",
    "Jarak antar mobil 50–100 m. Matikan AC saat menanjak.",
    "Mobil terasa berat: turunkan sebagian penumpang dewasa di bagian paling curam.",
    "Jangan berhenti foto di badan jalan Tol Kahyangan."
  ],
  rencanaBTitik: [
    { id: "b1", nama: "Rencana B: lanjut tol, keluar GT Bawen", jenis: "stop", menit: 120, rentang: [100, 170], singgah: 0, rencana: "07:55", maps: "Gerbang Tol Bawen",
      lakukan: ["Ambarawa – Secang – Temanggung – Kertek – Wonosobo"] },
    { id: "b2", nama: "Rencana B: Wonosobo", jenis: "stop", menit: 150, rentang: [120, 200], singgah: 20, rencana: "10:25", maps: "Alun-alun Wonosobo",
      lakukan: ["Isi solar penuh, toilet", "Naik lewat Garung – Kejajar – Dieng, BUKAN lewat Sikarim"] },
    { id: "b3", nama: "Rencana B: Dieng lalu Sembungan", jenis: "arrive", menit: 75, rentang: [60, 110], rencana: "12:05", maps: "-7.2349887,109.920261",
      lakukan: ["Program Hari 1 dihitung dari jam tiba", "Hubungi pengelola villa"] }
  ],
  rencanaB: "Jangan keluar di GT Batang. Lanjut tol sampai GT Bawen, lalu Ambarawa – Temanggung – Wonosobo – Kejajar – Dieng – Sembungan. Tambah ± 2–3 jam.",

  /* Program hari 1 dihitung dari jam tiba di Dieng (titik p7). durasi dalam menit. */
  hari1Program: [
    { nama: "Sarapan di warung Dieng", durasi: 40, wisata: null },
    { nama: "Kompleks Candi Arjuna", durasi: 50, wisata: "arjuna" },
    { nama: "Kawah Sikidang", durasi: 50, wisata: "sikidang" },
    { nama: "Candi Bima (singgah)", durasi: 20, wisata: "bima" },
    { nama: "Makan siang", durasi: 60, wisata: null, palingCepat: "11:15" },
    { nama: "Batu Pandang Ratapan Angin + Telaga Warna (opsional, kalau tidak lelah dan belum hujan)", durasi: 90, wisata: "warna" },
    { nama: "Belanja logistik, lalu ke Sembungan dan check-in", durasi: 45, wisata: null, palingCepat: "14:00" }
  ],

  jadwal: [
    { tanggal: "2026-12-23", judul: "Rabu 23 Des · Berangkat malam", item: [
      ["12:00", "Sopir A tidur siang. Barang dimasukkan ke mobil"],
      ["21:30", "Kumpul di Nambo Jaya, cek mobil, doa"],
      ["22:00", "Berangkat. Ikuti tab Jalan untuk setiap titik"]
    ]},
    { tanggal: "2026-12-24", judul: "Kamis 24 Des · Krakalan pagi + wisata utama", catatan: "Jam di bawah adalah rencana normal. Begitu jam tiba di Dieng dicatat di tab Jalan, jadwal hari ini dihitung ulang otomatis.", item: [
      ["00:00", "Rest area di Cipali: toilet 15 menit"],
      ["02:35", "Rest Area KM 287A (Pemalang): solar penuh, tidur, Subuh. Berangkat lagi paling cepat 04.30, walaupun tiba lebih cepat. Ganti ke Sopir B, obat anti mabuk anak"],
      ["05:25", "Keluar GT Batang (titik keputusan)"],
      ["06:05", "SPBU Subah / Limpung: solar penuh, toilet terakhir"],
      ["06:55", "Naik Bawang – Deles – Krakalan"],
      ["08:10", "Tiba di Dieng Kulon (rentang wajar 07.45–09.30), program Hari 1 dimulai"],
      ["14:00", "Check-in Omah Danau, tidur siang"],
      ["18:30", "Makan malam, mandi bergiliran, tidur 20.00. Alarm 03.30"]
    ]},
    { tanggal: "2026-12-25", judul: "Jumat 25 Des · Sikunir + hari santai", item: [
      ["03:45", "Jalan kaki ke pintu naik Bukit Sikunir. Senter, minum hangat, jas hujan"],
      ["05:15", "Sunrise di puncak Sikunir"],
      ["07:00", "Turun, sarapan di villa, istirahat"],
      ["09:00", "Jalan santai di tepi Telaga Cebong"],
      ["10:30", "Dieng Plateau Theater, lalu Telaga Warna kalau kemarin terlewat"],
      ["12:00", "Makan siang di Dieng"],
      ["13:00", "Museum Kailasa atau oleh-oleh, kembali ke villa sebelum kabut"],
      ["18:30", "Makan malam, main bersama, tidur lebih awal"]
    ]},
    { tanggal: "2026-12-26", judul: "Sabtu 26 Des · Pulang", item: [
      ["06:00", "Jalan pagi di tepi Telaga Cebong, foto keluarga"],
      ["06:45", "Sarapan, packing"],
      ["08:00", "Check-out. Turun lewat Dieng – Kejajar, bukan Sikarim"],
      ["09:15", "Wonosobo: oleh-oleh, makan siang lebih awal, solar penuh"],
      ["10:30", "Berangkat pulang"],
      ["12:30", "Masuk tol GT Bawen"],
      ["13:50", "Rest Area KM 389B Batang: toilet, ganti sopir, SPBU"],
      ["15:55", "Rest Area KM 260B Banjaratma: makan, tambah solar"],
      ["18:40", "Rest area di Cipali: ganti sopir"],
      ["21:10", "Tiba di Karawaci (rentang wajar 21.00–23.30)"]
    ]}
  ],

  wisata: [
    { id: "cebong", nama: "Telaga Cebong", jarak: "1 menit (82 m)", lama: "30–60 menit", waktu: "Pagi atau sore", buka: "Bebas", anak: "Jalan santai, jangan ke bibir air", maps: "Telaga Cebong Sembungan" },
    { id: "sikunir", nama: "Bukit Sikunir", jarak: "1 menit jalan kaki", lama: "± 3 jam", waktu: "Jumat 03.45", buka: "Dini hari", anak: "Tangga 30–45 menit, digandeng dewasa, baju paling tebal", maps: "Bukit Sikunir" },
    { id: "arjuna", nama: "Kompleks Candi Arjuna", jarak: "± 15–20 menit", lama: "45–60 menit", waktu: "Kamis pagi", buka: "± 07.00–17.00 (cek di loket)", anak: "Halaman luas, aman untuk lari-lari", maps: "Kompleks Candi Arjuna Dieng" },
    { id: "sikidang", nama: "Kawah Sikidang", jarak: "± 20 menit", lama: "45–60 menit", waktu: "Kamis pagi", buka: "± 07.00–17.00 (cek di loket)", anak: "Pakai masker, anak jauh dari bibir kawah", maps: "Kawah Sikidang Dieng" },
    { id: "bima", nama: "Candi Bima", jarak: "± 14 menit", lama: "15–20 menit", waktu: "Kamis, searah", buka: "Siang hari", anak: "Singgah sebentar", maps: "Candi Bima Dieng" },
    { id: "warna", nama: "Telaga Warna & Pengilon + Batu Ratapan Angin", jarak: "± 14 menit (5 km)", lama: "1,5 jam", waktu: "Kamis siang / Jumat", buka: "± 07.00–17.00 (cek di loket)", anak: "Jalur telaga datar. Di Ratapan Angin jaga anak di area tebing", maps: "Telaga Warna Dieng" },
    { id: "dpt", nama: "Dieng Plateau Theater", jarak: "± 15 menit", lama: "30–45 menit", waktu: "Jumat 10.30", buka: "Siang hari (cek jadwal putar)", anak: "Film pendek di dalam ruangan, cocok saat hujan", maps: "Dieng Plateau Theater" },
    { id: "kailasa", nama: "Museum Kailasa", jarak: "± 15–20 menit", lama: "30 menit", waktu: "Cadangan saat hujan", buka: "Siang hari", anak: "Di dalam ruangan", maps: "Museum Kailasa Dieng" },
    { id: "tambi", nama: "Kebun Teh Tambi", jarak: "Searah pulang", lama: "45 menit", waktu: "Opsional Sabtu", buka: "Siang hari", anak: "Area terbuka, jalan menurun", maps: "Kebun Teh Tambi Wonosobo" },
    { id: "curug", nama: "Curug Sikarim", jarak: "± 10 menit", lama: "-", waktu: "Dilewati", buka: "-", anak: "Jalur setapak licin saat musim hujan, tidak cocok untuk anak", maps: "Curug Sikarim", lewati: true },
    { id: "prau", nama: "Gunung Prau", jarak: "-", lama: "-", waktu: "Dilewati", buka: "-", anak: "Pendakian berjam-jam, berbahaya di musim hujan", maps: "Gunung Prau", lewati: true }
  ],

  anggaran: {
    tolPergi: 342500, tolPulang: 512500, mobil: 2, km: 1070, kmPerLiter: 10, hargaSolar: 6800, cadanganSolar: 0.10,
    dexlite: 560000, malam: 2, tiketPerDewasa: 85000, parkir: 150000, makanKali: 9, makanPerOrang: 60000,
    oleh: 1000000, darurat: 1000000, kasPerDewasa: 2000000
  },

  tol: [
    ["Jakarta–Tangerang + Dalam Kota", 19500, 19500],
    ["Jakarta–Cikampek ↔ GT Batang", 323000, 323000],
    ["Batang–Semarang", 0, 144500],
    ["Semarang ABC + Semarang–Solo (Bawen)", 0, 25500]
  ],

  checklist: [
    ["persiapan", "Segera", "Pastikan ke pengelola: balita tanpa biaya, check-in awal / titip barang, parkir 2 mobil, sarapan"],
    ["persiapan", "Segera", "Daftar QR MyPertamina untuk kedua mobil"],
    ["persiapan", "Segera", "Tentukan Sopir A dan Sopir B tiap mobil (isi di menu Tim)"],
    ["persiapan", "Segera", "Kumpulkan kas Rp 2.000.000 per dewasa"],
    ["persiapan", "16 Des", "Servis kedua mobil: rem, minyak rem, kopling, ban, aki, radiator"],
    ["persiapan", "16 Des", "Cek ulang tarif tol di Travoy"],
    ["persiapan", "20 Des", "Cek cuaca BMKG dan rekayasa lalu lintas Nataru"],
    ["persiapan", "20 Des", "Konfirmasi ulang ke villa: jam check-in, parkir, pelunasan; tanya kondisi jalur Bawang–Krakalan"],
    ["persiapan", "22 Des", "Isi solar penuh kedua mobil"],
    ["persiapan", "22 Des", "Isi e-toll Rp 1.000.000 per mobil + kartu cadangan Rp 200.000"],
    ["persiapan", "22 Des", "Unduh peta offline Google Maps: Batang, Wonosobo, Dieng"],
    ["persiapan", "23 Des", "Sopir A tidur siang, barang masuk mobil"],
    ["persiapan", "23 Des", "Buka aplikasi ini sekali saat online supaya tersimpan untuk offline"],
    ["orang", "", "Jaket tebal, kupluk, sarung tangan, syal"],
    ["orang", "", "Kaus kaki tebal 2 pasang, baju ganti berlapis"],
    ["orang", "", "Jas hujan atau payung, sepatu anti-licin"],
    ["orang", "", "Obat pribadi, sikat gigi, handuk kecil"],
    ["anak", "", "Car seat atau sabuk pengaman, bantal leher, selimut untuk di mobil"],
    ["anak", "", "Baju berlapis untuk tidur (Sembungan bisa mendekati 0°C)"],
    ["anak", "", "Minyak telon, obat demam, obat anti mabuk"],
    ["anak", "", "Termos air hangat, susu, camilan, popok kalau perlu"],
    ["anak", "", "Senter kecil dan mainan atau tablet"],
    ["umum", "", "Kotak P3K, masker untuk Sikidang, tisu basah, kantong plastik"],
    ["umum", "", "Powerbank, kabel charger mobil, uang tunai pecahan kecil"],
    ["umum", "", "Kartu permainan untuk malam di villa"],
    ["mobil", "", "Dongkrak, kunci roda, segitiga pengaman, ban cadangan"],
    ["mobil", "", "Kabel jumper, senter, tali derek, ganjal ban dari balok kayu"],
    ["mobil", "", "Kartu e-toll utama dan cadangan, STNK, SIM"]
  ],

  kesehatan: [
    ["Mabuk perjalanan", "Obat anti mabuk 30 menit sebelum jalan berkelok. Duduk menghadap depan, buka sedikit jendela, siapkan kantong plastik."],
    ["Kedinginan pada anak", "Tanda bahaya: menggigil terus, bibir kebiruan, lemas atau sangat mengantuk. Bawa masuk ruangan, lepas baju basah, selimuti, beri minum hangat. Kalau tidak membaik, ke puskesmas."],
    ["Ketinggian", "Pusing ringan dan cepat lelah di hari pertama itu wajar. Kalau muntah terus, sangat lemas, atau sesak napas: turun ke Wonosobo dan periksa."],
    ["Gas di kawah", "Di Sikidang ikuti jalur resmi, pakai masker, jauhi asap tebal. Pusing atau sesak: langsung menjauh dari kawah."]
  ],

  darurat: [
    ["112", "Darurat umum"], ["110", "Polisi"], ["119", "Ambulans / gawat darurat"], ["115", "Basarnas (SAR)"], ["14080", "Jasa Marga (di tol)"]
  ],
  faskes: [
    ["Puskesmas Kejajar", "Paling dekat dari Dieng dan Sembungan", "Puskesmas Kejajar Wonosobo"],
    ["RSUD KRT Setjonegoro Wonosobo", "Rumah sakit utama Wonosobo", "RSUD KRT Setjonegoro Wonosobo"],
    ["Puskesmas Batur", "Sisi Dieng Kulon (Banjarnegara)", "Puskesmas Batur Banjarnegara"],
    ["RSUD Batang", "Kalau ada masalah di jalur Bawang", "RSUD Batang"],
    ["Polres Batang", "Info jalur Bawang–Dieng", "Polres Batang"],
    ["SPBU terdekat", "Cari SPBU dari posisi sekarang", "SPBU"]
  ],

  tautan: [
    ["Cuaca BMKG", "https://www.bmkg.go.id/"],
    ["Info tol Jasa Marga", "https://www.jasamarga.com/"],
    ["Listing villa", "https://diengcool.com/p/villa-dekat-telaga-cebong-dan-sikunir-omah-danau/"]
  ],

  /* Koordinat perkiraan untuk peta skematis (bukan untuk navigasi; navigasi tetap pakai Google Maps). */
  peta: {
    titik: {
      p0: [-6.2006, 106.6096], p1: [-6.5600, 107.9600], p2: [-6.9250, 109.2200],
      p4: [-6.9350, 109.7250], p5: [-6.9980, 109.9170], p6: [-7.1600, 109.8600], p7: [-7.2050, 109.9065],
      p8: [-7.2349887, 109.920261],
      b1: [-7.2390, 110.4380], b2: [-7.3608, 109.9020], b3: [-7.2349887, 109.920261],
      q0: [-7.2349887, 109.920261], q1: [-7.3608, 109.9020], q3: [-7.2390, 110.4380], q4: [-6.9400, 109.9300],
      q5: [-6.8925, 108.9447], q6: [-6.4800, 107.7300], q7: [-6.2006, 106.6096]
    },
    wisata: {
      cebong: [-7.2343, 109.9215], sikunir: [-7.2377, 109.9277], arjuna: [-7.2050, 109.9065], sikidang: [-7.2176, 109.9040],
      bima: [-7.2133, 109.9037], warna: [-7.2146, 109.9154], dpt: [-7.2096, 109.9120], kailasa: [-7.2083, 109.9093],
      tambi: [-7.3036, 109.9480], curug: [-7.2510, 109.9300], prau: [-7.1870, 109.9220]
    },
    kota: [["Jakarta", -6.20, 106.85], ["Cirebon", -6.73, 108.55], ["Tegal", -6.87, 109.14], ["Pekalongan", -6.89, 109.67],
      ["Batang", -6.91, 109.73], ["Semarang", -6.99, 110.42], ["Wonosobo", -7.36, 109.90], ["Bawang", -7.10, 109.90], ["Dieng", -7.21, 109.91]],
    ruteGoogle: {
      pergi: { asal: "Nambo Jaya Karawaci Tangerang", tujuan: "-7.2349887,109.920261", lewat: ["Rest Area KM 287A Tol Pejagan Pemalang", "Limpung Batang", "Bawang Batang", "Dieng Kulon Batur Banjarnegara"] },
      rencanaB: { asal: "Gerbang Tol Batang", tujuan: "-7.2349887,109.920261", lewat: ["Simpang Susun Kalikangkung Semarang", "Gerbang Tol Bawen", "Temanggung", "Alun-alun Wonosobo", "Kejajar Wonosobo"] },
      pulang: { asal: "-7.2349887,109.920261", tujuan: "Nambo Jaya Karawaci Tangerang", lewat: ["Kejajar Wonosobo", "Alun-alun Wonosobo", "Gerbang Tol Bawen", "Simpang Susun Kalikangkung Semarang"] }
    }
  }
};
