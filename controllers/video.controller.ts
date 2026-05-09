import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import { videoUploadQueue } from "../config/queue.config";

export const videoUpload = async (req: Request, res: Response) => {
  const { title, description } = req.body;

  if (!title || !description)
    return res.status(400).json({ message: "title and description missing" });

  try {
    // req.file is populated by the uploadVideo multer middleware
    if (!req.file)
      return res.status(400).json({ message: "video file missing" });

    const localVideoPath = req.file.path; // e.g. public/temp/myvideo-1714230000000.mp4
    const lessonId = uuidv4();

    // Add the transcoding job to the BullMQ queue
    await videoUploadQueue.add("transcode", {
      localVideoPath,
      lessonId,
      title,
      description
    });

    return res.status(202).json({
      message: "Video received and queued for processing",
      lessonId,
    });
  } catch (error: any) {
    // Clean up the uploaded file if something goes wrong before queuing
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.error("Error in videoUpload controller:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};