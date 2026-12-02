# Tasks — KOS vs KPR!

- [ ] 1. Scaffold: folder project + `index.html` (single-file) + struktur
      masthead / vonis / grafik / what-if / meja input / preset / tabel /
      skenario / footer sesuai design.md
- [ ] 2. Mesin simulasi `simulate(inputs)` (bulanan, dua skenario, bunga dua
      tingkat + angsuran ulang, snapshot tahunan, vonis, breakeven,
      peringatan 35%, total keluar) — murni, tanpa DOM
- [ ] 3. Format Rupiah + parsing input (pemisah ribuan saat ketik)
- [ ] 4. Render: vonis + angka kunci + count-up; grafik SVG + tooltip;
      tabel tahunan; peringatan
- [ ] 5. What-if chips (4) + reset ke default
- [ ] 6. Preset 6 kota + label estimasi
- [ ] 7. Simpan skenario (localStorage, maks 10) + muat + hapus; salin link
      (hash `#s=`); autosave + pulihkan saat buka
- [ ] 8. Delight: confetti CSS, kutipan debat berganti, animasi garis grafik;
      hormat `prefers-reduced-motion`
- [ ] 9. CSS dunia koran: kertas, tinta, hairline, serif headline, dua warna
      tim; mobile-first; kontras ≥ 4.5:1; fokus keyboard terlihat
- [ ] 10. Verify mandiri jsdom: alur input → hitung → vonis → simpan →
      muat → salin link → reset; cek konsistensi mesin (kasus tepi: DP >
      tabungan, horizon 5 & 30, tenor habis sebelum horizon, sewa > gaji);
      0 error console
- [ ] 11. Build artifact static + export ke `src/` + README lengkap
- [ ] 12. Git init + commit; buat repo `junanda24/daily-kos-vs-kpr`; push;
      verifikasi via API (source ADA di listing)
- [ ] 13. Update `BUILT.md` + profile README `junanda24/junanda24` (tabel
      Project harian) + verifikasi via API
- [ ] 14. Arsipkan change ke `openspec/changes/archive/2026-12-03-kos-vs-kpr/`
      + catat log ke `~/memory/2026-12-03.md`
