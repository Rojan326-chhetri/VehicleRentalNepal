const { RedisStore } = require('rate-limit-redis');
const { getRedisClient, isRedisAvailable } = require('./redis');

const createRateLimitStore = (prefix = 'rl:') => {
  if (!isRedisAvailable()) return undefined;

  try {
    const client = getRedisClient();
    if (!client) return undefined;

    return new RedisStore({
      sendCommand: (...args) => client.call(...args),
      prefix,
    });
  } catch {
    console.log('Redis rate-limit store unavailable — falling back to memory');
    return undefined;
  }
};

module.exports = { createRateLimitStore };
