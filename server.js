import express from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOAD_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
const port = process.env.PORT || 3000;

// Multer storage: use uuid + original extension
const storage = multer.diskStorage({
  destination: () => UPLOAD_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || "";
    cb(null, `${uuidv4()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static(UPLOAD_DIR));

// Simple homepage with an HTML form for quick manual testing
app.get("/", (req, res) => {
  res.type("html").send(`
  <!doctype html>
  <html>
    <head><meta charset="utf-8"><title>Open Audio Disk - Upload</title></head>
    <body>
      <h1>Upload an audio file</h1>
      <form method="POST" enctype="multipart/form-data" action="/upload">
        <input type="file" name="file" accept="audio/*" required />
        <button type="submit">Upload</button>
      </form>
      <p>See <a href="/files">/files</a> to list uploaded files.</p>
    </body>
  </html>`);
});

// Upload endpoint
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${encodeURIComponent(req.file.filename)}`;
  res.status(201).json({
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
    url: fileUrl,
  });
});

// List uploaded files (returns JSON array)
app.get("/files", async (req, res) => {
  try {
    const files = await fs.promises.readdir(UPLOAD_DIR);
    const result = await Promise.all(
      files.map(async (filename) => {
        const stats = await fs.promises.stat(path.join(UPLOAD_DIR, filename));
        return {
          filename,
          url: `${req.protocol}://${req.get("host")}/uploads/${encodeURIComponent(filename)}`,
          size: stats.size,
          createdAt: stats.birthtime,
        };
      })
    );
    res.json(result.sort((a, b) => b.createdAt - a.createdAt));
  } catch (err) {
    res.status(500).json({ error: "Could not list files", details: err.message });
  }
});

// Download (redirect to static file)
app.get("/files/:filename", (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(UPLOAD_DIR, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found" });
  }
  res.sendFile(filePath);
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Open Audio Disk server listening on http://localhost:${port}`);
});
