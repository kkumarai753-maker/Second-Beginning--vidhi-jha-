import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().optional().default(""),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  // WhatsApp
  WHATSAPP_NUMBER: z.string().optional().default(""), // public number shown on site, e.g. 919XXXXXXXXX
  WHATSAPP_TOKEN: z.string().optional().default(""), // Meta WhatsApp Cloud API token
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional().default(""),
  WHATSAPP_VERIFY_TOKEN: z.string().optional().default(""),
  WHATSAPP_WELCOME_TEMPLATE: z.string().optional().default(""), // approved template name
  WHATSAPP_TEMPLATE_LANG: z.string().optional().default("en"),
  ADMIN_WHATSAPP_NUMBER: z.string().optional().default(""),
  // Outgoing email (password-reset links). Optional: can also be set from Admin → Account & admins.
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().optional().default(465),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  MAIL_FROM_NAME: z.string().optional().default("Second Beginning"),
});

export const env = schema.parse(process.env);
export const whatsappCloudEnabled = Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID);
