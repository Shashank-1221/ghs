const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;
app.set("trust proxy", 1);

// Directories
const STORAGE_DIR = process.env.STORAGE_DIR || __dirname;
const DATA_DIR = path.join(STORAGE_DIR, "data");
const PUBLIC_DIR = path.join(__dirname, "public");
const UPLOAD_DIR = path.join(STORAGE_DIR, "public", "assets", "uploads");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (req.path === "/admin" || req.path === "/admin.html") {
    res.set("X-Robots-Tag", "noindex, nofollow");
  }
  next();
});
app.use("/data", (req, res) => res.sendStatus(404));
app.use("/assets/uploads", express.static(UPLOAD_DIR));
app.use(express.static(PUBLIC_DIR));

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SESSION_SECRET = crypto.randomBytes(32);
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;
const loginAttempts = new Map();

if (!ADMIN_PASSWORD) {
  console.warn("ADMIN_PASSWORD is not set; admin login is disabled.");
}

function createAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Date.now() + 12 * 60 * 60 * 1000 }),
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function requireAdmin(req, res, next) {
  const authorization = req.get("authorization") || "";
  const tokenMatch = authorization.match(/^Bearer ([^.]+)\.([^.]+)$/i);
  if (!tokenMatch) {
    return res.status(401).json({ error: "Admin authorization required" });
  }
  const [, payload, signature] = tokenMatch;

  const expectedSignature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest();
  let receivedSignature;
  try {
    receivedSignature = Buffer.from(signature, "base64url");
  } catch {
    return res.status(401).json({ error: "Invalid or expired admin token" });
  }

  if (
    receivedSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(receivedSignature, expectedSignature)
  ) {
    return res.status(401).json({ error: "Invalid or expired admin token" });
  }

  try {
    const tokenData = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!Number.isFinite(tokenData.expiresAt) || tokenData.expiresAt <= Date.now()) {
      return res.status(401).json({ error: "Invalid or expired admin token" });
    }
  } catch {
    return res.status(401).json({ error: "Invalid or expired admin token" });
  }

  next();
}

function loginRateLimit(req, res, next) {
  const now = Date.now();
  const clientIp = req.ip;
  const attempt = loginAttempts.get(clientIp);

  if (attempt && now - attempt.windowStartedAt >= LOGIN_WINDOW_MS) {
    loginAttempts.delete(clientIp);
  } else if (attempt && attempt.count >= LOGIN_MAX_ATTEMPTS) {
    const retryAfter = Math.ceil(
      (LOGIN_WINDOW_MS - (now - attempt.windowStartedAt)) / 1000,
    );
    res.set("Retry-After", String(retryAfter));
    return res.status(429).json({ error: "Too many login attempts. Try again later." });
  }

  next();
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeName = file.originalname
      .replace(/[^a-zA-Z0-9]/g, "_")
      .toLowerCase();
    cb(null, `ghs_${Date.now()}_${safeName}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit for high-res photos and video clips
});

// Helper functions for JSON DB
function readJson(fileName) {
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) return null;
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error(`Error reading ${fileName}:`, err);
    return null;
  }
}

function writeJson(fileName, data) {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error(`Error writing ${fileName}:`, err);
    return false;
  }
}

// --- API ROUTES ---

// 1. Studio Information
app.get("/api/studio", (req, res) => {
  const studio = readJson("studio.json");
  if (!studio)
    return res.status(500).json({ error: "Failed to load studio details" });
  res.json(studio);
});

app.put("/api/studio", requireAdmin, (req, res) => {
  const existing = readJson("studio.json") || {};
  const updated = { ...existing, ...req.body };
  if (writeJson("studio.json", updated)) {
    res.json({ success: true, studio: updated });
  } else {
    res.status(500).json({ error: "Failed to save studio details" });
  }
});

// 2. Media Portfolio Manager
app.get("/api/media", (req, res) => {
  const media = readJson("media.json") || [];
  res.json(media);
});

app.post("/api/media", requireAdmin, (req, res) => {
  const { title, category, type, src, thumb, caption, duration, featured } =
    req.body;
  if (!title || !category || !src) {
    return res
      .status(400)
      .json({ error: "Title, category, and media URL/source are required." });
  }

  const media = readJson("media.json") || [];
  const newItem = {
    id: `med_${Date.now()}`,
    title: title.trim(),
    category: category.toLowerCase().trim(),
    type: type || "photo",
    src: src.trim(),
    thumb: thumb ? thumb.trim() : src.trim(),
    caption: caption ? caption.trim() : "",
    duration: duration || "",
    featured: Boolean(featured),
    createdAt: new Date().toISOString(),
  };

  media.unshift(newItem); // Newest first
  writeJson("media.json", media);
  res.status(201).json({ success: true, item: newItem });
});

app.delete("/api/media/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  let media = readJson("media.json") || [];
  const initialLength = media.length;
  media = media.filter((item) => item.id !== id);

  if (media.length === initialLength) {
    return res.status(404).json({ error: "Media item not found" });
  }

  writeJson("media.json", media);
  res.json({ success: true, message: "Item deleted successfully" });
});

// 3. File Upload (Photos & Videos)
app.post("/api/upload", requireAdmin, upload.single("mediaFile"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file provided for upload" });
  }
  const fileUrl = `/assets/uploads/${req.file.filename}`;
  const isVideo = req.file.mimetype.startsWith("video/");
  res.json({
    success: true,
    fileUrl,
    fileName: req.file.filename,
    type: isVideo ? "video" : "photo",
  });
});

// 4. Inquiries & Booking Form
app.get("/api/inquiries", requireAdmin, (req, res) => {
  const inquiries = readJson("inquiries.json") || [];
  res.json(inquiries);
});

app.post("/api/inquiries", (req, res) => {
  const {
    name,
    phone,
    whatsapp,
    email,
    service,
    eventDate,
    destination,
    message,
  } = req.body;

  if (!name || !phone || !email) {
    return res
      .status(400)
      .json({ error: "Name, phone number, and email are required." });
  }

  const inquiries = readJson("inquiries.json") || [];
  const newInquiry = {
    id: `inq_${Date.now()}`,
    name: name.trim(),
    phone: phone.trim(),
    whatsapp: (whatsapp || phone).trim(),
    email: email.trim().toLowerCase(),
    service: service || "Sacred Weddings",
    eventDate: eventDate || "",
    destination: destination ? destination.trim() : "Worldwide Destination",
    message: message ? message.trim() : "",
    status: "New", // 'New' | 'Contacted' | 'Booked'
    createdAt: new Date().toISOString(),
  };

  inquiries.unshift(newInquiry);
  writeJson("inquiries.json", inquiries);

  console.log(
    `[INQUIRY RECEIVED] From: ${newInquiry.name} (${newInquiry.email}) for ${newInquiry.service}`,
  );
  res.status(201).json({ success: true, inquiry: newInquiry });
});

app.patch("/api/inquiries/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  let inquiries = readJson("inquiries.json") || [];
  const inquiryIndex = inquiries.findIndex((inq) => inq.id === id);

  if (inquiryIndex === -1) {
    return res.status(404).json({ error: "Inquiry not found" });
  }

  if (status) {
    inquiries[inquiryIndex].status = status;
  }
  inquiries[inquiryIndex].updatedAt = new Date().toISOString();

  writeJson("inquiries.json", inquiries);
  res.json({ success: true, inquiry: inquiries[inquiryIndex] });
});

app.delete("/api/inquiries/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  let inquiries = readJson("inquiries.json") || [];
  const filtered = inquiries.filter((inq) => inq.id !== id);

  if (filtered.length === inquiries.length) {
    return res.status(404).json({ error: "Inquiry not found" });
  }

  writeJson("inquiries.json", filtered);
  res.json({ success: true, message: "Inquiry removed" });
});

// 5. Admin Authentication
app.post("/api/auth/login", loginRateLimit, (req, res) => {
  const { password } = req.body || {};
  if (typeof password !== "string" || password.length === 0) {
    return res.status(400).json({ error: "Password required" });
  }

  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: "Admin login is not configured" });
  }

  const submittedHash = crypto.createHash("sha256").update(password).digest();
  const configuredHash = crypto.createHash("sha256").update(ADMIN_PASSWORD).digest();
  if (crypto.timingSafeEqual(submittedHash, configuredHash)) {
    loginAttempts.delete(req.ip);
    return res.json({ success: true, token: createAdminToken() });
  }

  const now = Date.now();
  const attempt = loginAttempts.get(req.ip);
  if (!attempt || now - attempt.windowStartedAt >= LOGIN_WINDOW_MS) {
    loginAttempts.set(req.ip, { count: 1, windowStartedAt: now });
  } else {
    attempt.count += 1;
  }
  return res.status(401).json({ error: "Invalid admin credentials" });
});

// Admin Route
app.get("/admin", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "admin.html"));
});

// Fallback to index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`====================================================`);
  console.log(` GHS PHOTOGRAPHY Website Live on http://localhost:${PORT}`);
  console.log(` Admin Control Center: http://localhost:${PORT}/admin`);
  console.log(`====================================================`);
});
