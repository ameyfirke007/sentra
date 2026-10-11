const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;


const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "audio/mpeg",
      "audio/mp3",
      "image/png",
      "image/jpeg",
    ];

    if (allowedTypes.includes(file.mimetype)) {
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

    const isAudio = req.file.mimetype.startsWith("audio/");

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "sentra/evidence",
          resource_type: isAudio ? "video" : "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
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