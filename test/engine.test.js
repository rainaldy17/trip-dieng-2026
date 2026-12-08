// Jalankan: node test/engine.test.js
const assert = require("assert");
global.window = {};
require("../js/data.js");
const E = require("../js/engine.js");
const T = window.TRIP;
const mulai = new Date(T.berangkat);
const iso = (s) => new Date(s + "+07:00").toISOString();

// 1. Rencana normal tanpa catatan: tiba Dieng sekitar 08.40
let h = E.hitungPerjalanan(T.pergi, {}, mulai, "2026-12", 23);
const dieng = h.find(x => x.titik.id === "p7");
assert.strictEqual(E.jam(dieng.tiba), "08.40", "tiba Dieng normal " + E.jam(dieng.tiba));

// 2. Tiba cepat di Banjaratma 01.20 -> saran tunggu sampai 04.15
let log = { p0: iso("2026-12-23T22:00:00"), p1: iso("2026-12-23T23:30:00"), p2: iso("2026-12-24T01:20:00") };
h = E.hitungPerjalanan(T.pergi, log, mulai, "2026-12", 23);
let s = E.saran(h, new Date(iso("2026-12-24T01:25:00")), { rencanaB: T.rencanaB });
assert.strictEqual(s.status, "tunggu"); assert.ok(s.judul.includes("04.15"), s.judul);

// 3. Jam 04.20 di Banjaratma -> lanjut
s = E.saran(h, new Date(iso("2026-12-24T04:20:00")), {});
assert.strictEqual(s.status, "lanjut", s.judul);

// 4. Telat di GT Batang 11.30 -> Rencana B
log = Object.assign({}, log, { p3: iso("2026-12-24T10:50:00"), p4: iso("2026-12-24T11:30:00") });
h = E.hitungPerjalanan(T.pergi, log, mulai, "2026-12", 23);
s = E.saran(h, new Date(iso("2026-12-24T11:31:00")), { rencanaB: T.rencanaB });
assert.strictEqual(s.status, "planb");

// 5. Jadwal hari 1 dari tiba 07.40: makan siang tidak sebelum 11.15, Telaga Warna tetap masuk
let j = E.jadwalHari1(T.hari1Program, new Date(iso("2026-12-24T07:40:00")), "2026-12-24");
assert.strictEqual(E.jam(j[4].mulai), "11.15"); assert.strictEqual(j[5].lewati, false);
// tiba 11.00: Telaga Warna dilewati karena mulai setelah 13.00
j = E.jadwalHari1(T.hari1Program, new Date(iso("2026-12-24T11:00:00")), "2026-12-24");
assert.strictEqual(j[5].lewati, true);

// 6. Anggaran default = 14.140.720
const a = E.anggaran(T.anggaran, { hargaVilla: T.villa.hargaListing, dewasa: 8 });
assert.strictEqual(Math.round(a.total), 14140720);

// 7. Kas: jumlah bersih semua anggota = sisa kas
const ang = ["A","B","C","D","E","F","G","H"]; const setor = {}; ang.forEach(n => setor[n] = 2000000);
const k = E.kas(ang, setor, [{jumlah: 800000, sumber: "kas"}, {jumlah: 400000, sumber: "B"}, {jumlah: 160000, sumber: "C", diganti: true}]);
assert.strictEqual(k.akhir.reduce((t, x) => t + x.bersih, 0), k.sisaKas);
assert.strictEqual(k.sisaKas, 16000000 - 800000 - 160000);

// 8. Pulang: tiba Karawaci sekitar 21.10
h = E.hitungPerjalanan(T.pulang, {}, new Date(iso("2026-12-26T08:00:00")), "2026-12", 26);
assert.strictEqual(E.jam(h[h.length - 1].tiba), "21.10", E.jam(h[h.length-1].tiba));
console.log("Semua tes lulus");
