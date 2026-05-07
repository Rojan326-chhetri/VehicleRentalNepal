const Redis = require('ioredis');

let redis = null;
let redisAvailable = false;

const connectRedis = () => {
  try {
    redis = new Redis({
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: process.env.REDIS_PORT || 6379,
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) return null;
        return Math.min(times * 200, 2000);
      },
    });

    redis.on('connect', () => {
      redisAvailable = true;
      console.log('Redis connected');
    });

    redis.on('error', (err) => {
      redisAvailable = false;
      console.log('Redis unavailable — running without cache');
    });

    redis.on('close', () => {
      redisAvailable = false;
    });
  } catch {
    console.log('Redis init failed — running without cache');
  }
};

const getRedisClient = () => redis;
const isRedisAvailable = () => redisAvailable;

const getCache = async (key) => {
  if (!redisAvailable) return null;
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

const setCache = async (key, data, ttl = 60) => {
  if (!redisAvailable) return;
  try {
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch {}
};

const clearCache = async (pattern) => {
  if (!redisAvailable) return;
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch {}
};

const clearAllAdminCache = async () => {
  await clearCache('admin:*');
  await clearCache('vehicles:*');
};

// Token blacklist for logout across all instances
const blacklistToken = async (token, ttlSeconds) => {
  if (!redisAvailable) return false;
  try {
    await redis.setex(`bl:${token}`, ttlSeconds, '1');
    return true;
  } catch {
    return false;
  }
};

const isTokenBlacklisted = async (token) => {
  if (!redisAvailable) return false;
  try {
    const result = await redis.get(`bl:${token}`);
    return result === '1';
  } catch {
    return false;
  }
};

module.exports = {
  connectRedis,
  getRedisClient,
  isRedisAvailable,
  getCache,
  setCache,
  clearCache,
  clearAllAdminCache,
  blacklistToken,
  isTokenBlacklisted,
};
