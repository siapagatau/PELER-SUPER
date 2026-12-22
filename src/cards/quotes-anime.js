const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
const fs = require("fs");
const path = require("path");

// ========== SETTINGS ==========
const settings = {
  width: 1600,
  height: 600,
  imageWidth: 820, // gambar mengisi sisi kiri, teks di sisi kanan
  textX: 860,
  textWidth: 680,
  maxLines: 5,
  bgColor: "#0d0d0d",
  accentColor: "#f5c518",
};

// ========== FONT LOADING ==========
let hasEmojiFont = false;
try {
  GlobalFonts.register(fs.readFileSync(path.join(process.cwd(), "fonts/Inter-Regular.ttf")), "Inter");
  GlobalFonts.register(fs.readFileSync(path.join(process.cwd(), "fonts/Inter-Bold.ttf")), "InterBold");
  try {
    GlobalFonts.register(fs.readFileSync(path.join(process.cwd(), "fonts/NotoColorEmoji.ttf")), "NotoColorEmoji");
    hasEmojiFont = true;
  } catch (_) {}
} catch (e) {
  console.log("FONT ERROR:", e.message);
}

const F = (size, bold = true) =>
  `${bold ? "bold" : "normal"} ${size}px ${hasEmojiFont ? "'InterBold','NotoColorEmoji'" : "InterBold"}`;

// ========== HELPER TEKS ==========
// Membungkus teks berdasarkan lebar asli huruf, diberi "…" bila terpotong.
function wrapText(ctx, text, maxWidth, maxLines) {
  const lines = [];
  let line = "";
  for (let word of String(text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) { line = next; continue; }
    if (line) lines.push(line);
    while (word.length > 1 && ctx.measureText(word).width > maxWidth) {
      let cut = word.length - 1;
      while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > maxWidth) cut--;
      lines.push(word.slice(0, cut));
      word = word.slice(cut);
    }
    line = word;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -2) + "…";
  }
  return lines;
}

// Satu baris; ukuran huruf mengecil bila teks terlalu panjang.
function fitText(ctx, text, y, size, bold, color) {
  let s = size;
  ctx.font = F(s, bold);
  while (s > 20 && ctx.measureText(text).width > settings.textWidth) ctx.font = F(--s, bold);
  ctx.fillStyle = color;
  ctx.fillText(wrapText(ctx, text, settings.textWidth, 1)[0] || "", settings.textX, y);
}

// ========== MAIN HANDLER ==========
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  try {
    const {
      character = "Lelouch vi Britannia",
      anime = "Code Geass: Lelouch of the Rebellion",
      episode = "",
      quotes = "The only ones who should kill are those who are prepared to be killed.",
      image: imageUrl = "",
      bg = settings.bgColor,
      accent = settings.accentColor,
    } = req.query;

    const hex = /^#[0-9A-Fa-f]{6}$/;
    const accentColor = hex.test(accent) ? accent : settings.accentColor;
    const bgColor = hex.test(bg) ? bg : settings.bgColor;
    const { width, height, imageWidth, textX, textWidth, maxLines } = settings;

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // Gambar mengisi penuh area kiri (crop, tidak gepeng)
    if (imageUrl) {
      try {
        const img = await loadImage(imageUrl);
        const scale = Math.max(imageWidth / img.width, height / img.height);
        const sw = imageWidth / scale;
        const sh = height / scale;
        // potret: condong ke atas supaya wajah tidak terpotong
        ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * 0.2, sw, sh, 0, 0, imageWidth, height);
      } catch (e) {
        console.warn("[quotesanime] Failed to load image:", e.message);
      }
    }

    // Memudar halus sampai warna latar tepat di tepi gambar
    const fade = ctx.createLinearGradient(imageWidth - 360, 0, imageWidth, 0);
    fade.addColorStop(0, bgColor + "00");
    fade.addColorStop(1, bgColor + "ff");
    ctx.fillStyle = fade;
    ctx.fillRect(imageWidth - 360, 0, 361, height);

    ctx.fillStyle = accentColor;
    ctx.fillRect(textX - 30, 70, 6, height - 140);

    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    fitText(ctx, character, 66, 62, true, accentColor);
    fitText(ctx, anime, 142, 38, true, "#ffffff");
    if (episode) fitText(ctx, /^\d+$/.test(episode) ? `Episode ${episode}` : episode, 196, 28, false, "#aaaaaa");

    ctx.fillStyle = "#444444";
    ctx.fillRect(textX, 250, textWidth, 2);

    ctx.font = F(36, false);
    ctx.fillStyle = "#eeeeee";
    wrapText(ctx, quotes, textWidth, maxLines).forEach((line, i) => ctx.fillText(line, textX, 280 + i * 50));

    res.setHeader("Content-Type", "image/png");
    res.send(canvas.toBuffer("image/png"));
  } catch (err) {
    console.error("[quotesanime handler]", err);
    res.status(500).json({ error: err.message });
  }
};
