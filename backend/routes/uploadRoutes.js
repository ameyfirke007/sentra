const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;

const router = express.Router();

// Configure Cloudinary from environment variables
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({
    cloudinary_url: process.env.CLOUDINARY_URL,
  });
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// In-memory buffer storage ONLY (NO disk storage in backend/frontend files)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB maximum per file
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "audio/mpeg",
      "audio/mp3",
      "image/png",
      "image/jpeg",
    ];

    const isMimeOk = allowedTypes.includes(file.mimetype);
    const isExtOk = [".jpg", ".jpeg", ".png", ".mp3"].some((ext) =>
      (file.originalname || "").toLowerCase().endsWith(ext)
    );

    if (isMimeOk || isExtOk) {
      cb(null, true);
    } else {
      cb(new Error("Only MP3, PNG, JPG and JPEG files are allowed."));
    }
  },
});

router.post("/evidence", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file received.",
      });
    }

    const hasConfig = Boolean(
      process.env.CLOUDINARY_URL ||
        (process.env.CLOUDINARY_CLOUD_NAME &&
          process.env.CLOUDINARY_API_KEY &&
          process.env.CLOUDINARY_API_SECRET)
    );

    if (!hasConfig) {
      return res.status(500).json({
        success: false,
        message:
          "Cloudinary credentials missing. Please configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.",
      });
    }

    const isAudio =
      req.file.mimetype.startsWith("audio/") ||
      (req.file.originalname && req.file.originalname.toLowerCase().endsWith(".mp3"));

    // Stream buffer directly to Cloudinary (zero files written to local disk)
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "sentra/evidence",
          resource_type: isAudio ? "video" : "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    return res.status(200).json({
      success: true,
      file: {
        url: result.secure_url,
        public_id: result.public_id,
        resource_type: result.resource_type,
        original_name: req.file.originalname,
        size: req.file.size,
        mime_type: req.file.mimetype,
      },
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Cloudinary upload failed.",
    });
  }
});

module.exports = router;