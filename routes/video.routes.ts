import { Router } from "express";
import { uploadVideo } from "../middlewares/multer.middleware";
import { videoUpload } from "../controllers/video.controller";

const router = Router();

// POST /api/video/upload
// Form-data fields:  video (file)  |  title (text)  |  description (text)
router.post("/upload", uploadVideo, videoUpload);

export default router;
