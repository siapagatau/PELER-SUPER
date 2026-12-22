// Konversi gambar/video memakai FFmpeg.
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");
const axios = require("axios");
const { PassThrough } = require("stream");
const path = require("path");
const fs = require("fs");
const os = require("os");

ffmpeg.setFfmpegPath(ffmpegPath);

function _runConvertToWebP(inputBuffer, { quality, fps = 0, width = 0 }) {
  const tmpIn  = path.join(os.tmpdir(), `conv_in_${Date.now()}_${Math.random().toString(36).slice(2)}.webp`);
  const tmpOut = path.join(os.tmpdir(), `conv_out_${Date.now()}_${Math.random().toString(36).slice(2)}.webp`);
  fs.writeFileSync(tmpIn, inputBuffer);

  const filters = [];
  if (fps > 0)   filters.push(`fps=${fps}`);
  if (width > 0) filters.push(`scale=${width}:-2:flags=lanczos`);
  else           filters.push("scale=512:512");

  return new Promise((resolve, reject) => {
    ffmpeg(tmpIn)
      .inputOptions(["-analyzeduration 10M", "-probesize 10M"])
      .videoFilter(filters.join(","))
      .outputOptions([
        "-c:v libwebp_anim",
        `-quality ${quality}`,
        "-loop 0",
        "-vsync 0",
        "-g 1",
        "-pix_fmt yuv420p",
        "-an",
      ])
      .format("webp")
      .on("error", (err) => {
        fs.rmSync(tmpIn,  { force: true });
        fs.rmSync(tmpOut, { force: true });
        reject(new Error(`FFmpeg error: ${err.message}`));
      })
      .on("end", () => {
        try {
          const buf = fs.readFileSync(tmpOut);
          resolve(buf);
        } catch (e) {
          reject(new Error(`Gagal baca output tmp: ${e.message}`));
        } finally {
          fs.rmSync(tmpIn,  { force: true });
          fs.rmSync(tmpOut, { force: true });
        }
      })
      .save(tmpOut);
  });
}

async function convertToWebP(url, quality = 80, maxSize = 1 * 1024 * 1024) {
  const originalResponse = await axios({ method: "GET", url, responseType: "arraybuffer" });
  const originalBuffer   = Buffer.from(originalResponse.data);
  const originalType     = originalResponse.headers["content-type"] || "application/octet-stream";

  console.log(`[convert] Original: ${(originalBuffer.length / 1024 / 1024).toFixed(2)}MB type=${originalType}`);

  for (const fps of [0, 24, 20, 15, 12, 10, 8, 6, 5, 3, 2, 1]) {
    try {
      const buf = await _runConvertToWebP(originalBuffer, { quality, fps, width: 0 });
      const mb  = (buf.length / 1024 / 1024).toFixed(2);
      console.log(`[convert] q=${quality} fps=${fps} → ${mb}MB`);
      if (buf.length > 0 && buf.length <= maxSize)
        return { buffer: buf, contentType: "image/webp", isOriginal: false };
      if (buf.length === 0) {
        console.warn(`[convert] FFmpeg output kosong fps=${fps} → fallback ke buffer asli`);
        return { buffer: originalBuffer, contentType: originalType, isOriginal: true };
      }
    } catch (err) {
      console.warn(`[convert] FFmpeg gagal fps=${fps}: ${err.message} → fallback ke buffer asli`);
      return { buffer: originalBuffer, contentType: originalType, isOriginal: true };
    }
  }

  console.warn(`[convert] ⚠️ Semua opsi fps habis, mengembalikan buffer asli. Ukuran asli: ${(originalBuffer.length / 1024 / 1024).toFixed(2)}MB`);
  return { buffer: originalBuffer, contentType: originalType, isOriginal: true };
}

// ==================== COMPRESS IMAGE ====================
async function compressImage(url, maxSize = 100 * 1024) {
  const response = await axios({ method: "GET", url, responseType: "stream" });
  const qualities = [80, 65, 50, 35, 20];

  for (const quality of qualities) {
    const result = await _runCompress(response.data.pipe(new PassThrough()), quality);
    if (result.length <= maxSize) return result;
    if (quality !== qualities[qualities.length - 1]) {
      const retry = await axios({ method: "GET", url, responseType: "stream" });
      response.data = retry.data;
    }
  }

  const scales = [0.75, 0.5, 0.35, 0.25];
  for (const scale of scales) {
    const retry = await axios({ method: "GET", url, responseType: "stream" });
    const result = await _runCompress(retry.data, 20, scale);
    if (result.length <= maxSize) return result;
  }

  const last = await axios({ method: "GET", url, responseType: "stream" });
  return _runCompress(last.data, 20, 0.25);
}

function _runCompress(inputStream, quality, scale = null) {
  const outputStream = new PassThrough();
  const chunks = [];
  const scaleFilter = scale
    ? `scale=iw*${scale}:ih*${scale}:flags=lanczos`
    : "scale=iw:ih:flags=lanczos";

  return new Promise((resolve, reject) => {
    outputStream.on("data", (chunk) => chunks.push(chunk));
    outputStream.on("end", () => resolve(Buffer.concat(chunks)));
    outputStream.on("error", reject);

    ffmpeg(inputStream)
      .inputOptions(["-analyzeduration 10M", "-probesize 10M"])
      .videoFilter(scaleFilter)
      .outputOptions([
        "-c:v libwebp",
        `-quality ${quality}`,
        "-loop 0",
        "-preset picture",
        "-an",
        "-vframes 1",
      ])
      .format("webp")
      .on("error", (err) => reject(new Error(`FFmpeg compress error: ${err.message}`)))
      .pipe(outputStream, { end: true });
  });
}

module.exports = { convertToWebP, compressImage };
