// Rate limiting middleware
// Stricter limits for /login and /register endpoints

const rateLimit = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // limit each IP to `max` requests per windowMs
    standardHeaders = true,
    legacyHeaders = false,
  } = options;

  return (req, res, next) => {
    // Simple rate limiting using in-memory store for demo
    // In production, use Redis or a proper store
    const ip = req.ip || "unknown";
    const now = Date.now();

    if (!req.rateLimit) {
      req.rateLimit = {
        count: 1,
        reset: now + windowMs,
      };
    }

    if (now > req.rateLimit.reset) {
      req.rateLimit = {
        count: 1,
        reset: now + windowMs,
      };
    } else {
      req.rateLimit.count += 1;
    }

    const limit = max || 100;

    res.setHeader("RateLimit-Limit", limit);
    res.setHeader("RateLimit-Remaining", Math.max(0, limit - req.rateLimit.count));
    res.setHeader("RateLimit-Reset", Math.ceil(req.rateLimit.reset / 1000));

    if (req.rateLimit.count > limit) {
      return res.status(429).json({
        message: "Too many requests, please try again later",
      });
    }

    next();
  };
};

module.exports = rateLimit;