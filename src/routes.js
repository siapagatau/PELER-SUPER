// Daftar semua endpoint. Menambah fitur = buat file handler, lalu tambah satu baris di sini.
// "defaults" dipakai bila parameter tersebut tidak dikirim.
// require() ditaruh di dalam fungsi agar library berat hanya dimuat saat dipakai.
module.exports = {
  "profile": { load: () => require("./cards/profile"), defaults: { type: "profile" } }, // Kartu profil
  "levelup": { load: () => require("./cards/levelup"), defaults: { type: "levelup" } }, // Kartu naik level
  "rank": { load: () => require("./cards/rank"), defaults: {} }, // Kartu rank
  "leaderboard": { load: () => require("./cards/leaderboard"), defaults: {} }, // Papan peringkat (POST)
  "leave": { load: () => require("./cards/leave"), defaults: {} }, // Gambar anggota keluar
  "qc": { load: () => require("./cards/qc"), defaults: { type: "chat" } }, // Quote chat
  "ttqc": { load: () => require("./cards/ttqc"), defaults: {} }, // Komentar ala TikTok
  "storygram": { load: () => require("./cards/storygram"), defaults: {} }, // Story ala Instagram
  "gramcard": { load: () => require("./cards/gramcard"), defaults: {} }, // Postingan ala Instagram
  "brat": { load: () => require("./cards/brat"), defaults: {} }, // Stiker brat
  "balogo": { load: () => require("./cards/balogo"), defaults: { type: "logo" } }, // Logo gaya Blue Archive
  "emoji-mockup": { load: () => require("./cards/emoji-mockup"), defaults: {} }, // Tampilan jendela kode
  "subtitle": { load: () => require("./cards/subtitle"), defaults: {} }, // Teks subtitle di gambar
  "quotes-anime": { load: () => require("./cards/quotes-anime"), defaults: {} }, // Kartu quotes anime
  "compress": { load: () => require("./media/compress"), defaults: {} }, // Kompres gambar ke WebP
  "convert": { load: () => require("./media/convert"), defaults: {} }, // Gambar/video ke WebP
  "webp-to-image": { load: () => require("./media/webp-to-image"), defaults: {} }, // WebP ke PNG/JPEG
};
