<div align="center">

<img src="docs/img/banner.svg" alt="PELER-SUPER" width="100%"/>

![node](https://img.shields.io/badge/Node.js-24-000000?style=for-the-badge&logo=nodedotjs&logoColor=white)
![vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![endpoint](https://img.shields.io/badge/Endpoint-17-000000?style=for-the-badge)

**Satu API gambar dan media untuk MIKU-BOT.** Gabungan dari Peler, Peler-v2, Pelerv3, Peler-v4, dan Miku-DB.

</div>

---

## 📖 Daftar Isi

[Deploy](#-deploy) · [Endpoint](#-endpoint) · [Contoh](#-contoh) · [Cara Kerja](#-cara-kerja) · [Struktur](#-struktur) · [Menambah Fitur](#-menambah-fitur)

## 🚀 Deploy

1. Upload folder ini ke repo GitHub baru.
2. Di [Vercel](https://vercel.com/new), pilih **Add New → Project**, impor repo itu, lalu **Deploy**. Tidak perlu environment variable.
3. Buka `https://<domain-kamu>`. Halaman uji coba muncul; daftar endpoint ada di `/api`.
4. Di SC bot, isi `global.peler` pada `settings.mjs` dengan domain tersebut (tanpa `/` di akhir).

## 🧩 Endpoint

Alamat: `/api/<nama>`. Semua `GET`, kecuali `leaderboard`.

### Kartu dan gambar

| Nama | Fungsi | Parameter |
|---|---|---|
| `profile` | Kartu profil | `name` `uang` `limit` `rank` `level` `xp` `maxXp` `accent` `avatar` `background` |
| `levelup` | Kartu naik level | `name` `oldLevel` `newLevel` `avatar` |
| `rank` | Kartu rank | `displayName` `username` `avatar` `currentXP` `requiredXP` `level` `rank` `status` `background` |
| `leaderboard` | Papan peringkat (`POST` JSON) | `header` `players` `background` `variant` |
| `leave` | Anggota keluar | `avatar` |
| `qc` | Quote chat | `name` `message` `avatar` `theme` `bubble` `namecolor` |
| `ttqc` | Komentar ala TikTok | `name` `message` `avatar` `theme` `verified` `time` |
| `storygram` | Story ala Instagram | `avatar` `media` `username` `caption` |
| `gramcard` | Postingan ala Instagram | `avatar` `media` `username` `verified` `liked` |
| `brat` | Gambar brat | `text` `bgColor` `textColor` `width` `height` |
| `balogo` | Logo gaya Blue Archive | `textL` `textR` |
| `emoji-mockup` | Tampilan jendela kode | `text` `title` `linenums` `mode` |
| `subtitle` | Teks di atas gambar | `image` `text` |
| `quotes-anime` | Kartu quotes anime | `character` `anime` `episode` `quotes` `image` |

### Media

| Nama | Fungsi | Parameter |
|---|---|---|
| `compress` | Gambar → WebP kecil | `url` `maxsize` (byte) |
| `convert` | Gambar/video → WebP | `url` `quality` `maxsize` (byte) |
| `webp-to-image` | WebP → PNG/JPEG | `url` `format` `quality` |

Gambar latar waktu: `/img/day.jpg`, `/img/sunset.jpg`, `/img/night.jpg`.

## 🧪 Contoh

```bash
curl "https://<domain>/api/brat?text=halo" -o brat.png

curl "https://<domain>/api/compress?url=https%3A%2F%2F<domain>%2Fimg%2Fday.jpg" -o day.webp
```

Di bot:

```js
const url = `${global.peler}/api/brat?text=${encodeURIComponent(teks)}`;
await sock.sendMessage(m.from, { image: { url } });
```

## 🧠 Cara Kerja

```mermaid
flowchart LR
    B[🤖 MIKU-BOT] -->|/api/nama| R[api/index.js]
    R --> T[src/routes.js]
    T --> C[src/cards]
    T --> M[src/media]
    C --> A[fonts + assets]
    M --> F[FFmpeg / Sharp]
```

Semua endpoint berjalan dalam **satu** Serverless Function, karena paket gratis Vercel membatasi jumlah fungsi.

## 🧱 Struktur

```text
PELER-SUPER/
├── api/index.js     pintu masuk semua request
├── src/
│   ├── routes.js    daftar endpoint
│   ├── cards/       pembuat gambar (satu file per endpoint)
│   ├── media/       konversi dan kompres
│   └── lib/         fungsi FFmpeg
├── assets/          template gambar
├── fonts/           font dan emoji
├── public/          halaman uji coba, logo, gambar latar
└── vercel.json
```

## ➕ Menambah Fitur

1. Buat `src/cards/halo.js`:

```js
module.exports = async (req, res) => {
  res.json({ halo: req.query.nama || "dunia" });
};
```

2. Daftarkan di `src/routes.js`:

```js
"halo": { load: () => require("./cards/halo"), defaults: {} },
```

3. Push. Endpoint baru ada di `/api/halo`.
