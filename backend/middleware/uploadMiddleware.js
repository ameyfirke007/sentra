const multer = require("multer");
const os = require("os");
const path = require("path");
const fs = require("fs");

// Vercel functions have a read-only application directory. Their only writable
// location is the OS temp directory, while local development can keep using the
// repository's uploads directory.
const uploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "sentra-uploads")
  : path.join(__dirname, "../uploads");

// Ensure the selected writable uploads directory exists.
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `evidence-${uniqueSuffix}${ext}`);
  },
});

// File Filter (Strict Whitelist: MP3, PNG, JPG, JPEG only)
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "audio/mpeg",
    "audio/mp3",
  ];
  const allowedExtensions = [".jpg", ".jpeg", ".png", ".mp3"];
  const ext = path.extname(file.originalname || "").toLowerCase();

  const mimeMatch = allowedMimeTypes.includes(file.mimetype);
  const extMatch = allowedExtensions.includes(ext);

  if (mimeMatch || extMatch) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only MP3, PNG, JPG and JPEG files are allowed."
      ),
      false
    );
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per file
    files: 3, // Maximum 3 files
  },
  fileFilter: fileFilter,
});

/**
 * Middleware wrapper to handle multi-file uploads ("files" and "file")
 * and format errors cleanly to match requirements.
 */
const uploadEvidence = (req, res, next) => {
  const uploadHandler = upload.fields([
    { name: "files", maxCount: 3 },
    { name: "file", maxCount: 1 },
  ]);

  uploadHandler(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: "File is too large. Maximum size is 10 MB.",
        });
      }
      if (
        err.code === "LIMIT_FILE_COUNT" ||
        err.code === "LIMIT_UNEXPECTED_FILE"
      ) {
        return res.status(400).json({
          message: "You can upload a maximum of 3 evidence files.",
        });
      }
      return res.status(400).json({ message: err.message });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

module.exports = {
  upload,
  uploadEvidence,
};
