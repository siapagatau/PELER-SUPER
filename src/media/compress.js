const { compressImage } = require("../lib/media");

module.exports = async (req, res) => {
  if (req.method !== "GET")
    return res.status(405).json({ error: "Compress hanya mendukung metode GET." });

  const { url, maxsize } = req.query;
  if (!url) return res.status(400).json({ error: "Parameter 'url' wajib diisi." });
  try { new URL(url); } catch { return res.status(400).json({ error: "URL tidak valid." }); }

  const maxBytes = parseInt(maxsize) || 100 * 1024;
  if (maxBytes < 1024 || maxBytes > 10 * 1024 * 1024)
    return res.status(400).json({ error: "maxsize harus antara 1024 (1KB) hingga 10485760 (10MB)." });

  try {
    const compressed = await compressImage(url, maxBytes);
    res.setHeader("Content-Type", "image/webp");
    res.setHeader("Content-Length", compressed.length);
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.setHeader("X-Compressed-Size", `${(compressed.length / 1024).toFixed(2)}KB`);
    return res.send(compressed);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Gagal kompres gambar", detail: err.message });
  }
};
