// Satu-satunya Serverless Function (paket gratis Vercel dibatasi 12 fungsi).
// /api/<nama> diarahkan ke sini lewat vercel.json.
const routes = require("../src/routes");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const name = String(req.query._route || "");
  if (!name) return res.status(200).json({ name: "PELER-SUPER", endpoints: Object.keys(routes) });
  if (!Object.prototype.hasOwnProperty.call(routes, name)) {
    return res.status(404).json({ error: `Endpoint '${name}' tidak ada`, endpoints: Object.keys(routes) });
  }

  const route = routes[name];
  delete req.query._route;
  for (const [key, value] of Object.entries(route.defaults)) {
    if (req.query[key] === undefined) req.query[key] = value;
  }

  try {
    await route.load()(req, res);
  } catch (err) {
    console.error(`[${name}]`, err);
    if (!res.headersSent) res.status(500).json({ error: "Terjadi kesalahan di server" });
  }
};
