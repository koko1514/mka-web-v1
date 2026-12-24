// Pembatas sederhana di memori. Di hosting serverless, tiap instance menghitung sendiri.
const hits = new Map<string, { count: number; resetAt: number }>();

export const isRateLimited = (
  request: Request,
  name: string,
  limit: number,
  windowMs = 10 * 60 * 1000,
) => {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${name}:${ip}`;
  const now = Date.now();

  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
};
