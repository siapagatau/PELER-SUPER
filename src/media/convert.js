const { convertToWebP } = require("../lib/media");

module.exports = async (req, res) => {
  if (req.method !== "GET")
    return res.status(405).json({ error: "Convert hanya mendukung metode GET." });

  const { url, quality, maxsize } = req.query;
  if (!url) return res.status(400).json({ error: "Parameter 'url' wajib diisi." });
  try { new URL(url); } catch { return res.status(400).json({ error: "URL tidak valid." }); }

  const q = parseInt(quality) || 80;
  if (q < 0 || q > 100) return res.status(400).json({ error: "Quality harus antara 0-100." });
  const maxBytes = parseInt(maxsize) || 1 * 1024 * 1024;
  if (maxBytes < 1024 || maxBytes > 50 * 1024 * 1024)
    return res.status(400).json({ error: "maxsize harus antara 1024 (1KB) hingga 52428800 (50MB)." });

  try {
    const { buffer: webpBuffer, contentType, isOriginal } = await convertToWebP(url, q, maxBytes);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", webpBuffer.length);
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.setHeader("X-Output-Size", `${(webpBuffer.length / 1024 / 1024).toFixed(2)}MB`);
    if (isOriginal) res.setHeader("X-Fallback", "original");
    return res.send(webpBuffer);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Gagal konversi ke WebP", detail: err.message });
  }
};
