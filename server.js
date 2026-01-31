const express = require("express");
const multer = require("multer");
const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const uploadsDir = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/home", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "home.html"));
});

app.get("/exclusive", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "exclusive.html"));
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${timestamp}-${safeName}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/")) {
    cb(null, true);
    return;
  }
  cb(new Error("Only image and video uploads are allowed."));
};

const upload = multer({ storage, fileFilter });

app.post("/api/upload", upload.array("files"), (req, res) => {
  const files = req.files || [];
  const uploaded = files.map((file) => ({
    url: `/uploads/${file.filename}`,
    type: file.mimetype.startsWith("video/") ? "video" : "image"
  }));
  res.json({ uploaded });
});

const mediaExtensions = new Map([
  [".jpg", "image"],
  [".jpeg", "image"],
  [".png", "image"],
  [".gif", "image"],
  [".webp", "image"],
  [".mp4", "video"],
  [".webm", "video"],
  [".mov", "video"]
]);

app.get("/api/media", (req, res) => {
  fs.readdir(uploadsDir, (err, files) => {
    if (err) {
      res.status(500).json({ error: "Unable to read uploads directory." });
      return;
    }
    const items = files
      .filter((file) => !file.startsWith("."))
      .map((file) => {
        const ext = path.extname(file).toLowerCase();
        const type = mediaExtensions.get(ext) || "image";
        return { url: `/uploads/${file}`, type };
      });
    res.json(items);
  });
});

app.post("/api/contact", async (req, res) => {
  const { email, issue, description } = req.body || {};
  const missing = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"].filter(
    (key) => !process.env[key]
  );

  if (missing.length > 0) {
    console.error("Missing SMTP configuration:", missing.join(", "));
    res.status(400).json({
      error: "Email service is not configured. Please try again later."
    });
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const timestamp = new Date().toISOString();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: "insanitbjones@gmail.com",
      subject: `New Contact Form Submission - ${issue}`,
      text: `Email: ${email}\nIssue: ${issue}\nDescription: ${description}\nTimestamp: ${timestamp}`
    });

    res.json({ success: true });
  } catch (error) {
    console.error("Failed to send contact email:", error);
    res.status(500).json({ error: "Failed to send message. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
