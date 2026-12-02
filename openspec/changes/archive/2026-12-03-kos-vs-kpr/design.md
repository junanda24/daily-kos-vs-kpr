# Design — KOS vs KPR!

## Stack

- **Web artifact static, single-file** (`index.html` — inline CSS + JS, tanpa
  dependensi eksternal, tanpa jaringan). Alasan: simulasi murni komputasi
  lokal; artifact static bisa dibuka Junan di HP dan dibagikan sebagai link.
- **Tanpa backend.** Alasan: tidak ada data bersama, tidak ada login.
- **State:** satu objek `state` (input + hasil + skenario tersimpan); satu
  modul `store` untuk localStorage; render murni dari state → DOM;
  event handler tipis (baca input → update state → render).
  Keranjang state (lima keranjang ARCHITECTURE.md): semua state di keranjang
  **Lokal** (form + hasil di memori) dan **URL** (hash `#s=` untuk berbagi);
  tidak ada server state, tidak ada global store, tidak ada form library.
- **Grafik:** SVG digambar dari data (bukan gambar), dua path garis + titik
  tahunan + tooltip absolut.
- **Tes:** jsdom + node:test terhadap file hasil export (simulasi alur:
  ubah input → hitung → vonis → simpan → muat → salin link → reset).

## Mesin simulasi

Simulasi bulanan, `months = horizon * 12`. Tiap bulan `m` (0-based):

- `income = gaji * (1 + g)^(m/12)`
- `houseValue = harga * (1 + h)^(m/12)`
- `rent = sewa * (1 + s)^(m/12)`
- **KPR:** `loan0 = harga * (1 - dp%)`. Suku bunga bulanan `r = rate/12`
  dengan `rate = fixed` untuk m < 36, `floating` setelahnya. Saat rate
  berubah (m = 0 dan m = 36) angsuran dihitung ulang:
  `pmt = bal * r / (1 - (1+r)^-n)` dengan `n` = sisa bulan tenor.
  Bunga bulan itu = `bal * r`; pokok = `pmt - bunga`; `bal -= pokok`.
  Biaya bulanan = `pmt + houseValue*maint%/12 + houseValue*pbb%/12`.
  `leftoverKpr = income - biaya`; portofolio KPR: `pf *= (1+ret/12)`,
  lalu `pf += leftoverKpr`.
- **Ngekos:** `pfRent(0) = tabunganAwal`; tiap bulan `pf *= (1+ret/12)`,
  lalu `pf += income - rent`.
- **KPR t=0:** `pfKpr(0) = max(tabunganAwal - DP, 0)`; ekuitas awal =
  `harga - loan0` (= DP bila tabungan cukup).
- Kekayaan bersih: `nwKpr = (houseValue - bal) + pfKpr`;
  `nwRent = pfRent`. Snapshot tiap kelipatan 12 bulan.
- Vonis di `m = horizon*12`: pemenang = `nw` lebih besar (seri bila
  selisih < Rp 1.000.000). Breakeven = tahun pertama `nwKpr >= nwRent`.
- Peringatan: `pmt` bulan pertama > 35% `income` bulan pertama.

Semua uang dalam Rupiah (integer, pembulatan tiap bulan ke Rupiah).

## Direction contract (local-impeccable, seed fcfccaa2, code-led)

**THESIS:** Debat kos vs KPR diselesaikan seperti koran menyelesaikan pemilu:
vonis jadi headline halaman depan, perlombaan kekayaan 30 tahun jadi grafik
utama, angka user sendiri jadi beritanya. Menolak template kalkulator fintech
(form kiri, hasil kanan, hero gradien).

**OWN-WORLD:** Kertas koran (#faf7f0), tinta hitam (#161513), garis rambut
(hairline rules) sebagai pemisah, serif display tebal untuk headline vonis
(Georgia/'Times New Roman', tracking ketat), sans sistem untuk label dan angka
tabel dengan angka tabular. Dua warna tim sebagai tinta spot editorial:
Tim Ngekos biru tinta (#1d4ed8), Tim KPR merah bata (#b91c1c). Tidak ada
gradien, tidak ada kaca/blur dekoratif, tidak ada kartu ikon generik.

**STORY:** Pengunjung memasukkan angkanya → vonis terbaca sebagai headline
dalam 5 detik → grafik membuktikan jalannya perlombaan → tabel tahunan dan
what-if memberi kepercayaan → skenario disimpan atau dibagikan ke pasangan.

**FIRST VIEWPORT:** Masthead ("KOS vs KPR!" + garis tanggal edisi) →
headline vonis serif raksasa + subhead (selisih + tahun balik) → grafik garis
dua tim selebar layar → strip preset kota → meja input dua kolom
(Rumah & KPR / Kos & Investasi). Tombol utama "Adu Sekarang" di bawah meja
input, bukan di atas.

**FORM:** Kandidat 4 dari 7 (koran ekonomi), seed fcfccaa2. Roll degraded:
tanpa challenger dan tanpa quality-bar board (layanan roll tak terjangkau);
proceed code-led, bukan comp-led, karena run terjadwal terpisah tanpa
mekanisme jawab user; tidak disimpan sebagai default berdiri.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with
the finish review, the verdict, DESIGN.md, and every shipping raster carrying
its provenance.

## Struktur halaman (satu kolom mobile → dua kolom desktop)

1. Masthead: judul + tanggal edisi + tagline.
2. Vonis (hero): headline, subhead, 3 angka kunci (kekayaan KPR, kekayaan
   Ngekos, total uang keluar), peringatan keterjangkauan bila ada.
3. Grafik: SVG + tooltip + legenda dua tim.
4. What-if: 4 chip + reset.
5. Meja input: dua kolom (Rumah & KPR | Kos, Gaji & Investasi) + horizon.
6. Preset kota: 6 tombol.
7. Tabel tahunan (details/summary).
8. Skenario tersimpan: nama + simpan, daftar, muat, hapus, salin link.
9. Footer: sumber data, batasan model, disclaimer "bukan nasihat keuangan".

## Animasi & interaksi (satu momen authored, bukan efek tersebar)

- Count-up angka vonis saat hasil dihitung (requestAnimationFrame, 600 ms).
- Gambar garis grafik (stroke-dashoffset) saat hasil dihitung.
- Confetti CSS (40 partikel) saat vonis muncul pertama kali per perhitungan.
- Kutipan debat tiap tim berganti acak tiap hitung.
- Semua dimatikan bila `prefers-reduced-motion`.

## Data preset kota (estimasi pasar 2026, bisa diubah user)

| Kota | Harga rumah | Sewa/bulan |
|---|---|---|
| Jakarta | Rp 700.000.000 | Rp 2.000.000 |
| Bandung | Rp 450.000.000 | Rp 1.200.000 |
| Surabaya | Rp 500.000.000 | Rp 1.200.000 |
| Yogyakarta | Rp 300.000.000 | Rp 800.000 |
| Batam | Rp 400.000.000 | Rp 1.000.000 |
| Medan | Rp 450.000.000 | Rp 1.000.000 |

Sumber harga: kisaran rumah tipe 36 (Bank Mega Syariah, Jan 2026).
Sumber pertumbuhan harga: BI SHPR Q3 2026 (+0,58% nasional).
Sumber bunga: rata-rata survei BI 7,44% (Q2 2026); floating 11–13%.

## Yang sengaja TIDAK dibuat

- Bunga berjenjang penuh per bank (dipakai model dua tingkat fixed →
  floating; cukup untuk vonis, dan tiap bank beda jadwal).
- Pajak & biaya akad (BPHTB, PPN, notaris, provisi) — dinyatakan sebagai
  batasan di footer, bukan disembunyikan.
- Mode gelap — dunia koran adalah kertas terang; gelap merusak thesis.
