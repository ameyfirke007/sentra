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
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB maximum per file

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png"];
const VIDEO_EXTENSIONS = [".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v", ".3gp", ".ogg"];
const IMAGE_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/x-mp4",
  "video/quicktime",
  "video/webm",
  "video/x-matroska",
  "video/x-msvideo",
  "video/avi",
  "video/msvideo",
  "video/x-m4v",
  "video/3gpp",
  "video/ogg",
];

const getFileExt = (filename = "") => {
  const dotIdx = filename.lastIndexOf(".");
  return dotIdx >= 0 ? filename.slice(dotIdx).toLowerCase() : "";
};

const isAllowedEvidenceFile = (originalname, mimetype) => {
  const ext = getFileExt(originalname || "");
  const mime = (mimetype || "").toLowerCase();
  const isGenericMime = mime === "" || mime === "application/octet-stream";

  if (IMAGE_EXTENSIONS.includes(ext)) {
    return isGenericMime || IMAGE_MIME_TYPES.includes(mime);
  }
  if (VIDEO_EXTENSIONS.includes(ext)) {
    return isGenericMime || VIDEO_MIME_TYPES.includes(mime) || mime.startsWith("video/");
  }
  return false;
};

const EXT_MIME_FALLBACK = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".mkv": "video/x-matroska",
  ".avi": "video/x-msvideo",
  ".m4v": "video/mp4",
  ".3gp": "video/3gpp",
  ".ogg": "video/ogg",
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter: (req, file, cb) => {
    if (isAllowedEvidenceFile(file.originalname, file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only photos (PNG, JPG, JPEG) and videos (MP4, MOV, WEBM, MKV, AVI) are allowed."
        )
      );
    }
  },
});

const handleEvidenceUpload = (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "File is larger than 10 MB.",
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || "File upload error.",
      });
    }
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Invalid file upload.",
      });
    }
    next();
  });
};

router.post("/evidence", handleEvidenceUpload, async (req, res) => {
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

    const ext = getFileExt(req.file.originalname || "");
    const rawMime = (req.file.mimetype || "").toLowerCase();
    const resolvedMime =
      !rawMime || rawMime === "application/octet-stream"
        ? EXT_MIME_FALLBACK[ext] || "application/octet-stream"
        : rawMime;

    const isVideo =
      VIDEO_EXTENSIONS.includes(ext) || resolvedMime.startsWith("video/");

    // Stream buffer directly to Cloudinary (zero files written to local disk)
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "sentra/evidence",
          resource_type: isVideo ? "video" : "image",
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
        mime_type: resolvedMime,
      },
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    const errMsg = error?.message || "";
    if (/file size too large|too large/i.test(errMsg) || error?.http_code === 413) {
      return res.status(413).json({
        success: false,
        message: "File is larger than 10 MB.",
      });
    }
    return res.status(500).json({
      success: false,
      message: errMsg || "Cloudinary upload failed.",
    });
  }
});

module.exports = router;