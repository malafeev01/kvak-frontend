// Landing page settings. Edit before deploying; no build step needed.
window.KVAK_CONFIG = {
  // Telegram bot username without "@"
  botUsername: "kvakcyprusbot",
  // Production: stats/stats.json next to the page (the server uploads it to the site bucket every 5 minutes).
  // Local development: GET /public/stats of the local API (docker compose in the kvak repository).
  statsUrl: ["localhost", "127.0.0.1"].includes(location.hostname)
    ? "http://localhost:8000/public/stats"
    : "stats/stats.json",
  // Synthetic data for design work: open the page with ?demo
  demoStatsUrl: "data/demo-stats.json",
};
