const cache = new Map();
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

const withCache = (keyPrefix) => async (req, res, next) => {
  // Disable cache if not in production or if explicitly bypassing
  if (process.env.NODE_ENV !== 'production' && !process.env.FORCE_CACHE) {
    return next();
  }

  // Create a unique key based on the prefix and the query params (e.g. page/limit)
  const key = `${keyPrefix}_${JSON.stringify(req.query)}`;
  const hit = cache.get(key);
  
  if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
    console.log(`[Cache] HIT for ${key}`);
    return res.json(hit.data);
  }

  console.log(`[Cache] MISS for ${key}`);
  
  // Monkey-patch res.json to intercept and store in cache
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    if (res.statusCode === 200) cache.set(key, { data, ts: Date.now() });
    return originalJson(data);
  };
  
  next();
};

const clearCache = (keyPrefix) => {
  for (const key of cache.keys()) {
    if (key.startsWith(keyPrefix)) {
      cache.delete(key);
    }
  }
};

const clearAllCache = () => cache.clear();

module.exports = { withCache, clearCache, clearAllCache };
