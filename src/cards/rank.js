const { RankCardBuilder, Font } = require("canvacord");

Font.loadDefault();

module.exports = async (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ error: "Gunakan metode GET." });

  try {
    const { username, displayName, avatar, currentXP, requiredXP, level, rank, status, background } = req.query;
    const card = new RankCardBuilder()
      .setDisplayName(displayName || username || "User")
      .setUsername(username ? `@${username}` : undefined)
      .setAvatar(avatar || "https://cdn.discordapp.com/embed/avatars/0.png")
      .setCurrentXP(parseInt(currentXP) || 0)
      .setRequiredXP(parseInt(requiredXP) || 100)
      .setLevel(parseInt(level) || 1)
      .setRank(parseInt(rank) || 1)
      .setOverlay(90);
    if (status && ["online", "idle", "dnd", "offline"].includes(status)) card.setStatus(status);
    card.setBackground(background || "#2C2F33");
    const imageBuffer = await card.build({ format: "png" });
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=60");
    res.send(imageBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal membuat kartu rank", detail: err.message });
  }
};
