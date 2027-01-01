module.exports = function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const supabaseUrl = process.env.SUPABASE_URL || "";
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || "";
  if (!supabaseUrl || !supabasePublishableKey) {
    return res.status(503).json({ error: "Supabase configuration missing." });
  }
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=60");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(200).json({ supabaseUrl, supabasePublishableKey });
};
