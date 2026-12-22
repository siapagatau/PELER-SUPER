const { LeaderboardBuilder, Font } = require("canvacord");

Font.loadDefault();

module.exports = async (req, res) => {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Leaderboard requires POST method." });

  try {
    const { header, players, background, variant } = req.body;
    if (!players || !Array.isArray(players))
      return res.status(400).json({ error: "Missing players array." });

    const safeHeader = {
      title:    header?.title    || "Leaderboard",
      image:    header?.image    || "https://github.com/neplextech.png",
      subtitle: header?.subtitle || "0 members",
    };

    const lb = new LeaderboardBuilder()
      .setHeader(safeHeader)
      .setPlayers(players.slice(0, 10));
    if (background) lb.setBackground(background);
    lb.setVariant(variant === "horizontal" ? "horizontal" : "default");

    const imageBuffer = await lb.build({ format: "png" });
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=60");
    return res.send(imageBuffer);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to generate leaderboard", detail: err.message });
  }
};
