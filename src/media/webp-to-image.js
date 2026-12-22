const axios = require("axios");
const sharp = require("sharp");

module.exports = async (req, res) => {
  if (req.method !== "GET")
    return res.status(405).json({ error: "Hanya mendukung metode GET." });

  const { url, format = "png", quality = 80 } = req.query;
  if (!url) return res.status(400).json({ error: "Parameter 'url' wajib diisi." });
  if (!["png", "jpeg"].includes(format))
    return res.status(400).json({ error: "Format harus 'png' atau 'jpeg'." });
  const q = parseInt(quality);
  if (isNaN(q) || q < 0 || q > 100)
    return res.status(400).json({ error: "Quality harus 0-100." });

  try {
    const response = await axios({ method: "GET", url, responseType: "arraybuffer" });
    const webpBuffer = Buffer.from(response.data);
    let transformer = sharp(webpBuffer);
    if (format === "png") {
      transformer = transformer.png({ quality: q, compressionLevel: 9 });
    } else {
      transformer = transformer.jpeg({ quality: q, mozjpeg: true });
    }
    const imageBuffer = await transformer.toBuffer();

    res.setHeader("Content-Type", format === "png" ? "image/png" : "image/jpeg");
    res.setHeader("Content-Length", imageBuffer.length);
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.send(imageBuffer);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Gagal mengkonversi WebP ke gambar", detail: err.message });
  }
};
