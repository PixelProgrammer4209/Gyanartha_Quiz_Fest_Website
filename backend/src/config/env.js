// Environment variable validation
// Requires: DATABASE_URL, JWT_SECRET, JWT_EXPIRY, NODE_ENV, PORT, UPIIDE, WHATSAPP_LINK

const Joi = require("joi");

const envSchema = Joi.object({
  DATABASE_URL: Joi.string().required(),
  JWT_SECRET: Joi.string().required().min(32),
  JWT_EXPIRY: Joi.string().default("1d"),
  NODE_ENV: Joi.string().valid("development", "production", "test").default("development"),
  PORT: Joi.number().default(5000),
  UPIIDE: Joi.string().required(),
  WHATSAPP_LINK: Joi.string().uri().required(),
});

const { error, value } = envSchema.validate(process.env);

if (error) {
  console.error("Invalid environment variables:", error.details.map((d) => d.message));
  process.exit(1);
}

module.exports = {
  databaseURL: value.DATABASE_URL,
  jwtSecret: value.JWT_SECRET,
  jwtExpiry: value.JWT_EXPIRY,
  env: value.NODE_ENV,
  port: value.PORT,
  upiID: value.UPIIDE,
  whatsappLink: value.WHATSAPP_LINK,
};