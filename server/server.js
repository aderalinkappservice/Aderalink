const mongoose = require("mongoose");
const authRoutes = require("./routes/authRoutes");
const connectDB = require("./config/db");
const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, ".env") });
connectDB();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const app = express();

// Trust reverse proxy headers (required on Render, Heroku, Vercel for real client IPs and rate limiting)
app.set("trust proxy", 1);

const userRoutes = require("./routes/userRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const adminRoutes = require("./routes/adminRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const chatRoutes = require("./routes/chatRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const Property = require("./models/Property");

// Middleware: CORS must be registered FIRST so all responses (including 429 errors and preflights) receive headers
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://aderalink.vercel.app",
  "https://adera-link.vercel.app",
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps or curl requests)
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// General API rate limiter (protects against high-volume flood attacks)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000, // generous allowance for background notification polling across open tabs
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests from this IP, please try again later." },
});
app.use("/api", generalLimiter);

// Strict rate limiters for authentication (brute-force defense)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // max 30 login/register attempts per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Please try again after 15 minutes." },
});

// Strict daily rate limiter for OTP email sending (protects daily email quota)
const otpEmailLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 10, // max 10 OTP email requests per IP per 24 hours
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Daily verification email limit reached from this device. Please try again tomorrow." },
});

app.use(express.json({ limit: "1mb" })); // allows us to receive JSON

// Routes with auth rate limiters applied
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/send-otp", otpEmailLimiter);
app.use("/api/auth/verify-otp", authLimiter);
app.use("/api/auth/resend-otp", otpEmailLimiter);
app.use("/api/auth/google", authLimiter);
app.use("/api/admin/login", authLimiter);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);

// Health check & keep-alive route (pings MongoDB to prevent Atlas idle pause)
app.get("/api/health", async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1;
    if (isConnected) {
      await mongoose.connection.db.admin().ping();
      return res.status(200).json({
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      });
    }
    return res.status(503).json({
      status: "degraded",
      database: "connecting_or_disconnected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      database: "unreachable",
      error: error.message,
    });
  }
});

// Dynamic Sitemap generator for search engines
app.get("/sitemap.xml", async (req, res) => {
  try {
    const baseUrl = process.env.CLIENT_URL || "https://aderalink.com";
    const properties = await Property.find({})
      .select("_id updatedAt createdAt")
      .lean();

    const staticRoutes = [
      { url: "/", changefreq: "daily", priority: "1.0" },
      { url: "/listings", changefreq: "hourly", priority: "0.95" },
      { url: "/listings?category=homes", changefreq: "daily", priority: "0.9" },
      { url: "/listings?category=cars", changefreq: "daily", priority: "0.85" },
      { url: "/listings?category=warehouses", changefreq: "daily", priority: "0.85" },
      { url: "/listings?category=commercial", changefreq: "weekly", priority: "0.8" },
      { url: "/listings?category=land", changefreq: "weekly", priority: "0.8" },
      { url: "/contact", changefreq: "monthly", priority: "0.5" },
    ];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    staticRoutes.forEach((route) => {
      xml += `  <url>\n    <loc>${baseUrl}${route.url}</loc>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>\n`;
    });

    properties.forEach((prop) => {
      const lastMod = (prop.updatedAt || prop.createdAt || new Date()).toISOString().split("T")[0];
      xml += `  <url>\n    <loc>${baseUrl}/property/${prop._id}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    });

    xml += `</urlset>`;

    res.header("Content-Type", "application/xml");
    res.header("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (err) {
    console.error("Sitemap generation error:", err);
    res.status(500).send("Error generating sitemap");
  }
});

// Dynamic robots.txt
app.get("/robots.txt", (req, res) => {
  const baseUrl = process.env.CLIENT_URL || "https://aderalink.com";
  res.type("text/plain");
  res.send(
`User-agent: *
Allow: /
Allow: /listings
Allow: /property/
Allow: /contact
Allow: /login
Allow: /register

Disallow: /admin-portal/
Disallow: /admin/
Disallow: /dashboard/
Disallow: /settings/
Disallow: /messages/
Disallow: /create-listing
Disallow: /api/

Host: ${baseUrl}
Sitemap: ${baseUrl}/sitemap.xml
`
  );
});

// Test route
app.get("/", (req, res) => {
  res.json({ message: "API is running..." });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);
  const status = err.status || 500;
  const message =
    status >= 500
      ? "An unexpected server error occurred. Please try again later."
      : err.message || "Request failed";
  res.status(status).json({ message });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
