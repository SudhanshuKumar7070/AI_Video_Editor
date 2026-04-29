import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure the temp upload directory exists at startup
const uploadDir = path.resolve("public/temp");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  // Save files to public/temp/
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },

  // Keep original extension, prefix with timestamp to avoid collisions
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/\s+/g, "_");
    const uniqueName = `${baseName}-${Date.now()}${ext}`;
    cb(null, uniqueName);
  },
});

// Only allow common video MIME types
const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  const allowedMimeTypes = [
    "video/mp4",
    "video/mkv",
    "video/x-matroska",
    "video/webm",
    "video/avi",
    "video/quicktime",
    "video/x-msvideo",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Upload a video file.`));
  }
};

export const uploadVideo = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500 MB max
  },
}).single("video"); // field name expected in the form-data
